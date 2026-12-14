/* =========================================================================
   HOME — hero with the name and the five projects, works list/grid
   ========================================================================= */

(() => {
  const { $, $$, splitChars, splitWords, fit, stretchy, reduce, touch } = Site;
  const P = Site.projects;
  const pad = (n) => String(n).padStart(2, '0');
  const href = (p) => `project.html?p=${p.slug}`;
  // A live preview (iframe) only loads the first time it's played, so the home page stays light:
  // nothing heavy runs until you hover a project. It plays as soon as it's loaded.
  const frame = (p, cls = 'preview-frame') => {
    const f = document.createElement('iframe');
    f.className = cls;
    f.dataset.src = `${p.preview}?embed`;
    f.addEventListener('load', () => { if (f.getAttribute('src') && f.dataset.want === 'play') f.contentWindow.postMessage('play', '*'); });
    f.title = `${p.title}, live preview`;
    f.tabIndex = -1;
    f.setAttribute('aria-hidden', 'true');
    return f;
  };
  const tell = (f, msg) => f && f.contentWindow && f.contentWindow.postMessage(msg, '*');

  // A live preview is either an HTML fold (p.preview → iframe) or a muted clip (p.video → video).
  const hasLive = (p) => !!(p && (p.preview || p.video || p.still));
  const liveEl = (p) => {
    if (p.still) {
      const img = new Image();
      img.className = 'preview-frame preview-still';
      img.src = p.still;
      img.alt = '';
      return img;
    }
    if (!p.video) return frame(p);
    const v = document.createElement('video');
    v.className = 'preview-frame preview-video';
    if (p.videoPos) v.style.objectPosition = p.videoPos; // keeps the clip's own title in view when the sides get cropped
    v.src = Site.vsrc(p.video);
    v.muted = true;
    v.setAttribute('muted', '');
    v.loop = true;
    v.playsInline = true;
    v.preload = 'none'; // loads when it's first played
    v.setAttribute('aria-hidden', 'true');
    return v;
  };
  // 'play' restarts a clip from the top (like the fold's puk bursting again), 'pause' stops it
  const control = (el, msg) => {
    if (el && el.classList.contains('preview-scaled')) el = el.firstElementChild;
    if (!el) return;
    if (el.tagName === 'IFRAME') {
      el.dataset.want = msg;
      if (msg === 'play' && !el.getAttribute('src')) { el.src = el.dataset.src; return; } // plays on load
      return tell(el, msg);
    }
    if (el.tagName !== 'VIDEO') return;
    if (msg === 'play') { el.currentTime = 0; el.play().catch(() => {}); }
    if (msg === 'pause') el.pause();
  };
  const isLight = (hex) => {
    const n = parseInt(hex.replace('#', ''), 16);
    return ((n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) / 255 > 0.5;
  };

  /* ------------------------------------------------------------------ HERO */
  // "Luca Hauspie" big in the middle, the five projects as thumbnails along the bottom (swipe on phones)

  const hero = $('.hero');
  const title = $('.hero__title', hero);
  const strip = $('.hero__strip', hero);
  const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  $$('[data-count]').forEach((el) => (el.textContent = el.dataset.count === 'word' ? words[P.length] || P.length : pad(P.length)));

  title.insertAdjacentHTML('beforeend', ['Luca', 'Hauspie'].map((l) => `<span class="line" aria-hidden="true"><span class="line__in">${l}</span></span>`).join(''));
  $$('.line__in', title).forEach(splitChars);
  strip.style.setProperty('--n', P.length);
  strip.innerHTML = P.map((p, i) => `
    <a class="thumb" href="${href(p)}" data-label="${p.title}" data-cursor="${Site.t('viewCase')}">
      <span class="thumb__img screen"><img src="${p.cover}" alt="${p.title}, cover"${i > 1 ? ' loading="lazy"' : ''}></span>
      <span class="thumb__label"><span>${p.title}</span><span>${p.year}</span></span>
    </a>`).join('');
  const thumbs = $$('.thumb', strip);
  // hover a project: its live preview (fold, clip or still) takes over the whole hero,
  // growing out of the thumbnail and shrinking back into it. The other thumbnails step back.
  // the free band of the hero: under the nav, above the project strip (the strip's layout box ignores the thumbs' scaling)
  const safeBand = () => {
    const h = hero.getBoundingClientRect();
    const head = $('.header');
    return {
      top: (head ? head.offsetHeight : 66) + 8,
      bottom: Math.max(0, h.bottom - strip.getBoundingClientRect().top) + 16,
    };
  };
  const takeovers = P.map((p, i) => {
    if (!hasLive(p)) return null;
    const layer = document.createElement('div');
    layer.className = 'hero__takeover';
    const f = layer.appendChild(liveEl(p));
    if (p.video && !p.bare) layer.appendChild(Site.liveTitle(p));
    if (f.tagName === 'IFRAME') {
      f.addEventListener('load', () => {
        if (!f.getAttribute('src')) return; // the empty iframe fires 'load' before its real src is set
        tell(f, { corners: false }); // the project strip sits where the fold's corner texts would be
        tell(f, { safe: safeBand() }); // keep the fold's type clear of the nav and the project strip
        if (current === i) tell(f, 'play');
      });
    }
    hero.appendChild(layer);
    return layer;
  });
  let bandTimer = 0;
  addEventListener('resize', () => {
    clearTimeout(bandTimer);
    bandTimer = setTimeout(() => takeovers.forEach((layer) => {
      const f = layer && layer.firstElementChild;
      if (f && f.tagName === 'IFRAME' && f.getAttribute('src')) tell(f, { safe: safeBand() });
    }), 150);
  });
  // clip-path that matches a thumbnail, so the takeover grows out of it
  const thumbClip = (i) => {
    const h = hero.getBoundingClientRect();
    const r = $('.thumb__img', thumbs[i]).getBoundingClientRect();
    return `inset(${r.top - h.top}px ${h.right - r.right}px ${h.bottom - r.bottom}px ${r.left - h.left}px)`;
  };
  const cs = getComputedStyle(document.documentElement);
  const base = { bg: cs.getPropertyValue('--bg').trim() || '#fbfbf9', fg: cs.getPropertyValue('--fg').trim() || '#1b1a18' };
  gsap.set(hero, { '--hero-bg': base.bg, '--hero-fg': base.fg });

  let current = -1;
  const show = (i) => {
    if (i === current) return;
    current = i;
    const p = P[i];
    const live = hasLive(p);
    // a video changes from frame to frame: light text with a shadow on top of it
    document.body.classList.toggle('is-video-hero', !!(p && p.video));
    Site.setHeader(p && (p.video || isLight(p.ink)) ? 'dark' : 'light');
    gsap.to(hero, { '--hero-fg': p ? p.ink : base.fg, duration: 0.4, ease: 'power2.out' });
    gsap.to($('.hero__stage', hero), { opacity: live ? 0 : 1, duration: 0.4 });
    gsap.to(thumbs, {
      opacity: (k) => (i < 0 || k === i ? 1 : 0.7),
      scale: (k) => (live && k !== i ? 0.8 : 1),
      transformOrigin: '50% 100%', duration: reduce ? 0 : 0.6, ease: 'expo.out', overwrite: 'auto',
    });
    takeovers.forEach((layer, k) => {
      if (!layer) return;
      const f = layer.firstElementChild;
      if (k === i) {
        layer.classList.add('is-on');
        control(f, 'play');
        const lines = $$('.live-title .line__in', layer);
        if (lines.length && !reduce) {
          gsap.fromTo(lines, { yPercent: 110 }, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, delay: 0.35 });
        }
        gsap.fromTo(layer, { clipPath: thumbClip(k) },
          { clipPath: 'inset(0px 0px 0px 0px)', duration: reduce ? 0 : 0.9, ease: 'expo.inOut', overwrite: true });
      } else if (layer.classList.contains('is-on')) {
        gsap.to(layer, {
          clipPath: thumbClip(k), duration: reduce ? 0 : 0.6, ease: 'expo.inOut', overwrite: true,
          onComplete: () => { layer.classList.remove('is-on'); control(f, 'pause'); },
        });
      }
    });
  };
  if (!touch) {
    thumbs.forEach((t, i) => {
      t.addEventListener('pointerenter', () => show(i));
      t.addEventListener('focus', () => show(i));
    });
    strip.addEventListener('pointerleave', () => show(-1));
    strip.addEventListener('focusout', (e) => !strip.contains(e.relatedTarget) && show(-1));
    // the folds react to the pointer
    hero.addEventListener('pointermove', (e) => {
      const layer = takeovers[current];
      const f = layer && $('iframe', layer);
      if (f) tell(f, { pointer: [e.clientX / innerWidth, e.clientY / innerHeight] });
    });
  }
  fit(title);
  document.fonts && document.fonts.ready.then(() => fit(title));
  addEventListener('resize', () => fit(title));
  // the 3D logo; if WebGL or the model fails, the name in type stays
  const canvas3d = $('.hero__3d', hero);
  let logo = null;
  import('./logo3d.js').then(({ createLogo }) => createLogo(canvas3d, { reduce })).then((l) => {
    logo = l;
    hero.classList.add('has-3d');
    Site.onReady(() => logo.intro());
  }).catch(() => canvas3d.remove());

  if (!reduce) {
    gsap.set($$('.ch', title), { yPercent: 110 });
    gsap.set(thumbs, { opacity: 0, y: 16 });
    Site.onReady(() => gsap.timeline()
      .to($$('.ch', title), { yPercent: 0, duration: 1.6, ease: 'power3.out', stagger: 0.04 })
      .to(thumbs, { opacity: 1, y: 0, duration: 1.4, ease: 'power2.out', stagger: 0.08 }, 0.5));
  }

  /* --------------------------------------------------------------- MARQUEE */


  /* ----------------------------------------------------------------- WORKS */

  // the sixth card: a way through to Mooore work, its covers as a mosaic
  function moreCard() {
    const O = window.OTHER || [];
    if (!O.length) return '';
    return `
    <a class="card card--more" href="others.html" data-label="${Site.t('othersTitle')}" data-cursor="${Site.t('othersTitle')}">
      <span class="card__media"><span class="more-mosaic more-mosaic--${Math.min(O.length, 3)}">${O.slice(0, 3).map((o) => `<img src="${o.cover}" alt="" loading="lazy">`).join('')}</span></span>
      <span class="card__text">
        <h3 class="card__title display">${Site.t('othersTitle')}</h3>
        <span class="card__meta mono"><span>${O.map((o) => o.title).join(', ')}</span><span>${O.length} more projects <span class="card__arrow">→</span></span></span>
      </span>
    </a>`;
  }

  // one card per project, all the same size, two by two
  const cards = $('.works__cards');
  cards.innerHTML = P.map((p, i) => `
    <a class="card" href="${href(p)}" data-label="${p.title}" data-cursor="${Site.t('viewCase')}">
      <span class="card__media"><img src="${p.cover}" alt="${p.title}, cover" loading="lazy"></span>
      <span class="card__text">
        <h3 class="card__title display">${p.title}</h3>
        <span class="card__meta mono"><span>${p.tags.join(', ')}</span><span>${p.year} <span class="card__arrow">→</span></span></span>
      </span>
    </a>`).join('') + moreCard();
  cards.dataset.reveal = 'stagger';

})();
