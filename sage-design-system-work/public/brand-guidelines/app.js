const downloadIcon = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>';
const checkIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>';
const errorIcon = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>';

const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const table = (cols, rows) => `<div class="table-wrap"><table><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(cell => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const cards = items => items.map(([t, d]) => `<div class="soft-card"><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('');
const fig = item => `<figure class="asset-figure ${esc(item.kind)}"><img src="${esc(item.image)}" alt="${esc(item.alt)}" loading="lazy"></figure>`;

let currentPage = 'ip';
let currentSection = '';
let applicationTab = 'product';

window.showToast = function(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window.__t);
  window.__t = setTimeout(() => el.classList.remove('show'), 1800);
};

window.copyHex = function(name, hex) {
  if (navigator.clipboard) navigator.clipboard.writeText(hex).catch(() => {});
  showToast('已复制 ' + name + ' ' + hex);
};

window.openPage = function(page, sec = '') {
  currentPage = page;
  currentSection = sec;
  render();
  if (page === 'ip' && sec) {
    if (sec === 'maintenance') document.getElementById('ip-maintenance').open = true;
    const el = document.getElementById('ip-' + sec);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    window.scrollTo({ top: 0 });
  }
};

function render() {
  document.querySelectorAll('[data-nav]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.nav === currentPage);
  });
  const root = document.getElementById('page-root');
  if (currentPage === 'ip') {
    const d = window.brandContent.ip;
    const tierClasses = ['green', 'amber', 'red'];
    const tierLabels = ['绿灯 · 直接使用', '黄灯 · 品牌复核', '红灯 · 立项评审'];
    root.innerHTML = `
      <header class="page-header">
        <h1>${esc(d.title)}</h1>
        <p>${esc(d.description)}</p>
      </header>
      <div class="section-nav-wrap">
        <nav class="section-nav" aria-label="IP 规范章节">${d.navigation.filter(([id]) => id !== 'maintenance').map(([id, label]) => `<a href="javascript:void(0)" data-sec-link="${id}" class="${currentSection===id?'active':''}" onclick="openPage('ip','${id}')">${esc(label)}</a>`).join('')}</nav>

      </div>

      <section id="ip-intro">
        <div class="intro-hero">
          <div class="intro-copy">
            <h2>${esc(d.intro.title)}</h2>
            <p>${esc(d.intro.description)}</p>
            <p class="draft-note">${esc(d.intro.note)}</p>
          </div>
          <figure class="intro-video">
            <img class="intro-greeting" src="assets/greeting.gif" alt="书生挥手打招呼" width="640" height="854">
          </figure>
        </div>
        <div class="grid two">${cards(d.intro.relationship)}</div>

        <h3 class="subheading">${esc(d.intro.tone.title)}</h3>
        <p class="draft-note" style="margin:0 0 var(--spacing-12)">${esc(d.intro.tone.description)}</p>
        <div class="grid two">
          <div class="compare-panel positive">
            <h3>${checkIcon}<span>${esc(d.intro.tone.doTitle)}</span></h3>
            <ul>${d.intro.tone.doItems.map(t => `<li>${checkIcon}<span>${esc(t)}</span></li>`).join('')}</ul>
          </div>
          <div class="compare-panel negative">
            <h3>${errorIcon}<span>${esc(d.intro.tone.dontTitle)}</span></h3>
            <ul>${d.intro.tone.dontItems.map(t => `<li>${errorIcon}<span>${esc(t)}</span></li>`).join('')}</ul>
          </div>
        </div>
        <p class="pending-copy">${esc(d.intro.personality)}</p>
      </section>

      <section id="ip-identity">
        <div class="section-heading"><h2>${esc(d.identity.title)}</h2></div>
        <div class="identity-layout">
          <div class="identity-stage" id="identity-stage">
            <img id="identity-stage-img" src="${esc(d.identity.views[activeViewIdx].image)}" alt="${esc(d.identity.views[activeViewIdx].alt)}">
            <div class="stage-pills" role="tablist" aria-label="切换三视图角度">
              ${d.identity.views.map((v, idx) => `<button type="button" class="${idx===activeViewIdx?'active':''}" onclick="selectView(${idx})">${esc(v.title)}</button>`).join('')}
            </div>
          </div>
          <div class="identity-features">${cards(d.identity.features)}</div>
        </div>
        <p class="draft-note">${esc(d.identity.viewNote)}</p>
      </section>

      <section id="ip-styles">
        <div class="section-heading"><h2>${esc(d.styles.title)}</h2><p>${esc(d.styles.description)}</p></div>
        <div class="grid three">
          ${d.styles.versions.map(v => `<div class="asset-card">${fig(v)}<div class="asset-copy"><span class="pill-tag">${esc(v.status)}</span><h3>${esc(v.title)}</h3><p>${esc(v.description)}</p></div></div>`).join('')}
        </div>
        <p class="draft-note">${esc(d.styles.note)}</p>
      </section>

      <section id="ip-applications">
        <div class="section-heading"><h2>${esc(d.applications.title)}</h2><p>${esc(d.applications.description)}</p></div>

        <p class="application-principle">${esc(d.applications.boundary.description)}</p>
        <div class="application-tabs" role="tablist" aria-label="应用场景分类">
          <button type="button" role="tab" id="application-tab-product" aria-controls="application-panel-product" aria-selected="${applicationTab === 'product'}" tabindex="${applicationTab === 'product' ? 0 : -1}" onclick="selectApplicationTab('product')">产品应用</button>
          <button type="button" role="tab" id="application-tab-operations" aria-controls="application-panel-operations" aria-selected="${applicationTab === 'operations'}" tabindex="${applicationTab === 'operations' ? 0 : -1}" onclick="selectApplicationTab('operations')">运营传播</button>
        </div>
        <div role="tabpanel" id="application-panel-product" aria-labelledby="application-tab-product" ${applicationTab === 'product' ? '' : 'hidden'}>
          <h3 class="subheading">产品中的使用边界</h3>
          <div class="grid two">
            <div class="compare-panel positive"><h3>${checkIcon}<span>建议使用</span></h3><ul>${['首页问候、新手引导与对话身份', '任务等待、轻量空状态与非阻断式反馈'].map(t => `<li>${checkIcon}<span>${esc(t)}</span></li>`).join('')}</ul></div>
            <div class="compare-panel negative"><h3>${errorIcon}<span>不建议使用</span></h3><ul>${d.applications.boundary.noItems.map(t => `<li>${errorIcon}<span>${esc(t)}</span></li>`).join('')}</ul></div>
          </div>
          <h3 class="subheading">场景与形象选择</h3>
          ${table(d.applications.product.columns, d.applications.product.rows)}
          <h3 class="subheading">尺寸分级与同屏约束</h3>
          <div class="grid three">${cards(d.applications.productSizes)}</div>
          <div class="pending-box">待补充产品页面示例，标注使用位置、形象与尺寸。</div>
        </div>
        <div role="tabpanel" id="application-panel-operations" aria-labelledby="application-tab-operations" ${applicationTab === 'operations' ? '' : 'hidden'}>
          <h3 class="subheading">运营传播中的使用边界</h3>
          <div class="grid two">
            <div class="compare-panel positive"><h3>${checkIcon}<span>建议使用</span></h3><ul>${['品牌活动、课程社群、节日专题与官网叙事', '与传播主题相关的周边及线下体验'].map(t => `<li>${checkIcon}<span>${esc(t)}</span></li>`).join('')}</ul></div>
            <div class="compare-panel negative"><h3>${errorIcon}<span>不建议使用</span></h3><ul>${['严肃公告、合规声明与争议说明', '与角色无关的装饰堆叠，或遮挡标题与核心信息'].map(t => `<li>${errorIcon}<span>${esc(t)}</span></li>`).join('')}</ul></div>
          </div>
          <h3 class="subheading">场景与风格选择</h3>
          ${table(d.applications.operations.columns, d.applications.operations.rows)}
          <h3 class="subheading">${esc(d.applications.channels.title)}</h3>
          ${table(d.applications.channels.columns, d.applications.channels.rows)}
          <div class="pending-box">待补充运营海报与周边实物示例，标注版式、制作要求及对应素材。</div>
        </div>
      </section>

      <section id="ip-guidelines">
        <div class="section-heading"><h2>${esc(d.guidelines.title)}</h2><p>${esc(d.guidelines.description)}</p></div>
        <div class="grid two">${cards(d.guidelines.items)}</div>
        <div class="misuse"><h3>${esc(d.guidelines.misuseTitle)}</h3><ul>${d.guidelines.misuse.map(t => `<li>${errorIcon}<span>${esc(t)}</span></li>`).join('')}</ul></div>
      </section>

      <section id="ip-resources">
        <div class="section-heading"><h2>${esc(d.resources.title)}</h2><p>${esc(d.resources.description)}</p></div>
        <div class="resource-groups">
          ${d.resources.groups.map(group => `<details class="resource-group"><summary><img src="${esc(group.preview)}" alt="${esc(group.alt)}" loading="lazy"><span class="resource-group-copy"><strong>${esc(group.title)}</strong><span>${esc(group.description)}</span></span><span class="resource-group-action">查看素材<span aria-hidden="true">⌄</span></span></summary><div class="resource-file-list">${group.directoryUrl ? `<a class="resource-directory" href="${esc(group.directoryUrl)}" target="_blank" rel="noopener noreferrer">打开共享素材目录 ↗</a>` : ''}${group.files.map(item => `<a class="resource-file" href="${esc(item.file)}" download="${esc(item.filename)}"><span>${esc(item.title)}<small>${esc(item.status)}</small></span><span class="resource-file-format">${esc(item.format)}${downloadIcon}</span></a>`).join('')}<p class="resource-group-note">${esc(group.note)}</p></div></details>`).join('')}
        </div>
      </section>

      <div class="maintenance-entry"><span>需要新增素材？</span><button type="button" onclick="openPage('ip','maintenance')">查看素材使用与更新说明</button></div>
      <details id="ip-maintenance" class="maintenance-details">
        <summary>素材使用与更新说明<span class="maintenance-summary-note">使用分级、提需流程与维护信息</span></summary>
        <div class="maintenance-body"><p class="draft-note">${esc(d.maintenance.description)}</p>

        <h3 class="subheading" style="margin-top:0">使用分级与审核标准</h3>
        <div class="grid three">
          ${d.maintenance.reviewLevels.map(([t, desc], i) => `<div class="tier-card"><span class="tier-badge ${tierClasses[i]}">${tierLabels[i]}</span><h3>${esc(t)}</h3><p>${esc(desc)}</p></div>`).join('')}
        </div>

        <h3 class="subheading">提需与更新流程</h3>
        <div class="grid three">${cards(d.maintenance.items)}</div>
        <div style="margin-top:var(--spacing-16)">${table(['维护信息', '当前状态'], d.maintenance.fields)}</div>
        <p class="draft-note">${esc(d.maintenance.note)}</p>
        </div>
      </details>
    `;
  } else {
    const d = window.brandContent.brand;
    root.innerHTML = `
      <header class="page-header">
        <h1>${esc(d.title)}</h1>
        <p>${esc(d.description)}</p>
      </header>
      ${d.sections.map(s => `
        <section id="brand-${esc(s.id)}">
          <div class="section-heading"><h2>${esc(s.title)}</h2><p>${esc(s.description)}</p></div>
          ${s.rows ? table(s.columns, s.rows) : ''}
          ${s.items ? `<div class="grid two">${cards(s.items)}</div>` : ''}
          ${s.colors ? `<div class="colors">${s.colors.map(([n, h]) => `<button type="button" class="color-card" onclick="copyHex('${esc(n)}','${esc(h)}')"><div class="swatch" style="background:${esc(h)}"></div><strong>${esc(n)}</strong><code>${esc(h)}</code></button>`).join('')}</div>` : ''}
          ${s.placeholder ? `<div class="placeholder">${esc(s.placeholder)}</div>` : ''}
        </section>
      `).join('')}
    `;
  }
}

const parentBtn = document.getElementById('brand-parent-btn');
const subNav = document.getElementById('brand-navigation');
parentBtn.addEventListener('click', () => {
  const expanded = parentBtn.getAttribute('aria-expanded') === 'true';
  parentBtn.setAttribute('aria-expanded', String(!expanded));
  subNav.hidden = expanded;
});

document.querySelectorAll('[data-theme-btn]').forEach(btn => {
  btn.addEventListener('click', () => {
    const t = btn.dataset.themeBtn;
    document.documentElement.dataset.theme = t;
    document.querySelectorAll('[data-theme-btn]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.themeBtn === t)));
  });
});


let activeViewIdx = 0;

window.selectView = function(idx) {
  activeViewIdx = idx;
  const views = window.brandContent.ip.identity.views;
  const img = document.getElementById('identity-stage-img');
  if (img && views[idx]) {
    img.style.opacity = '0.25';
    img.style.transform = 'scale(0.94)';
    setTimeout(() => {
      img.src = views[idx].image;
      img.alt = views[idx].alt;
      img.style.opacity = '1';
      img.style.transform = 'scale(1)';
    }, 120);
  }
  document.querySelectorAll('.stage-pills button').forEach((b, i) => b.classList.toggle('active', i === idx));
};

function bindStageTilt() {
  const stage = document.getElementById('identity-stage');
  const img = document.getElementById('identity-stage-img');
  if (!stage || !img) return;
  stage.addEventListener('mousemove', e => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = stage.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    img.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 12}deg) scale(1.03)`;
  });
  stage.addEventListener('mouseleave', () => {
    img.style.transform = 'rotateY(0deg) rotateX(0deg) scale(1)';
  });
}

const companionScripts = {
  intro: { title: 'IP 介绍', text: '你好，我是书生，滚一滚页面陪你一起看规范。', img: 'assets/greeting.gif', mood: '' },
  identity: { title: '标准形象', text: '点击展台下方的角度按钮，可以切换我的正面、侧面与背面。', img: 'assets/traceability.gif', mood: 'mood-turn' },
  styles: { title: '风格与延展', text: '3D 与像素版是同一个我，Logo 延展走轻量头部路线。', img: 'assets/paper-plane.gif', mood: '' },
  applications: { title: '应用场景', text: '先判断使用边界：克制、不打扰核心科研工作流。', img: 'assets/describe-task.gif', mood: 'mood-turn' },
  guidelines: { title: '基础使用规范', text: '记得用透明底、别拉伸变形，深色模式也要检查哦。', img: 'assets/review.gif', mood: 'mood-shake' },
  resources: { title: '素材获取', text: '按形象、动作与主题查找素材。', img: 'assets/plugins.gif', mood: 'mood-hop' },
  maintenance: { title: '新增与维护', text: '绿灯直接用，黄灯快速复核，红灯记得提前立项。', img: 'assets/describe-task.gif', mood: '' },
};

const easterTips = [
  '小提示：对话头像（24–40px）优先用 Logo 头部延展，最清晰。',
  '小提示：对外传播称「书生·端砚」，产品内自称「端砚」。',
  '小提示：同一屏幕最多只放 1 个书生，留白更有学术感。',
  '小提示：点击右上角 ⏸ 可以体验系统的「减弱动效」静态状态。',
];
let suppressCompanionClick = false;
let tipIndex = 0;
let activeChapterId = 'intro';
const companionLoads = new Map();
let companionRequest = 0;

function preloadCompanion(source) {
  if (!companionLoads.has(source)) {
    const promise = new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = async () => {
        try {
          if (!image.naturalWidth) throw new Error('Empty companion image');
          await image.decode();
          resolve(source);
        } catch (error) { reject(error); }
      };
      image.onerror = () => reject(new Error('Companion image unavailable'));
      image.src = source;
    }).catch(error => { companionLoads.delete(source); throw error; });
    companionLoads.set(source, promise);
  }
  return companionLoads.get(source);
}

async function showCompanionImage(source, still) {
  const request = ++companionRequest;
  let ready;
  try { ready = await preloadCompanion(source); }
  catch {
    try { ready = await preloadCompanion(still); }
    catch { return; } // 保留上一个已加载的形象。
  }
  if (request !== companionRequest) return;
  const image = document.getElementById('companion-img');
  if (image.getAttribute('src') !== ready) image.src = ready;
}

function updateCompanion(secId) {
  const box = document.getElementById('companion');
  const isIp = currentPage === 'ip';
  box.style.display = isIp ? 'flex' : 'none';
  if (!isIp) return;
  const spec = companionScripts[secId] || companionScripts.intro;
  activeChapterId = secId;
  const motionImage = document.getElementById('companion-img');
  const still = spec.img.replace('.gif', '-still.png');
  motionImage.dataset.motionSrc = spec.img;
  motionImage.dataset.stillSrc = still;
  const source = box.classList.contains('paused') || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? still : spec.img;
  showCompanionImage(source, still);
  box.classList.remove('mood-shake', 'mood-hop', 'mood-turn');
  if (spec.mood) box.classList.add(spec.mood);
  document.querySelectorAll('[data-sec-link]').forEach(a => {
    a.classList.toggle('active', a.dataset.secLink === secId);
  });
}

window.companionNext = function() {
  const nav = window.brandContent.ip.navigation.filter(([id]) => id !== 'maintenance').map(([id]) => id);
  const next = nav[(nav.indexOf(activeChapterId) + 1) % nav.length];
  openPage('ip', next);
};

function onScrollSync() {
  if (currentPage !== 'ip') return;
  const navIds = window.brandContent.ip.navigation.filter(([id]) => id !== 'maintenance').map(([id]) => id);
  let chosen = navIds[0];
  for (const id of navIds) {
    const el = document.getElementById('ip-' + id);
    if (el && el.getBoundingClientRect().top <= 180) chosen = id;
  }
  if (chosen !== activeChapterId) updateCompanion(chosen);
}

const origRender = render;
render = function() {
  origRender();
  bindStageTilt();
  updateCompanion(currentSection || 'intro');
  onScrollSync();
};

window.addEventListener('scroll', onScrollSync, { passive: true });
render();

window.selectApplicationTab = function(tab, focus = false) {
  if (!['product', 'operations'].includes(tab)) return;
  applicationTab = tab;
  for (const id of ['product', 'operations']) {
    const selected = id === tab;
    const button = document.getElementById('application-tab-' + id);
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
    document.getElementById('application-panel-' + id).hidden = !selected;
    if (selected && focus) button.focus();
  }
  onScrollSync();
};
document.addEventListener('keydown', event => {
  if (!event.target.matches('.application-tabs [role="tab"]')) return;
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const tab = event.key === 'Home' ? 'product' : event.key === 'End' ? 'operations' : applicationTab === 'product' ? 'operations' : 'product';
  selectApplicationTab(tab, true);
});

// 拖动伴读头像；短按仍用于展开与互动。
(() => {
  const box = document.getElementById('companion');
  const handle = document.getElementById('companion-avatar-btn');
  handle.title = '拖动调整书生伴读位置';
  handle.setAttribute('aria-label', '书生伴读，可拖动调整位置');
  handle.querySelector('img').draggable = false;
  let drag = null;
  const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));
  function position(left, top) {
    box.style.right = 'auto'; box.style.bottom = 'auto';
    box.style.left = clamp(left, 8, innerWidth - box.offsetWidth - 8) + 'px';
    box.style.top = clamp(top, 8, innerHeight - box.offsetHeight - 8) + 'px';
  }
  handle.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    suppressCompanionClick = false;
    const rect = box.getBoundingClientRect();
    drag = { x: event.clientX, y: event.clientY, left: rect.left, top: rect.top, moved: false };
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', event => {
    if (!drag) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true; box.classList.add('dragging');
    position(drag.left + dx, drag.top + dy);
  });
  function finish() {
    if (drag?.moved) suppressCompanionClick = true;
    drag = null; box.classList.remove('dragging');
  }
  handle.addEventListener('pointerup', finish);
  handle.addEventListener('pointercancel', finish);
  new ResizeObserver(() => {
    if (box.style.left) { const rect = box.getBoundingClientRect(); position(rect.left, rect.top); }
  }).observe(box);
  window.addEventListener('resize', () => {
    if (box.style.left) { const rect = box.getBoundingClientRect(); position(rect.left, rect.top); }
  });
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => updateCompanion(activeChapterId));
})();
