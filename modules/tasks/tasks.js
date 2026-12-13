/* 할 일. 자동(학습 완료 시 체크) + 본인 확인 + 개인 추가. 개인 할 일은 관리자 화면에 표시하지 않습니다. */
(function () {
  var h = VCL.h, t = VCL.t, S = VCL.store;
  function mine(u) { return (S.db.todos[u.id] = S.db.todos[u.id] || []); }
  VCL.tasks = {
    add: function (u, title, due) { mine(u).push({ id: S.uid(), title: title, due: due || '', done: false }); S.save(); },
    all: function (u) {
      var auto = VCL.quests.required(u).map(function (l) {
        return { id: 'auto:' + l.id, title: t('level', { n: l.level }) + ' · ' + VCL.tx(l.title), done: VCL.quests.percent(u.id, l.id) === 100, kind: 'auto', href: '#/lesson/' + l.id, due: '' };
      });
      var reg = mine(u).filter(function (x) { return x.id === 'reg'; })[0];
      var self = [{ id: 'reg', title: t('regTask'), done: !!(reg && reg.done), kind: 'self', due: '' }];
      var own = mine(u).filter(function (x) { return x.id !== 'reg'; }).map(function (x) { return Object.assign({ kind: 'own' }, x); })
        .sort(function (a, b) { return (a.due || '9999').localeCompare(b.due || '9999'); });
      return auto.concat(own, self);
    },
    list: function (u, items) {
      return h('ul', { class: 'rows todo' }, items.map(function (x) {
        return h('li', { class: x.done ? 'done' : '' },
          h('input', { type: 'checkbox', checked: x.done, disabled: x.kind === 'auto', 'aria-label': x.title, onchange: function (e) {
            var list = mine(u), item = list.filter(function (i) { return i.id === x.id; })[0];
            if (!item) { item = { id: x.id, title: '', due: '' }; list.push(item); }
            item.done = e.target.checked; S.save(); VCL.render();
          } }),
          h('span', { class: 'grow' }, x.href ? h('a', { href: x.href }, x.title) : x.title,
            h('small', null, x.kind === 'auto' ? t('auto') : x.kind === 'self' ? t('self') : x.due)),
          x.kind === 'own' ? h('button', { class: 'link', 'aria-label': t('remove') + ' ' + x.title, onclick: function () { S.db.todos[u.id] = mine(u).filter(function (i) { return i.id !== x.id; }); S.save(); VCL.render(); } }, '✕') : null);
      }));
    }
  };
  VCL.route('tasks', function () {
    var u = S.user();
    var title = h('input', { maxlength: 100, placeholder: t('taskTitle'), 'aria-label': t('taskTitle') });
    var due = h('input', { type: 'date', 'aria-label': t('due') });
    return h('div', { class: 'narrow' }, h('h1', null, t('myTasks')),
      h('section', { class: 'card' },
        h('form', { class: 'row', onsubmit: function (e) { e.preventDefault(); if (!title.value.trim()) return title.focus(); VCL.tasks.add(u, title.value.trim(), due.value); VCL.render(); } }, title, due, h('button', { class: 'btn primary' }, t('add'))),
        VCL.tasks.list(u, VCL.tasks.all(u)), h('p', { class: 'muted' }, '🔒 ' + t('private'))));
  });
})();
