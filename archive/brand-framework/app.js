(() => {
  const content = window.brandContent;
  const escape = value => String(value).replace(/[&<>"']/g, character => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[character]));
  const paragraph = text => `<p>${escape(text)}</p>`;
  const heading = (title, description) => `<div class="section-heading"><h2>${escape(title)}</h2>${paragraph(description)}</div>`;
  const table = (columns, rows) => `<div class="table-wrap"><table><thead><tr>${columns.map(column => `<th scope="col">${escape(column)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${escape(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const cards = items => items.map(([title, text]) => `<div class="soft-card"><h3>${escape(title)}</h3>${paragraph(text)}</div>`).join('');

  const figure = (item, extra = '') => `<figure class="asset-figure ${escape(item.kind)} ${extra}"><img src="${escape(item.image)}" alt="${escape(item.alt)}" loading="lazy"></figure>`;

  function renderIp(data) {
    return `<nav class="section-nav" aria-label="IP 规范章节">${data.navigation.map(([id,label]) => `<a href="#ip/${escape(id)}">${escape(label)}</a>`).join('')}</nav>
      <section id="ip-intro" class="intro-hero"><div class="intro-copy"><p class="eyebrow">书生 IP</p><h2>${escape(data.intro.title)}</h2>${paragraph(data.intro.description)}<p class="draft-note">${escape(data.intro.note)}</p></div><figure class="intro-video"><video src="${escape(data.intro.video)}" aria-label="书生 IP 介绍视频" autoplay muted loop playsinline controls preload="auto">当前浏览器暂不支持此视频。</video><a class="video-source" href="${escape(data.intro.video)}" download="Scholar-Intro.mov">下载原视频 ↓</a><p class="video-error" hidden>视频暂时无法播放，可下载原视频查看。</p></figure></section>
      <div class="grid two relationship">${cards(data.intro.relationship)}</div><p class="pending-copy">${escape(data.intro.personality)}</p>
      <section id="ip-identity">${heading(data.identity.title,data.identity.description)}<div class="identity-layout">${figure(data.styles.versions[0])}<div class="identity-features">${cards(data.identity.features)}</div></div><div class="grid three turnaround-grid">${data.identity.views.map(item => `<div class="asset-card">${figure(item)}<div class="view-caption"><h3>${escape(item.title)}</h3><span>${escape(item.status)}</span></div></div>`).join('')}</div><p class="draft-note">${escape(data.identity.viewNote)}</p></section>
      <section id="ip-styles">${heading(data.styles.title,data.styles.description)}<div class="grid three version-grid">${data.styles.versions.map(item => `<div class="asset-card">${figure(item)}<div class="asset-copy"><span class="status">${escape(item.status)}</span><h3>${escape(item.title)}</h3>${paragraph(item.description)}</div></div>`).join('')}</div><p class="draft-note">${escape(data.styles.note)}</p></section>
      <section id="ip-applications">${heading(data.applications.title,data.applications.description)}<h3 class="subheading">${escape(data.applications.product.title)}</h3>${table(data.applications.product.columns,data.applications.product.rows)}<h3 class="subheading">${escape(data.applications.operations.title)}</h3>${table(data.applications.operations.columns,data.applications.operations.rows)}<div class="pending-box">${escape(data.applications.cases)}</div></section>
      <section id="ip-guidelines">${heading(data.guidelines.title,data.guidelines.description)}<div class="grid two rules-grid">${cards(data.guidelines.items)}</div><div class="misuse"><h3>${escape(data.guidelines.misuseTitle)}</h3><ul>${data.guidelines.misuse.map(text => `<li>${escape(text)}</li>`).join('')}</ul></div></section>
      <section id="ip-resources">${heading(data.resources.title,data.resources.description)}<div class="grid three resource-grid">${data.resources.items.map(item => `<div class="asset-card">${figure(item)}<div class="asset-copy"><p class="eyebrow">${escape(item.group)}</p><h3>${escape(item.title)}</h3><p class="file-meta">${escape(item.format)} · ${escape(item.status)}</p>${paragraph(item.note)}<a class="download" href="${escape(item.file)}" download="${escape(item.filename)}">下载 ${escape(item.format.split(' · ')[0])} ↓</a></div></div>`).join('')}</div><div class="resource-pending">${table(['素材组','后续补充'],data.resources.pending)}</div></section>
      <section id="ip-maintenance">${heading(data.maintenance.title,data.maintenance.description)}<div class="grid three">${cards(data.maintenance.items)}</div><div class="resource-pending">${table(['维护信息','当前状态'],data.maintenance.fields)}</div><p class="draft-note">${escape(data.maintenance.note)}</p></section>`;
  }

  function renderBrand(data) {
    return data.sections.map(section => `<section id="brand-${escape(section.id)}">${heading(section.title,section.description)}${section.rows ? table(section.columns,section.rows) : ''}${section.items ? `<div class="grid two">${cards(section.items)}</div>` : ''}${section.colors ? `<div class="colors">${section.colors.map(([name,color]) => `<div><div class="swatch" style="background:${escape(color)}"></div><strong>${escape(name)}</strong><code>${escape(color)}</code></div>`).join('')}</div>` : ''}${section.placeholder ? `<div class="placeholder">${escape(section.placeholder)}</div>` : ''}</section>`).join('');
  }

  function render() {
    const page = location.hash.split('/')[0] === '#brand' ? 'brand' : 'ip';
    const data = content[page];
    document.title = `${data.title} · 书生端砚`;
    document.querySelector('#page-header').innerHTML = `<h1>${escape(data.title)}</h1>${paragraph(data.description)}`;
    document.querySelector('#page-content').innerHTML = page === 'ip' ? renderIp(data) : renderBrand(data);
    const video = document.querySelector('.intro-video video');
    if (video) video.addEventListener('error', () => {
      document.querySelector('.video-error').hidden = false;
    });
    document.querySelectorAll('[data-page]').forEach(link => {
      if (link.dataset.page === page) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    const sectionId = location.hash.split('/')[1];
    const target = page === 'ip' && data.navigation.some(([id]) => id === sectionId)
      ? document.getElementById(`ip-${sectionId}`) : null;
    if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' });
    else window.scrollTo(0,0);
  }

  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll('[data-theme]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.theme === theme)));
    const url = new URL(location.href);
    url.searchParams.set('theme',theme);
    history.replaceState(null,'',url);
  }
  document.querySelectorAll('button[data-theme]').forEach(button => button.addEventListener('click', () => setTheme(button.dataset.theme)));
  setTheme(new URLSearchParams(location.search).get('theme') === 'dark' ? 'dark' : 'light');
  window.addEventListener('hashchange',render);
  render();
})();
