/* =========================================================================
   ABOUT: renders the page text from content/about.md
   ## Hero (facts), ## Intro (paragraph, *word* = red), any other ## Heading
   with "- Big | small" items = a numbered chapter, ## Tone of voice = words.
   ========================================================================= */

(() => {
  const { $ } = Site;
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const pad = (n) => String(n).padStart(2, '0');

  const load = async () => {
    let md = '';
    try {
      const res = await fetch('content/about.md', { cache: 'no-cache' });
      if (res.ok) md = await res.text();
    } catch (_) { /* opened as a file: the page renders without this text */ }
    md = md.replace(/<!--[\s\S]*?-->/g, '');

    const sections = md.split(/^##\s+/m).slice(1).map((chunk) => {
      const nl = chunk.indexOf('\n');
      return { head: (nl < 0 ? chunk : chunk.slice(0, nl)).trim(), body: (nl < 0 ? '' : chunk.slice(nl + 1)).trim() };
    });
    const items = (body) => body.split('\n').filter((l) => /^\s*-\s+/.test(l)).map((l) => l.replace(/^\s*-\s+/, ''));

    // hero facts
    const facts = $('[data-facts]');
    const hero = sections.find((s) => s.head.toLowerCase() === 'hero');
    if (facts) {
      facts.outerHTML = (hero ? items(hero.body) : []).map((f) => {
        const [label, ...rest] = f.split(':');
        return `<span class="fact"><span class="fact__k">${esc(label.trim())}</span><span class="fact__v">${esc(rest.join(':').trim())}</span></span>`;
      }).join('');
    }

    // intro: the paragraphs side by side.
    // **word** = bold, *word* = italic; a blank line starts a new paragraph
    const intro = sections.find((s) => s.head.toLowerCase() === 'intro');
    const inline = (t) => esc(t.trim()).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
    const introParas = (intro ? intro.body : '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
    // the intro paragraphs side by side
    $('.about-intro__text').style.setProperty('--cols', Math.min(introParas.length, 3));
    $('.about-intro__text').innerHTML = introParas.map((x, k) => `
      <div class="about-intro__col">
        <p>${inline(x)}</p>
      </div>`).join('');

    // Education + Experience: one chapter, two columns ("- Place | role | period")
    const cvNames = ['education', 'experience'];
    const cv = sections.filter((s) => cvNames.includes(s.head.toLowerCase()));
    const cvHtml = (num) => `
    <section class="chapter chapter--cv" data-header="light">
      <div class="chapter__head">
        <h2 class="display chapter__name">${cv.map((s) => esc(s.head)).join(' &amp; ')}</h2>
      </div>
      <div class="cv">
        ${cv.map((s) => `
        <div class="cv__col">
          <p class="mono cv__label">(${esc(s.head)})</p>
          <ul class="cv__list" data-reveal="stagger">
            ${items(s.body).map((it) => {
              const [place, role = '', when = ''] = it.split('|').map((x) => x.trim());
              return `<li class="cv__item"><span class="cv__place">${esc(place)}</span><span class="cv__role">${esc(role)}</span><span class="cv__when mono">${esc(when)}</span></li>`;
            }).join('')}
          </ul>
        </div>`).join('')}
      </div>
    </section>`;

    // a name from the third part of a skill line → a link to that work.
    // Matches a project slug or title (js/data.js), a Now item title, or "archive".
    const norm = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '');
    const workLink = (raw) => {
      const k = norm(raw);
      if (!k) return '';
      const p = [...(window.PROJECTS || []), ...(window.OTHER || [])].find((q) => norm(q.slug) === k || norm(q.title) === k);
      if (p) return `<a class="u-link" href="project.html?p=${p.slug}" data-label="${esc(p.title)}">${esc(p.title)}</a>`;
      if (k === 'archive') return `<a class="u-link" href="others.html#archive" data-label="${esc(Site.t('archiveTitle'))}">${esc(Site.t('archiveTitle'))}</a>`;
      const w = (window.WIP || []).find((q) => norm(q.title) === k);
      if (w) return `<a class="u-link" href="wip.html#now-${w.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}" data-label="${Site.t('wipTitle')}">${esc(w.title)} <em>(in progress)</em></a>`;
      return '';
    };

    // chapters
    let n = 0;
    let cvDone = false;
    const html = sections
      .filter((s) => !['hero', 'intro', 'my take on ai'].includes(s.head.toLowerCase()))
      .filter((s) => {
        if (!cvNames.includes(s.head.toLowerCase())) return true;
        if (cvDone) return false;
        cvDone = true;
        s.isCv = true;
        return true;
      })
      .map((s) => {
        n += 1;
        if (s.isCv) return cvHtml(n);
        const head = `
      <div class="chapter__head">
        <h2 class="display chapter__name">${esc(s.head)}</h2>
        ${s.head.toLowerCase() === 'tone of voice' ? '<p class="mono">(hover the words)</p>' : ''}
      </div>`;
        if (s.head.toLowerCase() === 'tone of voice') {
          const words = s.body.split(/[,\n]/).map((w) => w.trim()).filter(Boolean);
          return `
    <section class="chapter" data-header="light">${head}
      <div class="voice display" data-reveal="stagger">${words.map((w) => `<span>${esc(w)}</span>`).join('')}</div>
    </section>`;
        }
        // text above the list = short chapter intro
        const intro = s.body.split('\n').filter((l) => l.trim() && !/^\s*-\s+/.test(l)).join(' ');
        return `
    <section class="chapter" data-header="light">${head}
      <div>
      ${intro ? `<p class="chapter__intro" data-reveal="fade">${esc(intro)}</p>` : ''}
      <ul class="skills" data-reveal="stagger">
        ${items(s.body).map((it) => {
          // "Big | small | where": the third part lists the work it shows up in
          const hot = /\s\*$/.test(it);
          const [big, small = '', where = ''] = it.replace(/\s\*$/, '').split('|').map((x) => x.trim());
          let links = where.split(',').map(workLink).filter(Boolean);
          // "*" without named work: point to the Now page in general
          if (!links.length && hot) links = [`<a class="u-link" href="wip.html" data-label="${Site.t('wipTitle')}">${esc(Site.t('wipTitle'))}</a>`];
          return `<li class="skill">
            <span class="skill__name">${esc(big)}</span>
            <span class="skill__what mono">${esc(small)}</span>
            ${links.length ? `<span class="skill__work mono"><span class="skill__seen">Seen in</span> ${links.join('<i>, </i>')}</span>` : ''}
          </li>`;
        }).join('\n        ')}
      </ul>
      </div>
    </section>`;
      }).join('\n');
    // "My take on AI": its own article at the end of the page, right before the footer
    const ai = sections.find((s) => s.head.toLowerCase() === 'my take on ai');
    const aiHtml = ai ? `
    <section class="ai-take" data-header="light">
      <p class="ai-take__label mono">(Opinion)</p>
      <div>
        <h2 class="display ai-take__title" data-reveal="fade">${esc(ai.head)}</h2>
        <div class="ai-take__text" data-reveal="fade">
          ${ai.body.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean).map((x) => `<p>${inline(x)}</p>`).join('')}
        </div>
      </div>
    </section>` : '';
    $('[data-chapters]').outerHTML = html + aiHtml;
  };

  Site.wait(load());
})();
