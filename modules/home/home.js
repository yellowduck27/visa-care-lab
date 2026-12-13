/* 대시보드: 지금 할 학습(영상) · 바로가기 · 학습 기록 · 공지 · 할 일 · 일정 · 성장 캐릭터. 전체 퀘스트 목록은 '학습' 메뉴 */
(function () {
  var h = VCL.h, t = VCL.t, S = VCL.store;
  function panel(title, href, body) {
    return h('section', { class: 'card' }, h('div', { class: 'row between' }, h('h2', null, title), href ? h('a', { href: href }, t('more')) : null), body);
  }
  var empty = function () { return h('p', { class: 'muted' }, t('empty')); };

  VCL.route('home', function () {
    var u = S.user(), next = VCL.quests.next(u);
    if (!u.welcomed && next) {
      u.welcomed = true; S.save();
      setTimeout(function () {
        VCL.ui.modal(t('firstTitle'), h('p', { class: 'lead' }, t('level', { n: next.level }) + ' · ' + VCL.tx(next.title)), [
          { label: t('skip') }, { label: t('start'), kind: 'primary', run: function () { VCL.go('lesson/' + next.id); } }]);
      });
    }
    var upcoming = VCL.schedule.visible(u).filter(function (s) { return s.date >= S.today(); }).slice(0, 4);
    var tasks = VCL.tasks.all(u).filter(function (x) { return !x.done; }).slice(0, 5);
    var notices = VCL.notices.visible(u).slice(0, 3);
    return h('div', { class: 'dash' },
      h('div', { class: 'col' },
        h('p', { class: 'hello' }, t('hello', { name: u.nickname })),
        hero(u, next),
        shortcuts(),
        VCL.records.card(u),
        panel(t('latest'), '#/notices', notices.length ? h('ul', { class: 'rows' }, notices.map(function (n) {
          return h('li', null, h('span', { class: 'chip ' + n.cat }, t(n.cat)), h('a', { class: 'grow', href: '#/notices' }, VCL.tx(n.title)), h('small', null, n.date));
        })) : empty())),
      h('div', { class: 'col side-col' },
        h('div', { class: 'pet-top' }, VCL.pet.card(u)),
        panel(t('myTasks'), '#/tasks', tasks.length ? VCL.tasks.list(u, tasks) : empty()),
        panel(t('upcoming'), '#/schedule', upcoming.length ? h('ul', { class: 'rows' }, upcoming.map(function (s) {
          return h('li', null, h('span', { class: 'date' }, h('b', null, s.date.slice(8)), h('small', null, s.date.slice(0, 7))), h('span', { class: 'grow' }, h('span', { class: 'chip ' + s.cat }, t(s.cat)), ' ', VCL.tx(s.title)));
        })) : empty())));
  });

  // 지금 할 학습: 영상 썸네일(영상 주소의 .mp4 → .jpg) + 시작/이어서 보기. 진도는 VCL.quests 기록 그대로 (2026-12-13)
  var STEPS = ['video', 'info', 'practice', 'quiz'];
  function hero(u, next) {
    if (!next) return h('section', { class: 'hero' }, h('div', { class: 'hero-text' }, h('h1', null, '🏅 ' + t('allDone')), h('a', { class: 'btn primary big', href: '#/learn' }, t('again'))));
    var rec = VCL.quests.record(u.id, next.id), p = VCL.quests.percent(u.id, next.id);
    var step = STEPS.filter(function (s) { return !rec[s]; })[0] || 'video';
    var href = '#/lesson/' + next.id + (p ? '/' + step : '');
    var src = next.video && (next.video[VCL.lang()] || next.video.ko);
    var thumb = src && src.url ? src.url.replace(/\.mp4(\?.*)?$/i, '.jpg') : '';
    var media = h('a', { class: 'hero-media' + (thumb ? '' : ' plain'), href: href, tabindex: '-1', 'aria-hidden': 'true' },
      thumb ? h('img', { src: thumb, alt: '', onerror: function (e) { e.target.parentNode.classList.add('plain'); e.target.remove(); } }) : null,
      h('span', { class: 'play' }, '▶'));
    return h('section', { class: 'hero' }, media,
      h('div', { class: 'hero-text' },
        h('small', null, t('nowLearn') + ' · ' + t('level', { n: next.level })),
        h('h1', null, VCL.tx(next.title)),
        p ? h('div', { class: 'hero-progress' }, VCL.ui.bar(p, VCL.tx(next.title)), h('small', null, p + '%')) : null,
        h('a', { class: 'btn primary big', href: href }, (p ? t('resume') : t('start')) + ' →')));
  }
  function shortcuts() {
    var visa = S.content().lessons.filter(function (l) { return l.id === 'l2' && l.status === 'open'; })[0]; // 외국인등록 준비 (레벨 3)
    var items = [['#/depts', '🏫', t('depts')], ['#/schedule', '📅', t('acadCal')], visa ? ['#/lesson/' + visa.id + '/info', '🛂', t('visa')] : null].filter(Boolean);
    return h('nav', { class: 'shortcuts', 'aria-label': t('quick') }, items.map(function (x) {
      return h('a', { href: x[0] }, h('span', { 'aria-hidden': 'true' }, x[1]), h('b', null, x[2]));
    }));
  }

  VCL.route('learn', function () {
    var u = S.user();
    return h('div', { class: 'narrow' }, h('h1', null, t('quest')), h('section', { class: 'card' }, VCL.quests.summary(u), VCL.quests.cards(u)));
  });
})();
