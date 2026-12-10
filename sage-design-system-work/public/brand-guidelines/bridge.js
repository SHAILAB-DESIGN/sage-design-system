// 与宿主的路由和主题通信。直接打开 index.html 时也可独立运行。
(() => {
  const chapters = new Set(window.brandContent.ip.navigation.map(([id]) => id));
  const hosted = window.parent !== window;
  let applyingHostState = false;

  function send(message) {
    if (hosted) window.parent.postMessage(message, location.origin);
  }

  function setTheme(theme) {
    if (theme !== 'light' && theme !== 'dark') return;
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll('[data-theme-btn]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.themeBtn === theme));
    });
  }

  function parseRoute(hash) {
    const [page, chapter] = hash.replace(/^#/, '').split('/');
    return {page: page === 'brand' ? 'brand' : 'ip', section: chapters.has(chapter) ? chapter : ''};
  }

  const originalOpenPage = window.openPage;
  window.openPage = (page, section = '') => {
    const next = {page: page === 'brand' ? 'brand' : 'ip', section: chapters.has(section) ? section : ''};
    originalOpenPage(next.page, next.section);
    history.replaceState(null, '', `#${next.page}${next.section ? '/' + next.section : ''}`);
    if (!applyingHostState) send({type: 'sage-brand-route', ...next});
  };

  window.addEventListener('message', event => {
    if (event.source !== window.parent || event.origin !== location.origin) return;
    const message = event.data;
    if (!message || message.type !== 'sage-brand-state') return;
    setTheme(message.mode);
    const next = parseRoute(`#${message.page}/${message.section}`);
    if (next.page === currentPage && next.section === currentSection) return;
    applyingHostState = true;
    window.openPage(next.page, next.section);
    applyingHostState = false;
  });

  document.querySelectorAll('[data-theme-btn]').forEach(button => {
    button.addEventListener('click', () => send({type:'sage-brand-theme', mode:button.dataset.themeBtn}));
  });

  // 当前宿主已有对应功能的导航使用真实路由。
  const routes = {'组件':'/components', '主题与 Tokens':'/tokens'};
  document.querySelectorAll('.sidebar button').forEach(button => {
    const route = routes[button.textContent.trim()];
    if (!route || !hosted) return;
    button.removeAttribute('onclick');
    button.addEventListener('click', () => send({type:'sage-brand-navigate', path:route}));
  });

  setTheme(new URLSearchParams(location.search).get('theme') === 'dark' ? 'dark' : 'light');
  const initial = parseRoute(location.hash);
  applyingHostState = true;
  window.openPage(initial.page, initial.section);
  applyingHostState = false;
  send({type:'sage-brand-ready'});
})();
