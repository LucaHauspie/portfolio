/* =========================================================================
   OTHER PROJECTS: the projects outside the top five (window.OTHER in js/data.js),
   in the same hairline grid as the archive; each cell opens its case page
   ========================================================================= */

(() => {
  const { $ } = Site;
  const O = window.OTHER || [];
  const esc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const pad = (n) => String(n).padStart(2, '0');

  $('.others-grid').innerHTML = O.map((o, i) => `
    <a class="cell" href="project.html?p=${o.slug}" data-label="${esc(o.title)}" data-cursor="View case">
      <span class="cell__img"><img src="${o.cover}" alt="${esc(o.title)}" loading="lazy"></span>
      <span class="cell__label"><span class="cell__title">${esc(o.title)}</span><span class="cell__meta">${esc(o.tags.join(', '))}</span></span>
    </a>`).join('');
})();
