// GET /api/site?url=<page> → the page's colours and fonts, read from its HTML and CSS.
// The page and up to MAX_SHEETS stylesheets are fetched with size and time limits; addresses
// that resolve to private, loopback or link-local ranges are refused (also after redirects).
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';
import { cssImports, googleFamilies, pageParts, readSite } from '../shared/site.ts';

const MAX_HTML = 2_000_000;
const MAX_CSS = 1_500_000;
const MAX_SHEETS = 20;
const TIMEOUT_MS = 8000;
const UA = 'Mozilla/5.0 (compatible; CarmineBot/1.0; +https://carmine.gutivanian.id)';

class Refused extends Error {}

function privateIp(ip: string): boolean {
  if (isIP(ip) === 6) {
    const v = ip.toLowerCase();
    if (v === '::1' || v === '::' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe80')) return true;
    const mapped = /::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(v);
    return mapped ? privateIp(mapped[1]) : false;
  }
  const [a, b] = ip.split('.').map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
}

async function assertPublic(url: URL) {
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Refused('Only http and https links.');
  // Local testing only (vite dev/preview): lets the suite read a fixture site on localhost.
  if (process.env.CARMINE_ALLOW_PRIVATE === '1') return;
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.internal')) throw new Refused('That address is private.');
  const ips = isIP(host) ? [host] : (await lookup(host, { all: true })).map((r) => r.address);
  if (!ips.length || ips.some(privateIp)) throw new Refused('That address is private.');
}

/** Fetch text with a time and size cap, following up to 4 redirects and checking each hop. */
async function getText(start: string, max: number): Promise<{ url: string; text: string; type: string }> {
  let url = new URL(start);
  for (let hop = 0; hop < 5; hop++) {
    await assertPublic(url);
    const res = await fetch(url, { redirect: 'manual', headers: { 'User-Agent': UA, Accept: 'text/html,text/css,*/*;q=0.8' }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      url = new URL(res.headers.get('location')!, url);
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const reader = res.body?.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (reader) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > max) {
        await reader.cancel();
        break;
      }
      chunks.push(value);
    }
    const buf = new Uint8Array(Math.min(size, max));
    let at = 0;
    for (const c of chunks) {
      buf.set(c.subarray(0, Math.max(0, buf.length - at)), at);
      at += c.byteLength;
    }
    return { url: url.href, text: new TextDecoder().decode(buf), type: res.headers.get('content-type') ?? '' };
  }
  throw new Error('Too many redirects');
}

const json = (body: unknown, status = 200, cache = 'public, max-age=0, s-maxage=3600') =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache } });

export async function GET(req: Request): Promise<Response> {
  const raw = new URL(req.url).searchParams.get('url')?.trim() ?? '';
  if (!raw) return json({ error: 'Add a link.' }, 400, 'no-store');
  let target: URL;
  try {
    target = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return json({ error: 'That isn’t a link.' }, 400, 'no-store');
  }
  try {
    const page = await getText(target.href, MAX_HTML);
    if (!/html/i.test(page.type) && !/<html|<head|<body/i.test(page.text.slice(0, 2000))) return json({ error: 'That link isn’t a web page.' }, 422, 'no-store');
    const parts = pageParts(page.text, page.url);
    // Google Fonts stylesheets name the families; we don't need their @font-face bodies.
    const sheets = parts.stylesheets.filter((u) => !/fonts\.googleapis\.com/.test(u)).slice(0, MAX_SHEETS);
    const css = [...parts.inlineCss];
    const imported: string[] = [];
    const results = await Promise.allSettled(sheets.map((u) => getText(u, MAX_CSS)));
    for (const r of results)
      if (r.status === 'fulfilled') {
        css.push(r.value.text);
        imported.push(...cssImports(r.value.text, r.value.url));
      }
    // One level of @import (themes often pull their variables in this way).
    for (const u of [...cssImports(parts.inlineCss.join('\n'), page.url), ...imported].filter((u) => !/fonts\.googleapis\.com/.test(u)).slice(0, 4)) {
      try {
        css.push((await getText(u, MAX_CSS)).text);
      } catch {
        /* skip */
      }
    }
    const google = googleFamilies([...parts.stylesheets, ...imported]);
    const read = readSite(css, parts, google);
    if (!read.five) return json({ error: 'No colours found on that page.' }, 422, 'no-store');
    return json({
      url: page.url,
      host: new URL(page.url).hostname.replace(/^www\./, ''),
      title: read.title,
      five: read.five,
      colors: read.colors,
      fonts: Object.fromEntries(Object.entries(read.fonts).map(([role, f]) => [role, f && { family: f.family, id: f.font?.id ?? null, source: f.source }])),
      sheets: { found: parts.stylesheets.length, read: results.filter((r) => r.status === 'fulfilled').length },
    });
  } catch (e) {
    if (e instanceof Refused) return json({ error: e.message }, 400, 'no-store');
    const msg = e instanceof Error && e.name === 'TimeoutError' ? 'That site took too long to answer.' : 'Couldn’t open that site.';
    return json({ error: msg }, 502, 'no-store');
  }
}
