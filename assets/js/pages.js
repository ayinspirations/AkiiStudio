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
     One rule for every page: an element rises from below once its top edge
     crosses a fixed line near the bottom of the screen (never a share of its
     area, so tall and short tiles behave the same). Everything that crosses
     in the same frame (a row of tiles, a heading with its lead) starts
     together, staggered top-to-bottom, left-to-right. Elements inside an
     element that already rises are left alone, so nothing moves twice. */
  const SEL = [
    '.phero .eyebrow', '.phero h1', '.phero__lead', '.phero__ctas',
    '.psec__head > *', '.tile', '.steps li', '.checks li', '.card',
    '.statement p', '.faq__item', '.cta__inner', '.study__media',
    '.study__head > *', '.facts',
    '.article__head > *', '.toc', '.author'
  ].join(',');
  const all = [...document.querySelectorAll(SEL)];
  const items = all.filter((el) => !all.some((o) => o !== el && o.contains(el)));
  if (reduced) {
    items.forEach((el) => el.classList.add('is-in'));
  } else {
    items.forEach((el) => el.classList.add('rv'));
    let pending = items.slice();
    const LINE = 0.9; // share of the screen height the top edge must pass
    const check = () => {
      if (!pending.length) return;
      const vh = window.innerHeight;
      const now = [];
      pending = pending.filter((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < vh * LINE || r.bottom < vh * LINE) { now.push([el, r]); return false; }
        return true;
      });
      now.sort((a, b) => (Math.round(a[1].top / 8) - Math.round(b[1].top / 8)) || (a[1].left - b[1].left));
      now.forEach(([el], k) => {
        el.style.setProperty('--rd', (Math.min(k, 8) * 0.09).toFixed(2) + 's');
        el.classList.add('is-in');
        // drop the compositing hint once the rise is over
        setTimeout(() => el.classList.add('rv-done'), 1500 + Math.min(k, 8) * 90);
      });
    };
    let queued = false;
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; check(); }); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    // let the hidden state paint first, so what is already on screen also rises
    requestAnimationFrame(() => requestAnimationFrame(check));
  }

  /* ---- Hero image grows to full size as it scrolls into place ---- */
  const heroImg = document.querySelector('.phero__media img');
  if (heroImg && !reduced) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = heroImg.getBoundingClientRect();
      const vh = window.innerHeight;
      /* 0 when the image top sits at the bottom of the screen, 1 when it has
         risen to 35% of the screen height */
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.65)));
      heroImg.style.setProperty('--hero-scale', (0.9 + 0.1 * p).toFixed(4));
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
