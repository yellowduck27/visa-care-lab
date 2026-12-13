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
  var timer;
  VCL.h = h;
  VCL.ui = {
    toast: function (msg) {
      var t = document.getElementById('toast');
      t.textContent = msg; t.classList.add('show');
      clearTimeout(timer); timer = setTimeout(function () { t.classList.remove('show'); }, 2600);
    },
    field: function (label, attrs, hint) {
      var input = h('input', attrs);
      var wrap = h('label', { class: 'field' }, h('span', null, label), input, hint ? h('small', null, hint) : null);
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
    download: function (name, text) {
      var a = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'application/json' })), download: name });
      document.body.appendChild(a); a.click(); a.remove();
    }
  };
})();
