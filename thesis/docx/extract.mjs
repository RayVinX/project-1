// Walks thesis.html (written by build.mjs) and dumps a block list + figure/equation PNGs
// into out/docx/ for make_docx.cjs.
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright/index.js');

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'out', 'docx');
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 720, height: 1000 }, deviceScaleFactor: 3 });
await page.goto(pathToFileURL(join(root, 'thesis.html')).href, { waitUntil: 'networkidle' });
await page.addStyleTag({ content: 'body{width:620px;margin:0 auto;} .eq .no{right:0}' });
await page.evaluateHandle('document.fonts.ready');

const blocks = await page.evaluate(() => {
  const out = [];
  let shot = 0;
  const runs = (el, st = {}) => {
    const r = [];
    for (const n of el.childNodes) {
      if (n.nodeType === 3) { if (n.textContent) r.push({ ...st, text: n.textContent.replace(/\s+/g, ' ') }); continue; }
      if (n.nodeType !== 1) continue;
      const tag = n.tagName.toLowerCase(), c = n.classList;
      if (tag === 'br') { r.push({ ...st, br: true }); continue; }
      const s = { ...st };
      if (tag === 'b' || tag === 'strong') s.b = true;
      if (tag === 'i') s.i = true;
      if (tag === 'sub') s.sub = true;
      if (tag === 'sup') s.sup = true;
      if (c.contains('en')) s.en = true;
      r.push(...runs(n, s));
      if (c.contains('n')) r.push({ ...st, text: ' ' });
    }
    return r;
  };
  const trim = r => {
    while (r.length && r[0].text !== undefined && !r[0].text.trim()) r.shift();
    if (r.length && r[0].text) r[0].text = r[0].text.replace(/^\s+/, '');
    while (r.length && r.at(-1).text !== undefined && !r.at(-1).text.trim()) r.pop();
    if (r.length && r.at(-1).text) r.at(-1).text = r.at(-1).text.replace(/\s+$/, '');
    return r;
  };
  const mark = el => { const id = 's' + (shot++); el.setAttribute('data-shot', id); return id; };
  const list = el => ({
    t: 'list', ordered: el.tagName === 'OL', refs: el.classList.contains('refs'),
    items: [...el.children].map(li => {
      const clone = li.cloneNode(true);
      clone.querySelectorAll(':scope > ul, :scope > ol').forEach(x => x.remove());
      const sub = li.querySelector(':scope > ul, :scope > ol');
      return { runs: trim(runs(clone)), sub: sub ? list(sub) : null };
    }),
  });
  let firstPage = true;
  const walk = el => {
    for (const n of el.children) {
      const tag = n.tagName.toLowerCase(), c = n.classList;
      if (tag === 'section') {
        if (c.contains('cover')) { out.push({ t: 'cover' }); continue; }
        if (c.contains('verse')) { out.push({ t: 'verse' }); continue; }
        if (n.id === 'toc') { out.push({ t: 'toc' }); continue; }
        if (n.id === 'lot') { out.push({ t: 'lot' }); continue; }
        if (n.id === 'body-start') out.push({ t: 'body' });
        else out.push({ t: 'pagebreak' });
        walk(n); continue;
      }
      if (c.contains('chapter-head')) {
        out.push({ t: 'chapter', num: n.querySelector('.num').textContent.trim(), title: n.querySelector('h1').textContent.trim() });
        continue;
      }
      if (tag === 'h1') { out.push({ t: 'h1', text: n.textContent.trim() }); continue; }
      if (/^h[234]$/.test(tag)) { out.push({ t: tag, runs: trim(runs(n)) }); continue; }
      if (tag === 'p') { out.push({ t: 'p', runs: trim(runs(n)), kw: c.contains('kw') }); continue; }
      if (tag === 'ul' || tag === 'ol') { out.push(list(n)); continue; }
      if (c.contains('tbl')) {
        const tb = n.querySelector('table');
        const total = tb.getBoundingClientRect().width;
        const widths = [...tb.rows[0].cells].map(x => x.getBoundingClientRect().width / total);
        out.push({
          t: 'table', caption: n.querySelector('.caption').textContent.trim(), widths,
          rows: [...tb.rows].map(r => [...r.cells].map(x => ({ th: x.tagName === 'TH', right: x.classList.contains('r'), runs: trim(runs(x)) }))),
          note: n.querySelector('.tnote')?.textContent.trim() || null,
        });
        continue;
      }
      if (c.contains('fig')) {
        const svg = n.querySelector('svg'); const b = svg.getBoundingClientRect();
        out.push({ t: 'img', id: mark(svg), w: b.width, h: b.height, caption: n.querySelector('.caption').textContent.trim() });
        continue;
      }
      if (c.contains('eq')) { const b = n.getBoundingClientRect(); out.push({ t: 'eq', id: mark(n), w: b.width, h: b.height }); continue; }
      if (c.contains('where')) { out.push({ t: 'p', runs: trim(runs(n)), small: true }); continue; }
      if (c.contains('summary')) { out.push({ t: 'rule' }); walk(n); continue; }
      walk(n);
    }
  };
  walk(document.body);
  return out;
});

for (const b of blocks.filter(b => b.id)) {
  await page.locator(`[data-shot="${b.id}"]`).screenshot({ path: join(out, b.id + '.png'), omitBackground: false });
}
writeFileSync(join(out, 'blocks.json'), JSON.stringify(blocks, null, 1));
await browser.close();
console.log(blocks.length, 'blocks;', blocks.filter(b => b.id).length, 'images');
