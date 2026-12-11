// Website import, without a browser: the CSS reader on fixtures, then the /api/site handler
// against a fixture site on localhost, then the private-address guard.
// Run: npm run test:site   (builds api/site.js first)
import http from 'node:http';
import { rolldown } from 'rolldown';

let failed = 0;
let passed = 0;
const check = (name, ok, detail = '') => {
  ok ? passed++ : failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  — ${detail}` : ''}`);
};

// shared/site.ts is TypeScript with .ts imports: bundle it for Node.
const bundle = await rolldown({ input: 'shared/site.ts', platform: 'node' });
const { output } = await bundle.generate({ format: 'esm' });
const site = await import(`data:text/javascript;base64,${Buffer.from(output[0].code).toString('base64')}`);

// ---------- colour values ----------
check('hex', site.cssColorToHex('#2563EB') === '#2563eb');
check('short hex', site.cssColorToHex('#fff') === '#ffffff');
check('rgb()', site.cssColorToHex('rgb(37, 99, 235)') === '#2563eb');
check('modern rgb with alpha', site.cssColorToHex('rgb(37 99 235 / 0.9)') === '#2563eb');
check('translucent is skipped', site.cssColorToHex('rgba(0,0,0,.1)') === null);
check('hsl()', site.cssColorToHex('hsl(221 83% 53%)') === '#2563eb' || site.cssColorToHex('hsl(221 83% 53%)')?.startsWith('#2'), site.cssColorToHex('hsl(221 83% 53%)'));
check('bare shadcn triplet', site.cssColorToHex('222.2 47.4% 11.2%') !== null);
check('lch() matches the spec’s sRGB red', ['#ff0000', '#fe0000', '#ff0100'].includes(site.cssColorToHex('lch(54.29 106.84 40.85)')), site.cssColorToHex('lch(54.29 106.84 40.85)'));
check('lab()', site.cssColorToHex('lab(100 0 0)') === '#ffffff', site.cssColorToHex('lab(100 0 0)'));
check('color(srgb)', site.cssColorToHex('color(srgb 1 0 0)') === '#ff0000');
check('font shorthand with spaced line-height', site.firstFamily(site.shorthandFamilies('400 2.4rem / 1.5 "Fira Sans", sans-serif')) === 'Fira Sans');
check('oklch()', /^#[0-9a-f]{6}$/.test(site.cssColorToHex('oklch(0.62 0.19 260)') ?? ''));

// ---------- fonts ----------
check('first real family', site.firstFamily('"Inter Variable", system-ui, sans-serif') === 'Inter Variable');
check('generic only → none', site.firstFamily('-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif') === null);
check('Next.js font names unwrapped', site.firstFamily("'__Inter_d65c78', '__Inter_Fallback_d65c78'") === 'Inter');
check('catalogue match with suffix', site.findFont('Inter Variable')?.id === 'inter');
check('unknown family → null', site.findFont('Circular Std') === null);

// ---------- whole read: design tokens ----------
{
  const css = `
    :root { --background: 0 0% 100%; --foreground: 222.2 84% 4.9%; --primary: 221.2 83.2% 53.3%; --accent: 24 95% 53%;
            --font-sans: "Geist", sans-serif; --font-heading: 'Fraunces', serif; --font-mono: "JetBrains Mono", monospace; }
    .dark { --background: 222.2 84% 4.9%; --primary: 210 40% 98%; }
    body { background: hsl(var(--background)); color: hsl(var(--foreground)); font-family: var(--font-sans); }
    @media (min-width: 640px) { h1 { font-family: var(--font-heading); } }
  `;
  const r = site.readSite([css], { title: 'Tokens' });
  const c = Object.fromEntries(r.colors.map((x) => [x.role, x]));
  check('tokens: background from --background', r.five.background === '#ffffff', r.five.background);
  check('tokens: dark scope ignored', c.primary?.source === '--primary' && r.five.primary !== '#f8fafc', JSON.stringify(c.primary));
  check('tokens: accent token', c.accent?.source === '--accent');
  check('tokens: fonts by token', r.fonts.body?.font?.id === 'geist' && r.fonts.display?.font?.id === 'fraunces' && r.fonts.mono?.font?.id === 'jetbrains-mono', JSON.stringify(r.fonts));
}

// ---------- whole read: plain rules, no tokens ----------
{
  const css = `
    /* comment { color: red } */
    html, body { margin: 0; background-color: #0f172a; color: #e2e8f0; font: 16px/1.5 'Nunito Sans', Arial, sans-serif; }
    h1, h2 { font-family: "Playfair Display", Georgia, serif; }
    .btn-primary { background: #22c55e url(x.png) no-repeat; }
    a { color: #38bdf8; } .tag { color: #f97316; } .x { border-color: #f97316; } .y { fill: #f97316 }
    code { font-family: ui-monospace, "IBM Plex Mono"; }
  `;
  const r = site.readSite([css], { title: 'Plain' });
  check('rules: dark body background', r.five.background === '#0f172a');
  check('rules: body text', r.five.text === '#e2e8f0');
  check('rules: primary from the button background shorthand', r.five.primary === '#22c55e', r.five.primary);
  check('rules: accent from the most used other hue', r.five.accent === '#f97316', r.five.accent);
  check('rules: body font from font shorthand', r.fonts.body?.font?.id === 'nunito-sans', JSON.stringify(r.fonts.body));
  check('rules: heading font', r.fonts.display?.font?.id === 'playfair-display');
  check('rules: mono font past the generic', r.fonts.mono?.font?.id === 'ibm-plex-mono');
}

// ---------- whole read: monochrome CSS-in-JS ----------
{
  const css = `.a1{background-color:#fff}.a2{background-color:#fff;color:#141414}.a3{color:#141414}.a4{color:#141414;background:#f6f6f6}.a5{color:#545658}`;
  const r = site.readSite([css], { title: 'Mono' });
  check('mono: background from most used light background', r.five?.background === '#ffffff');
  check('mono: text from most used dark colour', r.five?.text === '#141414');
}

// ---------- HTML parts ----------
{
  const html = `<!doctype html><html style="--brand:#7c3aed"><head><title> Acme  — Home </title>
    <meta name="theme-color" content="#7c3aed">
    <link rel="stylesheet" href="/a.css"><link rel=preload as=style href="b.css"><link rel="icon" href="/i.png">
    <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;700&amp;family=Inter&display=swap" rel="stylesheet">
    <style>body{color:#111}</style></head><body></body></html>`;
  const p = site.pageParts(html, 'https://acme.test/en/');
  check('html: title squashed', p.title === 'Acme — Home');
  check('html: stylesheets resolved', p.stylesheets.includes('https://acme.test/a.css') && p.stylesheets.includes('https://acme.test/en/b.css') && !p.stylesheets.some((s) => s.endsWith('i.png')), p.stylesheets.join(' '));
  check('html: inline style and html style attr', p.inlineCss.length === 2 && p.inlineCss[1].includes('--brand'));
  check('html: theme-color', p.themeColor === '#7c3aed');
  check('html: Google families', site.googleFamilies(p.stylesheets).join() === 'Space Grotesk,Inter', site.googleFamilies(p.stylesheets).join());
  const r = site.readSite(p.inlineCss, p, site.googleFamilies(p.stylesheets));
  check('html: --brand token on <html> becomes primary', r.five.primary === '#7c3aed');
  check('html: Google family fills the heading', r.fonts.display?.font?.id === 'space-grotesk' && r.fonts.body?.font?.id === 'inter', JSON.stringify(r.fonts));
}

// ---------- the handler against a fixture site ----------
const handlerBundle = await rolldown({ input: 'edge/site.ts', platform: 'node', external: [/^node:/] });
const handlerCode = (await handlerBundle.generate({ format: 'esm' })).output[0].code;
const { GET } = await import(`data:text/javascript;base64,${Buffer.from(handlerCode).toString('base64')}`);

const pages = {
  '/': ['text/html', `<html><head><title>Fixture</title><link rel="stylesheet" href="/s.css"></head><body><h1>Hi</h1></body></html>`],
  '/s.css': ['text/css', `@import url("/vars.css"); body{font-family:"DM Sans",sans-serif} h1{font-family:"DM Serif Display",serif}`],
  '/vars.css': ['text/css', `:root{--color-background:#fffaf0;--color-foreground:#1c1917;--color-primary:#b91c1c}`],
  '/hop': ['redirect', '/'],
  '/img': ['image/png', 'not html'],
};
const server = http.createServer((req, res) => {
  const p = pages[req.url];
  if (!p) return res.writeHead(404).end();
  if (p[0] === 'redirect') return res.writeHead(302, { location: p[1] }).end();
  res.writeHead(200, { 'content-type': p[0] }).end(p[1]);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;
const call = async (url) => {
  const res = await GET(new Request(`https://carmine.test/api/site?url=${encodeURIComponent(url)}`));
  return { status: res.status, body: await res.json() };
};

const guarded = await call(origin + '/');
check('guard: localhost refused', guarded.status === 400 && /private/.test(guarded.body.error), JSON.stringify(guarded));
check('guard: 10.x refused', (await call('http://10.0.0.1/')).status === 400);
check('guard: file: refused', (await call('file:///etc/passwd')).status === 400);
check('empty url', (await call('')).status === 400);

process.env.CARMINE_ALLOW_PRIVATE = '1';
const ok = await call(origin + '/hop');
check('handler: follows the redirect and reads the page', ok.status === 200 && ok.body.title === 'Fixture', JSON.stringify(ok).slice(0, 200));
check('handler: @import variables', ok.body.five?.background === '#fffaf0' && ok.body.five?.primary === '#b91c1c', JSON.stringify(ok.body.five));
check('handler: fonts with catalogue ids', ok.body.fonts?.body?.id === 'dm-sans' && ok.body.fonts?.display?.id === 'dm-serif-display', JSON.stringify(ok.body.fonts));
check('handler: not a page', (await call(origin + '/img')).status === 422);
check('handler: 404', (await call(origin + '/nope')).status === 502);
server.close();

console.log(`\n${passed}/${passed + failed} passed`);
process.exit(failed ? 1 : 0);
