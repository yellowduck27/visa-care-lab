/* 진도 계산 · 퀘스트 카드. 다른 모듈은 VCL.quests 함수로만 진도를 읽고 씁니다. */
(function () {
  var h = VCL.h, t = VCL.t, S = VCL.store;
  var Q = VCL.quests = {
    record: function (userId, lessonId) {
      var all = S.db.progress[userId] || {};
      return all[lessonId] || { video: false, info: false, practice: false, quiz: false, best: null };
    },
    set: function (userId, lessonId, patch) {
      if (S.preview) return;
      var all = S.db.progress[userId] = S.db.progress[userId] || {};
      all[lessonId] = Object.assign(Q.record(userId, lessonId), patch);
      S.save();
    },
    // 단계는 차례대로만 완료로 인정 (영상 → 정보 → 연습 → 퀴즈). 앞 단계를 건너뛴 기록은 지우지 않고, 앞 단계를 마치면 그때 인정 (2026-12-13)
    done: function (userId, lessonId) {
      var r = Q.record(userId, lessonId), ok = true, out = {};
      Object.keys(VCL.config.weights).forEach(function (k) { ok = ok && !!r[k]; out[k] = ok; });
      return out;
    },
    percent: function (userId, lessonId) {
      var d = Q.done(userId, lessonId), w = VCL.config.weights;
      return Math.round(Object.keys(w).reduce(function (sum, k) { return sum + (d[k] ? w[k] : 0); }, 0));
    },
    lessons: function () { return S.content().lessons.slice().sort(function (a, b) { return a.level - b.level; }); },
    required: function (user) {
      // 가입 때 정해진 필수 목록 + 지금 게시된 필수 레벨 (나중에 필수로 바뀐 레벨도 기존 학생에게 보이게, 2026-12-13)
      return Q.lessons().filter(function (l) { return l.status === 'open' && (l.required || (user.required || []).indexOf(l.id) >= 0); });
    },
    overall: function (user) {
      var list = Q.required(user);
      var done = list.filter(function (l) { return Q.percent(user.id, l.id) === 100; }).length;
      var pct = list.length ? Math.round(list.reduce(function (s, l) { return s + Q.percent(user.id, l.id); }, 0) / list.length) : 0;
      return { pct: pct, done: done, n: list.length };
    },
    next: function (user) {
      return Q.required(user).filter(function (l) { return Q.percent(user.id, l.id) < 100; })[0] || null;
    },
    cards: function (user) {
      return h('ol', { class: 'quests' }, Q.lessons().map(function (l) {
        var soon = l.status !== 'open';
        var p = soon ? 0 : Q.percent(user.id, l.id);
        var state = soon ? 'soon' : p === 100 ? 'complete' : p > 0 ? 'inProgress' : 'notStarted';
        var inner = [
          h('span', { class: 'lv' }, soon ? '🔒' : p === 100 ? '✓' : l.level),
          h('span', { class: 'grow' }, h('small', null, t('level', { n: l.level }) + ' · ' + t(state)), h('strong', null, VCL.tx(l.title)), soon ? null : VCL.ui.bar(p, VCL.tx(l.title))),
          h('b', null, soon ? '' : p + '%')
        ];
        return h('li', { class: state }, soon ? h('div', { class: 'quest' }, inner) : h('a', { class: 'quest', href: '#/lesson/' + l.id }, inner));
      }));
    },
    summary: function (user) {
      var o = Q.overall(user);
      return h('div', { class: 'overall' },
        h('div', { class: 'ring', style: '--p:' + o.pct, role: 'img', 'aria-label': t('total') + ' ' + o.pct + '%' }, h('b', null, o.pct + '%')),
        h('div', null, h('strong', null, t('total')), h('p', { class: 'muted' }, t('required', { n: o.n, done: o.done }))));
    }
  };
})();
