// Share links (/?l=…&d=…) get their own title and preview image, so chat apps unfurl the look.
// Everything else passes straight through to the static site.
import { next } from '@vercel/functions';
import { cardFor, isShareQuery } from './shared/og.ts';

export const config = { matcher: '/' };

const attr = (v: string) => v.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

export default async function middleware(req: Request): Promise<Response> {
  const url = new URL(req.url);
  if (!isShareQuery(url.searchParams)) return next();
  const page = await fetch(new URL('/index.html', url));
  if (!page.ok) return next();
  const card = cardFor(url.searchParams);
  const title = `${card.title} — Carmine`;
  const fonts = card.display.id === card.body.id ? card.display.family : `${card.display.family} and ${card.body.family}`;
  const meta = (prop: string, value: string) => (html: string) =>
    html.replace(new RegExp(`(<meta property="${prop}" content=")[^"]*"`), `$1${attr(value)}"`);
  const html = [
    meta('og:title', title),
    meta('og:description', `A palette, ${fonts}, made in Carmine.`),
    meta('og:image', `${url.origin}/api/og?${url.searchParams}`),
    meta('og:url', url.href),
  ].reduce((h, f) => f(h), await page.text());
  return new Response(html.replace(/<title>[^<]*<\/title>/, `<title>${attr(title)}</title>`), {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, s-maxage=86400' },
  });
}
