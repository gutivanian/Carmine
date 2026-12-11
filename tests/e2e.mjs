// End-to-end check of every Carmine feature in a real Chromium.
//
//   npm run build && npm run preview            (in another terminal; serves dist/ on :3005)
//   BASE=http://localhost:3005 npm run test:e2e
//
// Screenshots of every template, device size and theme land in test-results/.
// Runs against any static host serving the build, e.g. BASE=https://carmine.example.com.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const OUT = 'test-results';
mkdirSync(OUT, { recursive: true });

const BASE = process.env.BASE ?? 'http://localhost:3005';
const results = [];
const errors = [];
function check(name, ok, detail = '') {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
}
const hashParam = (page, k) => page.evaluate((k) => new URLSearchParams(location.hash.slice(1)).get(k), k);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
const page = await ctx.newPage();
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => m.type() === 'error' && errors.push('console: ' + m.text()));

// Fresh state: no stored prefs.
await page.goto(BASE + '/');
await page.evaluate(() => localStorage.clear());
await page.goto(BASE + '/', { waitUntil: 'networkidle' });

// ---------- basics ----------
check('page title', (await page.title()).includes('Carmine'));
const logoOk = await page.evaluate(() => {
  const l = document.querySelector('.logo-light');
  return l && l.naturalWidth > 0 && getComputedStyle(l).display !== 'none';
});
check('wordmark logo (light) loaded and visible', logoOk);
const favicon = await page.evaluate(() => [...document.querySelectorAll('link[rel=icon]')].map((l) => l.href));
check('favicons linked', favicon.length === 2, favicon.join(', '));
check('hash written on load', (await page.evaluate(() => location.hash)).includes('l='));

// ---------- templates ----------
const templates = await page.$$eval('label[title="Sample site"] option', (os) => os.map((o) => o.value));
check('14 templates in dropdown', templates.length === 14, templates.join(','));
const groups = await page.$$eval('label[title="Sample site"] optgroup', (gs) => gs.map((g) => g.label));
check('templates grouped', groups.join() === 'Marketing,Commerce,Content,Apps,Slides, BI & documents,Design system', groups.join());
for (const t of templates) {
  await page.selectOption('label[title="Sample site"] select', t);
  await sleep(250);
  const info = await page.evaluate(() => {
    const pv = document.querySelector('.pv');
    return {
      text: pv.innerText.length,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    };
  });
  check(`template ${t} renders`, info.text > 300 && !info.overflow, `text ${info.text}, h-overflow ${info.overflow}`);
  await page.screenshot({ path: `${OUT}/tpl-${t}.png` });
}
check('template in hash', (await hashParam(page, 't')) === templates.at(-1));

// interaction states on the component sheet
{
  const bgOf = (sel) => page.locator(sel).first().evaluate((e) => getComputedStyle(e).backgroundColor);
  const tok = (k) => page.locator('.pv').evaluate((e, k) => getComputedStyle(e).getPropertyValue(`--c-${k}`).trim(), k);
  const st = '.pv .states .st-row:not(.st-head)';
  check('states: 4 variants × 5 states', (await page.locator(`${st} .pbtn`).count()) === 20);
  await sleep(300); // let colour transitions settle
  const rest = await bgOf(`${st} .pbtn.primary:not(.is-hover):not(.is-pressed):not(.is-focus):not(:disabled)`);
  const hover = await bgOf(`${st} .pbtn.primary.is-hover`);
  const pressed = await bgOf(`${st} .pbtn.primary.is-pressed`);
  check('states: rest, hover and pressed differ', new Set([rest, hover, pressed]).size === 3, [rest, hover, pressed].join(' | '));
  check('states: focus shows the ring', (await page.locator(`${st} .pbtn.is-focus`).first().evaluate((e) => getComputedStyle(e).outlineStyle)) === 'solid');
  check('states: disabled uses the disabled tokens', (await bgOf(`${st} .pbtn:disabled`)) === (await page.locator('.pv .input:disabled').first().evaluate((e) => getComputedStyle(e).backgroundColor)));
  check('states: selected item is tinted', (await bgOf('.pv .item[aria-selected=true]')) !== (await bgOf('.pv .item:not(.is-hover):not(.is-pressed)')));
  for (const k of ['hover', 'pressed', 'selected', 'selected-fg', 'disabled', 'disabled-fg', 'primary-pressed', 'error-border']) {
    if (!(await tok(k))) check(`states: --c-${k} is set`, false);
  }
}
await page.selectOption('label[title="Sample site"] select', 'product');

// ---------- devices ----------
const devices = await page.$$eval('label[title="Screen size"] option', (os) => os.map((o) => o.value));
check('8 screen sizes', devices.length === 8, devices.join(','));
for (const d of devices) {
  await page.selectOption('label[title="Screen size"] select', d);
  await sleep(250);
  const info = await page.evaluate(() => {
    const f = document.querySelector('.frame');
    const pv = document.querySelector('.pv');
    return {
      frameW: f ? f.offsetWidth : null,
      frameH: f ? f.offsetHeight : null,
      boxH: f ? f.parentElement.getBoundingClientRect().height : null,
      pvW: pv.getBoundingClientRect().width,
      note: document.querySelector('.frame-note')?.textContent?.trim() ?? null,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    };
  });
  check(
    `device ${d}`,
    d === 'fit' ? info.frameW === null : info.frameW > 300 && info.frameH > 2000 && info.boxH > 1000 && !info.overflow,
    JSON.stringify(info),
  );
  if (['phone', 'tablet', 'desktop'].includes(d)) await page.screenshot({ path: `${OUT}/dev-${d}.png` });
}
await page.selectOption('label[title="Screen size"] select', 'fit');

// ---------- sets ----------
const setBtn = (label) => page.locator('.desk [role=radiogroup][aria-label^="How many"] button', { hasText: label });
for (const [label, derived, status] of [
  ['Single', 4, false],
  ['Pair', 1, false],
  ['Trio', 0, false],
  ['Full', 0, true],
]) {
  await setBtn(label).click();
  await sleep(100);
  const info = await page.evaluate(() => ({
    derived: document.querySelectorAll('.desk .chip.derived').length,
    status: document.querySelectorAll('.desk .chip.compact').length,
  }));
  check(`set ${label}`, info.derived === derived && (info.status === 4) === status, JSON.stringify(info));
}
check('set in hash', (await hashParam(page, 'set')) === 'full');
await setBtn('Trio').click();

// ---------- mix / undo / redo ----------
const mixBtn = page.locator('header.top .mix');
const before = await hashParam(page, 'l');
await mixBtn.click();
await sleep(100);
const afterMix = await hashParam(page, 'l');
check('Mix button changes palette', afterMix !== before);
await page.locator('header.top button[title^="Undo"]').click();
check('Undo restores', (await hashParam(page, 'l')) === before);
await page.locator('header.top button[title^="Redo"]').click();
check('Redo re-applies', (await hashParam(page, 'l')) === afterMix);
await page.mouse.click(500, 500); // focus the page
await page.keyboard.press('Space');
await sleep(100);
check('Space mixes', (await hashParam(page, 'l')) !== afterMix);
await page.keyboard.press('Control+z');
check('Ctrl+Z undoes', (await hashParam(page, 'l')) === afterMix);

// ---------- locks ----------
const chip = (role) => page.locator(`.desk .chip[aria-label="${role} pigment"]`);
const lockBtn = (role) => chip(role).locator('button[aria-pressed]');
await lockBtn('Primary').click();
check('lock toggles on', (await lockBtn('Primary').getAttribute('aria-pressed')) === 'true');
check('locked chip shows badge', (await chip('Primary').locator('.lock-badge').count()) === 1);
const primaryHex = async () => (await hashParam(page, 'l')).slice(12, 18);
const p0 = await primaryHex();
await page.keyboard.press('Space'); // focus is still on the lock button (mouse click)
await sleep(100);
check('Space after clicking lock mixes and keeps the lock', (await lockBtn('Primary').getAttribute('aria-pressed')) === 'true');
check('locked primary survives mix', (await primaryHex()) === p0);
const other = (await hashParam(page, 'l')).slice(18);
await mixBtn.click();
check('unlocked pigments still change', (await hashParam(page, 'l')).slice(18) !== other);
const typeLock = page.locator('.desk .type .head button[aria-pressed]');
const shapeLock = page.locator('.desk .shape .head button[aria-pressed]');
const motionLock = page.locator('.desk .motion .head button[aria-pressed]');
await typeLock.click(); // Mix also changes type, shape and motion unless they're locked
await shapeLock.click();
await motionLock.click();
await setBtn('Single').click();
check('Single + locked primary + locked type, shape and motion disables Mix', await mixBtn.isDisabled());
check('…and explains why', (await page.locator('.mix-hint.stuck').count()) === 1);
await typeLock.click();
check('unlocked type alone re-enables Mix', !(await mixBtn.isDisabled()));
await typeLock.click();
await shapeLock.click();
check('unlocked shape alone re-enables Mix', !(await mixBtn.isDisabled()));
await shapeLock.click();
await motionLock.click();
check('unlocked motion alone re-enables Mix', !(await mixBtn.isDisabled()));
await motionLock.click();
await lockBtn('Primary').click();
check('unlock re-enables Mix', !(await mixBtn.isDisabled()));
await typeLock.click();
await shapeLock.click();
await motionLock.click();
await setBtn('Trio').click();
// keyboard users: Tab onto a lock, Space must toggle it (not mix)
await lockBtn('Accent').focus();
await page.keyboard.press('Shift+Tab');
await page.keyboard.press('Tab');
const lBeforeKb = await hashParam(page, 'l');
await page.keyboard.press('Space');
check('keyboard-focused lock: Space toggles it', (await lockBtn('Accent').getAttribute('aria-pressed')) === 'true' && (await hashParam(page, 'l')) === lBeforeKb);
await page.keyboard.press('Space');

// ---------- chip editor ----------
await chip('Accent').locator('.face').click();
const editor = chip('Accent').locator('.editor');
check('chip opens OKLCH editor', (await editor.count()) === 1);
const accentBefore = (await hashParam(page, 'l')).slice(24, 30);
const slider = editor.locator('input[type=range]').first();
await slider.focus();
for (let i = 0; i < 25; i++) await page.keyboard.press('ArrowRight');
await sleep(100);
check('L slider changes accent', (await hashParam(page, 'l')).slice(24, 30) !== accentBefore);
const hex = editor.locator('.hex input');
await hex.fill('2f3fd0');
await hex.press('Enter');
await sleep(100);
check('hex input sets colour', (await hashParam(page, 'l')).slice(24, 30) === '2f3fd0');
await hex.fill('zzz');
check('invalid hex flagged', (await hex.getAttribute('aria-invalid')) === 'true');
await hex.press('Escape');
check('invalid hex discarded', (await hashParam(page, 'l')).slice(24, 30) === '2f3fd0');
// chroma to max → out of sRGB note
const cSlider = editor.locator('input[type=range]').nth(1);
await cSlider.focus();
await page.keyboard.press('End');
await sleep(100);
check('out-of-gamut note shows', (await editor.locator('.note').count()) === 1);
await page.keyboard.press('Control+z');

// follow / set by hand
await chip('Secondary').locator('button', { hasText: 'Follow' }).click();
check('Follow makes secondary derived', (await chip('Secondary').getAttribute('class')).includes('derived'));
await chip('Secondary').locator('button', { hasText: 'Set by hand' }).click();
check('Set by hand takes it back', !(await chip('Secondary').getAttribute('class')).includes('derived'));

// ---------- trace ----------
await chip('Primary').locator('.face').hover();
await sleep(500);
const spots = await page.locator('.pv .is-spot').count();
check('hovering a chip traces its uses', spots > 3, `${spots} elements`);
await page.mouse.move(10, 400);
await sleep(100);
check('trace clears on leave', (await page.locator('.pv .is-spot').count()) === 0);

// ---------- themes ----------
const themeBtn = (label) => page.locator(`header.top [aria-label="Preview theme"] button`, { hasText: label });
await themeBtn('Dark').click();
check('dark theme applies to app', (await page.evaluate(() => document.documentElement.dataset.ui)) === 'dark');
check('dark wordmark swaps in', await page.evaluate(() => getComputedStyle(document.querySelector('.logo-dark')).display !== 'none' && getComputedStyle(document.querySelector('.logo-light')).display === 'none'));
check('preview uses dark tokens', (await page.evaluate(() => document.querySelector('.pv').dataset.scheme)) === 'dark');
await page.screenshot({ path: `${OUT}/theme-dark.png` });
await themeBtn('Split').click();
await sleep(200);
check('split shows two pages + wipe', (await page.locator('.pv').count()) === 2 && (await page.locator('.wipe .knob').count()) === 1);
const knob = page.locator('.wipe .knob');
const kb = await knob.boundingBox();
await page.mouse.move(kb.x + kb.width / 2, kb.y + kb.height / 2);
await page.mouse.down();
await page.mouse.move(kb.x - 200, kb.y + kb.height / 2, { steps: 5 });
await page.mouse.up();
const clip = await page.evaluate(() => document.querySelector('.stage .layer').style.clipPath);
check('dragging the wipe moves the split', clip && !clip.includes('50%'), clip);
await knob.focus();
await page.keyboard.press('End');
check('wipe works with keyboard', (await knob.getAttribute('aria-valuenow')) === '97');
check('editing toggle appears in split', (await page.locator('.desk [aria-label^="Which theme"]').count()) === 1);
await page.screenshot({ path: `${OUT}/theme-split.png` });
await page.mouse.click(300, 600);
await page.keyboard.press('s');
check('S leaves split', (await page.locator('.pv').count()) === 1);
await page.keyboard.press('d');
check('D toggles theme', (await page.evaluate(() => document.documentElement.dataset.ui)) === 'light');

// ---------- vision ----------
for (const v of ['protan', 'deutan', 'tritan', 'achroma']) {
  await page.selectOption('.vision select', v);
  const f = await page.evaluate(() => document.querySelector('.stage').style.filter);
  check(`vision ${v}`, f.includes(`cv-${v}`) && (await page.locator('.vision-flag').count()) === 1, f);
}
await page.screenshot({ path: `${OUT}/vision-achroma.png` });
await page.locator('.vision-flag button').click();
check('vision strip turns it off', (await page.evaluate(() => document.querySelector('.stage').style.filter)) === '');
await page.selectOption('.vision select', 'achroma');
await page.selectOption('.vision select', 'none');

// ---------- legibility ----------
await chip('Text').locator('.face').click();
const textHex = chip('Text').locator('.hex input');
await textHex.fill('d8d4cf');
await textHex.press('Enter');
await sleep(150);
const fixBtn = page.locator('.desk button.fix').first();
check('bad text colour flags a problem with Fix', (await fixBtn.count()) > 0);
await fixBtn.click();
await sleep(150);
check('Fix restores legibility', (await page.locator('.desk button.fix').count()) === 0);
await page.locator('.desk button.more').click();
check('show all pairs lists 14', (await page.locator('section[aria-labelledby=h-legibility] ul li').count()) === 14);

// ---------- chart colours ----------
const dataPanel = await page.evaluate(() => ({
  cats: document.querySelectorAll('section[aria-labelledby=h-data] .cats li').length,
  seq: document.querySelectorAll('section[aria-labelledby=h-data] .ramp')[0]?.children.length,
  div: document.querySelectorAll('section[aria-labelledby=h-data] .ramp')[1]?.children.length,
  safe: document.querySelector('section[aria-labelledby=h-data] .score')?.textContent,
}));
check('chart colours panel: 8 / 7 / 7, colour-blind safe', dataPanel.cats === 8 && dataPanel.seq === 7 && dataPanel.div === 7 && dataPanel.safe === 'colour-blind safe', JSON.stringify(dataPanel));
for (const t of ['slides', 'bi', 'report']) {
  await page.selectOption('label[title="Sample site"] select', t);
  await sleep(250);
  const info = await page.evaluate(() => {
    const pv = document.querySelector('.pv');
    const marks = [...pv.querySelectorAll('svg path, svg circle, .cell, .seg-fill')];
    const charted = marks.filter((m) => /--c-(cat|seq|div)-/.test(m.getAttribute('style') ?? '') || getComputedStyle(m).fill.startsWith('oklch') || getComputedStyle(m).backgroundColor !== 'rgba(0, 0, 0, 0)');
    // SVG marks are painted with fill, HTML cells with background — check whichever applies.
    // (lines are stroked, not filled).
    const paint = (m) =>
      m instanceof SVGElement
        ? getComputedStyle(m)[/stroke:/.test(m.getAttribute('style') ?? '') ? 'stroke' : 'fill']
        : getComputedStyle(m).backgroundColor;
    const unresolved = marks.filter(
      (m) => /var\(--c-(cat|seq|div)-/.test(m.getAttribute('style') ?? '') && ['rgb(0, 0, 0)', 'rgba(0, 0, 0, 0)', 'none'].includes(paint(m)),
    );
    return {
      marks: marks.length,
      charted: charted.length,
      unresolved: unresolved.length,
      ...(unresolved.length ? { which: unresolved.slice(0, 3).map((m) => `${m.tagName}.${m.getAttribute('class') ?? ''} ${m.getAttribute('style')} → ${paint(m)}`) } : {}),
    };
  });
  check(`${t}: chart marks painted with chart tokens`, info.marks > 10 && info.unresolved === 0, JSON.stringify(info));
}
await page.selectOption('label[title="Sample site"] select', 'product');

// ---------- balance ----------
const bal = await page.locator('section[aria-labelledby=h-balance] .legend li').allTextContents();
check('balance shows coverage', bal.length >= 4, bal.join(' | '));

// ---------- library ----------
await page.locator('.desk button', { hasText: 'Library' }).click();
check('library opens', await page.locator('dialog[aria-labelledby=library-title]').isVisible());
const lBefore = await hashParam(page, 'l');
await page.locator('dialog[aria-labelledby=library-title] .card').nth(5).click();
await sleep(150);
check('picking a preset applies it and closes', (await hashParam(page, 'l')) !== lBefore && !(await page.locator('dialog[aria-labelledby=library-title]').isVisible()));
// styles: palette + type + shape in one click
{
  const lib = page.locator('dialog[aria-labelledby=library-title]');
  await page.locator('.desk button', { hasText: 'Library' }).click();
  await lib.locator('[role=radio]', { hasText: 'Styles' }).click();
  const before = await page.evaluate(() => location.hash);
  check('styles: 12 whole looks', (await lib.locator('.card').count()) === 12);
  await page.waitForFunction(() => document.querySelectorAll('style[data-font-name^="cm-aa-"]').length >= 6, null, { timeout: 10000 }).catch(() => {});
  check('styles: cards draw "Aa" in their heading font', (await page.locator('style[data-font-name^="cm-aa-"]').count()) >= 6);
  await page.screenshot({ path: `${OUT}/library-styles.png` });
  await lib.locator('.card', { hasText: 'Brutalist' }).click();
  await sleep(200);
  check('styles: applying sets palette, type and shape', (await hashParam(page, 'sh')) === '0.0.105.hard.2' && (await hashParam(page, 'f'))?.startsWith('unbounded.archivo.') && (await hashParam(page, 'l'))?.includes('ff4f00') && (await hashParam(page, 'mo')) === '100.linear');
  check('styles: closes the library', !(await lib.isVisible()));
  await page.locator('header.top button.copy').click();
  await sleep(200);
  const styled = await page.evaluate(() => navigator.clipboard.readText());
  check('styles: prompt names the style and its feel', styled.startsWith('# Design system: Brutalist') && styled.includes('hard offset shadows'), styled.split('\n')[0]);
  await page.mouse.click(500, 500);
  await page.keyboard.press('Control+z');
  check('styles: one undo reverts the whole look', (await page.evaluate(() => location.hash)) === before);
}
await page.locator('.desk button', { hasText: 'Library' }).click();
await page.locator('dialog[aria-labelledby=library-title] [role=radio]', { hasText: 'Your palettes' }).click();
const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('carmine:saved') ?? '[]'));
const savedBefore = (await stored()).length;
await page.fill('#save-name', 'E2E test palette');
await page.locator('dialog[aria-labelledby=library-title] button[type=submit]').click();
await sleep(300);
check('save adds to Your palettes', (await page.locator('dialog .saved').count()) === savedBefore + 1);
const mine = await stored();
check('saved to this browser', mine[0]?.name === 'E2E test palette' && mine[0].light && mine[0].dark);
await page.locator('dialog .saved .remove').first().click();
check('remove shows undo toast', await page.locator('.toast', { hasText: 'Removed' }).isVisible());
await page.locator('.toast button', { hasText: 'Undo' }).click();
check('undo brings it back', (await page.locator('dialog .saved').count()) === savedBefore + 1 && (await stored()).length === savedBefore + 1);
await page.locator('dialog .saved .remove').first().click();
check('remove persists', (await stored()).length === savedBefore);
await page.reload({ waitUntil: 'networkidle' });
check('saved list survives reload', (await stored()).length === savedBefore);
await page.keyboard.press('Escape');

// ---------- type ----------
{
  const type = page.locator('.desk .type');
  const row = (label) => type.locator('label.row', { hasText: label }).locator('select');
  const pvStyle = (sel, prop) => page.evaluate(([sel, prop]) => getComputedStyle(document.querySelector(sel))[prop], [sel, prop]);
  await page.selectOption('label[title="Sample site"] select', 'product');
  const reset = type.locator('button[title="Reset type"]');
  if (await reset.isEnabled()) await reset.click();
  check('type: default leaves the hash alone', (await hashParam(page, 'f')) === null && (await hashParam(page, 'ty')) === null);
  check('type: default body is 15px', (await pvStyle('.pv', 'fontSize')) === '15px');

  await row('Pairing').selectOption('editorial');
  await sleep(150);
  check('type: pairing goes into the hash', (await hashParam(page, 'f')) === 'playfair-display.source-serif-4.ibm-plex-mono', await hashParam(page, 'f'));
  check('type: headings use the display family', (await pvStyle('.pv h1', 'fontFamily')).includes('Playfair Display'));
  check('type: body uses the body family', (await pvStyle('.pv', 'fontFamily')).includes('Source Serif 4'));
  check('type: font stylesheet requested', (await page.locator('style[data-font="playfair-display"]').count()) === 1);
  await page.evaluate(() => document.fonts.ready);
  check('type: display font actually loads', await page.evaluate(() => document.fonts.check('600 32px "Playfair Display"')));

  // font picker: full catalogue, search, categories, keyboard
  const picker = (label) => type.locator('.picker', { hasText: label });
  await picker('Headings').locator('button.current').click();
  const pop = picker('Headings').locator('.pop');
  const optionCount = () => pop.locator('[role=option]').count();
  const total = await optionCount();
  check('type: picker lists the whole catalogue', total > 1000, String(total));
  check('type: picker opens on the current family', (await pop.locator('[role=option][aria-selected=true]').textContent()).includes('Playfair Display'));
  await page.waitForFunction(() => document.querySelectorAll('style[data-font-name]').length > 3, null, { timeout: 10000 }).catch(() => {});
  check('type: visible rows load their name glyphs', (await page.locator('style[data-font-name]').count()) > 3);
  await pop.locator('input').pressSequentially('bebas', { delay: 40 });
  await sleep(150);
  check('type: search narrows the list', (await optionCount()) < 5 && (await pop.locator('[role=option]').first().textContent()).includes('Bebas Neue'));
  await pop.locator('input').fill('zzzz-nothing');
  await sleep(100);
  check('type: no match says so', (await pop.locator('.none').count()) === 1);
  await pop.locator('input').fill('');
  await pop.locator('.cats button', { hasText: 'Hand' }).click();
  const hand = await optionCount();
  check('type: category filter', hand > 50 && hand < total, String(hand));
  await pop.locator('.cats button', { hasText: 'All' }).click();
  await pop.locator('input').pressSequentially('bebas neue', { delay: 30 });
  await sleep(100);
  await page.keyboard.press('Enter');
  await sleep(150);
  check('type: Enter picks the highlighted family', (await hashParam(page, 'f')) === 'bebas-neue.source-serif-4.ibm-plex-mono', await hashParam(page, 'f'));
  check('type: picker closes after picking', (await picker('Headings').locator('.pop').count()) === 0);
  check('type: custom mix shows as Custom', (await row('Pairing').inputValue()) === '');
  check('type: one-weight family disables Weight', await type.locator('.slider', { hasText: 'Weight' }).locator('input').isDisabled());
  const ideas = type.locator('.ideas button');
  check('type: heading suggests body fonts', (await ideas.count()) === 4, String(await ideas.count()));
  const idea = (await ideas.nth(1).textContent()).trim();
  await ideas.nth(1).click();
  await sleep(150);
  check('type: a suggestion sets the body', (await picker('Body').locator('button.current').textContent()).includes(idea) && (await ideas.nth(1).getAttribute('aria-pressed')) === 'true', idea);
  await page.keyboard.press('Control+z');
  check('type: 52 curated pairings', (await row('Pairing').locator('option:not([disabled])').count()) === 52);
  await picker('Body').locator('button.current').click();
  await picker('Body').locator('input').pressSequentially('poppins', { delay: 30 });
  await sleep(100);
  check('type: Latin-first fonts of other scripts are in (Poppins)', (await picker('Body').locator('[role=option]').first().textContent()).includes('Poppins'));
  await page.keyboard.press('Escape');
  await picker('Body').locator('button.current').click();
  await picker('Body').locator('input').pressSequentially('lora', { delay: 30 });
  await sleep(100);
  await page.keyboard.press('Escape');
  check('type: Escape closes without picking', (await picker('Body').locator('.pop').count()) === 0 && (await hashParam(page, 'f')).includes('source-serif-4'));
  await page.mouse.click(500, 500);
  await page.keyboard.press('Control+z');
  check('type: undo restores the family', (await hashParam(page, 'f')) === 'playfair-display.source-serif-4.ibm-plex-mono');

  // sliders: type-and-wait like a person would
  const size = type.locator('.slider', { hasText: 'Size' }).locator('input');
  await size.focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
  await sleep(200);
  check('type: Size slider scales body text', (await pvStyle('.pv', 'fontSize')) === '18px', await pvStyle('.pv', 'fontSize'));
  check('type: Size readout follows', (await type.locator('.slider', { hasText: 'Size' }).locator('output').textContent()) === '18px');
  const h1Before = parseFloat(await pvStyle('.pv h1', 'fontSize'));
  await row('Scale').selectOption('1.5');
  await sleep(150);
  const h1After = parseFloat(await pvStyle('.pv h1', 'fontSize'));
  check('type: bigger ratio grows headings', h1After > h1Before * 1.1, `${h1Before} → ${h1After}`);
  check('type: scale goes into the hash', (await hashParam(page, 'ty'))?.startsWith('18.1500.'));
  const leading = type.locator('.slider', { hasText: 'Leading' }).locator('input');
  await leading.focus();
  await page.keyboard.press('ArrowRight');
  await sleep(150);
  check('type: Leading slider changes body line height', parseFloat(await pvStyle('.pv', 'lineHeight')) / 18 > 1.62);
  await page.screenshot({ path: `${OUT}/type-editorial.png` });

  // checks
  const checks = type.locator('.checks li');
  const grade = async (label) => (await checks.filter({ hasText: label }).getAttribute('class')).split(' ')[0];
  check('type checks: six rows', (await checks.count()) === 6);
  check('type checks: hero flags a 1.5 scale at 18px', (await grade('Hero on phones')) === 'fail');
  await page.waitForFunction(() => /KB/.test(document.querySelector('.checks [data-check=weight] output')?.textContent ?? ''), null, { timeout: 8000 }).catch(() => {});
  check('type checks: font download measured', /\d+ KB/.test(await type.locator('.checks [data-check=weight] output').textContent()), await type.locator('.checks [data-check=weight] output').textContent());
  await row('Scale').selectOption('1.2');
  await sleep(100);
  check('type checks: a gentler scale passes the hero check', (await grade('Hero on phones')) === 'pass');
  await picker('Body').locator('button.current').click();
  await picker('Body').locator('input').pressSequentially('oswald', { delay: 30 });
  await sleep(100);
  await page.keyboard.press('Enter');
  await sleep(100);
  check('type checks: a headline cut as body is flagged', (await grade('Body face')) === 'warn');
  await page.locator('header.top button.copy').click();
  await sleep(200);
  const watched = await page.evaluate(() => navigator.clipboard.readText());
  check('type checks: prompt carries the warning', watched.includes('Watch:') && watched.includes('Body face (headline cut, borderline)'));
  await page.mouse.click(500, 500);
  await page.keyboard.press('Control+z');
  await page.keyboard.press('Control+z');

  // links made before the full catalogue still resolve
  const legacy = await ctx.newPage();
  await legacy.goto(BASE + '/#f=jakarta.source-serif.plex-mono', { waitUntil: 'networkidle' });
  check('type: legacy font ids still resolve', (await legacy.evaluate(() => new URLSearchParams(location.hash.slice(1)).get('f'))) === 'plus-jakarta-sans.source-serif-4.ibm-plex-mono');
  await legacy.close();

  // share link round trip
  const hash = await page.evaluate(() => location.hash);
  const p2 = await ctx.newPage();
  await p2.goto(BASE + '/' + hash, { waitUntil: 'networkidle' });
  check('type: share link restores fonts and scale', (await p2.evaluate(() => getComputedStyle(document.querySelector('.pv')).fontSize)) === '18px' && (await p2.evaluate(() => getComputedStyle(document.querySelector('.pv h1')).fontFamily)).includes('Playfair'));
  await p2.close();

  // mix + lock
  const f0 = await hashParam(page, 'f');
  await mixBtn.click();
  check('type: Mix changes the pairing', (await hashParam(page, 'f')) !== f0);
  const f1 = await hashParam(page, 'f');
  await typeLock.click();
  await mixBtn.click();
  check('type: locked type survives Mix', (await hashParam(page, 'f')) === f1);
  await typeLock.click();

  // exports carry the type
  await page.locator('header.top button.copy').click();
  await sleep(200);
  const brief = await page.evaluate(() => navigator.clipboard.readText());
  check('type: prompt names the fonts and the link', brief.includes('## Typography') && brief.includes('fonts.googleapis.com/css2?family='));
  await reset.click();
  check('type: reset clears the hash', (await hashParam(page, 'f')) === null && (await hashParam(page, 'ty')) === null);
}

// ---------- shape ----------
{
  const shape = page.locator('.desk .shape');
  const css = (sel, prop) => page.evaluate(([sel, prop]) => getComputedStyle(document.querySelector(sel))[prop], [sel, prop]);
  await page.selectOption('label[title="Sample site"] select', 'product');
  const reset = shape.locator('button[title="Reset shape"]');
  if (await reset.isEnabled()) await reset.click();
  check('shape: default leaves the hash alone', (await hashParam(page, 'sh')) === null);
  check('shape: default button radius is 8px', (await css('.pv .pbtn', 'borderTopLeftRadius')) === '8px');

  await shape.locator('label.row select').selectOption('brutalist');
  await sleep(150);
  check('shape: preset goes into the hash', (await hashParam(page, 'sh')) === '0.0.105.hard.2', await hashParam(page, 'sh'));
  check('shape: square corners', (await css('.pv .pbtn', 'borderTopLeftRadius')) === '0px');
  check('shape: hard shadow on cards', await page.evaluate(() => [...document.querySelectorAll('.pv *')].some((el) => getComputedStyle(el).boxShadow.includes('4px 4px 0px'))));
  check('shape: 2px box borders', await page.evaluate(() => [...document.querySelectorAll('.pv .pbtn')].some((el) => getComputedStyle(el).borderTopWidth === '2px')));

  await shape.locator('label.check input').check();
  await sleep(100);
  check('shape: pill controls', parseFloat(await css('.pv .pbtn', 'borderTopLeftRadius')) >= 20);
  check('shape: preset shows Custom', (await shape.locator('label.row select').inputValue()) === '');

  // sliders: keyboard, like a person would
  const h0 = parseFloat(await css('.pv .pbtn', 'height'));
  const density = shape.locator('.slider', { hasText: 'Density' }).locator('input');
  await density.focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight');
  await sleep(150);
  check('shape: density grows controls', parseFloat(await css('.pv .pbtn', 'height')) > h0, `${h0} → ${await css('.pv .pbtn', 'height')}`);
  check('shape: density readout', (await shape.locator('.slider', { hasText: 'Density' }).locator('output').textContent()) === '125%');
  const radius = shape.locator('.slider', { hasText: 'Radius' }).locator('input');
  await radius.focus();
  for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowRight');
  await sleep(100);
  check('shape: radius slider', (await shape.locator('.slider', { hasText: 'Radius' }).locator('output').textContent()) === '10px');
  await page.mouse.click(500, 500); // Ctrl+Z inside an input is left to the input
  await page.keyboard.press('Control+z');
  check('shape: undo steps back one nudge', (await shape.locator('.slider', { hasText: 'Radius' }).locator('output').textContent()) === '9px');

  // the roomiest setting must not break any template at desktop width
  for (const t of templates) {
    await page.selectOption('label[title="Sample site"] select', t);
    await sleep(120);
    const o = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    if (o) check(`shape: ${t} fits at 125% density`, false);
  }
  check('shape: every template fits at 125% density', true);
  await page.selectOption('label[title="Sample site"] select', 'product');
  await page.screenshot({ path: `${OUT}/shape-brutalist-pill.png` });

  const link = await page.evaluate(() => location.hash);
  const p2 = await ctx.newPage();
  await p2.goto(BASE + '/' + link, { waitUntil: 'networkidle' });
  check('shape: share link restores the shape', parseFloat(await p2.evaluate(() => getComputedStyle(document.querySelector('.pv .pbtn')).borderTopLeftRadius)) >= 20);
  await p2.close();

  const sh0 = await hashParam(page, 'sh');
  await mixBtn.click();
  check('shape: Mix changes the shape', (await hashParam(page, 'sh')) !== sh0);
  const sh1 = await hashParam(page, 'sh');
  await shapeLock.click();
  await mixBtn.click();
  check('shape: locked shape survives Mix', (await hashParam(page, 'sh')) === sh1);
  await shapeLock.click();

  await page.locator('header.top button.copy').click();
  await sleep(200);
  check('shape: prompt has a Shape section', (await page.evaluate(() => navigator.clipboard.readText())).includes('## Shape'));
  await reset.click();
  check('shape: reset clears the hash', (await hashParam(page, 'sh')) === null);
}

// ---------- motion ----------
{
  const motion = page.locator('.desk .motion');
  const css = (sel, prop) => page.evaluate(([sel, prop]) => getComputedStyle(document.querySelector(sel))[prop], [sel, prop]);
  await page.selectOption('label[title="Sample site"] select', 'product');
  const reset = motion.locator('button[title="Reset motion"]');
  if (await reset.isEnabled()) await reset.click();
  check('motion: default leaves the hash alone', (await hashParam(page, 'mo')) === null);
  check('motion: default button transition is 120ms', (await css('.pv .pbtn', 'transitionDuration')).startsWith('0.12s'), await css('.pv .pbtn', 'transitionDuration'));

  await motion.locator('label.row', { hasText: 'Preset' }).locator('select').selectOption('calm');
  await sleep(150);
  check('motion: preset goes into the hash', (await hashParam(page, 'mo')) === '320.gentle', await hashParam(page, 'mo'));
  check('motion: preview transitions follow', (await css('.pv .pbtn', 'transitionDuration')).startsWith('0.192s') && (await css('.pv .pbtn', 'transitionTimingFunction')).includes('0.4, 0, 0.2, 1'));
  check('motion: specimen plays on change', (await motion.locator('.specimen.on').count()) === 1);

  await motion.locator('label.row', { hasText: 'Easing' }).locator('select').selectOption('bouncy');
  await sleep(100);
  check('motion: easing select', (await hashParam(page, 'mo')) === '320.bouncy');
  check('motion: preset shows Custom', (await motion.locator('label.row', { hasText: 'Preset' }).locator('select').inputValue()) === '');

  const dur = motion.locator('.slider input');
  await dur.focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowLeft');
  await sleep(100);
  check('motion: duration slider and readout', (await motion.locator('.slider output').textContent()) === '174 / 290 / 464 ms', await motion.locator('.slider output').textContent());
  await page.mouse.click(500, 500);
  await page.keyboard.press('Control+z');
  check('motion: undo steps back one nudge', (await hashParam(page, 'mo')) === '300.bouncy', await hashParam(page, 'mo'));

  await motion.locator('label.row', { hasText: 'Preset' }).locator('select').selectOption('still');
  await sleep(100);
  check('motion: still reads as Still', (await motion.locator('.slider output').textContent()) === 'Still');
  check('motion: still stops preview transitions', (await css('.pv .pbtn', 'transitionDuration')).startsWith('0s'));

  await page.locator('header.top button.copy').click();
  await sleep(200);
  const brief = await page.evaluate(() => navigator.clipboard.readText());
  check('motion: prompt has a Motion section', brief.includes('## Motion') && brief.includes('No motion'));

  const lock = page.locator('.desk .motion .head button[aria-pressed]');
  await lock.click();
  const mo0 = await hashParam(page, 'mo');
  await mixBtn.click();
  check('motion: locked motion survives Mix', (await hashParam(page, 'mo')) === mo0);
  await lock.click();
  await mixBtn.click();
  check('motion: Mix changes motion, never to still', (await hashParam(page, 'mo')) !== mo0 && !(await hashParam(page, 'mo'))?.startsWith('0.'));
  if (await reset.isEnabled()) await reset.click();
  check('motion: reset clears the hash', (await hashParam(page, 'mo')) === null);

  const shared = await ctx.newPage();
  await shared.goto(BASE + '/#mo=260.bouncy', { waitUntil: 'networkidle' });
  check('motion: link restores motion', (await shared.locator('.desk .motion label.row', { hasText: 'Preset' }).locator('select').inputValue()) === 'bouncy');
  await shared.close();
}

// ---------- compare ----------
{
  const toggle = page.locator('header.top .compare-toggle');
  await page.selectOption('label[title="Sample site"] select', 'product');
  const before = await page.evaluate(() => location.hash);
  await toggle.click();
  check('compare: two pages side by side', (await page.locator('.compare .side .pv').count()) === 2);
  check('compare: toggle shows pressed', (await toggle.getAttribute('aria-pressed')) === 'true');
  const boxes = await page.locator('.compare .side').evaluateAll((els) => els.map((e) => e.getBoundingClientRect()));
  check('compare: halves sit side by side', boxes[0].right <= boxes[1].left + 3 && Math.abs(boxes[0].width - boxes[1].width) < 4);
  check('compare: pinned side is inert', (await page.locator('.compare .side').first().getAttribute('inert')) !== null);
  const bgOf = (i) => page.locator('.compare .side .pv').nth(i).evaluate((e) => getComputedStyle(e).getPropertyValue('--c-bg'));
  const fontOf = (i) => page.locator('.compare .side .pv').nth(i).evaluate((e) => getComputedStyle(e).getPropertyValue('--pv-body'));
  check('compare: both start identical', (await bgOf(0)) === (await bgOf(1)));

  await mixBtn.click();
  await sleep(200);
  const a = { bg: await bgOf(0), font: await fontOf(0) };
  const b = { bg: await bgOf(1), font: await fontOf(1) };
  check('compare: editing changes only B', (a.bg !== b.bg || a.font !== b.font));
  const afterMix = await page.evaluate(() => location.hash);

  await page.locator('.compare-bar button', { hasText: 'Swap' }).click();
  await sleep(150);
  check('compare: swap restores A as current', (await page.evaluate(() => location.hash)) === before);
  check('compare: swap pins the other look', (await bgOf(0)) === b.bg && (await bgOf(1)) === a.bg && (await fontOf(0)) === b.font && (await fontOf(1)) === a.font, JSON.stringify({ a, b, now: [await bgOf(0), await bgOf(1), await fontOf(0), await fontOf(1)] }));
  await page.mouse.click(500, 500);
  await page.keyboard.press('Control+z');
  check('compare: swap is one undo step', (await page.evaluate(() => location.hash)) === afterMix);

  await page.keyboard.press('s');
  check('compare: split view ends compare', (await page.locator('.compare').count()) === 0 && (await hashParam(page, 'v')) === 'split');
  await page.keyboard.press('s');
  await page.keyboard.press('c');
  check('compare: C toggles it', (await page.locator('.compare').count()) === 1);

  await page.selectOption('label[title="Screen size"] select', 'phone');
  await sleep(200);
  const frame = await page.locator('.frame').evaluate((e) => e.style.width);
  check('compare: device frames double up', frame === '782px', frame);
  await page.selectOption('label[title="Screen size"] select', 'fit');
  await page.screenshot({ path: `${OUT}/compare.png` });

  await page.locator('.compare-bar button', { hasText: 'Done' }).click();
  check('compare: done returns to one page', (await page.locator('.compare').count()) === 0 && (await page.locator('.pv').count()) === 1);
  await page.mouse.click(500, 500);
  await page.keyboard.press('Control+z');
}

// ---------- palette from an image ----------
{
  const block = (w, h, background) => sharp({ create: { width: w, height: h, channels: 3, background } }).png().toBuffer();
  const logo = await sharp({ create: { width: 160, height: 100, channels: 3, background: '#f4efe6' } })
    .composite([
      { input: await block(80, 50, '#0f766e'), left: 10, top: 10 },
      { input: await block(30, 20, '#f97316'), left: 110, top: 65 },
    ])
    .png()
    .toBuffer();
  const rgb = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const five = async () => {
    const l = await hashParam(page, 'l');
    return { text: l.slice(0, 6), background: l.slice(6, 12), primary: l.slice(12, 18), accent: l.slice(24, 30) };
  };
  const before = await hashParam(page, 'l');
  await page.locator('header.top .from-image input[type=file]').setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: logo });
  await page.waitForFunction((b) => new URLSearchParams(location.hash.slice(1)).get('l') !== b, before, { timeout: 5000 }).catch(() => {});
  const got = await five();
  const [pr, pg, pb] = rgb(got.primary);
  const [ar, , ab] = rgb(got.accent);
  check('image: light canvas becomes the background', rgb(got.background).every((v) => v > 225), got.background);
  check('image: the biggest colour becomes primary (teal)', pg > pr && pb > pr, got.primary);
  check('image: the contrasting colour becomes accent (orange)', ar > ab, got.accent);
  check('image: toast names the file', (await page.locator('.toast', { hasText: 'logo.png' }).count()) === 1);
  await page.locator('.toast button', { hasText: 'Undo' }).click();
  check('image: undo from the toast', (await hashParam(page, 'l')) === before);

  // drag and drop a dark picture anywhere
  const night = await sharp({ create: { width: 120, height: 120, channels: 3, background: '#111827' } })
    .composite([{ input: await block(50, 50, '#38bdf8'), left: 20, top: 20 }])
    .png()
    .toBuffer();
  const dt = await page.evaluateHandle((bytes) => {
    const d = new DataTransfer();
    d.items.add(new File([new Uint8Array(bytes)], 'night.png', { type: 'image/png' }));
    return d;
  }, [...night]);
  await page.dispatchEvent('main', 'dragover', { dataTransfer: dt });
  check('image: dragging a file shows the drop target', (await page.locator('.drop').count()) === 1);
  await page.dispatchEvent('main', 'drop', { dataTransfer: dt });
  await page.waitForFunction((b) => new URLSearchParams(location.hash.slice(1)).get('l') !== b, before, { timeout: 5000 }).catch(() => {});
  const dark = (await hashParam(page, 'd')).slice(6, 12);
  check('image: a dark picture fills the dark scheme', rgb(dark).every((v) => v < 50), dark);
  check('image: toast names the dropped file', (await page.locator('.toast', { hasText: 'night.png' }).count()) === 1);
  check('image: drop target clears', (await page.locator('.drop').count()) === 0);
  await page.mouse.click(500, 500);
  await page.keyboard.press('Control+z');
}

// ---------- prompt / export ----------
await page.locator('header.top button.copy').click();
await sleep(200);
const clip1 = await page.evaluate(() => navigator.clipboard.readText());
check('Prompt copies markdown brief', clip1.startsWith('# Design system') && clip1.includes('## Typography') && clip1.includes('--c-primary-solid'), clip1.slice(0, 40));
await page.locator('header.top button', { hasText: 'Export' }).click();
const dlg = page.locator('dialog[aria-labelledby=export-title]');
check('export opens', await dlg.isVisible());
for (const [label, needles] of [
  ['AI prompt', ['# Design system', '## Typography', '## Charts', 'Categorical (series 1 → 8)', '--c-selected-fg', 'focus-visible']],
  ['CSS', [':root {', '--font-display:', '--text-4xl:', '--radius-lg:', '--space-4:', '--c-cat-1:', '--c-seq-7:', '--c-div-7:', '--c-primary-pressed:', '--c-disabled-fg:', '--duration-base:']],
  ['Tailwind', ['@theme inline', '--color-cat-8: var(--c-cat-8)', '--font-display:', '--text-2xl:']],
  ['shadcn', ['--primary-foreground', '--chart-5:']],
  ['JSON', ['"$type": "color"', '"categorical"', '"fontFamily"']],
]) {
  await dlg.locator('[role=radio]', { hasText: label }).click();
  const txt = await dlg.locator('pre').textContent();
  check(`export ${label}`, needles.every((n) => txt.includes(n)));
}
check('only the five web formats', (await dlg.locator('[aria-label="Export format"] [role=radio]').count()) === 5);
const [download] = await Promise.all([page.waitForEvent('download'), dlg.locator('button', { hasText: 'Download' }).click()]);
check('download works', download.suggestedFilename() === 'carmine.tokens.json', download.suggestedFilename());
await dlg.locator('button', { hasText: 'Copy share link' }).click();
await sleep(150);
const shareLink = await page.evaluate(() => navigator.clipboard.readText());
check('share link copied, state in the query', new URL(shareLink).search === '?' + new URL(page.url()).hash.slice(1), shareLink);
await page.keyboard.press('Escape');

// ---------- share link restores state ----------
const url = page.url();
const p2 = await ctx.newPage();
await p2.goto(url, { waitUntil: 'networkidle' });
check('hash link restores palette', (await p2.evaluate(() => location.hash)) === new URL(url).hash);
await p2.goto(BASE + new URL(shareLink).pathname + new URL(shareLink).search, { waitUntil: 'networkidle' });
check('query link restores palette and moves it to the hash', (await p2.evaluate(() => location.search)) === '' && (await p2.evaluate(() => location.hash)) === new URL(url).hash);
check('page carries a preview image', (await p2.locator('meta[property="og:image"]').getAttribute('content'))?.includes('/api/og'));
if (!BASE.includes('localhost')) {
  // On the real host the middleware names the look and points the image at it.
  const html = await (await fetch(BASE + new URL(shareLink).search)).text();
  check('share page: og:image carries the look', html.includes('/api/og?') && html.includes(`l=${new URL(url).hash.match(/l=([0-9a-f]+)/)[1]}`));
  const img = await fetch(BASE + '/api/og' + new URL(shareLink).search);
  const buf = Buffer.from(await img.arrayBuffer());
  check('share image: 1200×630 PNG', img.headers.get('content-type') === 'image/png' && buf.readUInt32BE(16) === 1200 && buf.readUInt32BE(20) === 630, `${img.status} ${img.headers.get('content-type')}`);
}
await p2.close();

// ---------- hide desk ----------
await page.locator('.desk button.hide').click();
check('desk hides to slim strip', (await page.locator('.mini').count()) === 1);
const pvW = await page.evaluate(() => document.querySelector('.pv').getBoundingClientRect().width);
check('preview gets the width', pvW > 1300, `${pvW}px`);
await page.locator('.mini .drop').nth(4).click();
check('strip drop reopens desk on that chip', (await page.locator('.desk .chip[aria-label="Accent pigment"].open').count()) === 1);
await page.mouse.click(300, 600);
await page.keyboard.press('p');
check('P hides desk', (await page.locator('.mini').count()) === 1);
await page.reload({ waitUntil: 'networkidle' });
check('hidden desk persists after reload', (await page.locator('.mini').count()) === 1);
await page.keyboard.press('p');


// ---------- intermediate window widths ----------
for (const w of [1024, 1280, 1366]) {
  const c = await browser.newContext({ viewport: { width: w, height: 800 } });
  const pg = await c.newPage();
  await pg.goto(BASE + '/', { waitUntil: 'networkidle' });
  const info = await pg.evaluate(() => {
    const top = document.querySelector('header.top');
    const overflowing = [...top.querySelectorAll('button, select, a')].some((el) => el.getBoundingClientRect().right > innerWidth + 1);
    return { h: top.getBoundingClientRect().height, overflowing, page: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  check(`window ${w}px: top bar fits`, info.h <= 60 && !info.overflowing && !info.page, JSON.stringify(info));
  await pg.screenshot({ path: `${OUT}/win-${w}.png` });
  await c.close();
}

// ---------- mobile ----------
const m = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const mp = await m.newPage();
mp.on('pageerror', (e) => errors.push('mobile pageerror: ' + e.message));
await mp.goto(BASE + '/', { waitUntil: 'networkidle' });
const mo = await mp.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
check('mobile: no horizontal scroll', !mo);
await mp.screenshot({ path: `${OUT}/mobile-home.png` });
await mp.locator('.sheet-toggle').tap();
await sleep(400);
check('mobile: pigments sheet opens', await mp.locator('.rail.open .desk').isVisible());
await mp.screenshot({ path: `${OUT}/mobile-sheet.png` });
await mp.locator('.sheet-toggle').tap();
await sleep(400);
for (const t of ['banking', 'docs', 'shop', 'magazine', 'slides', 'bi', 'report']) {
  await mp.selectOption('label[title="Sample site"] select', t);
  await sleep(200);
  const o = await mp.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  check(`mobile: ${t} fits`, !o);
}
await mp.screenshot({ path: `${OUT}/mobile-magazine.png`, fullPage: false });
await m.close();

// Before the probes below: a static host answers /api/saved with a 404, which the browser logs.
check('no console errors', errors.length === 0, errors.slice(0, 5).join(' || '));
const statics = await page.evaluate(async () => ({
  manifest: (await fetch('/manifest.webmanifest')).status,
  icon: (await fetch('/icons/icon-192.png')).status,
  noApi: (await fetch('/api/saved')).headers.get('content-type')?.includes('json') !== true,
}));
check('static assets served, no API needed', statics.manifest === 200 && statics.icon === 200 && statics.noApi, JSON.stringify(statics));
await browser.close();

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
if (failed.length) {
  console.log('FAILED:');
  for (const f of failed) console.log(' -', f.name, f.detail);
  process.exit(1);
}
