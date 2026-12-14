/* =========================================================================
   SHARED SITE ENGINE
   Header/footer, smooth scroll, cursor, page transitions, preloader,
   text splitting, fit-to-width type, stretchy variable-font effect, reveals.
   Page scripts (home.js, project.js, …) render their DOM synchronously and
   register hooks via Site.onInit / Site.onReady; boot runs on DOMContentLoaded.
   ========================================================================= */

(() => {
  const { SITE, PROJECTS } = window;
  const TEXT = window.TEXT || {};
  const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  // fill {placeholders} in a TEXT string
  const t = (key, vars = {}) => String(TEXT[key] ?? '').replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
  gsap.registerPlugin(ScrollTrigger);
  if (window.Flip) gsap.registerPlugin(Flip);

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;
  const page = document.body.dataset.page;

  const initHooks = [];
  const waits = []; // async page work (e.g. loading a project's Markdown) that boot waits for
  const readyHooks = [];
  let isReady = false;

  /* ---------------------------------------------------------------- utils */

  // Wrap text into words (.wd) and characters (.ch) so we can animate each letter.
  function splitChars(el) {
    const text = el.textContent.trim();
    el.textContent = '';
    el.setAttribute('aria-label', text);
    text.split(/\s+/).forEach((word, i, arr) => {
      const w = document.createElement('span');
      w.className = 'wd';
      w.setAttribute('aria-hidden', 'true');
      for (const c of word) {
        const s = document.createElement('span');
        s.className = 'ch';
        s.textContent = c;
        w.appendChild(s);
      }
      el.appendChild(w);
      if (i < arr.length - 1) el.appendChild(document.createTextNode(' '));
    });
    return $$('.ch', el);
  }

  // Wrap words of rich text into .w spans (keeps <em>, images etc. as single units).
  function splitWords(el) {
    const units = [];
    [...el.childNodes].forEach((node) => {
      if (node.nodeType === 3) {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.appendChild(document.createTextNode(part));
          const s = document.createElement('span');
          s.className = 'w';
          s.textContent = part;
          frag.appendChild(s);
          units.push(s);
        });
        node.replaceWith(frag);
      } else if (node.nodeType === 1) {
        node.classList.add('w');
        units.push(node);
      }
    });
    return units;
  }

  // Scale a title so its widest .line__in fills the element's width.
  function fit(el) {
    const ratio = parseFloat(el.dataset.fit) || 1;
    const inners = $$('.line__in', el);
    if (!inners.length) return;
    el.style.fontSize = '100px';
    inners.forEach((n) => (n.style.width = 'max-content'));
    const widest = Math.max(...inners.map((n) => n.getBoundingClientRect().width));
    inners.forEach((n) => (n.style.width = ''));
    let size = (100 * el.clientWidth * ratio) / widest;
    // optional height caps: data-fit-max-h="<ancestor selector>" or data-fit-vh="0.6" (share of viewport)
    const maxH = el.dataset.fitMaxH && el.closest(el.dataset.fitMaxH);
    if (maxH) size = Math.min(size, maxH.clientHeight / (inners.length * 0.86));
    if (el.dataset.fitVh) size = Math.min(size, (innerHeight * parseFloat(el.dataset.fitVh)) / (inners.length * 0.86));
    el.style.fontSize = `${size}px`;
  }
  const fitAll = () => $$('[data-fit]').forEach(fit);
  // Typekit fonts arrive when first used, after the first fit: measure again once they're in
  if (document.fonts) document.fonts.addEventListener('loadingdone', () => { fitAll(); window.ScrollTrigger && ScrollTrigger.refresh(); });

  // Letters swell (wider + heavier) as the pointer gets close — variable font magic.
  function stretchy(target, opts = {}) {
    const listen = opts.listen || target;
    const rest = opts.rest || { wd: 82, wg: 800 };
    const peak = opts.peak || { wd: 125, wg: 900 };
    const radius = opts.radius || 0.22; // fraction of viewport width
    let chars = [];
    let vals = [];
    let px = 0, py = 0, inside = false, settled = true;

    const refresh = () => {
      chars = $$('.ch', target);
      vals = chars.map(() => ({ wd: rest.wd, wg: rest.wg }));
      chars.forEach((c) => {
        c.style.setProperty('--wd', rest.wd);
        c.style.setProperty('--wg', rest.wg);
      });
    };
    refresh();
    if (reduce || touch) return { refresh }; // the letters swell towards a pointer; touch screens have none

    listen.addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; inside = true; settled = false; });
    listen.addEventListener('pointerleave', () => { inside = false; });

    const tick = (time) => {
      if (!chars.length || (!inside && settled)) return; // nothing to do: skip the measuring
      const box = target.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      let active = inside;
      if (!active && settled) return;
      const R = innerWidth * radius;
      const rects = active ? chars.map((c) => c.getBoundingClientRect()) : null;
      let moving = false;
      chars.forEach((c, i) => {
        let t = 0;
        if (active) {
          const r = rects[i];
          const d = Math.hypot(px - (r.left + r.width / 2), (py - (r.top + r.height / 2)) * 0.6);
          t = Math.max(0, 1 - d / R);
          t = t * t * (3 - 2 * t);
        }
        const v = vals[i];
        const tw = rest.wd + (peak.wd - rest.wd) * t;
        const tg = rest.wg + (peak.wg - rest.wg) * t;
        v.wd += (tw - v.wd) * 0.14;
        v.wg += (tg - v.wg) * 0.14;
        if (Math.abs(tw - v.wd) > 0.1) moving = true;
        c.style.setProperty('--wd', v.wd.toFixed(2));
        c.style.setProperty('--wg', v.wg.toFixed(1));
      });
      settled = !moving && !active;
    };
    gsap.ticker.add(tick);
    return { refresh };
  }

  // Scramble text into a new string.
  function scramble(el, text, duration = 0.6) {
    const glyphs = '!<>-_\\/[]{}—=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const from = el.textContent;
    const len = Math.max(from.length, text.length);
    const o = { p: 0 };
    gsap.killTweensOf(el._scr || {});
    el._scr = o;
    return gsap.to(o, {
      p: 1,
      duration,
      ease: 'none',
      onUpdate() {
        let out = '';
        for (let i = 0; i < len; i++) {
          const k = i / len;
          if (o.p > k + 0.25) out += text[i] || '';
          else if (o.p > k) out += glyphs[(Math.random() * glyphs.length) | 0];
          else out += from[i] || '';
        }
        el.textContent = out;
      },
      onComplete() { el.textContent = text; },
    });
  }

  // Click a big title: its letters flicker through a few random glyphs, left to right,
  // with a small squash and stretch, then settle. Calm on purpose: no flashes.
  const GLITCH_TITLES = '.hero__title, .page-hero__title, .wip-hero__title, .archive-hero__title, .contact-hero__title, .works__title, .process__title, .live__title';
  function glitch(el) {
    if (reduce || el.dataset.glitching || el.hasAttribute('data-glitch-off')) return;
    const chars = $$('.ch', el);
    if (!chars.length) return;
    el.dataset.glitching = '1';
    el.classList.add('is-glitch');
    el.dispatchEvent(new CustomEvent('glitch'));
    const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#&?';
    const r = gsap.utils.random;
    chars.forEach((c, k) => {
      const real = c.textContent;
      const tl = gsap.timeline({ delay: k * 0.045 });
      const flicks = 3 + Math.floor(r(0, 2));
      for (let f = 0; f < flicks; f += 1) {
        tl.call(() => { c.textContent = glyphs[(Math.random() * glyphs.length) | 0]; })
          .to(c, { scaleY: r(0.85, 1.15), skewX: r(-6, 6), duration: 0.09, ease: 'none' });
      }
      tl.call(() => { c.textContent = real; })
        .to(c, { scaleY: 1, skewX: 0, duration: 0.35, ease: 'back.out(2)' });
      if (k === chars.length - 1) tl.call(() => { delete el.dataset.glitching; el.classList.remove('is-glitch'); });
    });
  }
  function initGlitch() {
    $$(GLITCH_TITLES).forEach((el) => {
      if (el.closest('a') || el.classList.contains('sr-only')) return;
      el.classList.add('can-glitch');
      el.addEventListener('click', () => glitch(el));
    });
  }

  /* ------------------------------------------------------- header & footer */

  const path = location.pathname.split('/').pop() || 'index.html';
  const navLink = (href, label) =>
    `<a class="u-link${path === href ? ' is-active' : ''}" href="${href}">${label}</a>`;
  const socialLinks = () =>
    SITE.socials.map((s) => `<a class="u-link" href="${s.url}" target="_blank" rel="noopener">${s.label}</a>`).join('');

  // header: name left, main links in the middle (with counts), Contact as the one button.
  // On phones the links move into a full-screen menu.
  // a case page of one of the other projects (window.OTHER) lights up "Other projects" instead of "Work"
  const otherCase = (window.OTHER || []).some((o) => o.slug === new URLSearchParams(location.search).get('p'));
  const NAV = () => [
    { href: 'index.html#works', label: 'Work', count: PROJECTS.length, active: path === 'index.html' || (page === 'project' && !otherCase) },
    { href: 'others.html', label: 'Mooore work', active: path === 'others.html' || path === 'archive.html' || (page === 'project' && otherCase) },
    { href: 'wip.html', label: 'Now', active: path === 'wip.html' },
    { href: 'about.html', label: 'About', active: path === 'about.html' },
  ];
  function renderHeader() {
    const h = document.createElement('header');
    h.className = 'header';
    h.dataset.theme = 'light';
    const links = NAV().map((l) => `
          <a class="nav-link${l.active ? ' is-active' : ''}" href="${l.href}" data-label="${l.label}"${l.active ? ' aria-current="page"' : ''}>
            <span class="nav-link__text">${l.label}</span>
          </a>`).join('');
    h.innerHTML = `
      <a href="index.html" class="header__brand" data-label="Home">
        <span class="header__name">${SITE.name}</span>
        <span class="header__role mono">${SITE.role.join(' ')}</span>
      </a>
      <nav class="header__nav" aria-label="Main">${links}</nav>
      <div class="header__end">
        <a class="header__cta${path === 'contact.html' ? ' is-active' : ''}" href="contact.html" data-label="Contact">Contact</a>
        <button class="header__menu" type="button" aria-expanded="false" aria-controls="menu"><span class="header__bars" aria-hidden="true"><i></i><i></i></span><span class="sr-only">Menu</span></button>
      </div>`;
    // phone menu
    const menu = document.createElement('div');
    menu.className = 'menu';
    menu.id = 'menu';
    menu.setAttribute('aria-hidden', 'true');
    menu.innerHTML = `
      <nav class="menu__links display">
        ${[...NAV(), { href: 'contact.html', label: 'Contact', active: path === 'contact.html' }].map((l, i) => `
        <a class="menu__link${l.active ? ' is-active' : ''}" href="${l.href}" data-label="${l.label}"><span class="line"><span class="line__in">${l.label}</span></span></a>`).join('')}
      </nav>
      <div class="menu__foot mono">${socialLinks()}<a class="u-link" href="mailto:${SITE.email}">${SITE.email}</a></div>`;
    document.body.prepend(menu);
    const btn = $('.header__menu', h);
    const toggle = (open) => {
      document.documentElement.classList.toggle('menu-open', open);
      btn.setAttribute('aria-expanded', open);
      $('.sr-only', btn).textContent = open ? 'Close' : 'Menu';
      menu.setAttribute('aria-hidden', !open);
      if (open) {
        lenis && lenis.stop();
        gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: reduce ? 0 : 0.7, ease: 'expo.inOut' });
        gsap.fromTo($$('.menu__link .line__in', menu), { yPercent: 110 }, { yPercent: 0, duration: reduce ? 0 : 0.9, ease: 'expo.out', stagger: 0.06, delay: 0.25 });
      } else {
        lenis && lenis.start();
        gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: reduce ? 0 : 0.5, ease: 'expo.inOut' });
      }
    };
    btn.addEventListener('click', () => toggle(!document.documentElement.classList.contains('menu-open')));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) toggle(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.documentElement.classList.contains('menu-open')) toggle(false); });
    document.body.prepend(h);
    return h;
  }

  // icons from the 3D logo: the radiation sign and the traffic cone (currentColor, sized by CSS)
  const ICONS = {
    trefoil: (cls = '') => `<svg class="ico ico--trefoil ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.8 15.12L17.3 21.18A10.6 10.6 0 0 1 6.7 21.18L10.2 15.12A3.6 3.6 0 0 0 13.8 15.12ZM8.4 12.0L1.4 12.0A10.6 10.6 0 0 1 6.7 2.82L10.2 8.88A3.6 3.6 0 0 0 8.4 12.0ZM13.8 8.88L17.3 2.82A10.6 10.6 0 0 1 22.6 12.0L15.6 12.0A3.6 3.6 0 0 0 13.8 8.88Z" fill="currentColor"/><circle cx="12" cy="12" r="2.1" fill="currentColor"/></svg>`,
    // filled = being made; outline = not started yet
    cone: (filled = true, cls = '') => `<svg class="ico ico--cone ${cls}" viewBox="0 0 14 14" aria-hidden="true"><path d="M5.3 1.5h3.4L11 12H3z" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-linejoin="round"/><path d="M4.6 5h4.8M3.9 8.4h6.2" stroke="${filled ? 'var(--bg, #fff)' : 'currentColor'}" stroke-width="1.4"/><rect x="1" y="12" width="12" height="1.5" fill="currentColor"/></svg>`,
  };

  // 3D props from the hero scene in empty spots (js/props3d.js), loaded only when one comes near the screen
  function props3d() {
    const els = $$('.props3d');
    if (!els.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      import('./props3d.js').then((m) => m.mountProps(e.target, { reduce })).catch((err) => console.warn('props3d', err));
    }), { rootMargin: '300px' });
    els.forEach((el) => io.observe(el));
  }

  function renderFooter() {
    const slot = $('[data-footer]');
    if (!slot) return;
    const year = new Date().getFullYear();
    // the same footer on every page: picture + contact, then the links, then the small print
    slot.outerHTML = `
      <footer class="footer foot" data-header="dark">
        <div class="foot__body">
        <div class="foot__main">
          <div class="foot__say">
            <a class="foot__title display" href="contact.html" data-label="Contact">${t('footerBig')}</a>
            <p class="foot__role">${SITE.name}, ${SITE.role.join(' ').toLowerCase()} from ${SITE.location}.</p>
            <a class="foot__email u-link" data-email href="#"></a>
          </div>
          <div class="props3d props3d--foot" data-props="cone 1 0 0 0.35" aria-hidden="true"></div>
        </div>
        <div class="foot__cols mono">
          <div>
            <p class="foot__label">${t('footerPages')}</p>
            <a class="u-link" href="index.html#works" data-label="Work">Work</a>
            <a class="u-link" href="others.html" data-label="Mooore work">Mooore work</a>
            <a class="u-link" href="wip.html" data-label="Now">Now</a>
            <a class="u-link" href="about.html" data-label="About">About</a>
            <a class="u-link" href="contact.html" data-label="Contact">Contact</a>
          </div>
          <div><p class="foot__label">${t('footerElsewhere')}</p>${socialLinks()}</div>
          <div><p class="foot__label">${t('footerTime')}, ${SITE.location}</p><span data-clock></span></div>
        </div>
        <div class="foot__base mono">
          <span>©${year} ${SITE.name}. ${t('footerRights')}</span>
          <button class="u-link" data-top>${t('backToTop')}</button>
        </div>
        </div>
      </footer>`;
  }

  // every element with data-t="key" gets its text from window.TEXT (js/data.js)
  function fillText() {
    const n = PROJECTS.length;
    const img = (p) => p ? `<span class="inline-img"><img src="${p.cover}" alt=""></span>` : '';
    const vars = { archive: String((window.ARCHIVE || []).length).padStart(2, '0'), count: String(n).padStart(2, '0'), countWord: words[n] || n, img1: img(PROJECTS[0]), img2: img(PROJECTS[2]) };
    $$('[data-t]').forEach((el) => (el.innerHTML = t(el.dataset.t, vars)));
  }

  function fillSiteData() {
    $$('[data-email]').forEach((a) => {
      if (a.tagName === 'A') a.href = `mailto:${SITE.email}`;
      if (!a.children.length) a.textContent = SITE.email;
    });
    $$('[data-availability]').forEach((el) => (el.textContent = SITE.availability));
  }

  function startClock() {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: SITE.timezone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
    });
    const els = $$('[data-clock]');
    const upd = () => { const t = fmt.format(new Date()); els.forEach((e) => (e.textContent = t)); };
    upd();
    setInterval(upd, 1000);
  }

  // Header colour follows the section underneath it.
  function headerTheme(header) {
    $$('[data-header]').forEach((sec) => {
      ScrollTrigger.create({
        trigger: sec,
        start: 'top 40px',
        end: 'bottom 40px',
        onToggle: (self) => self.isActive && (header.dataset.theme = sec.dataset.header),
      });
    });
    // once the page scrolls, the header gets a backing in the page colour so it never sits on top of text
    ScrollTrigger.create({ start: 60, end: 'max', onToggle: (self) => header.classList.toggle('is-stuck', self.isActive) });
  }

  /* ---------------------------------------------------------------- lenis */

  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollTo = (target, opts = {}) => {
    if (lenis) lenis.scrollTo(target, { duration: 1.4, ...opts });
    else {
      const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + scrollY;
      window.scrollTo({ top: y, behavior: opts.immediate ? 'auto' : 'smooth' });
    }
  };

  /* --------------------------------------------------------------- cursor */

  let cursorLabel = null;
  function cursor() {
    if (touch || reduce) return;
    const dot = document.createElement('div');
    dot.className = 'cursor';
    const label = document.createElement('div');
    label.className = 'cursor-label mono';
    document.body.append(dot, label);

    const dx = gsap.quickTo(dot, 'x', { duration: 0.15, ease: 'power3' });
    const dy = gsap.quickTo(dot, 'y', { duration: 0.15, ease: 'power3' });
    const lx = gsap.quickTo(label, 'x', { duration: 0.5, ease: 'power3' });
    const ly = gsap.quickTo(label, 'y', { duration: 0.5, ease: 'power3' });
    addEventListener('pointermove', (e) => { dx(e.clientX); dy(e.clientY); lx(e.clientX); ly(e.clientY); });

    // for things that aren't elements (the TVs in the hero canvas): show or hide a label by hand
    cursorLabel = (text) => {
      if (text) { label.textContent = text; gsap.to(label, { scale: 1, duration: 0.4, ease: 'back.out(2)' }); gsap.to(dot, { scale: 0, duration: 0.3 }); }
      else { gsap.to(label, { scale: 0, duration: 0.3 }); gsap.to(dot, { scale: 1, duration: 0.3 }); }
    };
    document.addEventListener('pointerover', (e) => {
      const withLabel = e.target.closest('[data-cursor]');
      const link = e.target.closest('a, button, label');
      if (withLabel) {
        label.textContent = withLabel.dataset.cursor;
        gsap.to(label, { scale: 1, duration: 0.4, ease: 'back.out(2)' });
        gsap.to(dot, { scale: 0, duration: 0.3 });
      } else {
        gsap.to(label, { scale: 0, duration: 0.3 });
        gsap.to(dot, { scale: link ? 3.2 : 1, duration: 0.3 });
      }
    });
  }

  /* ------------------------------------------------------ page transition */

  // the overlay is in each page's HTML (so it's there before any paint); create it only as a fallback
  let overlay = $('.transition');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'transition';
    overlay.innerHTML = '<div class="transition__col"></div>'.repeat(5) + '<div class="transition__label display"></div>';
    document.body.appendChild(overlay);
  }
  const overlayLabel = $('.transition__label', overlay);
  // a calm fade with a spinning radioactive sign (yellow disc, blue trefoil); columns and label stay hidden
  overlay.insertAdjacentHTML('beforeend', `<svg class="transition__sign" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11.6" fill="var(--hz-yellow)" stroke="var(--hz-blue)" stroke-width="0.8"/><path d="M13.8 15.12L17.3 21.18A10.6 10.6 0 0 1 6.7 21.18L10.2 15.12A3.6 3.6 0 0 0 13.8 15.12ZM8.4 12.0L1.4 12.0A10.6 10.6 0 0 1 6.7 2.82L10.2 8.88A3.6 3.6 0 0 0 8.4 12.0ZM13.8 8.88L17.3 2.82A10.6 10.6 0 0 1 22.6 12.0L15.6 12.0A3.6 3.6 0 0 0 13.8 8.88Z" fill="var(--hz-blue)" transform="translate(12 12) scale(0.82) translate(-12 -12)"/><circle cx="12" cy="12" r="1.7" fill="var(--hz-blue)"/></svg>`);
  const sign = $('.transition__sign', overlay);
  const spin = gsap.to(sign, { rotation: 360, duration: 2.4, ease: 'none', repeat: -1 });
  const SHUT = 1, ABOVE = 0; // overlay opacity: shown / gone
  gsap.set(overlay, { opacity: SHUT });

  const samePage = (url) =>
    url.pathname.replace(/index\.html$/, '') === location.pathname.replace(/index\.html$/, '') &&
    url.search === location.search;

  function leave(href, label) {
    lenis && lenis.stop();
    try { sessionStorage.setItem('lh-label', label || ''); } catch (_) {}
    spin.play();
    // a white screen fills up from the bottom first, then the next page loads under it
    gsap.timeline({ onComplete: () => (location.href = href) })
      .set(overlay, { opacity: 1 })
      .fromTo(overlay, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'power3.inOut' }, 0)
      .fromTo(sign, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.6)' }, 0.3)
      .to({}, { duration: 0.1 });
  }

  function enter() {
    try { sessionStorage.removeItem('lh-label'); } catch (_) {}
    return gsap.timeline({ onComplete: () => spin.pause() })
      .to(sign, { scale: 0.6, opacity: 0, duration: 0.35, ease: 'power2.in' }, 0)
      // the white lifts off upwards, the new page (already in its own colours) underneath
      .fromTo(overlay, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.7, ease: 'power3.inOut' }, 0.15)
      .set(overlay, { opacity: 0, clipPath: 'inset(0% 0% 0% 0%)' })
      .from('main', { y: 30, duration: 1.2, ease: 'expo.out', clearProps: 'transform' }, 0.2);
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (samePage(url)) {
      if (url.hash) {
        const t = $(url.hash);
        if (t) { e.preventDefault(); scrollTo(t); }
      } else if (a.getAttribute('href').startsWith('index.html') || url.pathname === location.pathname) {
        e.preventDefault();
        scrollTo(0);
      }
      return;
    }
    e.preventDefault();
    if (reduce) return (location.href = url.href);
    const label = a.dataset.label || (url.pathname.split('/').pop().replace('.html', '') || 'Home');
    leave(url.href, label);
  });

  // Coming back via the browser's back button restores a cached page — reset overlay.
  addEventListener('pageshow', (e) => {
    if (e.persisted) { gsap.set(overlay, { opacity: 0, clipPath: 'inset(0% 0% 0% 0%)' }); spin.pause(); gsap.set(overlayLabel, { opacity: 0 }); lenis && lenis.start(); }
  });

  /* ------------------------------------------------------------ preloader */

  function preloader() {
    let seen = false;
    try { seen = sessionStorage.getItem('lh-loaded') === '1'; sessionStorage.setItem('lh-loaded', '1'); } catch (_) {}
    if (page !== 'home' || seen || reduce) return null;

    const el = document.createElement('div');
    el.className = 'preloader';
    // calm: the name, a thin line that fills slowly, a quiet counter; then it fades away
    el.innerHTML = `
      <div class="preloader__mid">
        <p class="preloader__name display">${SITE.name}</p>
        <div class="preloader__bar"><span></span></div>
        <p class="preloader__meta mono"><span>${SITE.role.join(' ')}</span><span class="preloader__count">000</span></p>
      </div>`;
    document.body.appendChild(el);
    gsap.set(overlay, { opacity: 0 });
    gsap.set(overlayLabel, { opacity: 0 });
    lenis && lenis.stop();

    const count = $('.preloader__count', el);
    const o = { v: 0 };
    return gsap.timeline()
      .to(o, {
        v: 100, duration: 2.4, ease: 'sine.inOut',
        onUpdate: () => (count.textContent = String(Math.round(o.v)).padStart(3, '0')),
      })
      .to($('.preloader__bar span', el), { scaleX: 1, duration: 2.4, ease: 'sine.inOut' }, 0)
      .to($('.preloader__mid', el), { opacity: 0, duration: 0.8, ease: 'power2.inOut' }, '+=0.2')
      .to(el, { opacity: 0, duration: 1.1, ease: 'power2.inOut' }, '-=0.3')
      .add(() => { el.remove(); lenis && lenis.start(); });
  }

  /* -------------------------------------------------------------- reveals */

  function prepareReveals() {
    if (reduce) return;
    $$('[data-reveal="lines"]').forEach((el) => gsap.set($$('.line__in', el), { yPercent: 105 }));
    $$('[data-reveal="chars"]').forEach((el) => gsap.set($$('.ch', el), { yPercent: 105, opacity: 0 }));
    $$('[data-reveal="fade"]').forEach((el) => gsap.set(el, { y: 40, opacity: 0 }));
    $$('[data-reveal="stagger"]').forEach((el) => gsap.set(el.children, { y: 48, opacity: 0 }));
    $$('[data-reveal="clip"]').forEach((el) => gsap.set(el, { clipPath: 'inset(12% 6% 12% 6%)', opacity: 0 }));
  }

  function playReveals() {
    if (reduce) return;
    const on = (el, fn) =>
      ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: fn });

    $$('[data-reveal="lines"]').forEach((el) =>
      on(el, () => gsap.to($$('.line__in', el), { yPercent: 0, duration: 1.6, ease: 'expo.out', stagger: 0.1 })));
    $$('[data-reveal="chars"]').forEach((el) =>
      on(el, () => gsap.to($$('.ch', el), { yPercent: 0, opacity: 1, duration: 1.5, ease: 'expo.out', stagger: 0.025 })));
    $$('[data-reveal="fade"]').forEach((el) =>
      on(el, () => gsap.to(el, { y: 0, opacity: 1, duration: 1.6, ease: 'expo.out' })));
    $$('[data-reveal="stagger"]').forEach((el) =>
      on(el, () => gsap.to(el.children, { y: 0, opacity: 1, duration: 1.5, ease: 'expo.out', stagger: 0.09 })));
    $$('[data-reveal="clip"]').forEach((el) =>
      on(el, () => gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 1.6, ease: 'expo.out', clearProps: 'clipPath' })));

    $$('[data-parallax]').forEach((img) => {
      gsap.fromTo(img, { yPercent: -15 }, {
        yPercent: 0, ease: 'none',
        scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  }

  function magnetic() {
    if (touch || reduce) return;
    $$('[data-magnetic]').forEach((el) => {
      const x = gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3.out' });
      const y = gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3.out' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        x((e.clientX - r.left - r.width / 2) * 0.15);
        y((e.clientY - r.top - r.height / 2) * 0.15);
      });
      el.addEventListener('pointerleave', () => { x(0); y(0); });
    });
  }

  /* ----------------------------------------------------------------- boot */

  async function boot() {
    const header = renderHeader();
    // keyboard users can jump past the header straight to the page
    const main = $('main');
    if (main) {
      main.id = main.id || 'content';
      main.tabIndex = -1;
      document.body.insertAdjacentHTML('afterbegin', `<a class="skip-link" href="#${main.id}">Skip to content</a>`);
      $('.skip-link').addEventListener('click', (e) => { e.preventDefault(); main.focus(); scrollTo(main); });
    }
    renderFooter();
    fillText();
    fillSiteData();
    startClock();
    cursor();

    const loader = preloader();

    try { await Promise.all(waits); } catch (err) { console.error(err); }
    fillText();
    $$('[data-split]').forEach(splitChars);
    try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]); } catch (_) {}
    fitAll();

    prepareReveals();
    initHooks.forEach((fn) => fn());
    initGlitch();
    props3d();
    headerTheme(header);
    magnetic();

    $$('[data-top]').forEach((b) => b.addEventListener('click', () => scrollTo(0, { duration: 2 })));

    ScrollTrigger.refresh();
    if (location.hash) {
      const t = $(location.hash);
      if (t) scrollTo(t, { immediate: true, force: true });
    }

    const go = () => {
      isReady = true;
      playReveals();
      readyHooks.forEach((fn) => fn());
    };
    if (loader) loader.add(go, '-=0.9');
    else if (reduce) { gsap.set(overlay, { opacity: 0 }); gsap.set(overlayLabel, { opacity: 0 }); go(); }
    else enter().add(go, 0.45);
    window.__siteBooted = true;

    let rw = innerWidth;
    let rt;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(onResize, 200); });
    function onResize() {
      if (touch && innerWidth === rw) return; // ignore mobile URL-bar height changes
      rw = innerWidth;
      fitAll();
      ScrollTrigger.refresh();
    }
  }

  document.addEventListener('DOMContentLoaded', boot);

  // every .mp4 in assets/ has a smaller .webm (VP9) next to it: use that where the browser plays it
  const webm = document.createElement('video').canPlayType('video/webm; codecs="vp9"') === 'probably';
  const vsrc = (url) => (webm && /\.mp4$/.test(url || '') ? url.replace(/\.mp4$/, '.webm') : url);

  window.Site = {
    $, $$, reduce, touch, splitChars, splitWords, fit, fitAll, stretchy, scramble, scrollTo, vsrc,
    get lenis() { return lenis; },
    glitch,
    t,
    // Subtitle line in the project's own style (.live-sub--<slug>).
    subTag(p, cls = '') {
      const el = document.createElement('p');
      el.className = `live-sub live-sub--${p.slug} ${cls}`;
      el.textContent = p.subtitle;
      return el;
    },
    // Big title laid over a project's video hero (home takeover + case page).
    liveTitle(p) {
      const el = document.createElement('div');
      el.className = 'live-title';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = `
        ${p.kicker ? `<p class="live-title__kicker mono">(${p.kicker})</p>` : ''}
        <div class="live-title__text display" data-fit="0.7" data-fit-vh="0.5">
          ${p.lines.map((l) => `<span class="line"><span class="line__in">${l}</span></span>`).join('')}
        </div>
        ${p.subtitle ? `<p class="live-title__sub"><span class="line"><span class="line__in">${p.subtitle}</span></span></p>` : ''}`;
      return el;
    },
    cursorLabel: (text) => cursorLabel && cursorLabel(text),
    setHeader: (theme) => { const h = $('.header'); if (h) h.dataset.theme = theme; },
    onInit: (fn) => initHooks.push(fn),
    wait: (promise) => waits.push(promise),
    onReady: (fn) => (isReady ? fn() : readyHooks.push(fn)),
    projects: PROJECTS,
    icons: ICONS,
  };
})();
