/* ==========================================================================
   SAWN — app script (EN / AR)
   Translations and language switching, the practice accordion, the contact
   rows, text reveals, the header state, and the scroll position handed to the
   3D thread (assets/js/thread.js). The page scrolls natively; the thread is
   optional and every call to it is guarded.
   ========================================================================== */
(() => {
  'use strict';
  if (!window.SAWN_I18N) return; // the inline head script then shows the static page

  const { CONTACT, STR, PRACTICES } = window.SAWN_I18N;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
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
    if (!threadOn) return;
    try { TH[method](...args); } catch (e) { threadOn = false; console.warn('SAWN thread stopped:', e); }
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
     Scroll: header state, chapter float for the thread, active method step.
     Positions are measured once and reused; the scroll handler only reads
     scrollY, once per animation frame.
     --------------------------------------------------------------------- */
  const hdr = $('.js-hdr');
  const chapters = $$('[data-chapter]').sort((a, b) => a.dataset.chapter - b.dataset.chapter);
  const methodEl = $('#method');
  const steps = $$('.step', methodEl);
  let mids = [], stepMids = [], methodTop = 0, methodBottom = 0;

  function measure() {
    const sy = scrollY;
    const mid = (el) => { const r = el.getBoundingClientRect(); return r.top + sy + r.height / 2; };
    mids = chapters.map(mid);
    stepMids = steps.map(mid);
    const r = methodEl.getBoundingClientRect();
    methodTop = r.top + sy; methodBottom = r.bottom + sy;
  }

  /* c = i + how far the viewport centre has travelled from chapter i's centre to the next one's. */
  function chapterFloat(y) {
    const last = mids.length - 1;
    if (y <= mids[0]) return 0;
    for (let i = 0; i < last; i++) {
      if (y < mids[i + 1]) return i + clamp((y - mids[i]) / (mids[i + 1] - mids[i]), 0, 1);
    }
    return last;
  }

  function update() {
    ticking = false;
    const y = scrollY + innerHeight / 2;
    hdr.classList.toggle('is-scrolled', scrollY > 8);
    thread('setScroll', chapterFloat(y));

    inMethod = y >= methodTop && y < methodBottom;
    let near = -1;
    if (inMethod) stepMids.forEach((m, i) => { if (near < 0 || Math.abs(m - y) < Math.abs(stepMids[near] - y)) near = i; });
    if (near !== activeStep) {
      activeStep = near;
      steps.forEach((s, i) => s.classList.toggle('is-active', i === near));
    }
    sendFocus(currentFocus());
  }
  let ticking = false;
  const requestUpdate = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  const remeasure = () => { measure(); requestUpdate(); };

  addEventListener('scroll', requestUpdate, { passive: true });
  addEventListener('resize', () => { thread('resize'); remeasure(); });
  if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe($('main')); // fonts, accordion, language
  addEventListener('load', remeasure);

  if (finePointer && !reduced) {
    let px = 0, py = 0, moving = false;
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      px = (e.clientX / innerWidth) * 2 - 1; py = (e.clientY / innerHeight) * 2 - 1;
      if (!moving) { moving = true; requestAnimationFrame(() => { moving = false; thread('setPointer', px, py); }); }
    }, { passive: true });
  }

  /* ---------------------------------------------------------------------
     Text reveals: once, when a block enters the viewport
     --------------------------------------------------------------------- */
  const reveals = $$('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach((el) => io.observe(el));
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
    renderContact();
    storage.set('sawn-lang', next);
    thread('setRtl', next === 'ar');
    measure();
    update();
  }

  /* Switching keeps the section the visitor is reading in place. */
  function switchLang(next) {
    if (next === lang) return;
    const y = innerHeight / 2;
    const sec = chapters.find((s) => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; }) || chapters[0];
    const before = sec.getBoundingClientRect().top;
    applyLang(next);
    const shift = sec.getBoundingClientRect().top - before;
    if (shift) scrollBy({ top: shift, behavior: 'instant' });
  }
  $$('.lang button').forEach((b) => b.addEventListener('click', () => switchLang(b.dataset.lang)));

  applyLang(lang);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
  window.SAWN_READY = true;
})();
