// Builds thesis.docx from out/docx/blocks.json (see extract.mjs).
const fs = require('fs');
const path = require('path');
const d = require('docx');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, ShadingType,
  AlignmentType, BorderStyle, HeadingLevel, TableOfContents, StyleLevel, Footer, PageNumber,
  LevelFormat, PageBorderDisplay, PageBorderOffsetFrom, VerticalAlign, TableLayoutType, LineRuleType,
} = d;
const AUTO = LineRuleType.AUTO;

const root = path.join(__dirname, '..');
const dir = path.join(root, 'out', 'docx');
const blocks = JSON.parse(fs.readFileSync(path.join(dir, 'blocks.json'), 'utf8'));
const names = fs.existsSync(path.join(root, 'names.json')) ? JSON.parse(fs.readFileSync(path.join(root, 'names.json'), 'utf8')) : {};

const AR = 'Simplified Arabic';
const LAT = 'Times New Roman';
const FONT = { ascii: LAT, hAnsi: LAT, cs: AR, eastAsia: LAT };
const BODY = 28;               // 14 pt
const TEXT_W = 9070;           // A4 width 11906 - 2 x 1418
const PX = 96;                 // px per inch for images

// ---------- run helpers ----------
const run = (r, o = {}) => {
  const size = o.size || BODY;
  if (r.br) return new TextRun({ break: 1 });
  const bold = !!(r.b || o.bold);
  return new TextRun({
    text: r.text, font: FONT, size, sizeComplexScript: size,
    bold, boldComplexScript: bold, italics: !!r.i, italicsComplexScript: !!r.i,
    rightToLeft: !r.en && !o.ltr, subScript: !!r.sub, superScript: !!r.sup,
    underline: o.underline ? {} : undefined,
  });
};
const runs = (rs, o) => rs.map(r => run(r, o));
const txt = (text, o = {}) => run({ text }, o);
const para = (children, o = {}) => new Paragraph({
  children, bidirectional: o.ltr ? false : true,
  alignment: o.align || AlignmentType.BOTH,
  spacing: { line: o.line || 360, lineRule: AUTO, before: o.before ?? 0, after: o.after ?? 120 },
  pageBreakBefore: !!o.pageBreak, keepNext: !!o.keepNext, keepLines: !!o.keepLines,
  heading: o.heading, style: o.style, numbering: o.numbering, border: o.border, indent: o.indent,
});
const image = (file, wPx, hPx, maxW = 600) => {
  const k = Math.min(1, maxW / wPx);
  return new ImageRun({ type: 'png', data: fs.readFileSync(file), transformation: { width: Math.round(wPx * k), height: Math.round(hPx * k) } });
};
const nob = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noBorders = { top: nob, bottom: nob, left: nob, right: nob, insideHorizontal: nob, insideVertical: nob };

// ---------- cover ----------
function cover() {
  const ministry = ['وزارة التعليم العالي والبحث العلمي', 'جامعة بغداد – كلية العلوم للبنات', 'قسم الكيمياء'];
  const head = new Table({
    width: { size: TEXT_W, type: WidthType.DXA }, columnWidths: [6170, 2900], visuallyRightToLeft: true,
    borders: noBorders, layout: TableLayoutType.FIXED,
    rows: [new TableRow({ children: [
      new TableCell({ width: { size: 6170, type: WidthType.DXA }, borders: noBorders, verticalAlign: VerticalAlign.TOP,
        children: ministry.map(t => para([txt(t, { size: 31, bold: true })], { align: AlignmentType.BOTH, line: 276, after: 220 })) }),
      new TableCell({ width: { size: 2900, type: WidthType.DXA }, borders: noBorders,
        children: [para([image(path.join(root, 'assets', 'logo.png'), 878, 854, 150)], { align: AlignmentType.CENTER })] }),
    ] })],
  });
  const c = (t, o = {}) => para([txt(t, o)], { align: AlignmentType.CENTER, after: o.after ?? 0, before: o.before ?? 0, line: o.line || 360 });
  const dots = '..........................................';
  const year = new Table({
    width: { size: TEXT_W, type: WidthType.DXA }, columnWidths: [4535, 4535], visuallyRightToLeft: true,
    borders: noBorders, layout: TableLayoutType.FIXED,
    rows: [new TableRow({ children: ['١٤٤٨هـ', '٢٠٢٧م'].map((t, i) => new TableCell({
      width: { size: 4535, type: WidthType.DXA }, borders: noBorders,
      children: [para([txt(t, { size: 28, bold: true })], { align: i ? AlignmentType.LEFT : AlignmentType.RIGHT, after: 0 })] })) })],
  });
  return [
    head,
    c('إزالة الصبغات والملوثات من المياه باستخدام', { size: 38, bold: true, before: 1500 }),
    c('المستخلصات النباتية والمخلفات الزراعية', { size: 38, bold: true, after: 600 }),
    c('بحث مقدَّم إلى', { size: 29 }),
    c('مجلس كلية العلوم للبنات / قسم الكيمياء – جامعة بغداد', { size: 29 }),
    c('وهو جزء من متطلبات نيل شهادة البكالوريوس في علوم الكيمياء', { size: 29 }),
    c('إعداد الطالبة:', { size: 27, before: 900 }),
    c(names.student || dots, { size: 30, bold: true, after: 360 }),
    c('بإشراف:', { size: 27 }),
    c(names.supervisor || dots, { size: 30, bold: true, after: 1700 }),
    year,
  ];
}

function verse() {
  const am = (t, size, o = {}) => para([new TextRun({ text: t, font: { ascii: 'Amiri', hAnsi: 'Amiri', cs: 'Traditional Arabic' }, size, sizeComplexScript: size, rightToLeft: true })],
    { align: AlignmentType.CENTER, before: o.before || 0, after: o.after || 200, line: 360, pageBreak: o.pageBreak });
  return [
    am('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', 40, { before: 3600, after: 900, pageBreak: true }),
    am('﴿ وَجَعَلْنَا مِنَ الْمَاءِ كُلَّ شَيْءٍ حَيٍّ ۖ أَفَلَا يُؤْمِنُونَ ﴾', 48, { after: 700 }),
    am('صدق الله العلي العظيم', 32, { after: 60 }),
    am('سورة الأنبياء – الآية (٣٠)', 30),
  ];
}

const title = (t, o = {}) => para([txt(t, { size: 36, bold: true, underline: true })], { heading: o.toc ? HeadingLevel.HEADING_1 : undefined, style: o.toc ? undefined : 'FrontTitle',
  align: AlignmentType.CENTER, pageBreak: o.pageBreak, after: 300, keepNext: true });

// ---------- numbering ----------
const lvl = (level, format, text, indent) => ({
  level, format, text, alignment: AlignmentType.START,
  style: { paragraph: { indent: { left: indent, hanging: 360 } }, run: { font: FONT, size: BODY, sizeComplexScript: BODY } },
});
const numbering = { config: [
  { reference: 'bul', levels: [lvl(0, LevelFormat.BULLET, '•', 540), lvl(1, LevelFormat.BULLET, '◦', 1080)] },
  { reference: 'num', levels: [lvl(0, LevelFormat.DECIMAL, '%1.', 540), lvl(1, LevelFormat.BULLET, '◦', 1080)] },
  { reference: 'refs', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT,
      style: { paragraph: { indent: { left: 500, hanging: 500 } }, run: { font: FONT, size: 23 } } }] },
] };
let instance = 0;
function list(b, level = 0, ref = null, inst = null) {
  const out = [];
  if (b.refs) {
    for (const it of b.items) out.push(new Paragraph({ children: it.runs.map(r => run({ ...r, en: true }, { size: 23, ltr: true })),
      numbering: { reference: 'refs', level: 0 }, alignment: AlignmentType.LEFT, spacing: { line: 300, lineRule: AUTO, after: 120 } }));
    return out;
  }
  ref = ref || (b.ordered ? 'num' : 'bul');
  if (inst === null) inst = ++instance;
  for (const it of b.items) {
    out.push(para(runs(it.runs), { numbering: { reference: ref, level, instance: inst }, after: 60 }));
    if (it.sub) out.push(...list(it.sub, level + 1, ref, inst));
  }
  return out;
}

// ---------- tables ----------
function table(b) {
  const cols = b.widths.map(w => Math.round(w * TEXT_W));
  cols[cols.length - 1] += TEXT_W - cols.reduce((a, x) => a + x, 0);
  const line = { style: BorderStyle.SINGLE, size: 6, color: '444444' };
  const borders = { top: line, bottom: line, left: line, right: line };
  const out = [para([txt(b.caption, { size: 26, bold: true })], { style: 'TableCaption', align: AlignmentType.CENTER, keepNext: true, after: 80, line: 300 })];
  out.push(new Table({
    width: { size: TEXT_W, type: WidthType.DXA }, columnWidths: cols, visuallyRightToLeft: true, layout: TableLayoutType.FIXED,
    rows: b.rows.map((r, ri) => new TableRow({ tableHeader: ri === 0, cantSplit: true, children: r.map((c, ci) => new TableCell({
      width: { size: cols[ci], type: WidthType.DXA }, borders, verticalAlign: VerticalAlign.CENTER,
      margins: { top: 60, bottom: 60, left: 100, right: 100 },
      shading: c.th ? { fill: 'E9EEF3', type: ShadingType.CLEAR, color: 'auto' } : undefined,
      children: [para(runs(c.runs, { size: 23, bold: c.th }), { align: c.right ? AlignmentType.BOTH : AlignmentType.CENTER, after: 0, line: 276 })],
    })) })),
  }));
  if (b.note) out.push(para([txt(b.note, { size: 21 })], { after: 160, line: 276 }));
  else out.push(para([], { after: 60 }));
  return out;
}

// ---------- body ----------
const sections = [[], [], []];
let sec = 0, pendingBreak = false, firstFront = true;
for (const b of blocks) {
  const S = sections[sec];
  switch (b.t) {
    case 'cover': S.push(...cover()); sec = 1; break;
    case 'verse': sections[0].push(...verse()); break;
    case 'pagebreak': pendingBreak = true; break;
    case 'body': sec = 2; pendingBreak = false; break;
    case 'toc':
      S.push(title('قائمة المحتويات', { pageBreak: true }));
      S.push(new TableOfContents('قائمة المحتويات', { hyperlink: true, headingStyleRange: '1-2' }));
      break;
    case 'lot':
      S.push(title('قائمة الجداول', { pageBreak: true }));
      S.push(new TableOfContents('قائمة الجداول', { hyperlink: true, stylesWithLevels: [new StyleLevel('TableCaption', 1)] }));
      S.push(title('قائمة الأشكال'));
      S.push(new TableOfContents('قائمة الأشكال', { hyperlink: true, stylesWithLevels: [new StyleLevel('FigureCaption', 1)] }));
      break;
    case 'h1':
      S.push(title(b.text, { toc: true, pageBreak: pendingBreak && S.length > 0 }));
      pendingBreak = false; break;
    case 'chapter':
      S.push(new Paragraph({ heading: HeadingLevel.HEADING_1, bidirectional: true, alignment: AlignmentType.CENTER, pageBreakBefore: true,
        spacing: { after: 360 }, children: [txt(b.num, { size: 38, bold: true, underline: true }), new TextRun({ break: 1 }), txt(b.title, { size: 35, bold: true })] }));
      pendingBreak = false; break;
    case 'h2': case 'h3': case 'h4': {
      const h = { h2: HeadingLevel.HEADING_2, h3: HeadingLevel.HEADING_3, h4: HeadingLevel.HEADING_4 }[b.t];
      S.push(para(runs(b.runs, { bold: true, underline: b.t !== 'h4', size: b.t === 'h2' ? 30 : 28 }), { heading: h, pageBreak: pendingBreak, keepNext: true, before: b.t === 'h2' ? 240 : 160, after: 100 }));
      pendingBreak = false; break;
    }
    case 'p':
      S.push(para(runs(b.runs, { size: b.small ? 25 : BODY }), { pageBreak: pendingBreak, indent: b.small ? { right: 340 } : undefined, line: b.small ? 300 : 360 }));
      pendingBreak = false; break;
    case 'list': S.push(...list(b)); break;
    case 'table': S.push(...table(b)); break;
    case 'eq': S.push(para([image(path.join(dir, b.id + '.png'), b.w, b.h)], { align: AlignmentType.CENTER, after: 60, keepLines: true })); break;
    case 'img':
      S.push(para([image(path.join(dir, b.id + '.png'), b.w, b.h, 560)], { align: AlignmentType.CENTER, keepNext: true, before: 120, after: 60 }));
      S.push(para([txt(b.caption, { size: 26, bold: true })], { style: 'FigureCaption', align: AlignmentType.CENTER, after: 200, line: 300 }));
      break;
    case 'rule':
      S.push(para([], { border: { top: { style: BorderStyle.SINGLE, size: 6, color: '888888', space: 4 } }, before: 240, after: 0 }));
      break;
  }
}

const border = { style: BorderStyle.THICK_THIN_SMALL_GAP, size: 18, color: '000000', space: 24 };
const page = (pageNumbers) => ({
  size: { width: 11906, height: 16838 },
  margin: { top: 1418, bottom: 1418, left: 1418, right: 1418, footer: 600 },
  borders: { pageBorderTop: border, pageBorderBottom: border, pageBorderLeft: border, pageBorderRight: border,
    pageBorders: { display: PageBorderDisplay.ALL_PAGES, offsetFrom: PageBorderOffsetFrom.PAGE } },
  pageNumbers,
});
const footer = () => ({ default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, bidirectional: true,
  children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 24, sizeComplexScript: 24 })] })] }) });

const hstyle = (id, name, size, o = {}) => ({ id, name, basedOn: 'Normal', next: 'Normal', quickFormat: true,
  run: { font: FONT, size, sizeComplexScript: size, bold: true, boldComplexScript: true, color: '000000', underline: o.underline ? {} : undefined },
  paragraph: { spacing: { before: o.before ?? 240, after: o.after ?? 120 }, keepNext: true, outlineLevel: o.outline } });

const doc = new Document({
  creator: names.student || '',
  title: 'إزالة الصبغات والملوثات من المياه باستخدام المستخلصات النباتية والمخلفات الزراعية',
  features: { updateFields: true },
  numbering,
  styles: {
    default: {
      document: { run: { font: FONT, size: BODY, sizeComplexScript: BODY }, paragraph: { spacing: { line: 360, lineRule: AUTO } } },
      heading1: { run: { font: FONT, size: 36, sizeComplexScript: 36, bold: true, boldComplexScript: true, color: '000000' }, paragraph: { spacing: { before: 0, after: 300 }, keepNext: true } },
      heading2: { run: { font: FONT, size: 30, sizeComplexScript: 30, bold: true, boldComplexScript: true, color: '000000' }, paragraph: { spacing: { before: 240, after: 100 }, keepNext: true } },
      heading3: { run: { font: FONT, size: 28, sizeComplexScript: 28, bold: true, boldComplexScript: true, color: '000000' }, paragraph: { spacing: { before: 160, after: 100 }, keepNext: true } },
      heading4: { run: { font: FONT, size: 28, sizeComplexScript: 28, bold: true, boldComplexScript: true, color: '000000' }, paragraph: { spacing: { before: 120, after: 60 }, keepNext: true } },
    },
    paragraphStyles: [
      hstyle('FrontTitle', 'Front Title', 36),
      hstyle('TableCaption', 'Table Caption', 26, { before: 160, after: 80 }),
      hstyle('FigureCaption', 'Figure Caption', 26, { before: 60, after: 200 }),
    ],
  },
  sections: [
    { properties: { page: page() }, children: sections[0] },
    { properties: { page: page({ start: 1, formatType: 'arabicAbjad' }) }, footers: footer(), children: sections[1] },
    { properties: { page: page({ start: 1, formatType: 'hindiNumbers' }) }, footers: footer(), children: sections[2] },
  ],
});

Packer.toBuffer(doc).then(buf => {
  const outFile = path.join(root, 'thesis.docx');
  fs.writeFileSync(outFile, buf);
  require('child_process').execFileSync('python3', ['-I', path.join(__dirname, 'fix_ids.py'), outFile]);
  console.log('saved', outFile, (buf.length / 1024).toFixed(0) + ' KB');
});
