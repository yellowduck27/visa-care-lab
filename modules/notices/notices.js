/* 공지: 한국어 원문 + 검수(reviewed)된 번역만 노출 */
(function () {
  var h = VCL.h, t = VCL.t, S = VCL.store;
  var cat = 'all';
  VCL.notices = {
    visible: function (u) {
      return S.content().notices.filter(function (n) { return VCL.canSee(u, n); }).sort(function (a, b) { return b.date.localeCompare(a.date); })
        .map(function (n) {
          var lang = VCL.lang(), ok = lang === 'ko' || n.reviewed.indexOf(lang) >= 0;
          if (ok) return n;
          return Object.assign({}, n, { title: { ko: n.title.ko }, body: { ko: n.body.ko } });
        });
    }
  };
  // deptList 공지: 학과 탭의 이름·사무실·전화를 그대로 보여 줌 (학과 정보를 고치면 공지도 함께 바뀜, 2026-12-13)
  function deptList() {
    var place = function (o) { return VCL.officeLabel ? VCL.officeLabel(o) : o; };
    return [VCL.campusMap ? VCL.campusMap() : null, h('ul', { class: 'dept-list' }, S.content().departments.map(function (d) {
      return h('li', null, h('strong', null, VCL.tx(d.name)), h('br'), d.office ? place(d.office) : '', d.office && d.phone ? ' · ' : '', d.phone ? h('a', { href: 'tel:' + d.phone }, d.phone) : '');
    }))];
  }
  VCL.route('notices', function () {
    var u = S.user(), lang = VCL.lang();
    var items = VCL.notices.visible(u).filter(function (n) { return cat === 'all' || n.cat === cat; });
    return h('div', { class: 'narrow' }, h('h1', null, t('notices')), VCL.catTabs(cat, function (c) { cat = c; }),
      items.length ? items.map(function (n) {
        return h('article', { class: 'card' }, h('div', { class: 'row between' }, h('span', { class: 'chip ' + n.cat }, t(n.cat)), h('small', null, n.date)),
          h('h2', null, VCL.tx(n.title)), h('p', null, VCL.tx(n.body)), n.deptList ? deptList() : null,
          lang !== 'ko' ? h('details', null, h('summary', null, t('original')), h('div', { lang: 'ko' }, h('strong', null, n.title.ko), h('p', null, n.body.ko))) : null);
      }) : h('p', { class: 'muted' }, t('empty')));
  });
})();
