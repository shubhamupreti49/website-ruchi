(() => {
  'use strict';

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];

  /* Mobile menu */
  const toggle = $('.nav-toggle');
  const menu = $('#menu');
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false);
      toggle.focus();
    }
  });

  /* Experience filter */
  const buttons = $$('.filters button');
  const entries = $$('.entry');
  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      let shown = 0;
      entries.forEach((entry) => {
        const match = filter === 'all' || entry.dataset.cat.split(' ').includes(filter);
        entry.hidden = !match;
        if (match) {
          shown += 1;
          entry.classList.add('visible');
        }
      });
      $('#filter-status').textContent = `${shown} roles shown`;
    });
  });

  /* Copy email */
  const copyButton = $('#copy-email');
  if (navigator.clipboard) {
    copyButton.hidden = false;
    copyButton.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(copyButton.dataset.email);
        $('#copy-status').textContent = 'Email address copied.';
      } catch {
        $('#copy-status').textContent = 'Could not copy. Please select the address instead.';
      }
    });
  }

  /* Photo viewer: without dialog support, the link opens the image itself */
  const lightbox = $('.lightbox');
  if (typeof lightbox.showModal === 'function') {
    const large = lightbox.querySelector('img');
    $$('[data-lightbox]').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        large.src = link.href;
        large.alt = link.querySelector('img').alt;
        lightbox.showModal();
      });
    });
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) lightbox.close();
    });
  }

  /* Footer year */
  $('#year').textContent = new Date().getFullYear();

  /* Contour lines behind the hero, a nod to watershed maps */
  const svg = $('.contours');
  for (let ring = 1; ring <= 14; ring += 1) {
    let d = '';
    for (let step = 0; step <= 120; step += 1) {
      const a = (step / 120) * Math.PI * 2;
      const r = ring * 20 + Math.sin(a * 3 + ring * 0.35) * ring * 1.8 + Math.cos(a * 5) * ring * 0.7;
      d += `${step ? 'L' : 'M'}${(300 + r * Math.cos(a)).toFixed(1)} ${(300 + r * Math.sin(a)).toFixed(1)}`;
    }
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', `${d}Z`);
    svg.appendChild(path);
  }

  if (!('IntersectionObserver' in window)) return;

  /* Fade sections in as they appear */
  const reveal = new IntersectionObserver((items) => {
    items.forEach((item) => {
      if (item.isIntersecting) {
        item.target.classList.add('visible');
        reveal.unobserve(item.target);
      }
    });
  }, { rootMargin: '0px 0px -40px 0px' });
  $$('.card, .entry').forEach((el) => {
    el.classList.add('reveal');
    reveal.observe(el);
  });

  /* Highlight the current section in the menu */
  const links = $$('#menu a');
  const spy = new IntersectionObserver((items) => {
    items.forEach((item) => {
      if (!item.isIntersecting) return;
      links.forEach((link) => {
        if (link.hash === `#${item.target.id}`) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  $$('main section').forEach((section) => spy.observe(section));
})();
