// Measures the taste of power-user mode on the root page (sparky/taste.js) and the way back from /404?teach, in headless Chromium.
//   PLAYWRIGHT=/a/folder/node_modules node scripts/check-taste.mjs
// Playwright is not part of this repository: point PLAYWRIGHT at a node_modules that has playwright-core and its browser.
// Exit 1 if a point of the figure ever reaches a relative luminance of 0.1, or changes by 0.1 (a flash, WCAG 2.3.1, needs
// that much); if Escape or the end leaves anything behind; if anything moves under reduced motion; or if a way back leads wrong.
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(join(process.env.PLAYWRIGHT || process.cwd(), 'x.js'))('playwright-core');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
const server = createServer((q, a) => {
    const path = normalize(decodeURIComponent(q.url.split('?')[0])).replace(/\/$/, '/index.html');
    if (path.startsWith('/resume/')) { a.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html><title>there</title><body style="height:3000px"><a href="/404?teach&from=/resume/pages/about.html">Lost?</a>'); return; }
    const file = [join(root, path), join(root, path + '.html')].find((f) => existsSync(f) && extname(f));
    if (!file) { a.writeHead(404).end(); return; }
    a.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu'] });
let bad = 0;
const say = (ok, what) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
const open = async (path, options = {}) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, ...options });
    page.on('pageerror', (e) => say(false, `${path}: script error: ${e.message}`));
    await page.goto(base + path, { waitUntil: 'load' });
    return page;
};
const left = (page) => page.evaluate(() => [document.documentElement.className, document.documentElement.getAttribute('style') || '', document.querySelectorAll('.taste-field').length, document.querySelector('main > section').getAttribute('style') || '', localStorage.length + sessionStorage.length].join('|'));
const CLEAN = '||0||0';

{ // the figure alone, over the whole arc: single points, not means
    const page = await open('');
    const reader = await browser.newPage();
    await page.evaluate(() => window.taste.enter());
    await page.addStyleTag({ content: 'body > *:not(.taste-field), body::before, body::after { display: none !important }' });
    const low = [], high = [];
    let top = 0, topAt = 0, frames = 0;
    for (let s = 0; s < 45; s += 1.5) {
        await page.evaluate((s) => { window.taste.at = s; }, s);
        for (let k = 0; k < 4; k++) {
            const png = (await page.screenshot()).toString('base64');
            const l = await reader.evaluate(async (png) => {
                const i = new Image(); i.src = 'data:image/png;base64,' + png; await i.decode();
                const c = new OffscreenCanvas(i.width, i.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0);
                const d = x.getImageData(0, 0, i.width, i.height).data, lin = (v) => (v /= 255, v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), out = [];
                for (let y = 0; y < i.height; y += 4) for (let z = 0; z < i.width; z += 4) { const k = (y * i.width + z) * 4; out.push(0.2126 * lin(d[k]) + 0.7152 * lin(d[k + 1]) + 0.0722 * lin(d[k + 2])); }
                return out;
            }, png);
            frames++;
            l.forEach((v, i) => { low[i] = Math.min(low[i] ?? 1, v); high[i] = Math.max(high[i] ?? 0, v); if (v > top) { top = v; topAt = s; } });
        }
    }
    const change = Math.max(...low.map((v, i) => high[i] - v).filter(Number.isFinite));
    say(top < 0.1, `figure: brightest point ${top.toFixed(3)} (at ${topAt} s), ${frames} frames; limit 0.1`);
    say(change < 0.1, `figure: largest change at any point ${change.toFixed(3)}; limit 0.1`);
    await page.close();
}
{ // catching Sparky with the pointer, and out again
    const page = await open('');
    const cta = await page.locator('.cta').boundingBox();
    await page.mouse.move(cta.x + cta.width / 2, cta.y + cta.height / 2);
    await page.waitForTimeout(500);
    const s = await page.locator('.sparky').boundingBox();
    await page.mouse.click(s.x + s.width / 2, s.y + 16);
    say(await page.evaluate(() => window.taste.at !== null), 'a click on Sparky begins it');
    await page.evaluate(() => { window.taste.at = 20; });
    const sway = () => page.evaluate(() => document.querySelector('main > section').style.translate);
    await page.waitForTimeout(3500);
    const lay = await sway();
    await page.waitForTimeout(700);
    say(await sway() !== lay && !/^0px( 0px)?$/.test(lay), `the panel sways while the pointer lies where it caught Sparky (${lay})`);
    for (let i = 0; i < 40; i++) { await page.mouse.move(640 + (i % 2), 450); await page.waitForTimeout(80); }
    const aim = (await sway()).split(' ').map(parseFloat);
    say(Math.hypot(...aim) < 1, `it comes to rest while the pointer moves in it (${aim})`);
    await page.mouse.move(5, 5);
    await page.waitForTimeout(1200);
    say(await page.evaluate(() => document.querySelector('.taste-bar button').getBoundingClientRect().bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth), 'at the height the way out is in sight, and nothing runs off sideways');
    say(await page.evaluate(() => parseFloat(document.querySelector('main > section').style.rotate) !== 0), 'the page moves');
    await page.keyboard.press('Escape');
    say(await left(page) === CLEAN, `Escape leaves nothing behind (${await left(page)})`);
    await page.locator('.sparky').focus();
    await page.keyboard.press('Enter');
    await page.evaluate(() => { window.taste.at = 44; });
    await page.waitForTimeout(1800);
    say(await left(page) === CLEAN && await page.evaluate(() => !document.querySelector('.taste-bar a').hidden), 'it ends by itself and points the way on');
    await page.close();
    const calm = await open('', { reducedMotion: 'reduce' });
    await calm.locator('.sparky').click({ position: { x: 38, y: 8 } });
    await calm.waitForTimeout(200);
const held = () => calm.evaluate(() => [window.taste.at, document.querySelector('main > section').getAttribute('style') || '', document.querySelector('.taste-bar p').textContent].join('|'));
    const one = await held(); await calm.waitForTimeout(1500);
    say(one.startsWith('0||') && one.includes('less motion') && one === await held(), 'reduced motion: one still picture, and it says why');
    await calm.keyboard.press('Escape');
    say(await left(calm) === CLEAN, 'reduced motion: Escape leaves nothing behind');
    await calm.close();
}
{ // the way back from the teaching page
    const back = async (query) => { const p = await open('404?teach' + query); const h = await p.evaluate(() => [...document.querySelectorAll('a[data-path]')].map((a) => a.href)); await p.close(); return [...new Set(h)].join(); };
    say(await back('') === 'https://drasticstatic.github.io/', 'teach: with no page named, back is the root');
    say(await back('&from=%2Fresume%2Fpages%2Fabout.html%23the-name') === base + 'resume/pages/about.html#the-name', 'teach: back is the page that was left');
    for (const evil of ['//example.com/', '/%5Cexample.com', 'https://example.com/', 'javascript:alert(1)']) say(await back('&from=' + evil) === 'https://drasticstatic.github.io/', `teach: ${evil} is not followed`);
    const p = await open('resume/pages/about.html');
    await p.evaluate(() => scrollTo(0, 900));
    await p.evaluate(() => document.querySelector('a').click());
    await p.waitForURL('**/404?teach**');
    await p.locator('a[data-path]').first().click();
    await p.waitForURL('**/about.html');
    await p.waitForTimeout(300);
    say(await p.evaluate(() => scrollY) === 900, 'teach: the way back keeps the place on the page');
    await p.close();
}
await browser.close();
server.close();
console.log(bad ? `${bad} wrong` : 'all right');
process.exit(bad ? 1 : 0);
