/* =========================================================================
   OTHER PROJECTS: the projects outside the top five (window.OTHER in js/data.js),
   in the same hairline grid as the archive; each cell opens its case page
   ========================================================================= */

(() => {
  const { $ } = Site;
  const O = window.OTHER || [];
  const esc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');

  // same cards as Work on the home page (blue/yellow tape instead of yellow/blue)
  const grid = $('.others-cards');
  grid.innerHTML = O.map((o) => `
    <a class="card" href="project.html?p=${o.slug}" data-label="${esc(o.title)}" data-cursor="${Site.t('viewCase')}">
      <span class="card__media"><img src="${o.cover}" alt="${esc(o.title)}, cover" loading="lazy"></span>
      <span class="card__text">
        <h3 class="card__title display">${esc(o.title)}</h3>
        <span class="card__meta mono"><span>${esc(o.tags.join(', '))}</span><span>${esc(o.year)} <span class="card__arrow">→</span></span></span>
      </span>
    </a>`).join('');
  grid.dataset.reveal = 'stagger';
})();
