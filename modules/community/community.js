/* 댓글 · 답글 · 좋아요 · 신고 · 감정 반응. 닉네임만 공개. 감정 반응은 진도·점수와 무관. */
(function () {
  var h = VCL.h, t = VCL.t, S = VCL.store, ui = VCL.ui;
  var REACT = [['rHelp', '👍'], ['rHappy', '😄'], ['rSad', '😢'], ['rAngry', '😠'], ['rCurious', '🤔']];
  VCL.community = {
    section: function (lessonId) {
      var u = S.user(), root = h('section', { class: 'card community' });
      function draw() {
        root.textContent = '';
        var mine = S.db.reactions[lessonId] || {};
        root.appendChild(h('div', { class: 'chips' }, REACT.map(function (r) {
          var count = Object.keys(mine).filter(function (k) { return mine[k] === r[0]; }).length;
          return h('button', { class: 'pill', 'aria-pressed': String(mine[u.id] === r[0]), onclick: function () {
            var all = S.db.reactions[lessonId] = S.db.reactions[lessonId] || {};
            if (all[u.id] === r[0]) delete all[u.id]; else all[u.id] = r[0];
            S.save(); draw();
          } }, r[1] + ' ' + t(r[0]) + (count ? ' ' + count : ''));
        })));
        var list = S.db.comments.filter(function (c) { return c.lessonId === lessonId; });
        root.appendChild(h('h2', null, t('comments') + ' ' + list.length));
        root.appendChild(form(''));
        list.filter(function (c) { return !c.parent; }).reverse().forEach(function (c) {
          root.appendChild(item(c));
          var replies = h('div', { class: 'replies' }, list.filter(function (x) { return x.parent === c.id; }).map(item));
          root.appendChild(replies);
        });
      }
      function form(parent) {
        var input = h('input', { maxlength: 300, placeholder: t('write'), 'aria-label': parent ? t('reply') : t('write') });
        return h('form', { class: 'comment-form', onsubmit: function (e) {
          e.preventDefault(); var text = input.value.trim(); if (!text) return;
          S.db.comments.push({ id: S.uid(), lessonId: lessonId, parent: parent, userId: u.id, text: text, date: S.today(), likes: [], reports: [], hidden: false, official: false });
          S.save(); draw();
        } }, h('div', { class: 'row' }, input, h('button', { class: 'btn primary' }, '➤')), parent ? null : h('small', { class: 'muted' }, t('noPii')));
      }
      function item(c) {
        var who = S.db.users.filter(function (x) { return x.id === c.userId; })[0];
        var el = h('article', { class: 'comment' + (c.official ? ' official' : '') },
          h('div', { class: 'grow' }, h('strong', null, c.official ? '🏫 ' + t('official') :who ? who.nickname : '—'), ' ', h('small', null, c.date),
            h('p', null, c.hidden ? t('hidden') : c.text),
            c.hidden ? null : h('div', { class: 'row' },
              h('button', { class: 'link', 'aria-pressed': String(c.likes.indexOf(u.id) >= 0), onclick: function () { var k = c.likes.indexOf(u.id); k < 0 ? c.likes.push(u.id) : c.likes.splice(k, 1); S.save(); draw(); } }, '♥ ' + c.likes.length),
              c.parent ? null : h('button', { class: 'link', onclick: function (e) { var f = form(c.id); e.target.parentNode.replaceWith(f); f.querySelector('input').focus(); } }, t('reply')),
              c.userId === u.id ? h('button', { class: 'link', onclick: function () { S.db.comments = S.db.comments.filter(function (x) { return x.id !== c.id && x.parent !== c.id; }); S.save(); draw(); } }, t('remove'))
                : h('button', { class: 'link', onclick: function () { if (c.reports.indexOf(u.id) < 0) c.reports.push(u.id); S.save(); ui.toast(t('reported')); } }, t('report')))));
        return el;
      }
      draw(); return root;
    }
  };
})();
