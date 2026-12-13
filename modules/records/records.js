/* 학습 기록: 활동 기록, 출석 스탬프, 오답 복습, 교사 피드백, 현황 신호.
   저장: db.logs = [{id, userId, type, lessonId, date, time, score?, total?, seconds?, answers?}]
         db.feedback = [{id, userId, logId, text, date, read}] */
(function () {
  var h = VCL.h, t = VCL.t, tx = VCL.tx, S = VCL.store, ui = VCL.ui;
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var between = function (a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 86400000); };

  var R = VCL.records = {
    add: function (user, type, lessonId, extra) {
      if (S.preview) return;
      S.db.logs.push(Object.assign({ id: S.uid(), userId: user.id, type: type, lessonId: lessonId, date: S.today(), time: Date.now() }, extra || {}));
      S.save();
    },
    /* 최신순 */
    of: function (userId) { return S.db.logs.filter(function (x) { return x.userId === userId; }).sort(function (a, b) { return b.time - a.time; }); },
    feedback: function (userId) { return S.db.feedback.filter(function (f) { return f.userId === userId; }).slice().reverse(); },
    /* 이번 주(월~일) 날짜별 활동 여부 */
    week: function (userId) {
      var now = new Date(), monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 6) % 7);
      var days = {}; R.of(userId).forEach(function (x) { days[x.date] = true; });
      return [0, 1, 2, 3, 4, 5, 6].map(function (i) { var d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i), key = ymd(d); return { date: d, key: key, on: !!days[key], today: key === S.today() }; });
    },
    /* 퀴즈 전체 정답률(%). 푼 문제가 없으면 null */
    accuracy: function (logs) {
      var s = 0, n = 0; logs.forEach(function (x) { if (x.type === 'quiz') { s += x.score; n += x.total; } });
      return n ? Math.round(s / n * 100) : null;
    },
    /* 현황 신호. 기준은 config.signal */
    status: function (user) {
      var logs = R.of(user.id), last = logs.length ? logs[0].date : null, c = VCL.config.signal;
      var idle = Math.max(0, between(last || user.created || S.today(), S.today())), acc = R.accuracy(logs);
      var level = idle >= c.idleRed || (acc !== null && acc < c.accRed) ? 'red' : idle >= c.idleYellow || (acc !== null && acc < c.accYellow) ? 'yellow' : 'green';
      return { level: level, idle: idle, last: last, accuracy: acc, count: logs.length };
    },

    /* 홈 카드: 오늘의 학습과 이번 주 출석 */
    card: function (user) {
      var week = R.week(user.id), today = week.some(function (d) { return d.today && d.on; });
      var locale = VCL.config.languages.filter(function (l) { return l.code === VCL.lang(); })[0].tts;
      setTimeout(function () { R.notify(user); });
      return h('section', { class: 'card' }, h('div', { class: 'row between' }, h('h2', null, t('recToday')), h('a', { href: '#/records' }, t('more'))),
        h('p', null, today ? '✅ ' + t('recTodayDone') : t('recTodayNot')),
        h('small', { class: 'muted' }, t('recWeek')),
        h('ol', { class: 'stamps' }, week.map(function (d) {
          return h('li', { class: (d.on ? 'on ' : '') + (d.today ? 'today' : ''), 'aria-label': d.key + (d.on ? ' ✓' : '') }, h('span', { 'aria-hidden': 'true' }, d.on ? '★' : d.date.getDate()), h('small', null, d.date.toLocaleDateString(locale, { weekday: 'short' })));
        })));
    },
    /* 읽지 않은 피드백 알림. 다른 팝업이 있으면 다음 기회에 */
    notify: function (user) {
      var f = R.feedback(user.id).filter(function (x) { return !x.read; })[0];
      if (!f || document.querySelector('dialog')) return;
      var log = R.linked(f), read = function () { f.read = true; S.save(); };
      var buttons = [{ label: t('checked'), kind: 'primary', run: read }];
      if (log && wrongOf(log).length) buttons.unshift({ label: t('fbWrong'), run: function () { read(); opened = f.id; VCL.go('records'); } });
      ui.modal(t('fbNew'), h('div', null, log ? h('p', { class: 'muted' }, about(log)) : null, h('p', { class: 'lead' }, f.text)), buttons);
    },
    /* 피드백에 연결한 퀴즈 기록. 연결하지 않았거나 기록이 없으면 null */
    linked: function (f) { return (f.logId && S.db.logs.filter(function (x) { return x.id === f.logId && x.userId === f.userId; })[0]) || null; }
  };
  var opened = ''; // 팝업에서 '틀린 문제 보기'를 누른 피드백
  var wrongOf = function (log) { return (log.answers || []).filter(function (a) { return !a.ok; }); };
  function about(log) { return t('fbAbout', { lesson: lessonName(log.lessonId), score: t('score', { s: log.score, total: log.total }), date: log.date }); }
  function note(f) {
    var log = R.linked(f), wrong = log ? wrongOf(log) : [];
    return h('li', null, h('div', { class: 'grow' }, log ? h('small', { class: 'muted' }, about(log)) : null, h('p', null, f.text),
      wrong.length ? h('details', { open: f.id === opened }, h('summary', null, t('fbWrong') + ' (' + wrong.length + ')'), answers(wrong)) : null), h('small', null, f.date));
  }

  function lessonName(id) {
    var l = S.content().lessons.filter(function (x) { return x.id === id; })[0];
    return l ? t('level', { n: l.level }) + ' · ' + tx(l.title) : '—';
  }
  function answers(list) {
    return h('ol', { class: 'answers' }, list.map(function (a) {
      return h('li', { class: a.ok ? 'right' : 'bad' }, h('p', null, h('strong', null, (a.ok ? '⭕ ' : '❌ ') + tx(a.q))),
        a.ok ? null : h('p', null, t('recMine') + ': ' + tx(a.chosen)), h('p', null, t('recRight') + ': ' + tx(a.correct)), h('p', { class: 'muted' }, tx(a.why)));
    }));
  }

  VCL.route('records', function () {
    var u = S.user(), logs = R.of(u.id), acc = R.accuracy(logs), notes = R.feedback(u.id);
    var wrong = [], seen = {};
    logs.forEach(function (x) { (x.answers || []).forEach(function (a) { var k = x.lessonId + '|' + a.q.ko; if (!seen[k]) { seen[k] = true; if (!a.ok) wrong.push(a); } }); }); // 가장 최근 풀이에서 틀린 문제만
    return h('div', { class: 'narrow' }, h('h1', null, t('recTitle')),
      h('p', { class: 'muted' }, t('recCount', { n: logs.length }) + (acc === null ? '' : ' · ' + t('recAccuracy', { n: acc }))),
      notes.length ? h('section', { class: 'card' }, h('h2', null, t('fbTitle')), h('ul', { class: 'rows' }, notes.map(note))) : null,
      wrong.length ? h('section', { class: 'card' }, h('h2', null, t('recWrong')), answers(wrong)) : null,
      h('section', { class: 'card' }, h('h2', null, t('recList')), logs.length ? h('ul', { class: 'rows' }, logs.slice(0, 20).map(function (x) {
        var head = [h('span', { class: 'chip' }, t(x.type)), ' ', lessonName(x.lessonId), x.type === 'quiz' ? ' · ' + t('score', { s: x.score, total: x.total }) + ' · ' + t('recSeconds', { n: x.seconds }) : ''];
        return h('li', null, x.answers ? h('details', { class: 'grow' }, h('summary', null, head), answers(x.answers)) : h('span', { class: 'grow' }, head), h('small', null, x.date));
      })) : h('p', { class: 'muted' }, t('empty'))));
  });
})();
