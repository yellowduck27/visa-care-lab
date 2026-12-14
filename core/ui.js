/* 공통 UI 도우미. 사용자 입력은 항상 텍스트로만 넣습니다(innerHTML 금지). */
(function () {
  function h(tag, attrs) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'class') el.className = v;
      else if (k === 'value' || k === 'checked' || k === 'selected') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, c) {
    if (c === null || c === undefined || c === false) return;
    if (Array.isArray(c)) return c.forEach(function (x) { add(el, x); });
    el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
  }
  // 눈 아이콘(보임) / 눈에 빗금(숨김). SVG 는 createElementNS 로 만든다
  function eyeIcon(shown) {
    var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
    var d = ['M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'];
    if (!shown) d.push('M3 3l18 18');
    d.forEach(function (x) { var p = document.createElementNS(NS, 'path'); p.setAttribute('d', x); svg.appendChild(p); });
    return svg;
  }
  var timer;
  VCL.h = h;
  VCL.ui = {
    toast: function (msg) {
      var t = document.getElementById('toast');
      t.textContent = msg; t.classList.add('show');
      clearTimeout(timer); timer = setTimeout(function () { t.classList.remove('show'); }, 2600);
    },
    field: function (label, attrs, hint) {
      var input = h('input', attrs), box = input;
      // 비밀번호 칸: 눈 아이콘으로 보기/숨기기 (2026-12-14 미얀마 평가자 피드백)
      if (attrs && attrs.type === 'password') {
        var eye = h('button', { type: 'button', class: 'pw-eye', 'aria-pressed': 'false', 'aria-label': VCL.t('showPw'), title: VCL.t('showPw') }, eyeIcon(false));
        eye.addEventListener('click', function (e) {
          e.preventDefault();
          var show = input.type === 'password';
          input.type = show ? 'text' : 'password';
          eye.setAttribute('aria-pressed', String(show));
          eye.setAttribute('aria-label', VCL.t(show ? 'hidePw' : 'showPw')); eye.title = eye.getAttribute('aria-label');
          eye.replaceChild(eyeIcon(show), eye.firstChild);
        });
        box = h('span', { class: 'pw-box' }, input, eye);
      }
      var wrap = h('label', { class: 'field' }, h('span', null, label), box, hint ? h('small', null, hint) : null);
      wrap.input = input; return wrap;
    },
    select: function (options, value, onchange, label) {
      return h('select', { 'aria-label': label, onchange: function (e) { onchange(e.target.value); } },
        options.map(function (o) { return h('option', { value: o[0], selected: o[0] === value }, o[1]); }));
    },
    modal: function (title, body, actions) {
      var d = h('dialog', { class: 'modal' });
      var close = function () { d.close(); d.remove(); };
      add(d, [h('h2', null, title), body, h('div', { class: 'row end' }, (actions || []).map(function (a) {
        return h('button', { class: 'btn ' + (a.kind || ''), onclick: function () { close(); if (a.run) a.run(); } }, a.label);
      }))]);
      d.addEventListener('cancel', function () { d.remove(); });
      document.body.appendChild(d); d.showModal(); return close;
    },
    bar: function (pct, label) {
      return h('div', { class: 'bar', role: 'progressbar', 'aria-valuenow': Math.round(pct), 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': label || 'progress' }, h('i', { style: 'width:' + pct + '%' }));
    },
    logo: function () {
      var box = h('div', { class: 'logo' }, h('b', null, 'SJU'), h('span', null, h('strong', null, VCL.config.appName), h('small', null, VCL.config.school)));
      if (VCL.config.logo) box.replaceChild(h('img', { src: VCL.config.logo, alt: VCL.config.school, class: 'logo-img' }), box.firstChild);
      return box;
    },
    langSelect: function () {
      return h('div', { class: 'lang' }, h('span', { 'aria-hidden': 'true' }, '🌐'),
        VCL.ui.select(VCL.config.languages.map(function (l) { return [l.code, l.label]; }), VCL.lang(), VCL.setLang, VCL.t('language')));
    },
    speak: function (text, lang, rate) {
      if (!window.speechSynthesis) return false;
      var voices = speechSynthesis.getVoices();
      var prefix = lang.slice(0, 2);
      var voice = voices.filter(function (v) { return v.lang.slice(0, 2) === prefix; })[0];
      if (voices.length && !voice) return false;
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = lang; u.rate = rate || 1; if (voice) u.voice = voice;
      speechSynthesis.speak(u); return u;
    },
    // 녹음 음성 파일 주소. 파일 이름 = 문장의 FNV-1a 해시(16진수 8자리). 목록에 없으면 '' (기기 음성으로 읽음)
    voiceUrl: function (text) {
      var x = 0x811c9dc5;
      for (var i = 0; i < text.length; i++) { x ^= text.charCodeAt(i); x = Math.imul(x, 0x01000193) >>> 0; }
      var id = ('0000000' + x.toString(16)).slice(-8);
      return VCL.voices && VCL.voices[id] ? 'media/voice/' + id + '.mp3' : '';
    },
    download: function (name, text) {
      var a = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'application/json' })), download: name });
      document.body.appendChild(a); a.click(); a.remove();
    }
  };
})();
