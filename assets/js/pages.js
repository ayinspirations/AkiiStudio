/* akii studio — Unterseiten: normal scroll, Apple-style motion */
(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Global nav: burger on phones ---- */
  const gnav = document.querySelector('.gnav');
  const burger = document.querySelector('.gnav__burger');
  if (gnav && burger) {
    burger.addEventListener('click', () => {
      const open = gnav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(open));
    });
    gnav.querySelectorAll('.gnav__links a').forEach((a) =>
      a.addEventListener('click', () => gnav.classList.remove('is-open')));
  }

  /* ---- A reload always starts at the top ---- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const nav0 = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (nav0 && nav0.type === 'reload') {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    window.scrollTo(0, 0);
  }

  /* ---- Rise into view ----
     One rule for every page: every tile and every text block rises from
     below once its top edge crosses a line near the bottom of the screen.
     They start hidden from the first paint (html.js is set in the <head>
     and pages.css hides the same selectors), so nothing flashes up and
     drops away when this script arrives. What crosses together starts
     together, staggered top-to-bottom, left-to-right. An element inside
     one that already rises is simply shown with its parent.
     An IntersectionObserver does the watching: no layout reads while the
     finger scrolls, which is what kept phones from scrolling smoothly. */
  const SEL = ['.phero .eyebrow', '.phero h1', '.phero__lead', '.phero__ctas', '.phero__media', '.psec__head > *', '.psec > h2', '.tile', '.steps li', '.checks li', '.card', '.statement p', '.faq__item', '.cta__inner', '.study__media', '.study__head > *', '.facts', '.prose-body > *', '.article__head > *', '.toc', '.author', '.legal > *'].join(',');
  const all = [...document.querySelectorAll(SEL)];
  const items = all.filter((el) => !all.some((o) => o !== el && o.contains(el)));
  all.forEach((el) => { if (!items.includes(el)) el.classList.add('is-in'); });
  if (reduced || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
  } else {
    items.forEach((el) => el.classList.add('rv'));

    /* Pictures are fetched and decoded one screen ahead, so a tile never
       rises empty and has its picture pop in afterwards. */
    const ready = new Map();   // element -> promise that its images are decoded
    const prep = (el) => {
      if (ready.has(el)) return ready.get(el);
      const imgs = [...el.querySelectorAll('img')];
      imgs.forEach((img) => { if (img.loading === 'lazy') img.loading = 'eager'; });
      const pr = Promise.all(imgs.map((img) => (img.decode ? img.decode() : Promise.resolve()).catch(() => {})));
      ready.set(el, pr);
      return pr;
    };
    const ahead = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { prep(en.target); ahead.unobserve(en.target); }
    }), { rootMargin: '0px 0px 100% 0px' });

    const io = new IntersectionObserver((entries) => {
      const now = entries
        .filter((en) => en.isIntersecting || en.boundingClientRect.bottom < 0)
        .sort((a, b) => (Math.round(a.boundingClientRect.top / 8) - Math.round(b.boundingClientRect.top / 8))
          || (a.boundingClientRect.left - b.boundingClientRect.left));
      now.forEach((en, k) => {
        const el = en.target;
        io.unobserve(el);
        el.style.setProperty('--rd', (Math.min(k, 8) * 0.09).toFixed(2) + 's');
        // rise once the picture is ready (at most 700 ms of waiting)
        const go = () => { if (!el.classList.contains('is-in')) el.classList.add('is-in'); };
        Promise.race([prep(el), new Promise((r) => setTimeout(r, 700))]).then(() => requestAnimationFrame(go));
        // marks the rise as over (hover effects may take over); the layer stays
        setTimeout(() => el.classList.add('rv-done'), 1500 + Math.min(k, 8) * 90);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0 });
    // let the hidden state paint first, so what is already on screen also rises
    requestAnimationFrame(() => requestAnimationFrame(() => items.forEach((el) => { ahead.observe(el); io.observe(el); })));
  }

  /* ---- Hero photo: the frame stays put, the picture zooms in a little ----
     Like Apple's product pages: as you scroll, the image inside its rounded
     frame slowly moves closer. Where the browser can tie an animation to
     scrolling (CSS scroll timeline) it runs entirely off the main thread;
     elsewhere a light rAF loop sets the scale. */
  const heroImg = document.querySelector('.phero__media img');
  if (heroImg && !reduced && !(window.CSS && CSS.supports('animation-timeline: view()'))) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = heroImg.parentElement.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      heroImg.style.transform = 'scale(' + (1 + 0.14 * p).toFixed(4) + ')';
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  /* ---- FAQ: one answer open at a time ---- */
  const faq = document.querySelector('.faq');
  if (faq) {
    faq.querySelectorAll('.faq__q').forEach((btn) => {
      btn.setAttribute('aria-expanded', 'false');
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq__item');
        const open = !item.classList.contains('is-open');
        faq.querySelectorAll('.faq__item.is-open').forEach((o) => {
          o.classList.remove('is-open');
          o.querySelector('.faq__q').setAttribute('aria-expanded', 'false');
        });
        item.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', String(open));
      });
    });
  }

  /* ---- Local nav: mark the section in view ---- */
  const lnavLinks = [...document.querySelectorAll('.lnav__links a[href^="#"]')];
  if (lnavLinks.length && 'IntersectionObserver' in window) {
    const map = new Map(lnavLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const spy = new IntersectionObserver((entries) => entries.forEach((e) => {
      const a = map.get(e.target.id);
      if (a && e.isIntersecting) {
        lnavLinks.forEach((l) => l.classList.remove('is-active'));
        a.classList.add('is-active');
      }
    }), { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const el = document.getElementById(id); if (el) spy.observe(el); });
  }

  /* ---- Year ---- */
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
