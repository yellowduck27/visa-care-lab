/* 성장 캐릭터: 학교 계정을 연동하면 알을 받고, 무작위 동물이 태어나 기간에 따라 자람. 그림은 pet-art.js (window.PetMini).
   단계: 0 알 → config.growth.monthsPerStage 개월마다 1 새싹, 2 탐험가, 3 각성, 4 졸업 (5개월이면 20개월에 졸업).
   저장: user.pet = { start: 알을 받은 날, kind: 동물, seen: 확인한 단계, greeted: 선물 팝업을 봤는지 }
   연동(수험번호·학번)된 계정에만 만듦. 연동이 해제돼도 기록은 남고, 다시 연동하면 이어짐. 동물은 바꾸지 않음 */
(function () {
  var h = VCL.h, t = VCL.t, S = VCL.store, ui = VCL.ui, LAST = 4, ALL = [0, 1, 2, 3, 4];
  var KINDS = Object.keys(PetMini.pets);
  var pad = function (n) { return String(n).padStart(2, '0'); };

  /* 'YYYY-MM-DD' 에 n 개월 더하기. 해당 달에 없는 날짜는 말일로 */
  function addMonths(date, n) {
    var p = date.split('-').map(Number), total = p[1] - 1 + n, y = p[0] + Math.floor(total / 12), m = total % 12;
    var last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    return y + '-' + pad(m + 1) + '-' + pad(Math.min(p[2], last));
  }
  var days = function (from, to) { return Math.round((Date.parse(to) - Date.parse(from)) / 86400000); };
  var randomKind = function () { return KINDS[Math.floor(Math.random() * KINDS.length)]; };

  function record(user) {
    var p = user.pet;
    if (!p) p = user.pet = { start: S.today(), kind: randomKind(), seen: 0 };
    else if (PetMini.pets[p.kind]) return p;
    else p.kind = randomKind();
    S.save(); return p;
  }
  function info(user, today) {
    var p = record(user), now = today || S.today(), step = VCL.config.growth.monthsPerStage, stage = 0;
    while (stage < LAST && addMonths(p.start, step * (stage + 1)) <= now) stage++;
    var from = addMonths(p.start, step * stage), next = stage < LAST ? addMonths(p.start, step * (stage + 1)) : null;
    return {
      kind: p.kind, stage: stage, next: next,
      left: next ? days(now, next) : 0,
      percent: next ? Math.max(0, Math.min(100, days(from, now) / days(from, next) * 100)) : 100
    };
  }
  var kindName = function (kind) { return t('pet_' + kind); };
  var stageName = function (n) { return t('petStage', { n: n }) + ' · ' + t('petStage' + n); };

  /* 알(0단계)일 때는 동물 이름을 알려 주지 않음 */
  function art(kind, stage, cls) {
    var svg = PetMini.draw(kind, stage);
    svg.setAttribute('aria-label', (stage ? kindName(kind) + ', ' : '') + stageName(stage));
    return h('div', { class: 'pet-art ' + (cls || '') }, svg);
  }
  function steps(now) {
    return h('ol', { class: 'pet-steps' }, ALL.map(function (n) {
      return h('li', { class: n <= now ? 'on' : '', 'aria-current': n === now ? 'step' : null }, t('petStage' + n));
    }));
  }
  function now(x, cls) {
    return h('div', { class: 'pet-now' }, art(x.kind, x.stage, cls), h('div', { class: 'grow' },
      h('small', null, x.stage ? kindName(x.kind) : t('petEgg')), h('strong', { class: 'pet-title' }, stageName(x.stage)), steps(x.stage), ui.bar(x.percent, t('petTitle')),
      h('p', { class: 'muted' }, x.next ? t('petNext', { date: x.next, days: x.left }) : t('petDone'))));
  }

  var linked = function (user) { return user.tier !== 'general'; };

  /* 알을 받았다는 팝업. 계정마다 한 번 */
  function welcome(user) {
    if (!linked(user)) return;
    var x = info(user), p = record(user);
    if (p.greeted || x.stage || document.querySelector('dialog')) return;
    p.greeted = true; S.save();
    ui.modal(t('petGiftTitle'), h('div', { class: 'pet-gift' }, art(x.kind, 0, 'wobble'), h('p', { class: 'lead' }, t('petGift')), h('p', { class: 'muted' }, t('petGiftHint', { date: x.next }))),
      [{ label: t('close') }, { label: t('petGiftGo'), kind: 'primary', run: function () { VCL.go('pet'); } }]);
  }
  /* 연동 전: 알은 아직 없음 */
  function locked() {
    return h('div', { class: 'pet-now' }, art(KINDS[0], 0, 'locked'), h('div', { class: 'grow' }, h('p', null, t('petLocked')), h('a', { class: 'btn primary', href: '#/profile' }, t('link'))));
  }

  /* 홈 화면 카드. 단계가 올랐으면 한 번만 부화·진화 효과 */
  function card(user) {
    if (!linked(user)) return h('section', { class: 'card pet-card' }, h('h2', null, t('petTitle')), locked());
    setTimeout(function () { welcome(user); });
    var x =info(user), p = record(user), grew = x.stage > p.seen, hatched = grew && p.seen === 0;
    if (p.seen !== x.stage) { p.seen = x.stage; S.save(); }
    if (grew) setTimeout(function () { ui.toast(hatched ? t('petHatched', { name: kindName(x.kind) }) : t('petEvolved', { name: t('petStage' + x.stage) })); });
    return h('section', { class: 'card pet-card' }, h('div', { class: 'row between' }, h('h2', null, t('petTitle')), h('a', { href: '#/pet' }, t('more'))), now(x, grew ? 'evolve' : ''));
  }

  VCL.route('pet', function () {
    var u = S.user(), mine = linked(u) ? now(info(u)) : locked();
    /* 시연용: 모든 동물의 전 단계. 내 알에서 무엇이 나올지는 표시하지 않음 */
    function preview() {
      var picked = KINDS[0], row = h('div', { class: 'pet-preview', 'aria-live': 'polite' });
      var list = h('div', { class: 'pet-list', role: 'group', 'aria-label': t('petPreview') }, KINDS.map(function (k) {
        return h('button', { type: 'button', 'data-kind': k, onclick: function () { picked = k; show(); } }, art(k, 1), h('span', null, kindName(k)));
      }));
      function show() {
        Array.prototype.forEach.call(list.children, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-kind') === picked)); });
        row.textContent = '';
        ALL.forEach(function (n) { row.appendChild(h('figure', null, art(picked, n), h('figcaption', null, stageName(n)))); });
      }
      show();
      return h('section', { class: 'card' }, h('h2', null, t('petPreview')), list, row);
    }
    return h('div', { class: 'narrow' }, h('h1', null, t('petTitle')), h('p', { class: 'muted' }, t('petRule', { months: VCL.config.growth.monthsPerStage })),
      h('section', { class: 'card' }, mine),
      VCL.config.demo ? preview() : null);
  });

  VCL.pet = { info: info, card: card, welcome: welcome, addMonths: addMonths };
})();
