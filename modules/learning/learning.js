/* 학습 페이지: 영상 → 정보 → 연습 → 퀴즈. 콘텐츠는 모두 lesson 데이터에서 읽습니다. */
(function () {
  var h = VCL.h, t = VCL.t, tx = VCL.tx, S = VCL.store, ui = VCL.ui;
  var STEPS = ['video', 'info', 'practice', 'quiz'];
  var startScene = 0, chosenDept = '';

  VCL.route('lesson', function (args) {
    var u = S.user();
    var lesson = S.content().lessons.filter(function (l) { return l.id === args[0]; })[0];
    if (!lesson || lesson.status !== 'open') { setTimeout(function () { VCL.go('learn'); }); return h('div'); }
    var step = STEPS.indexOf(args[1]) >= 0 ? args[1] : 'video';
    chosenDept = chosenDept || u.dept;
    var track = u.track;
    var fits = function (x) { return !x.track || x.track === track; };
    var head = h('div', { class: 'lesson-head' });
    var drawHead = function () {
      var rec = VCL.quests.done(u.id, lesson.id), p = VCL.quests.percent(u.id, lesson.id);
      head.textContent = '';
      head.appendChild(h('div', { class: 'row between head-title' }, h('div', { class: 'grow' }, h('small', null, t('level', { n: lesson.level })), h('h1', null, tx(lesson.title))), h('b', { class: 'pct' }, p + '%')));
      // 단계 표시: 완료(✓)·현재 단계가 한눈에 보이게. 완료 여부는 VCL.quests 기록 (2026-12-13)
      head.appendChild(h('ol', { class: 'stepper', 'aria-label': tx(lesson.title) }, STEPS.map(function (s, n) {
        var cls = (rec[s] ? 'done ' : '') + (s === step ? 'cur' : '');
        return h('li', { class: cls }, h('a', { href: '#/lesson/' + lesson.id + '/' + s, 'aria-current': s === step ? 'step' : null },
          h('i', { 'aria-hidden': 'true' }, rec[s] ? '✓' : n + 1), h('span', null, t(s)), rec[s] ? h('span', { class: 'sr' }, ' ✓ ' + t('done')) : null));
      })));
    };
    var mark = function (key, extra) {
      var was = VCL.quests.percent(u.id, lesson.id);
      var patch = Object.assign({}, extra); patch[key] = true;
      VCL.quests.set(u.id, lesson.id, patch); drawHead();
      if (key !== 'quiz') VCL.records.add(u, key, lesson.id); // 퀴즈는 통과 여부와 관계없이 result() 에서 기록
      if (was < 100 && VCL.quests.percent(u.id, lesson.id) === 100) ui.toast('🏅 ' + t('complete'));
    };
    var go = function (s) { VCL.go('lesson/' + lesson.id + '/' + s); };
    drawHead();

    var body;
    if (lesson.tracks && !track) body = trackPicker(u);
    else if (step === 'video') body = videoStep();
    else if (step === 'info') body = infoStep();
    else if (step === 'practice') body = practiceStep();
    else body = quizStep();
    return h('div', { class: 'narrow' }, head, h('section', { class: 'card' }, body), step === 'video' && !VCL.config.cloud ? VCL.community.section(lesson.id) : null); // 댓글은 서버 연결 전

    function trackPicker(user) {
      var pick = function (v) { user.track = v; S.save(); VCL.render(); };
      return h('div', null, h('h2', null, t('chooseTrack')), h('div', { class: 'lang-grid' },
        h('button', { class: 'btn big', onclick: function () { pick('dom'); } }, '🇰🇷 ' + t('trackDom')),
        h('button', { class: 'btn big', onclick: function () { pick('abroad'); } }, '✈️ ' + t('trackAbroad'))));
    }

    function videoStep() {
      var rec = VCL.quests.record(u.id, lesson.id);
      var next = h('button', { class: 'btn primary', disabled: !rec.video, onclick: function () { go('info'); } }, t('next') + ' · ' + t('info') + ' →');
      var status = h('p', { class: 'muted' }, rec.video ? '✓ ' + t('watched') : t('watchAll'));
      var at = startScene; startScene = 0;
      // 재생 중에는 아무것도 띄우지 않고, 다 본 뒤 '다음' 버튼만 켜짐
      return h('div', null,
        VCL.player(lesson, at, function () { mark('video'); status.textContent = '✓ ' + t('watched'); next.disabled = false; }),
        h('div', { class: 'row between video-next' }, status, next),
        h('details', { class: 'goals' }, h('summary', null, '🎯 ' + t('goals')), h('ul', null, lesson.goals.map(function (g) { return h('li', null, tx(g)); }))));
    }

    function deptSelect(onchange) {
      return ui.select([['', t('chooseDept')]].concat(S.content().departments.map(function (d) { return [d.id, tx(d.name)]; })), chosenDept, function (v) { chosenDept = v; onchange(); }, t('dept'));
    }
    function dept() { return S.content().departments.filter(function (d) { return d.id === chosenDept; })[0]; }

    function infoStep() {
      var box = h('div');
      var done = h('button', { class: 'btn primary', onclick: function () { mark('info'); go('practice'); } }, '✓ ' + t('checked') + ' →');
      var draw = function () {
        var d = dept(); box.textContent = '';
        done.disabled = !!lesson.showContacts && !d;
        if (d) box.appendChild(h('dl', { class: 'contact' },
          h('dt', null, t('phone')), h('dd', null, h('a', { href: 'tel:' + d.phone }, d.phone)),
          d.email ? [h('dt', null, t('email')), h('dd', null, d.email)] : null,
          h('dt', null, t('office')), h('dd', null, d.office),
          h('dt', null, t('updated')), h('dd', null, d.updated)));
      };
      var el = h('div', null,
        h('ol', { class: 'info-list' }, lesson.info.filter(fits).map(function (x) { return h('li', null, tx(x.text), /^https?:\/\//.test(x.link || '') ? [' ', h('a', { href: x.link, target: '_blank', rel: 'noopener' }, t('openLink') + ' ↗')] : null); })),
        lesson.tracks ? h('p', null, h('button', { class: 'btn small', onclick: function () { u.track = ''; S.save(); VCL.render(); } }, t('track') + ': ' + t(track === 'dom' ? 'trackDom' : 'trackAbroad'))) : null,
        lesson.showContacts ? [VCL.campusMap ? VCL.campusMap() : null, h('h2', null, '📞 ' + t('dept')), deptSelect(draw), box, h('p', { class: 'warn' }, t('sample'))] : null,
        h('div', { class: 'row between' }, h('a', { class: 'btn', href: '#/schedule' }, '📅 ' + t('schedule')), done));
      draw(); return el;
    }

    function practiceStep() {
      var P = lesson.practice, ask = P.kind === 'ask' /* 길 묻기 연습(레벨 2, id l3) */, picked = new Set(P.cards.length ? [0] : []);
      var script = h('div', { class: 'script' });
      // 한국어 음성이 없는 기기: 안내 토스트(문장을 보고 따라 읽기). 재생 오류도 같은 안내 (2026-12-14)
      var tts = function (text, rate) { var u = ui.speak(text, 'ko-KR', rate); if (u === false) return ui.toast(t('noVoice')); if (u) u.onerror = function (e) { if (e.error !== 'interrupted' && e.error !== 'canceled') ui.toast(t('noVoice')); }; };
      // 녹음 음성(media/voice, 목록 data/voice.js)이 있으면 먼저 재생. 기기에 한국어 음성이 없어도 들림 (2026-12-14 미얀마 평가자 피드백)
      var audio = null;
      var stop = function () { if (audio) audio.pause(); if (window.speechSynthesis) speechSynthesis.cancel(); };
      var say = function (text, rate) {
        stop();
        var url = ui.voiceUrl(text);
        if (!url) return tts(text, rate);
        audio = new Audio(url); audio.playbackRate = rate; audio.preservesPitch = true;
        audio.play().catch(function () { tts(text, rate); });
      };
      var draw = function () {
        var d = dept();
        var lines = P.intro.slice();
        P.cards.forEach(function (c, n) { if (picked.has(n)) lines = lines.concat(c.lines); });
        lines = lines.concat(P.outro);
        script.textContent = '';
        lines.forEach(function (line) {
          var ko = line.ko.split('{dept}').join(d ? d.name.ko : '○○과');
          var tr = VCL.lang() === 'ko' ? '' : tx(line.tr).split('{dept}').join(d ? tx(d.name) : '(…)');
          script.appendChild(h('div', { class: 'line ' + line.r }, h('small', null, line.r === 'me' ? t('me') : t(ask ? 'askOther' : P.who === 'office' ? 'officeStaff' : 'staff')),
            h('p', { class: 'ko', lang: 'ko' }, ko), tr ? h('p', { class: 'muted' }, tr) : null,
            h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: function () { say(ko, 1); } }, '🔊 ' + t('listen')), h('button', { class: 'btn small', onclick: function () { say(ko, 0.65); } }, '🐢 ' + t('slow')))));
        });
      };
      var memo = h('input', { maxlength: 100, placeholder: t('memoHint'), 'aria-label': t('memo') });
      var date = h('input', { type: 'date', 'aria-label': t('due') });
      VCL.onLeave(stop);
      var el = h('div', null, h('h2', null, '🗣️ ' + t(ask ? 'askTitle' : 'phoneTitle')),
        lesson.showContacts ? deptSelect(draw) : null,
        h('p', null, t('pick')),
        h('div', { class: 'chips' }, P.cards.map(function (c, n) {
          var b = h('button', { class: 'pill', 'aria-pressed': String(picked.has(n)), onclick: function () { picked.has(n) ? picked.delete(n) : picked.add(n); b.setAttribute('aria-pressed', String(picked.has(n))); draw(); } }, tx(c.label));
          return b;
        })),
        script, ask ? null : h('p', { class: 'muted' }, '💡 ' + t(P.who === 'office' ? 'officeWays' : 'otherWays')),
        h('h3', null, '📝 ' + t('memo')),
        h('div', { class: 'row' }, memo, date, h('button', { class: 'btn', onclick: function () { if (!memo.value.trim()) return memo.focus(); VCL.tasks.add(u, memo.value.trim(), date.value); memo.value = ''; ui.toast(t('saved')); } }, t('toTask'))),
        h('div', { class: 'row end' }, h('button', { class: 'btn primary', onclick: function () { mark('practice'); go('quiz'); } }, '✓ ' + t('practiced') + ' →')));
      draw(); return el;
    }

    function quizStep() {
      var qs = lesson.quiz.filter(fits), i = 0, score = 0, picks = [], began = Date.now();
      var box = h('div');
      function ask() {
        box.textContent = '';
        if (!qs.length) { box.appendChild(h('p', null, t('empty'))); return; }
        var q = qs[i], feedback = h('div', { role: 'status' });
        var buttons = q.options.map(function (o, n) {
          return h('button', { class: 'option', onclick: function () {
            var ok = n === q.answer; if (ok) score++;
            // 문제를 나중에 고쳐도 기록이 바뀌지 않도록 문장째 보관
            picks.push(JSON.parse(JSON.stringify({ q: q.q, chosen: o, correct: q.options[q.answer], why: q.why, ok: ok })));
            buttons.forEach(function (b, k) { b.disabled = true; if (k === q.answer) b.classList.add('right'); });
            if (!ok) buttons[n].classList.add('bad');
            feedback.className = 'feedback ' + (ok ? 'right' : 'bad');
            feedback.appendChild(h('strong', null, ok ? '⭕ ' + t('correct') : '❌ ' + t('wrong')));
            feedback.appendChild(h('p', null, tx(q.why)));
            feedback.appendChild(h('div', { class: 'row between' },
              !ok && q.scene !== undefined && lesson.scenes.length ? h('button', { class: 'btn', onclick: function () { startScene = q.scene; go('video'); } }, '↺ ' + t('review')) : h('span'),
              h('button', { class: 'btn primary', onclick: function () { i++; i < qs.length ? ask() : result(); } }, i < qs.length - 1 ? t('next') : t('submit'))));
          } }, tx(o));
        });
        box.appendChild(h('div', null, h('small', null, t('question', { n: i + 1, total: qs.length })), h('h2', null, tx(q.q)), buttons, feedback));
      }
      function result() {
        var pass = score / qs.length >= VCL.config.passRatio;
        var rec = VCL.quests.record(u.id, lesson.id);
        var best = Math.max(rec.best || 0, Math.round(score / qs.length * 100));
        // 점수와 진도는 따로 저장. 한 번 통과하면 재도전해도 완료 유지
        if (pass) mark('quiz', { best: best }); else { VCL.quests.set(u.id, lesson.id, { best: best }); drawHead(); }
        VCL.records.add(u, 'quiz', lesson.id, { score: score, total: qs.length, seconds: Math.round((Date.now() - began) / 1000), answers: picks });
        var total = VCL.quests.percent(u.id, lesson.id), next = VCL.quests.next(u);
        box.textContent = '';
        box.appendChild(h('div', { class: 'result' }, h('div', { class: 'big-emoji' }, pass ? '🎉' : '💪'), h('h2', null, t('score', { s: score, total: qs.length })), h('p', null, pass ? t('passed') : t('failed')),
          pass && total < 100 ? h('div', { class: 'chips center' }, STEPS.filter(function (s) { return !VCL.quests.done(u.id, lesson.id)[s]; }).map(function (s) { return h('button', { class: 'pill', onclick: function () { go(s); } }, t(s) + ' →'); })) : null,
          h('div', { class: 'row center' }, h('button', { class: 'btn', onclick: function () { i = 0; score = 0; picks = []; began = Date.now(); ask(); } }, t('retry')),
            h('a', { class: 'btn primary', href: '#/home' }, t('home')),
            pass && total === 100 && next ? h('a', { class: 'btn accent', href: '#/lesson/' + next.id }, t('level', { n: next.level }) + ' →') : null)));
      }
      ask(); return box;
    }
  });
})();
