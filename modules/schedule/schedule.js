/* 일정: 전체/학사/학과/장학금/프로그램, 목록·달력. 대상 권한은 VCL.canSee 로 판정(공지와 공용). */
(function () {
  var h = VCL.h, t = VCL.t, tx = VCL.tx, S = VCL.store;
  var cat = 'all', mode = 'list', month = null;
  // all: 모두 / freshman: 수험번호 인증 이상 / student: 학번 인증 / dept 지정 시 본인 학과만
  VCL.canSee = function (user, item) {
    var rank = { general: 0, freshman: 1, student: 2 };
    var need = { all: 0, freshman: 1, student: 2 };
    return rank[user.tier] >= (need[item.audience] || 0) && (!item.dept || item.dept === user.dept);
  };
  VCL.CATS = ['academic', 'department', 'scholarship', 'program'];
  VCL.catTabs = function (current, onpick) {
    return h('div', { class: 'chips' }, ['all'].concat(VCL.CATS).map(function (c) {
      return h('button', { class: 'pill', 'aria-pressed': String(c === current), onclick: function () { onpick(c); VCL.render(); } }, t(c));
    }));
  };
  VCL.schedule = {
    visible: function (user) {
      return S.content().schedules.filter(function (s) { return VCL.canSee(user, s); }).sort(function (a, b) { return a.date.localeCompare(b.date); });
    }
  };
  function row(u, s) {
    return h('li', null, h('span', { class: 'date' }, h('b', null, s.date.slice(8)), h('small', null, s.date.slice(0, 7))),
      h('span', { class: 'grow' }, h('span', { class: 'chip ' + s.cat }, t(s.cat)), ' ', tx(s.title)),
      h('button', { class: 'btn small', onclick: function () { VCL.tasks.add(u, tx(s.title), s.date); VCL.ui.toast(t('saved')); } }, '+ ' + t('tasks')));
  }
  VCL.route('schedule', function () {
    var u = S.user();
    var items = VCL.schedule.visible(u).filter(function (s) { return cat === 'all' || s.cat === cat; });
    month = month || S.today().slice(0, 7);
    var body;
    if (mode === 'list') {
      var future = items.filter(function (s) { return s.date >= S.today(); });
      body = future.length ? h('ul', { class: 'rows' }, future.map(function (s) { return row(u, s); })) : h('p', { class: 'muted' }, t('empty'));
    } else {
      var y = Number(month.slice(0, 4)), m = Number(month.slice(5)) - 1;
      var first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
      var move = function (d) { var x = new Date(y, m + d, 1); month = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0'); VCL.render(); };
      var cells = [];
      for (var i = 0; i < 7; i++) cells.push(h('b', null, new Date(2023, 0, 1 + i).toLocaleDateString(VCL.lang(), { weekday: 'short' })));
      for (var k = 0; k < first; k++) cells.push(h('span'));
      for (var d = 1; d <= days; d++) {
        var key = month + '-' + String(d).padStart(2, '0');
        cells.push(h('div', { class: key === S.today() ? 'today' : '' }, h('em', null, d), items.filter(function (s) { return s.date === key; }).map(function (s) { return h('span', { class: 'chip ' + s.cat, title: tx(s.title) }, tx(s.title)); })));
      }
      var inMonth = items.filter(function (s) { return s.date.slice(0, 7) === month; });
      body = h('div', null, h('div', { class: 'row center' }, h('button', { class: 'btn small', 'aria-label': t('prev'), onclick: function () { move(-1); } }, '‹'), h('strong', null, month), h('button', { class: 'btn small', 'aria-label': t('next'), onclick: function () { move(1); } }, '›')),
        h('div', { class: 'cal' }, cells), inMonth.length ? h('ul', { class: 'rows' }, inMonth.map(function (s) { return row(u, s); })) : null);
    }
    return h('div', { class: 'narrow' }, h('h1', null, t('schedule')), VCL.catTabs(cat, function (c) { cat = c; }),
      h('div', { class: 'row end' }, ['list', 'calendar'].map(function (x) { return h('button', { class: 'pill', 'aria-pressed': String(mode === x), onclick: function () { mode = x; VCL.render(); } }, t(x)); })),
      h('section', { class: 'card' }, body, h('p', { class: 'warn' }, t('sample'))));
  });
})();
