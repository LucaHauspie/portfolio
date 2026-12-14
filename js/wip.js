/* =========================================================================
   WORK IN PROGRESS: items from window.WIP (js/data.js), texts from content/wip.md
   ========================================================================= */

(() => {
  const { $ } = Site;
  const W = window.WIP || [];
  const esc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');

  const load = async () => {
    let md = '';
    try {
      const res = await fetch('content/wip.md', { cache: 'no-cache' });
      if (res.ok) md = await res.text();
    } catch (_) { /* opened as a file: no texts */ }
    md = md.replace(/<!--[\s\S]*?-->/g, '');
    const sections = {};
    md.split(/^##\s+/m).slice(1).forEach((chunk) => {
      const nl = chunk.indexOf('\n');
      sections[chunk.slice(0, nl < 0 ? undefined : nl).trim().toLowerCase()] = nl < 0 ? '' : chunk.slice(nl + 1).trim();
    });
    const paras = (t) => String(t || '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean).map((x) => `<p>${esc(x)}</p>`).join('');

    // status icon: a traffic cone, filled while it is being made, outline before it starts
    const meter = (w) => Site.icons.cone(!w.soon);
    const slug = (w) => `now-${w.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

    // what each card shows on top
    const media = (w) => {
      if (w.feature === 'aerata') return `
        <div class="aerata" role="img" aria-label="AERATA, the design: a breathing sun between two rising arms">
          <span class="aerata__bloom"></span>
          <img class="aerata__arm aerata__arm--l" src="assets/projects/aerata/tendril.svg" alt="">
          <img class="aerata__arm aerata__arm--r" src="assets/projects/aerata/tendril.svg" alt="">
          <span class="aerata__sun"><img src="assets/projects/aerata/ball.svg" alt=""></span>
          <span class="aerata__word" aria-hidden="true">AERATA</span>
          <p class="aerata__line">An immersive experience that<br>lets you bring Transfo’s breath back<br><b>By Transfo Intiem</b></p>
          <p class="aerata__credits">All credits to:<br><b>Luca &nbsp; Margot &nbsp; Leon</b></p>
          <span class="aerata__grain"></span>
        </div>`;
      // not started yet: a quiet countdown instead of a picture
      if (w.soon) return `
        <div class="wip-soon">
          <p class="wip-soon__label mono">(Starts)</p>
          <p class="wip-soon__date display">${w.soon.map(esc).join(' ')}</p>
          <p class="wip-soon__count mono" data-countdown="${esc(w.starts || '')}"></p>
        </div>`;
      return `
        <div class="wip-pic">
          ${w.video
            ? `<video src="${Site.vsrc(w.video)}" poster="${w.poster || ''}" muted loop autoplay playsinline aria-label="${esc(w.title)}"></video>`
            : `<img src="${w.img}" alt="${esc(w.title)}" loading="lazy">`}
        </div>`;
    };

    // every item as a card, two by two: the picture (or countdown), then title + status, kind, text and tags
    $('.wip-list').innerHTML = `<div class="now-grid" data-reveal="stagger">${W.map((w) => `
      <article class="now-card" id="${slug(w)}">
        <div class="now-card__media">${media(w)}</div>
        <header class="now-card__head">
          <h2 class="now-card__title">${esc(w.title)}</h2>
          <span class="now-card__status mono">${meter(w)}${esc(w.status || Site.t('wipStatus'))}</span>
        </header>
        <p class="now-card__kind mono">${esc(w.kind)}</p>
        <div class="now-card__text">${paras(sections[w.title.toLowerCase()])}</div>
        <ul class="now-card__tags mono">${(w.tags || []).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      </article>`).join('')}</div>`;

    // countdown: "in 48 days"
    document.querySelectorAll('[data-countdown]').forEach((el) => {
      const d = new Date(el.dataset.countdown);
      if (isNaN(d)) return;
      const days = Math.ceil((d - Date.now()) / 864e5);
      el.textContent = days > 1 ? `In ${days} days` : days === 1 ? 'Tomorrow' : 'Started';
    });
  };

  Site.wait(load());
})();
