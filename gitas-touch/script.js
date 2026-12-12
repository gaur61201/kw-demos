/* Salon demo template — shared runtime (vanilla + self-hosted GSAP/ScrollTrigger). */
(() => {
  'use strict';
  const doc = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const DATA = JSON.parse($('#i18n').textContent);
  const CFG = DATA.cfg;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } },
  };
  const sess = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* storage blocked */ } },
  };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = window.gsap;
  const ST = window.ScrollTrigger;
  const motion = !!(G && ST) && !reduce;
  if (G && ST) G.registerPlugin(ST);
  const LANG_KEY = 'kwlang:' + CFG.slug;
  const escapeHTML = (s) => s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  /* ---------- words split (never letters: Arabic letters join) ---------- */
  function splitWords(el) {
    const text = el.textContent.trim().replace(/\s+/g, ' ');
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(' ').map((w) => `<span class="w" aria-hidden="true"><span class="wi">${escapeHTML(w)}</span></span>`).join(' ');
    return $$('.wi', el);
  }

  /* ---------- language ---------- */
  function waHref(l) { return `https://wa.me/${CFG.wa}?text=${encodeURIComponent(DATA[l].wa_text || '')}`; }
  function applyLang(l, opts = {}) {
    const d = DATA[l];
    if (!d) return;
    doc.lang = l;
    doc.dir = l === 'ar' ? 'rtl' : 'ltr';
    $$('[data-i18n]').forEach((el) => {
      const v = d[el.dataset.i18n];
      if (v != null) el.textContent = v;
    });
    $$('[data-i18n-attr]').forEach((el) => {
      el.dataset.i18nAttr.split('|').forEach((pair) => {
        const [attr, key] = pair.split(':');
        if (d[key] != null) el.setAttribute(attr, attr === 'title' && el.tagName === 'IFRAME' ? d[key] : d[key]);
      });
    });
    const md = $('meta[name="description"]');
    if (md && d.meta_desc) md.setAttribute('content', d.meta_desc);
    $$('.js-wa').forEach((a) => { a.href = waHref(l); });
    const titleEl = $('[data-split]');
    if (titleEl) {
      const words = splitWords(titleEl);
      if (opts.replay && motion) G.from(words, { yPercent: 115, duration: 0.9, stagger: 0.06, ease: 'expo.out' });
    }
    if (opts.save) {
      store.set(LANG_KEY, l);
      try {
        const u = new URL(location.href);
        u.searchParams.set('lang', l);
        history.replaceState(null, '', u.pathname + u.search + u.hash);
      } catch (e) { /* ignore */ }
    }
    if (ST) {
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ST.refresh());
      else ST.refresh();
    }
  }
  const qp = new URLSearchParams(location.search).get('lang');
  const saved = store.get(LANG_KEY);
  const startLang = qp === 'ar' || qp === 'en' ? qp : saved === 'ar' || saved === 'en' ? saved : doc.lang;
  applyLang(startLang === doc.lang ? doc.lang : startLang);
  const langBtn = $('.lang-btn');
  if (langBtn) langBtn.addEventListener('click', () => applyLang(doc.lang === 'ar' ? 'en' : 'ar', { replay: true, save: true }));

  /* ---------- nav solid on scroll ---------- */
  const nav = $('#nav');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { nav.classList.toggle('is-solid', window.scrollY > 40); ticking = false; });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  const menu = $('#mobile-menu');
  const menuBtn = $('.menu-btn');
  if (menu) menu.hidden = false;
  function setMenu(open) {
    if (!menu || !menuBtn) return;
    doc.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    const key = open ? 'menu_close' : 'menu_open';
    menuBtn.setAttribute('aria-label', DATA[doc.lang][key]);
    menuBtn.dataset.i18nAttr = 'aria-label:' + key;
    if (open) {
      if (motion) {
        G.fromTo($$('.mm-link', menu), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: 'expo.out', delay: 0.15 });
        G.fromTo($('.mm-foot', menu), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', delay: 0.4 });
      }
      const first = $('.mm-link', menu);
      if (first) setTimeout(() => first.focus({ preventScroll: true }), 300);
    }
  }
  if (menuBtn) menuBtn.addEventListener('click', () => setMenu(!doc.classList.contains('menu-open')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && doc.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); } });

  /* ---------- smooth anchor scrolling ---------- */
  function scrollToY(y) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    y = Math.max(0, Math.min(y, max));
    if (reduce) { window.scrollTo({ top: y, behavior: 'instant' }); return; }
    const start = window.scrollY;
    const dist = y - start;
    const dur = Math.min(1500, 450 + Math.abs(dist) * 0.3);
    let t0 = null;
    const step = (ts) => {
      if (t0 === null) t0 = ts;
      const p = Math.min(1, (ts - t0) / dur);
      const e = 1 - Math.pow(1 - p, 4);
      window.scrollTo({ top: start + dist * e, behavior: 'instant' });
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = document.getElementById(id.slice(1));
    if (!target) return;
    e.preventDefault();
    const wasOpen = doc.classList.contains('menu-open');
    if (wasOpen) setMenu(false);
    const navH = id === '#top' ? 0 : 64;
    const go = () => scrollToY(target.getBoundingClientRect().top + window.scrollY - navH);
    wasOpen ? setTimeout(go, 250) : go();
  });

  /* ---------- forms (demo mode: no network) ---------- */
  $$('.js-date').forEach((inp) => { try { inp.min = new Date().toISOString().slice(0, 10); } catch (e) { /* ignore */ } });
  $$('.js-demo-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      $$('input[required]', form).forEach((inp) => {
        const bad = !inp.value.trim();
        inp.classList.toggle('invalid', bad);
        if (bad && ok) { inp.focus(); ok = false; }
      });
      if (!ok) return;
      const note = $('.form-note', form);
      if (note) {
        note.hidden = false;
        if (motion) G.fromTo(note, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' });
        note.scrollIntoView({ block: 'nearest' });
      }
    });
    form.addEventListener('input', (e) => { if (e.target.classList) e.target.classList.remove('invalid'); });
  });

  /* ---------- dialogs: popup + lightbox ---------- */
  const popup = $('#popup');
  const lightbox = $('#lightbox');
  function openDialog(dlg) {
    if (!dlg || dlg.open) return;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    const card = dlg.firstElementChild;
    if (motion && card) G.fromTo(dlg === popup ? card : $('img', dlg), { scale: 0.94, opacity: 0, y: 16 }, { scale: 1, opacity: 1, y: 0, duration: 0.6, ease: 'expo.out' });
  }
  function closeDialog(dlg) { if (dlg && dlg.open) { if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open'); } }
  $$('dialog').forEach((dlg) => {
    $$('.js-close', dlg).forEach((b) => b.addEventListener('click', () => closeDialog(dlg)));
    dlg.addEventListener('click', (e) => { if (e.target === dlg) closeDialog(dlg); });
  });
  if (lightbox) {
    $$('.g-item').forEach((btn) => btn.addEventListener('click', () => {
      const img = $('img', lightbox);
      const src = $('img', btn);
      img.src = btn.dataset.full;
      img.alt = src ? src.alt : '';
      openDialog(lightbox);
    }));
    lightbox.addEventListener('click', (e) => { if (e.target.tagName === 'IMG') closeDialog(lightbox); });
  }
  if (popup && !sess.get('kwpopup:' + CFG.slug)) {
    setTimeout(() => {
      if (sess.get('kwpopup:' + CFG.slug)) return;
      if (doc.classList.contains('menu-open') || $$('dialog[open]').length) return;
      sess.set('kwpopup:' + CFG.slug, '1');
      openDialog(popup);
    }, 15000);
  }

  /* ---------- preloader + hero intro ---------- */
  const pre = $('#preloader');
  const plName = $('.pl-name');
  function heroIn() {
    if (!motion) return;
    const tl = G.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hero-media img', { scale: 1.14, duration: 2.2, ease: 'power3.out' }, 0)
      .from('[data-split] .wi', { yPercent: 115, duration: 1.1, stagger: 0.07 }, 0.15)
      .from('.hero-fade', { y: 26, opacity: 0, duration: 1, stagger: 0.1 }, 0.45)
      .from('.nav-inner > *', { y: -16, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.3);
  }
  function finishPreloader() {
    if (!pre) { heroIn(); return; }
    if (!motion) { pre.remove(); return; }
    G.timeline({ onComplete: () => pre.remove() })
      .to('.pl-inner', { y: -24, opacity: 0, duration: 0.45, ease: 'power2.in' })
      .to(pre, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '-=0.1')
      .add(heroIn, '-=0.55');
  }
  if (pre && motion) {
    pre.style.animation = 'none';
    const words = plName ? splitWords(plName) : [];
    const tl = G.timeline();
    tl.from('.pl-logo', { scale: 0.7, opacity: 0, duration: 0.8, ease: 'expo.out' })
      .from(words, { yPercent: 110, duration: 0.8, stagger: 0.07, ease: 'expo.out' }, '-=0.5')
      .to('.pl-bar span', { scaleX: 1, duration: 1, ease: 'power2.inOut' }, '-=0.6');
    const loaded = new Promise((res) => {
      if (document.readyState === 'complete') res();
      else window.addEventListener('load', res, { once: true });
    });
    const cap = new Promise((res) => setTimeout(res, 2300));
    const minShow = new Promise((res) => setTimeout(res, 1500));
    Promise.all([Promise.race([loaded, cap]), minShow]).then(finishPreloader);
  } else {
    finishPreloader();
  }

  /* ---------- scroll motion ---------- */
  if (!motion) return;
  const mm = G.matchMedia();
  mm.add({ desk: '(min-width: 768px)', mob: '(max-width: 767px)' }, (ctx) => {
    const { desk } = ctx.conditions;
    const dist = desk ? 56 : 28;
    const dur = desk ? 1.1 : 0.75;

    $$('[data-reveal]').forEach((el) => {
      G.from(el, { y: dist, opacity: 0, duration: dur, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
    $$('.kicker').forEach((el) => {
      G.from(el, { opacity: 0, x: (doc.dir === 'rtl' ? 1 : -1) * 24, duration: dur, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });
    $$('[data-reveal-x]').forEach((el) => {
      G.from(el, { x: (doc.dir === 'rtl' ? 1 : -1) * dist * 1.4, opacity: 0, duration: dur * 1.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    });
    $$('[data-stagger]').forEach((group) => {
      const items = Array.from(group.children);
      G.set(items, { y: dist, opacity: 0 });
      ST.batch(items, {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => G.to(batch, { y: 0, opacity: 1, duration: dur, stagger: desk ? 0.1 : 0.06, ease: 'power3.out', overwrite: true }),
      });
    });

    // parallax
    G.to('.hero-media img', { yPercent: desk ? 14 : 7, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    G.to('.hero-content', { yPercent: desk ? -18 : -8, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true } });
    const aboutImg = $('.arch img');
    if (aboutImg) G.fromTo(aboutImg, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.arch', start: 'top bottom', end: 'bottom top', scrub: true } });
    if (desk) {
      $$('.g-item img').forEach((img) => {
        G.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    }

    // counters
    $$('[data-count]').forEach((el) => {
      const end = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.decimals || '0', 10);
      const o = { v: 0 };
      el.textContent = (0).toFixed(dec);
      G.to(o, {
        v: end, duration: desk ? 2 : 1.4, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onUpdate: () => { el.textContent = o.v.toFixed(dec); },
        onComplete: () => { el.textContent = end.toFixed(dec); },
      });
    });
  });

  window.addEventListener('load', () => ST.refresh());
})();
