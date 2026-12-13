/* 영상 플레이어. 관리자가 언어별 영상 주소를 등록하면 <video>, 없으면 장면(scenes) 임시 영상.
   영상은 중간에 멈추지 않습니다. 모든 구간을 봐야 onDone() 호출. */
(function () {
  var h = VCL.h, t = VCL.t;
  var SPEEDS = [['0.75', '0.75×'], ['1', '1×'], ['1.25', '1.25×'], ['1.5', '1.5×']];

  var NAMES = { ko: '한국어', en: 'English', vi: 'Tiếng Việt', uz: 'Oʻzbekcha', my: 'မြန်မာ', mn: 'Монгол' };
  // 자막 메뉴 (2026-12-13): 같은 영상에 WebVTT 가 있는 언어만 보여 주고, 끄기·언어 선택은 화면 언어와 따로 기억(S.db.subLang)
  function real(url, track, onDone, all) {
    var seen = new Set(), done = false, S = VCL.store;
    var codes = VCL.config.languages.map(function (l) { return l.code; }).filter(function (c) { var s = (all || {})[c]; return s && s.url === url && s.vtt; });
    if (!codes.length && track) codes = [VCL.lang()];
    var vtt = function (c) { return (all && all[c] && all[c].vtt) || track; };
    var pref = S.db.subLang;
    var chosen = pref === 'off' || codes.indexOf(pref) >= 0 ? pref : codes.indexOf(VCL.lang()) >= 0 ? VCL.lang() : codes.indexOf('ko') >= 0 ? 'ko' : codes[0] || 'off';
    var tracks = codes.map(function (c) { return h('track', { kind: 'subtitles', src: vtt(c), srclang: c, label: NAMES[c] || c }); });
    var v = h('video', { controls: true, playsinline: true, preload: 'metadata', src: url, poster: url.replace(/\.mp4(\?.*)?$/i, '.jpg'), class: 'video' }, tracks);
    var apply = function () { for (var i = 0; i < v.textTracks.length; i++) v.textTracks[i].mode = v.textTracks[i].language === chosen ? 'showing' : 'disabled'; };
    setTimeout(apply); v.addEventListener('loadedmetadata', apply);
    v.addEventListener('timeupdate', function () {
      if (!v.seeking && !v.paused) seen.add(Math.floor(v.currentTime));
      if (!done && v.duration && seen.size >= Math.floor(v.duration) * 0.9) { done = true; onDone(); }
    });
    var subs = codes.length ? h('label', { class: 'cc' }, h('span', null, 'CC ' + t('subtitle')),
      VCL.ui.select([['off', t('subOff')]].concat(codes.map(function (c) { return [c, NAMES[c] || c]; })), chosen, function (c) { chosen = c; S.db.subLang = c; S.save(); apply(); }, t('subtitle'))) : null;
    return h('div', { class: 'player' }, v, h('div', { class: 'row player-bar' }, subs, h('label', { class: 'cc' }, h('span', null, t('speed')), VCL.ui.select(SPEEDS, '1', function (s) { v.playbackRate = Number(s); }, t('speed')))));
  }

  function story(lesson, startAt, onDone) {
    var scenes = lesson.scenes, i = Math.min(startAt || 0, scenes.length - 1);
    var playing = false, subs = true, voice = false, speed = 1, timer = null, done = false, seen = new Set();
    var turn = 0, utter = null; // utter 를 보관해야 일부 브라우저에서 끝 알림이 사라지지 않음
    var lang = VCL.config.languages.filter(function (l) { return l.code === VCL.lang(); })[0];
    var screen = h('div', { class: 'screen', 'aria-live': 'polite' });
    var steps = h('div', { class: 'steps' });
    var playBtn = h('button', { class: 'btn primary', onclick: function () { playing ? stop() : start(); } });

    function stop() { playing = false; clearTimeout(timer); if (window.speechSynthesis) speechSynthesis.cancel(); draw(); }
    function start() { if (i === scenes.length - 1 && seen.has(i)) i = 0; playing = true; run(); }
    function run() {
      clearTimeout(timer); draw();
      var mine = ++turn, began = Date.now();
      var text = VCL.tx(scenes[i].text);
      var wait = Math.max(3500, text.length * 85) / speed;
      var next = function () {
        if (mine !== turn || !playing) return;
        seen.add(i);
        if (!done && seen.size === scenes.length) { done = true; onDone(); }
        if (i < scenes.length - 1) { i++; run(); } else stop();
      };
      utter = voice ? VCL.ui.speak(text, lang.tts, speed) : null;
      if (utter === false) { voice = false; VCL.ui.toast(t('noVoice')); draw(); }
      if (!utter) { timer = setTimeout(next, wait); return; }
      // 음성이 켜져 있으면 말이 끝난 뒤 넘어감 (짧은 문장도 최소 표시 시간은 유지)
      utter.onend = utter.onerror = function () {
        if (mine !== turn) return;
        clearTimeout(timer); timer = setTimeout(next, Math.max(600, wait - (Date.now() - began)));
      };
      timer = setTimeout(next, wait * 3 + 5000); // 브라우저가 끝 알림을 주지 않을 때 대비
    }
    function jump(n) { i = Math.max(0, Math.min(scenes.length - 1, n)); playing ? run() : draw(); }
    function draw() {
      var s = scenes[i];
      screen.textContent = '';
      screen.className = 'screen ' + (s.who === 'Lon' ? 'lon' : 'harry') + (playing ? ' playing' : '');
      screen.appendChild(h('span', { class: 'temp' }, t('tempVideo')));
      screen.appendChild(h('div', { class: 'cast' },
        ['Harry', 'Lon'].map(function (n) { return h('figure', { class: n === s.who ? 'talk' : '' }, h('span', { 'aria-hidden': 'true' }, n === 'Harry' ? '👦' : '👧'), h('figcaption', null, n)); }),
        h('span', { class: 'prop', 'aria-hidden': 'true' }, s.icon || '')));
      if (subs) screen.appendChild(h('p', { class: 'caption' }, h('b', null, s.who + ': '), VCL.tx(s.text)));
      steps.textContent = '';
      scenes.forEach(function (_, n) {
        steps.appendChild(h('button', { class: (n === i ? 'on ' : '') + (seen.has(n) ? 'seen' : ''), 'aria-label': (n + 1) + ' / ' + scenes.length, onclick: function () { jump(n); } }));
      });
      playBtn.textContent = playing ? '⏸ ' + t('pause') : '▶ ' + t('play');
    }
    var toggle = function (label, get, set) {
      var b = h('button', { class: 'btn', 'aria-pressed': String(get()), onclick: function () { set(!get()); b.setAttribute('aria-pressed', String(get())); playing ? run() : draw(); } }, label);
      return b;
    };
    draw();
    VCL.onLeave(function () { playing = false; turn++; clearTimeout(timer); if (window.speechSynthesis) speechSynthesis.cancel(); });
    return h('div', { class: 'player' }, screen, steps, h('div', { class: 'row' },
      h('button', { class: 'btn', 'aria-label': t('prev'), onclick: function () { jump(i - 1); } }, '⏮'), playBtn,
      h('button', { class: 'btn', 'aria-label': t('next'), onclick: function () { jump(i + 1); } }, '⏭'),
      h('span', { class: 'grow' }),
      toggle('CC ' + t('subtitle'), function () { return subs; }, function (v) { subs = v; }),
      toggle('🔊 ' + t('voice'), function () { return voice; }, function (v) { voice = v; if (!v && window.speechSynthesis) speechSynthesis.cancel(); }),
      VCL.ui.select(SPEEDS, '1', function (v) { speed = Number(v); if (playing) run(); }, t('speed'))));
  }

  VCL.player = function (lesson, startAt, onDone) {
    var src = lesson.video && lesson.video[VCL.lang()];
    var temp = function () { return lesson.scenes.length ? story(lesson, startAt, onDone) : h('p', { class: 'muted' }, t('soon')); };
    if (!src || !src.url) return temp();
    // 영상을 불러오지 못하면 (틀린 주소, 연결 끊김) 임시 장면 영상으로 바꿔 학습이 막히지 않게 함
    var box = h('div');
    var video = real(src.url, src.vtt, onDone, lesson.video);
    video.querySelector('video').addEventListener('error', function () {
      if (!box.isConnected) return;
      box.textContent = '';
      box.appendChild(h('p', { class: 'warn', role: 'alert' }, t(lesson.scenes.length ? 'videoFallback' : 'videoError')));
      if (lesson.scenes.length) box.appendChild(temp());
    });
    box.appendChild(video);
    return box;
  };
})();
