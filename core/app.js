/* 라우터와 화면 틀. 모듈은 VCL.route('이름', fn(args)) 으로 화면을 등록합니다. */
(function () {
  var h = VCL.h, routes = {}, cleanups = [];
  var NAV = [['home', '🏠'], ['learn', '🎓'], ['schedule', '📅'], ['tasks', '✅'], ['notices', '📢'], ['profile', '👤']];
  VCL.route = function (name, view, opts) { routes[name] = { view: view, opts: opts || {} }; };
  VCL.onLeave = function (fn) { cleanups.push(fn); };
  VCL.go = function (path) { if (location.hash === '#/' + path) VCL.render(); else location.hash = '#/' + path; };

  VCL.render = function () {
    cleanups.splice(0).forEach(function (fn) { fn(); });
    document.querySelectorAll('dialog').forEach(function (d) { d.remove(); });
    var parts = location.hash.replace(/^#\/?/, '').split('/');
    var user = VCL.store.user();
    var name = parts[0] || (user ? 'home' : 'login');
    var r = routes[name];
    if (!r) { name = user ? 'home' : 'login'; r = routes[name]; }
    if (!r.opts.public && !user) { name = 'login'; r = routes.login; }
    if (user && !user.onboarded && !r.opts.public && name !== 'welcome') { name = 'welcome'; r = routes.welcome; }
    if (name !== 'admin' && !(name === 'lesson' && VCL.store.preview)) VCL.store.preview = false;
    document.documentElement.lang = VCL.lang();
    var view = r.view(parts.slice(1));
    var root = document.getElementById('app');
    root.textContent = '';
    var note = VCL.config.unverified.indexOf(VCL.lang()) >= 0 ? h('div', { class: 'note' }, '⚠ ' + VCL.t('unverified')) : null;
    if (r.opts.bare || r.opts.public) {
      root.appendChild(h('div', { class: 'bare' }, r.opts.wide ? null : h('header', { class: 'bare-top' }, VCL.ui.langSelect()), h('main', { id: 'main', class: r.opts.wide ? 'wide' : '' }, r.opts.wide ? null : note, view)));
      return;
    }
    var current = name === 'lesson' ? 'learn' : name === 'pet' || name === 'records' || name === 'depts' ? 'home' : name;
    var nav = function () {
      return NAV.map(function (n) {
        return h('a', { href: '#/' + n[0], class: current === n[0] ? 'on' : '', 'aria-current': current === n[0] ? 'page' : null }, h('span', { 'aria-hidden': 'true' }, n[1]), h('em', null, VCL.t(n[0])));
      });
    };
    root.appendChild(h('div', { class: 'shell' },
      h('aside', { class: 'side' }, VCL.ui.logo(), h('nav', null, nav()),
        h('button', { class: 'side-out', onclick: VCL.logout }, VCL.t('logout'))),
      h('div', { class: 'body' },
        h('header', { class: 'top' }, h('div', { class: 'top-logo' }, VCL.ui.logo()), h('span', { class: 'grow' }), VCL.ui.langSelect(),
          h('a', { href: '#/profile', class: 'me', 'aria-label': VCL.t('profile') }, h('span', { 'aria-hidden': 'true' }, '👤'), h('span', null, user.nickname))),
        h('main', { id: 'main' }, VCL.store.preview ? h('div', { class: 'note' }, '관리자 미리보기 (게시 전 초안) · ', h('a', { href: '#/admin/lessons' }, '관리자로 돌아가기')) : null, note, view)),
      h('nav', { class: 'bottom' }, nav())));
  };

  VCL.logout = function () { VCL.store.db.session = null; VCL.store.save(); VCL.go('login'); };
  VCL.start = function () {
    window.addEventListener('hashchange', function () { VCL.render(); window.scrollTo(0, 0); });
    document.querySelector('.skip').addEventListener('click', function (e) { e.preventDefault(); var m = document.getElementById('main'); m.setAttribute('tabindex', '-1'); m.focus(); });
    VCL.render();
  };
})();
