// Builds thesis.pdf from parts/*.html
//   node build.mjs   (names are read from names.json if present)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright/index.js');
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const out = join(dir, 'out');
execFileSync('mkdir', ['-p', out]);

const names = existsSync(join(dir, 'names.json'))
  ? JSON.parse(readFileSync(join(dir, 'names.json'), 'utf8'))
  : {};
const dots = '..........................................';
const parts = readdirSync(join(dir, 'parts')).filter(f => f.endsWith('.html')).sort()
  .map(f => readFileSync(join(dir, 'parts', f), 'utf8')).join('\n')
  .replaceAll('{{STUDENT}}', names.student || dots)
  .replaceAll('{{SUPERVISOR}}', names.supervisor || dots);

const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<title>إزالة الصبغات والملوثات من المياه</title>
<link rel="stylesheet" href="style.css"></head><body>${parts}</body></html>`;
const htmlPath = join(dir, 'thesis.html');
writeFileSync(htmlPath, html);

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle' });
await page.evaluateHandle('document.fonts.ready');

// 1) insert invisible build markers + build TOC / lists with placeholder page numbers
await page.evaluate(() => {
  const mk = (el, id) => {
    el.style.position = 'relative';
    const s = document.createElement('span');
    s.className = 'mk'; s.textContent = `QQ${id}QQ`;
    el.prepend(s);
  };
  mk(document.getElementById('body-start'), 'BODY');
  const row = (cls, text, id) =>
    `<div class="row ${cls}"><span class="t">${text}</span><span class="dots"></span><span class="pg" data-for="${id}">٠</span></div>`;
  let n = 0, toc = '';
  for (const el of document.querySelectorAll('[data-toc]')) {
    const id = 'H' + (n++);
    const lvl = el.dataset.toc;
    let text = Array.from(el.childNodes).map(c => c.textContent).join(' ').replace(/\s+/g, ' ').trim().replace(/:$/, '');
    mk(el, id);
    if (el.dataset.label) text = el.dataset.label + text;
    toc += row('l' + lvl, text, id);
  }
  document.getElementById('toc-body').innerHTML = toc;
  for (const [sel, box] of [['[data-lot]', 'lot-body'], ['[data-lof]', 'lof-body']]) {
    let h = '';
    for (const el of document.querySelectorAll(sel)) {
      const id = 'C' + (n++);
      h += row('l2', el.textContent.replace(/\s+/g, ' ').replace(/\s*\[[^\]]*\]\s*$/, '').trim(), id);
      mk(el, id);
    }
    document.getElementById(box).innerHTML = h;
  }
});

const pass1 = join(out, 'pass1.pdf');
await page.pdf({ path: pass1, format: 'A4', preferCSSPageSize: true, printBackground: true });

// 2) find which page each marker landed on
const pages = JSON.parse(execFileSync('python3', ['-I', join(dir, 'post.py'), 'find', pass1]).toString());
const body = pages.BODY;
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const letters = 'أبجدهوزحطيكلمنسعفصقرشتثخذضظغ';
const label = {};
for (const [id, p] of Object.entries(pages)) {
  label[id] = p >= body ? ar(p - body + 1) : letters[p - 2] || '';
}
await page.evaluate(label => {
  for (const el of document.querySelectorAll('.pg[data-for]')) el.textContent = label[el.dataset.for] ?? '';
  document.querySelectorAll('.mk').forEach(m => m.remove());
}, label);

const pass2 = join(out, 'pass2.pdf');
await page.pdf({ path: pass2, format: 'A4', preferCSSPageSize: true, printBackground: true });
await browser.close();

// 3) frame every page and number the pages
execFileSync('python3', ['-I', join(dir, 'post.py'), 'finish', pass2, String(body), join(dir, 'thesis.pdf')], { stdio: 'inherit' });
