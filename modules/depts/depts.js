/* 내 학과 찾기 (2026-12-13): 검색창 → 학과 카드(학과명·건물·층·전화). 데이터는 관리자 '학과' 탭(departments).
   사무실 칸 "서강관 5층" 을 건물·층으로 나눠 보여 주고, 비어 있으면 '확인 필요'. 값을 임의로 채우지 않음 */
(function () {
  var h = VCL.h, t = VCL.t, tx = VCL.tx, S = VCL.store;
  var query = '';
  // 캠퍼스 지도(사용자 제공 media/campus-map.jpg)의 건물 번호. 학과 카드의 건물 이름 옆에 붙임
  var MAP_NO = { '서강관': 1, '서정관': 2, '본관': 3, '공학관': 4, '콘서트 홀': 5, '보건복지관': 6, '반려동물관': 7, '국제관': 8, '국제관 별관': 9, '국제교육원': 10 };
  var CIRCLE = ['', '①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩'];
  // 사무실 칸에 지도 번호 붙이기: "서강관 5층" → "서강관 ① 5층" (공지 학과 목록에서 사용)
  VCL.officeLabel = function (office) {
    var o = split(office), n = MAP_NO[o.building];
    return [o.building + (n ? ' ' + CIRCLE[n] : ''), o.floor].filter(Boolean).join(' ');
  };
  // 캠퍼스 지도: 누르면 크게 보기(Esc·닫기), 아래에 학교 홈페이지 약도 링크. 학과 찾기·레벨 1 정보 화면에서 사용
  VCL.campusMap = function () {
    var open = function () {
      var d = h('dialog', { class: 'zoom', 'aria-label': t('campusMap') },
        h('button', { class: 'btn small zoom-close', onclick: function () { d.close(); } }, '✕ ' + t('close')),
        h('img', { src: 'media/campus-map.jpg', alt: t('campusMapAlt') }));
      d.addEventListener('close', function () { d.remove(); });
      d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
      document.body.appendChild(d); d.showModal();
    };
    return h('figure', { class: 'campus-map' },
      h('button', { type: 'button', class: 'map-btn', onclick: open, 'aria-label': t('campusMap') + ' · ' + t('zoom') },
        h('img', { src: 'media/campus-map.jpg', alt: t('campusMapAlt'), loading: 'lazy' }), h('span', { class: 'map-zoom', 'aria-hidden': 'true' }, '🔍 ' + t('zoom'))),
      h('figcaption', null, h('a', { href: 'https://www.seojeong.ac.kr/main/intro/campus-layout.do', target: '_blank', rel: 'noopener' }, t('campusMap') + ' · ' + t('openLink') + ' ↗')));
  };
  var norm = function (s) { return String(s || '').toLowerCase().replace(/\s+/g, ''); };
  function split(office) {
    var m = /^(.*?)\s*(\d+\s*층)$/.exec(String(office || '').trim());
    return m ? { building: m[1], floor: m[2] } : { building: String(office || '').trim(), floor: '' };
  }
  function card(d) {
    var o = split(d.office), need = function (v) { return v ? h('dd', null, v) : h('dd', { class: 'need' }, t('needCheck')); };
    var tel = String(d.phone || '').replace(/[^\d+]/g, '');
    return h('article', { class: 'card dept-card' },
      h('h2', null, tx(d.name)), VCL.lang() !== 'ko' ? h('p', { class: 'muted', lang: 'ko' }, d.name.ko) : null,
      h('dl', { class: 'facts' }, h('dt', null, t('building')), need(o.building && MAP_NO[o.building] ? o.building + ' ' + CIRCLE[MAP_NO[o.building]] : o.building), h('dt', null, t('floor')), need(o.floor), h('dt', null, t('phone')), need(d.phone)),
      tel ? h('a', { class: 'btn primary block', href: 'tel:' + tel }, '📞 ' + t('call')) : null);
  }
  VCL.route('depts', function () {
    var all = S.content().departments, list = h('div', { class: 'dept-cards', 'aria-live': 'polite' });
    var draw = function () {
      var k = norm(query);
      var hits = all.filter(function (d) { return !k || Object.keys(d.name).some(function (c) { return typeof d.name[c] === 'string' && norm(d.name[c]).indexOf(k) >= 0; }); });
      list.textContent = '';
      if (!hits.length) list.appendChild(h('p', { class: 'muted' }, t('noResult')));
      hits.forEach(function (d) { list.appendChild(card(d)); });
    };
    var input = h('input', { type: 'search', class: 'search', value: query, placeholder: t('deptSearch'), 'aria-label': t('deptSearch'), autocomplete: 'off', oninput: function (e) { query = e.target.value; draw(); } });
    draw();
    return h('div', { class: 'narrow' }, h('h1', null, t('depts')),
      h('div', { class: 'search-box' }, h('span', { 'aria-hidden': 'true' }, '🔍'), input),
      h('p', { class: 'muted' }, t('sample')), VCL.campusMap(), list);
  });
})();
