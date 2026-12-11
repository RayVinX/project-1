/* ==========================================================================
   SAWN — app script (EN / AR)
   Translations and language switching, the practice accordion, the contact
   rows, text reveals, the header state, and the scroll position handed to the
   3D thread (assets/js/thread.js). The page scrolls natively; the thread is
   optional and every call to it is guarded.

   Gold in four states, each tied to something the page already says:
   thread (throw it, fly through it, ride it down the tunnel of fourteen),
   liquid (the pool under the headline), dust (grain dissolves, the seal),
   paint (the brushed bone Method, the gold flood that becomes Contact).
   ========================================================================== */
(() => {
  'use strict';
  if (!window.SAWN_I18N) return; // the inline head script then shows the static page

  const { CONTACT, STR, PRACTICES } = window.SAWN_I18N;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const pad = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const storage = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };

  /* The head script already chose the language (URL ?lang=, then storage, then the browser). */
  let lang = root.lang === 'ar' ? 'ar' : 'en';
  const T = (k) => (STR[lang][k] != null ? STR[lang][k] : STR.en[k] != null ? STR.en[k] : '');

  /* ---------------------------------------------------------------------
     The thread. Missing script, no WebGL2 or a throwing call: the page
     carries on without it.
     --------------------------------------------------------------------- */
  const TH = window.SAWN_THREAD;
  let threadOn = false;
  function thread(method, ...args) {
    if (!threadOn) return undefined;
    try { return TH[method](...args); } catch (e) { threadOn = false; console.warn('SAWN thread stopped:', e); return undefined; }
  }
  const canvas = $('.js-thread');
  if (TH && canvas && typeof TH.mount === 'function') {
    try { threadOn = TH.mount(canvas, { reduced, rtl: lang === 'ar' }) === true; } catch (e) { console.warn('SAWN thread unavailable:', e); }
  }

  /* One focus value goes to the thread: the method step while the method
     section is on screen centre, otherwise the hovered or open practice row. */
  let openRow = -1, hotRow = -1, activeStep = -1, inMethod = false, focusSent = null;
  const currentFocus = () => (inMethod ? activeStep : hotRow >= 0 ? hotRow : openRow);
  function sendFocus(i, force) {
    if (!force && i === focusSent) return;
    focusSent = i;
    thread('setFocus', i);
  }

  /* ---------------------------------------------------------------------
     Practice accordion (four rows, one open at a time)
     --------------------------------------------------------------------- */
  const accEl = $('.js-acc');
  let rows = [];

  function renderPractices() {
    accEl.innerHTML = PRACTICES.map((p, i) => {
      const L = p[lang], open = i === openRow, id = `practice-${p.id}`;
      const disc = L.d.map(([t, s, b]) => `<li><h4>${t}</h4><p class="disc__s">${s}</p><ul>${b.map((x) => `<li>${x}</li>`).join('')}</ul></li>`).join('');
      return `<div class="row${open ? ' is-open' : ''}">
        <h3 class="row__h"><button class="row__btn" type="button" id="${id}-btn" aria-expanded="${open}" aria-controls="${id}">
          <span class="row__num ltr">${p.id}</span>
          <span class="row__title">${L.title} <em>${L.em}</em></span>
          <span class="row__count"><span class="ltr">${pad(L.d.length)}</span> ${T('prac.disciplines')}</span>
          <span class="row__tag">${L.tag}</span>
          <span class="row__ico" aria-hidden="true"></span>
        </button></h3>
        <div class="row__panel" id="${id}" role="region" aria-labelledby="${id}-btn"${open ? '' : ' hidden'}><ul class="disc">${disc}</ul></div>
      </div>`;
    }).join('');
    rows = $$('.row', accEl);
    hotRow = -1; // the rows are new elements: nothing is hovered yet
    rows.forEach((row, i) => {
      const enter = () => { hotRow = i; sendFocus(i, true); };
      const leave = () => { if (hotRow === i) hotRow = -1; sendFocus(currentFocus(), true); };
      row.addEventListener('pointerenter', enter);
      row.addEventListener('pointerleave', leave);
      row.addEventListener('focusin', enter);
      row.addEventListener('focusout', (e) => { if (!row.contains(e.relatedTarget)) leave(); });
      $('.row__btn', row).addEventListener('click', () => toggleRow(i));
    });
  }

  function toggleRow(i) {
    const btn = $('.row__btn', rows[i]);
    const before = btn.getBoundingClientRect().top;
    openRow = openRow === i ? -1 : i;
    if (openRow < 0) hotRow = -1; // closing clears the highlight until the row is entered again
    rows.forEach((row, j) => {
      const on = j === openRow;
      row.classList.toggle('is-open', on);
      $('.row__btn', row).setAttribute('aria-expanded', String(on));
      $('.row__panel', row).hidden = !on;
    });
    /* A row closing above the pressed one would move it: keep the button where it was. */
    const shift = btn.getBoundingClientRect().top - before;
    if (shift) scrollBy({ top: shift, behavior: 'instant' });
    sendFocus(openRow, true);
    measure();
    update();
  }

  /* ---------------------------------------------------------------------
     Contact rows: email (only when set) and the phone numbers
     --------------------------------------------------------------------- */
  const reachEl = $('.js-reach');
  const srEl = $('.js-sr');
  const fmtPhone = (p) => p.replace(/^00964(\d{3})(\d{3})(\d{4})$/, '00964 $1 $2 $3');
  const telHref = (p) => 'tel:+' + p.replace(/^00/, '');

  function renderContact() {
    const row = (label, href, shown, action, value) => `<li class="reach__row">
        <span class="reach__k label">${label}</span>
        <a class="reach__v ltr" dir="ltr" href="${href}">${shown}</a>
        <span class="reach__act">
          <a class="btn-line" href="${href}" aria-label="${action} ${shown}">${action}</a>
          <button class="btn-line js-copy" type="button" data-copy="${value}" aria-label="${T('con.copy')} ${shown}">${T('con.copy')}</button>
        </span>
      </li>`;
    let html = '';
    if (CONTACT.email) {
      const e = esc(CONTACT.email);
      html += row(T('con.email'), `mailto:${e}`, e, T('con.write'), e);
    }
    CONTACT.phones.forEach((p) => { html += row(T('con.phone'), telHref(p), fmtPhone(p), T('con.call'), esc(p)); });
    reachEl.innerHTML = html;
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      ta.remove(); return ok;
    }
  }
  reachEl.addEventListener('click', async (e) => {
    const btn = e.target.closest('.js-copy');
    if (!btn) return;
    if (!(await copyText(btn.dataset.copy))) return;
    btn.classList.add('is-copied');
    btn.textContent = T('con.copied');
    srEl.textContent = `${T('con.copiedSr')}: ${btn.dataset.copy}`;
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { btn.classList.remove('is-copied'); btn.textContent = T('con.copy'); }, 1800);
  });

  /* ---------------------------------------------------------------------
     Liquid: a pool of gold under the headline. Four drops chase the pointer
     (or wander when it is away), merge as metaballs, and the headline inside
     the pool turns to wine. The outline is traced with marching squares and
     handed to clip-path.
     --------------------------------------------------------------------- */
  const SEG = ['', 'LB', 'BR', 'LR', 'TR', 'TRLB', 'TB', 'TL', 'TL', 'TB', 'TLBR', 'TR', 'LR', 'BR', 'LB', ''];
  function contour(drops) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, rs = 0;
    drops.forEach((d) => { rs += d[2] * d[2]; });
    const m = Math.sqrt(rs) * 1.25 + 4;
    drops.forEach((d) => { x0 = Math.min(x0, d[0] - m); y0 = Math.min(y0, d[1] - m); x1 = Math.max(x1, d[0] + m); y1 = Math.max(y1, d[1] + m); });
    const cs = Math.max(5, (y1 - y0) / 30), nx = Math.ceil((x1 - x0) / cs), ny = Math.ceil((y1 - y0) / cs), w = nx + 1;
    const F = new Float32Array(w * (ny + 1));
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const x = x0 + i * cs, y = y0 + j * cs;
      let f = 0;
      for (const d of drops) f += d[2] * d[2] / ((x - d[0]) ** 2 + (y - d[1]) ** 2 + 0.01);
      F[j * w + i] = f;
    }
    const pts = new Map(), link = new Map();
    const join = (a, b) => { (link.get(a) || link.set(a, []).get(a)).push(b); (link.get(b) || link.set(b, []).get(b)).push(a); };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const tl = F[j * w + i], tr = F[j * w + i + 1], bl = F[(j + 1) * w + i], br = F[(j + 1) * w + i + 1];
      const segs = SEG[(tl > 1 ? 8 : 0) | (tr > 1 ? 4 : 0) | (br > 1 ? 2 : 0) | (bl > 1 ? 1 : 0)];
      if (!segs) continue;
      /* The point where the surface crosses one edge of this cell, keyed so neighbours share it. */
      const edge = (c) => {
        const key = c === 'T' ? (j * w + i) * 2 : c === 'B' ? ((j + 1) * w + i) * 2 : c === 'L' ? (j * w + i) * 2 + 1 : (j * w + i + 1) * 2 + 1;
        if (!pts.has(key)) {
          const a = c === 'T' || c === 'L' ? tl : c === 'B' ? bl : tr, b = c === 'T' ? tr : c === 'L' ? bl : br, t = (1 - a) / (b - a);
          pts.set(key, c === 'T' || c === 'B' ? [x0 + (i + t) * cs, y0 + (j + (c === 'B' ? 1 : 0)) * cs] : [x0 + (i + (c === 'R' ? 1 : 0)) * cs, y0 + (j + t) * cs]);
        }
        return key;
      };
      for (let k = 0; k < segs.length; k += 2) join(edge(segs[k]), edge(segs[k + 1]));
    }
    /* Walk each closed loop and round it off: curves through the midpoints of its sides. */
    const seen = new Set();
    let d = '';
    for (const start of link.keys()) {
      if (seen.has(start)) continue;
      const loop = [];
      let prev = -1, at = start;
      while (at !== undefined && !seen.has(at)) {
        seen.add(at); loop.push(pts.get(at));
        const n = link.get(at), next = n[0] !== prev ? n[0] : n[1];
        prev = at; at = next;
      }
      const n = loop.length;
      if (n < 3) continue;
      const f = (v) => v.toFixed(1), mid = (a, b) => `${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`;
      d += `M${mid(loop[n - 1], loop[0])}`;
      for (let k = 0; k < n; k++) d += `Q${f(loop[k][0])} ${f(loop[k][1])} ${mid(loop[k], loop[(k + 1) % n])}`;
      d += 'Z';
    }
    return d || 'M0 0Z';
  }

  const heroTitle = $('.hero__title');
  const pool = { twin: null, raf: 0, on: false, lp: 0, fs: 0, px: -1, py: -1, hot: -1e9, last: 0, drops: [1, 0.72, 0.5, 0.34].map((k) => ({ x: 0, y: 0, k, set: false })) };
  function poolBuild() { // after every language change: the headline was rewritten
    if (reduced || !CSS.supports('clip-path', 'path("M0 0Z")')) return;
    if (pool.twin) pool.twin.remove();
    const twin = document.createElement('span');
    twin.className = 'hero__twin'; twin.setAttribute('aria-hidden', 'true');
    twin.innerHTML = heroTitle.innerHTML;
    heroTitle.appendChild(twin);
    pool.twin = twin;
    const cs = getComputedStyle(twin);
    pool.lp = parseFloat(cs.paddingLeft) || 0; pool.fs = parseFloat(cs.fontSize) || 48;
    poolKick();
  }
  function poolFrame(now) {
    pool.raf = 0;
    if (!pool.on || !pool.twin || document.hidden) return;
    const r = heroTitle.getBoundingClientRect(), lp = pool.lp, t = now / 1000;
    const dt = pool.last ? Math.min(0.05, (now - pool.last) / 1000) : 0;
    pool.last = now;
    const R = Math.min(pool.fs * 0.7, r.height * 0.42);
    const near = now - pool.hot < 2600 && pool.px > r.left - lp && pool.px < r.right + lp && pool.py > r.top - lp && pool.py < r.bottom + lp;
    let tx = near ? pool.px - r.left : r.width * (0.5 + 0.44 * Math.sin(t * 0.45));
    let ty = near ? pool.py - r.top : r.height * (0.5 + 0.34 * Math.sin(t * 0.83 + 1));
    tx = clamp(tx, R * 1.3 - lp, r.width + lp - R * 1.3);
    ty = r.height > R * 1.2 ? clamp(ty, R * 0.6, r.height - R * 0.6) : r.height / 2;
    pool.drops.forEach((d, i) => {       // each drop follows the one before it, a little later
      const a = t * 0.9 + i * 2.1, o = i ? R * 0.34 : 0; // the followers circle slowly, so the pool is never a plain disc
      const gx = (i ? pool.drops[i - 1].x : tx) + Math.cos(a) * o, gy = (i ? pool.drops[i - 1].y : ty) + Math.sin(a) * o, k = d.set ? 1 - Math.exp(-dt * (i ? 8 : 13)) : 1;
      d.x += (gx - d.x) * k; d.y += (gy - d.y) * k; d.set = true;
    });
    pool.twin.style.clipPath = `path(evenodd,"${contour(pool.drops.map((d, i) => [d.x + lp, d.y + lp, R * d.k * (1 + 0.07 * Math.sin(t * 2.1 + i * 1.7))]))}")`;
    pool.raf = requestAnimationFrame(poolFrame);
  }
  function poolKick() { if (pool.on && pool.twin && !pool.raf) { pool.last = 0; pool.raf = requestAnimationFrame(poolFrame); } }

  /* ---------------------------------------------------------------------
     Dust: six grain tiles from one random field, so a dissolve only ever
     adds grains. The stylesheet steps through them (language change,
     accordion rows).
     --------------------------------------------------------------------- */
  function grainTiles() {
    const S = 64, c = document.createElement('canvas'), g = c.getContext('2d');
    if (!g) return;
    c.width = c.height = S * 2;
    const field = Array.from({ length: S * S }, () => Math.random());
    for (let k = 1; k <= 6; k++) {
      g.clearRect(0, 0, S * 2, S * 2);
      field.forEach((v, i) => { if (v < k / 7) g.fillRect((i % S) * 2, Math.floor(i / S) * 2, 2, 2); });
      root.style.setProperty(`--g${k}`, `url(${c.toDataURL()})`);
    }
  }

  /* ---------------------------------------------------------------------
     Paint. Method: one bone brushstroke per step, swept across as the step
     scrolls in (the wine text is only readable once the paint is under it).
     Contact: a gold flood that spreads from the thread and becomes the page.
     Both sit under the thread canvas; the thread is told where they are so
     it can draw itself there in wine ink.
     --------------------------------------------------------------------- */
  const paintEl = $('.js-paint'), floodEl = reduced ? null : $('.js-flood'); // reduced motion: Contact is a plain gold block
  if (floodEl) root.classList.add('has-flood');
  const methodEl = $('#method'), contactEl = $('#contact'), pathWrap = $('#pathways .wrap');
  const steps = $$('.step', methodEl);
  let strokes = [];

  /* A dry-brush stroke as a mask: bristles of uneven length, the outer ones broken. */
  function brushTex(seed) {
    const W = 1024, H = 160, c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = W; c.height = H;
    let s = seed * 7919 + 13;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const N = 64, ph = rnd() * 6, f = 0.004 + rnd() * 0.004;
    g.lineCap = 'round';
    for (let k = 0; k < N; k++) {
      const e = Math.abs(k / (N - 1) - 0.5) * 2, y0 = 10 + (H - 20) * k / (N - 1);
      const xa = rnd() * rnd() * 30, xb = W - 8 - rnd() * rnd() * (30 + e * e * 300); // the middle runs long: it carries the text
      g.lineWidth = 3.4 + rnd() * 1.6;
      g.globalAlpha = e > 0.9 ? 0.5 + rnd() * 0.45 : 1;
      g.setLineDash(e > 0.8 || rnd() < 0.12 ? [40 + rnd() * 260, 3 + rnd() * 22] : []);
      g.beginPath();
      for (let x = xa; x <= xb; x += 32) g[x === xa ? 'moveTo' : 'lineTo'](x, y0 + Math.sin(x * f + ph) * 5 * (0.4 + e));
      g.stroke();
    }
    return c.toDataURL();
  }
  function buildStrokes() {
    if (!paintEl) return;
    strokes = steps.map((step, i) => {
      const el = document.createElement('i');
      el.className = 'stroke';
      try { el.style.setProperty('--tex', `url(${brushTex(i + 1)})`); } catch (e) { /* a plain bone band then */ }
      el.style.setProperty('--len', [108, 105, 110, 106][i % 4]); // every stroke ends past the far gutter
      paintEl.appendChild(el);
      return { el, step, top: 0, bottom: 0, p: -1 };
    });
    root.classList.add('has-paint');
  }

  /* ---------------------------------------------------------------------
     The fourteen: a pinned tunnel between About and Practice. The thread
     becomes the tube; the discipline names hang on its walls and the four
     practice names fly through the middle.
     --------------------------------------------------------------------- */
  const tunSec = $('#fourteen'), tunEl = $('.js-tun'), tunN = $('.js-tun-n'), tunName = $('.js-tun-name');
  let tunItems = [], tunDepth = 0, tunTop = 0, tunTravel = 0, tunShown = '';

  function renderTunnel() {
    if (!tunEl) return;
    let html = '', n = 0, z = 1100;
    tunItems = [];
    PRACTICES.forEach((p) => {
      const L = p[lang];
      tunItems.push({ z, n: 0, title: L.title });
      html += `<div class="tun__it tun__it--h"><em>${L.title}</em></div>`;
      z += 900;
      L.d.forEach(([t]) => {
        n++;
        tunItems.push({ z, n, title: L.title });
        html += `<div class="tun__it"><small class="ltr">${pad(n)}</small>${t}</div>`;
        z += 640;
      });
      z += 260;
    });
    tunDepth = z;
    tunEl.innerHTML = html;
    $$('.tun__it', tunEl).forEach((el, i) => { tunItems[i].el = el; });
    layoutTunnel();
  }
  function layoutTunnel() {
    const wall = Math.min(innerWidth * 0.46, 680), lift = [-0.2, 0.15, -0.08, 0.22, -0.15, 0.09];
    tunItems.forEach((it) => {
      const side = it.n % 2 ? -1 : 1;
      it.el.style.transform = it.n
        ? `translate(-50%,-50%) translate3d(${side * wall}px,${lift[it.n % 6] * innerHeight}px,${-it.z}px) rotateY(${-side * 62}deg)`
        : `translate(-50%,-50%) translate3d(0,0,${-it.z}px)`;
    });
  }
  function drawTunnel(p) {
    const cam = -300 + (tunDepth + 500) * p;
    tunEl.style.transform = `translateZ(${cam.toFixed(1)}px)`;
    let now = 1, title = tunItems[0] ? tunItems[0].title : '';
    tunItems.forEach((it) => {
      const d = it.z - cam; // how far ahead of the viewer
      /* names come out of the dark late, so they never crowd the practice name in the middle */
      const far = it.n ? 2300 : 4200;
      const o = d > far || d < -800 ? 0 : clamp((far - d) / 900, 0, 1) * clamp((d + (it.n ? 760 : 260)) / (it.n ? 420 : 900), 0, 1);
      if (o !== it.o) { it.o = o; it.el.style.opacity = o.toFixed(3); it.el.style.visibility = o ? 'visible' : 'hidden'; }
      if (it.n && d < 900) { now = it.n; title = it.title; }
    });
    const shown = `${now}|${title}`;
    if (shown !== tunShown) { tunShown = shown; tunN.textContent = pad(now); tunName.textContent = title; }
  }

  /* ---------------------------------------------------------------------
     Pathways: three slabs that turn over as they pass (front: the name,
     back: what it means). A click turns one by hand.
     --------------------------------------------------------------------- */
  const slabs = $$('.slab').map((el) => ({ el, box: $('.slab__box', el), mid: 0, flip: 0, r: null }));
  slabs.forEach((s) => s.el.addEventListener('click', () => { s.flip ^= 1; s.r = null; requestUpdate(); }));

  /* ---------------------------------------------------------------------
     Scroll: header state, chapter float for the thread, active method step,
     and every scrubbed effect. Positions are measured once and reused; the
     scroll handler only reads scrollY, once per animation frame.
     --------------------------------------------------------------------- */
  const hdr = $('.js-hdr');
  const chapters = $$('[data-chapter]').sort((a, b) => a.dataset.chapter - b.dataset.chapter);
  let marks = [], stepMids = [], methodTop = 0, methodBottom = 0, contactTop = 0;

  function measure() {
    const sy = scrollY;
    const box = (el) => { const r = el.getBoundingClientRect(); return { top: r.top + sy, bottom: r.bottom + sy, mid: r.top + sy + r.height / 2, h: r.height }; };
    /* Chapters that take up no room (the tunnel, when motion is reduced) are skipped. */
    marks = chapters.map((el) => ({ n: +el.dataset.chapter, ...box(el) })).filter((m) => m.h > 0);
    stepMids = steps.map((el) => box(el).mid);
    const m = box(methodEl);
    methodTop = m.top; methodBottom = m.bottom;
    contactTop = box(contactEl).top;
    const t = box(tunSec);
    tunTop = t.top; tunTravel = t.h - innerHeight;
    slabs.forEach((s) => { s.mid = box(s.el).mid; });
    strokes.forEach((s) => {
      const b = box(s.step);
      s.top = b.top - 20; s.bottom = b.bottom + 20; // neighbours overlap, so no wine shows between strokes
      s.el.style.top = `${s.top.toFixed(1)}px`; s.el.style.height = `${(s.bottom - s.top).toFixed(1)}px`;
    });
  }

  /* c = chapter number + how far the viewport centre has travelled toward the next chapter's centre. */
  function chapterFloat(y) {
    const last = marks.length - 1;
    if (y <= marks[0].mid) return marks[0].n;
    for (let i = 0; i < last; i++) {
      if (y < marks[i + 1].mid) {
        const f = clamp((y - marks[i].mid) / (marks[i + 1].mid - marks[i].mid), 0, 1), a = marks[i].n, b = marks[i + 1].n;
        return b - a === 1 ? a + f : f < 0.5 ? a : b;
      }
    }
    return marks[last].n;
  }

  function update() {
    ticking = false;
    const sy = scrollY, vh = innerHeight, vw = innerWidth, y = sy + vh / 2;
    hdr.classList.toggle('is-scrolled', sy > 8);
    thread('setScroll', chapterFloat(y));

    inMethod = y >= methodTop && y < methodBottom;
    let near = -1;
    if (inMethod) stepMids.forEach((m, i) => { if (near < 0 || Math.abs(m - y) < Math.abs(stepMids[near] - y)) near = i; });
    if (near !== activeStep) {
      activeStep = near;
      steps.forEach((s, i) => s.classList.toggle('is-active', i === near));
    }
    sendFocus(currentFocus());

    /* Tunnel: travel is the scroll position inside the pinned stretch. */
    if (tunTravel > 0) {
      const p = (sy - tunTop) / tunTravel;
      thread('setTunnel', p);
      if (p > -0.6 && p < 1.4) drawTunnel(clamp(p, 0, 1));
      root.classList.toggle('in-tunnel', p > -0.1 && p < 1.05); // the thread at full strength on small screens too
    }

    /* Slabs: each turns from its name to its meaning as it crosses the middle of the screen. */
    if (!reduced) slabs.forEach((s, i) => {
      const e = smooth((0.66 * vh - (s.mid - sy)) / (0.26 * vh) - i * 0.3);
      const r = Math.round((root.dir === 'rtl' ? 1 : -1) * (22 - 224 * e) + s.flip * 180);
      if (r !== s.r) { s.r = r; s.box.style.transform = `rotateY(${r}deg)`; }
    });

    /* Brushstrokes: swept across while a step rises through the bottom third of the screen,
       so a step is fully painted (and readable) well before it reaches the middle. */
    let bandTop = 0, bandBottom = 0, banded = false;
    strokes.forEach((s) => {
      const p = reduced ? 1 : clamp((sy + vh * 1.02 - s.top) / (vh * 0.32), 0, 1);
      if (Math.abs(p - s.p) > 0.002 || (p === 1) !== (s.p === 1)) { s.p = p; s.el.style.setProperty('--p', p.toFixed(3)); }
      if (p > 0.8) { if (!banded) bandTop = s.top - sy + 14; bandBottom = s.bottom - sy - 14; banded = true; }
    });
    if (bandBottom < 0 || bandTop > vh) bandTop = bandBottom = 0;

    /* Flood: a scalloped pool of gold growing from the thread until it is the whole page. */
    let fx = 0, fy = 0, fr = 0;
    if (floodEl) {
      const p = clamp((sy + vh * 0.9 - contactTop) / (vh * 0.62), 0, 1);
      if (p !== floodP) {
        floodP = p;
        const wide = vw >= vh, e = Math.pow(smooth(p), 1.25);
        fx = wide ? vw * (root.dir === 'rtl' ? 0.255 : 0.745) : vw / 2; fy = vh / 2;
        fr = e * Math.hypot(Math.max(fx, vw - fx), fy) * 1.14;
        if (p <= 0) floodEl.style.visibility = 'hidden';
        else if (p >= 1) { floodEl.style.visibility = 'visible'; floodEl.style.clipPath = 'none'; fr = 1e5; }
        else {
          let d = '';
          for (let k = 0; k < 120; k++) {
            const a = k / 120 * Math.PI * 2, r = fr * (1 + 0.05 * Math.sin(5 * a + p * 9) + 0.035 * Math.sin(9 * a - p * 13) + 0.02 * Math.sin(14 * a + 2));
            d += `${k ? ',' : ''}${(fx + r * Math.cos(a)).toFixed(1)}px ${(fy + r * Math.sin(a)).toFixed(1)}px`;
          }
          floodEl.style.visibility = 'visible'; floodEl.style.clipPath = `polygon(${d})`;
        }
        if (pathWrap) pathWrap.style.opacity = p > 0 ? (1 - smooth(p * 1.7)).toFixed(3) : '';
        flood = [fx, fy, fr > 1e4 ? fr : fr * 0.95];
      }
    }
    thread('setInk', bandTop, bandBottom, flood[0], flood[1], flood[2]);
  }
  let ticking = false, floodP = -1, flood = [0, 0, 0];
  const requestUpdate = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  const remeasure = () => { measure(); floodP = -1; requestUpdate(); };

  addEventListener('scroll', requestUpdate, { passive: true });
  addEventListener('resize', () => { thread('resize'); if (tunItems.length) layoutTunnel(); remeasure(); });
  if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe($('main')); // fonts, accordion, language
  addEventListener('load', remeasure);

  if (!reduced) {
    let px = 0, py = 0, moving = false, hold = null;
    addEventListener('pointermove', (e) => {
      pool.px = e.clientX; pool.py = e.clientY; pool.hot = performance.now();
      if (hold && e.pointerId === hold.id) {       // the thread is in hand: turn it, pull it
        /* a finger only turns it sideways: up and down belongs to scrolling */
        const dx = e.clientX - hold.x, dy = hold.touch ? 0 : e.clientY - hold.y, dt = Math.max(1, e.timeStamp - hold.t) / 1000;
        hold.vx += (dx / dt - hold.vx) * 0.5; hold.vy += (dy / dt - hold.vy) * 0.5;
        hold.x = e.clientX; hold.y = e.clientY; hold.t = e.timeStamp; hold.moved += Math.abs(dx) + Math.abs(dy);
        thread('drag', dx, dy);
        return;
      }
      if (e.pointerType === 'touch' || !finePointer) return;
      px = (e.clientX / innerWidth) * 2 - 1; py = (e.clientY / innerHeight) * 2 - 1;
      if (!moving) {
        moving = true;
        requestAnimationFrame(() => {
          moving = false;
          thread('setPointer', px, py);
          root.classList.toggle('is-grab', !e.target.closest('a,button,.slab,.hero__in') && thread('hit', e.clientX, e.clientY) === true);
        });
      }
    }, { passive: true });

    /* Momentum: take hold of the thread, throw it, and its tether springs it back. */
    addEventListener('pointerdown', (e) => {
      const touch = e.pointerType === 'touch';
      if (e.button || !e.isPrimary || e.target.closest(touch ? 'a,button,.slab' : 'a,button,.slab,.hero__in') || thread('hit', e.clientX, e.clientY) !== true) return;
      hold = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, vx: 0, vy: 0, moved: 0, touch };
      thread('grab');
      root.classList.add('is-held');
    });
    const letGo = (e) => {
      if (!hold || e.pointerId !== hold.id) return;
      const still = e.timeStamp - hold.t > 90, tap = hold.moved < 5 && e.type === 'pointerup';
      /* A tap with no travel is a flick: it knocks the thread away from the finger. */
      if (tap) thread('release', (e.clientX - innerWidth / 2) * 6 + 900, (e.clientY - innerHeight / 2) * 6);
      else thread('release', still ? 0 : hold.vx, still ? 0 : hold.vy);
      hold = null;
      root.classList.remove('is-held');
    };
    addEventListener('pointerup', letGo);
    addEventListener('pointercancel', letGo);
    addEventListener('selectstart', (e) => { if (hold) e.preventDefault(); });
  }

  /* ---------------------------------------------------------------------
     Agents: About is assembled in front of the visitor. Four cursors, named
     for the four practices, each carry blocks to their place over guide
     lines, as in a shared design file. Once, when the blocks come into view.
     --------------------------------------------------------------------- */
  function agentBuild() {
    const sec = $('#about'), wrap = $('.grid', sec);
    if (reduced || !('IntersectionObserver' in window) || !wrap.animate) return;
    const blocks = [$('.statement', sec), $('.note', sec), ...$$('.trio > div', sec), $('.values', sec)];
    blocks.forEach((b) => b.classList.add('hold'));
    const plan = [[0, 1], [2], [3], [4, 5]]; // the blocks each agent places, in order
    let busy = 0;
    plan.forEach((list, a) => {
      const io = new IntersectionObserver((en) => {
        if (!en[0].isIntersecting) return;
        io.disconnect();
        sec.classList.add('is-building'); busy++;
        const wr = wrap.getBoundingClientRect(), rtl = root.dir === 'rtl';
        const el = document.createElement('div');
        el.className = `agent agent--${a}`; el.setAttribute('aria-hidden', 'true');
        el.innerHTML = `<span>${PRACTICES[a][lang].title}</span>`;
        wrap.appendChild(el);
        let x = wr.width * (rtl ? 0.08 + 0.1 * a : 0.92 - 0.1 * a), y = blocks[list[0]].getBoundingClientRect().top - wr.top + 140 - 70 * a, t = 160 * a;
        list.forEach((bi, i) => {
          const b = blocks[bi], r = b.getBoundingClientRect();
          /* the cursor rests just above the block's far corner, like the name on a selected frame */
          const nx = clamp((rtl ? r.left + 2 : r.right - 64) - wr.left, 0, wr.width - el.offsetWidth), ny = r.top - wr.top - 40;
          el.animate([{ transform: `translate(${x}px,${y}px)`, opacity: i ? 1 : 0 }, { transform: `translate(${nx}px,${ny}px)`, opacity: 1 }],
            { duration: 760, delay: t, easing: 'cubic-bezier(.3,.8,.2,1)', fill: 'forwards' });
          x = nx; y = ny; t += 760;
          setTimeout(() => { b.classList.add('is-sel'); b.classList.remove('hold'); setTimeout(() => b.classList.remove('is-sel'), 1000); }, t - 80);
          t += 420;
        });
        setTimeout(() => {
          el.animate([{ transform: `translate(${x}px,${y}px)`, opacity: 1 }, { transform: `translate(${x + (rtl ? -70 : 70)}px,${y - 46}px)`, opacity: 0 }],
            { duration: 520, easing: 'ease-in', fill: 'forwards' }).onfinish = () => { el.remove(); if (!--busy) sec.classList.remove('is-building'); };
        }, t + 520);
      }, { rootMargin: '0px 0px -18% 0px' });
      io.observe(blocks[list[0]]);
    });
  }

  /* ---------------------------------------------------------------------
     Text reveals: once, when a block enters the viewport
     --------------------------------------------------------------------- */
  agentBuild();
  const reveals = $$('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach((el) => io.observe(el));
    /* The pool only runs while the hero is on screen. */
    new IntersectionObserver((en) => { pool.on = en[0].isIntersecting; poolKick(); }).observe($('#hero'));
    document.addEventListener('visibilitychange', poolKick);
  }

  /* ---------------------------------------------------------------------
     Language: copy, direction, fonts (only the active pair), thread side
     --------------------------------------------------------------------- */
  function applyLang(next) {
    lang = next;
    root.lang = next;
    root.dir = next === 'ar' ? 'rtl' : 'ltr';
    document.title = T('doc.title');
    $$('[data-i18n]').forEach((el) => { el.innerHTML = T(el.dataset.i18n); });
    $$('[data-i18n-attr]').forEach((el) => {
      el.dataset.i18nAttr.split(';').forEach((pair) => { const [attr, key] = pair.split(':'); el.setAttribute(attr, T(key)); });
    });
    $$('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === next)));
    const fonts = $('#fonts'), href = (window.SAWN_FONTS || {})[next];
    if (fonts && href && fonts.getAttribute('href') !== href) fonts.href = href;
    renderPractices();
    renderTunnel();
    renderContact();
    poolBuild();
    storage.set('sawn-lang', next);
    thread('setRtl', next === 'ar');
    slabs.forEach((s) => { s.r = null; });
    measure();
    floodP = -1;
    update();
  }

  /* Switching keeps the section the visitor is reading in place. The page dissolves,
     grain by grain, into its twin in the other language (where the browser can). */
  function switchLang(next) {
    if (next === lang) return;
    const swap = () => {
      const y = innerHeight / 2;
      const sec = chapters.find((s) => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; }) || chapters[0];
      const before = sec.getBoundingClientRect().top;
      applyLang(next);
      const shift = sec.getBoundingClientRect().top - before;
      if (shift) scrollBy({ top: shift, behavior: 'instant' });
    };
    if (reduced || !document.startViewTransition) { swap(); return; }
    const vt = document.startViewTransition(swap);
    if (vt && vt.ready) vt.ready.catch(() => { /* skipped (hidden tab): the swap has still happened */ });
  }
  $$('.lang button').forEach((b) => b.addEventListener('click', () => switchLang(b.dataset.lang)));

  if (!reduced) grainTiles();
  buildStrokes();
  applyLang(lang);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { poolBuild(); remeasure(); });
  window.SAWN_READY = true;
})();
