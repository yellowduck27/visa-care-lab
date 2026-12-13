/* 관리자 (한국어). 콘텐츠 수정은 초안(draft)에 저장 → 미리보기 → 게시. 코드 수정·AI 호출 불필요.
   시연용: 관리자 잠금은 이 브라우저 안에서만 유효합니다. 실제 운영은 서버 권한·MFA 필요. */
(function () {
  var h = VCL.h, S = VCL.store, ui = VCL.ui;
  var unlocked = false, editLang = 'ko';
  var TABS = [['students', '학생 현황'], ['lessons', '학습 퀘스트'], ['schedules', '일정'], ['notices', '공지'], ['departments', '학과'], ['roster', '학번 명단'], ['comments', '댓글'], ['backup', '백업']];
  var CAT = [['academic', '학사'], ['department', '학과'], ['scholarship', '장학금'], ['program', '프로그램']];
  var AUD = [['all', '전체'], ['freshman', '신입생 인증 이상'], ['student', '재학생 인증']];
  var save = function () { S.save(); };
  var redraw = function () { S.save(); VCL.render(); };

  function input(obj, key, label, type, after) {
    return h('label', { class: 'field' }, h('span', null, label), h('input', { type: type || 'text', value: obj[key] || '', onchange: function (e) { obj[key] = e.target.value.trim(); if (after) after(); save(); } }));
  }
  function area(obj, key, label, after) {
    return h('label', { class: 'field' }, h('span', null, label), h('textarea', { rows: 2, value: obj[key] || '', onchange: function (e) { obj[key] = e.target.value; if (after) after(); save(); } }));
  }
  function pick(obj, key, label, options) {
    return h('label', { class: 'field' }, h('span', null, label), ui.select(options, obj[key], function (v) { obj[key] = v; save(); }, label));
  }
  // 다국어 항목: 선택한 편집 언어만 표시 (한국어는 참고용으로 함께 보임)
  // 자동 번역 초안(obj.mt)은 교사가 검수 체크하거나 직접 고치면 학생에게 보임. notice: 공지는 아래 검수 칸으로 확인
  function ml(obj, label, notice) {
    var lang = editLang;
    var f = area(obj, lang, label, function () { mark(obj, lang, false); });
    if (lang === 'ko') return f;
    f.appendChild(h('small', null, '한국어: ' + (obj.ko || '')));
    if ((obj.mt || []).indexOf(lang) < 0) return f;
    if (notice) f.appendChild(h('small', { class: 'mt' }, '🤖 자동 번역 초안 · 아래 검수 칸을 체크하면 학생에게 보입니다'));
    else f.appendChild(h('label', { class: 'check mt' }, h('input', { type: 'checkbox', onchange: function (e) { mark(obj, lang, !e.target.checked); save(); } }),
      h('span', null, '🤖 자동 번역 초안 · 확인했으면 체크 (체크 전에는 학생에게 보이지 않음)')));
    return f;
  }
  function mark(obj, lang, on) {
    var list = (obj.mt || []).filter(function (c) { return c !== lang; });
    if (on) list.push(lang);
    if (list.length) obj.mt = list; else delete obj.mt;
  }

  /* ── 자동 번역 초안: 교사만, 서버 모드에서 Apps Script 웹앱(무료 LanguageApp)을 부름. 빈 번역 칸만 채움 ── */
  var tBusy = '';
  // 다국어 항목 찾기: {ko,en,…} 는 그 자체, 전화 대본 줄 {ko, tr} 은 ko 문장 → tr 칸
  function mlItems(root) {
    var out = [];
    (function walk(x) {
      if (!x || typeof x !== 'object') return;
      if (Array.isArray(x)) return x.forEach(walk);
      if (typeof x.ko === 'string' && x.tr && typeof x.tr === 'object') out.push({ src: x.ko, obj: x.tr });
      else if (typeof x.ko === 'string' && 'en' in x) { out.push({ src: x.ko, obj: x }); return; }
      Object.keys(x).forEach(function (k) { if (k !== 'video' && k !== 'tr') walk(x[k]); });
    })(root);
    return out.filter(function (i) { return i.src.trim(); });
  }
  async function autoTranslate(root) {
    var url = VCL.config.translateUrl;
    if (!VCL.config.cloud) return ui.toast('자동 번역은 서버 모드(주소에 ?cloud=1)에서 교사 계정으로만 쓸 수 있습니다.');
    if (!url) return ui.modal('자동 번역 초안', h('p', null, '번역 웹앱 주소가 아직 없습니다. docs/자동번역-설정-안내.md 순서대로 Apps Script 를 배포한 뒤 config/config.js 의 translateUrl 에 주소를 넣으세요.'), [{ label: '확인' }]);
    var langs = VCL.config.languages.map(function (l) { return l.code; }).filter(function (c) { return c !== 'ko'; }), jobs = [];
    mlItems(root).forEach(function (i) { langs.forEach(function (c) { if (!String(i.obj[c] || '').trim()) jobs.push({ i: i, lang: c }); }); });
    if (!jobs.length) return ui.toast('비어 있는 번역 칸이 없습니다.');
    var done = 0, size = 40;
    var show = function () { tBusy = '번역 중… ' + done + '/' + jobs.length; VCL.render(); };
    show();
    try {
      for (var n = 0; n < jobs.length; n += size) {
        var part = jobs.slice(n, n + size);
        var token = await VCL.cloud.idToken();
        var res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ token: token, items: part.map(function (j) { return { text: j.i.src, lang: j.lang }; }) }) }).then(function (r) { return r.json(); });
        if (!res || !res.ok) throw new Error(res && res.error || 'no answer');
        part.forEach(function (j, k) {
          var text = String(res.texts[k] || '').trim();
          if (!text || String(j.i.obj[j.lang] || '').trim()) return; // 그사이 교사가 쓴 칸은 덮어쓰지 않음
          j.i.obj[j.lang] = text; mark(j.i.obj, j.lang, true);
        });
        done += part.length; save(); show();
      }
      tBusy = ''; VCL.render();
      ui.toast('초안 ' + jobs.length + '칸을 채웠습니다. 언어별로 확인한 뒤 검수 체크하세요.');
    } catch (e) {
      console.error('translate', e.message);
      tBusy = ''; save(); VCL.render();
      ui.modal('자동 번역 초안', h('p', null, (e.message === 'denied' ? '교사 계정 확인에 실패했습니다. 다시 로그인한 뒤 시도하세요.' : '번역하지 못했습니다. 웹앱 주소·배포 설정과 하루 번역 한도(약 5,000번)를 확인하세요.') + ' 채운 ' + done + '칸은 저장했습니다.'), [{ label: '확인' }]);
    }
  }
  var blank = function (text) { return { ko: text || '', en: '', vi: '', uz: '', my: '', mn: '' }; };
  function del(list, item, what) {
    return h('button', { class: 'link danger', onclick: function () {
      ui.modal('삭제', h('p', null, what + ' 항목을 삭제할까요?'), [{ label: '취소' }, { label: '삭제', kind: 'danger', run: function () { list.splice(list.indexOf(item), 1); redraw(); } }]);
    } }, '삭제');
  }
  // root: 이 화면의 다국어 내용 (자동 번역·일괄 검수 대상)
  function langBar(root) {
    var langs = VCL.config.languages;
    var bar = h('div', { class: 'row' }, h('span', null, '편집 언어'), ui.select(langs.map(function (l) { return [l.code, l.label]; }), editLang, function (v) { editLang = v; VCL.render(); }, '편집 언어'));
    if (!root) return bar;
    var lang = editLang, label = langs.filter(function (l) { return l.code === lang; })[0].label;
    var pending = lang === 'ko' ? [] : mlItems(root).filter(function (i) { return (i.obj.mt || []).indexOf(lang) >= 0; });
    var all = function () {
      ui.modal('일괄 검수', h('p', null, label + ' 자동 번역 초안 ' + pending.length + '칸을 모두 확인했나요? 체크하면 학생에게 보입니다.' + (root === S.db.draft.notices ? ' 공지는 공지마다 검수 칸도 체크해야 합니다.' : '')),
        [{ label: '취소' }, { label: '모두 검수 완료', kind: 'primary', run: function () { pending.forEach(function (i) { mark(i.obj, lang, false); }); redraw(); } }]);
    };
    return h('div', { class: 'card tr-bar' }, bar,
      h('div', { class: 'row' }, h('button', { class: 'btn', disabled: !!tBusy, onclick: function () { autoTranslate(root); } }, tBusy || '🤖 자동 번역 초안 (빈 칸만, 4개 언어)'),
        pending.length ? h('button', { class: 'btn', onclick: all }, label + ' 초안 ' + pending.length + '칸 모두 검수 완료') : null),
      h('small', { class: 'muted' }, '한국어 원문을 무료 Google 번역으로 옮긴 초안입니다. 교사가 확인해 검수 체크하기 전에는 학생에게 보이지 않습니다.'));
  }
  // 게시 전 점검: 학생에게 빈 화면이나 막힌 단계가 보일 수 있는 항목
  function problems() {
    var d = S.db.draft, out = [];
    var empty = function (x) { return !x || !String(x.ko || '').trim(); };
    d.lessons.forEach(function (l) {
      if (l.status !== 'open') return;
      var name = 'Lv.' + l.level + ' ' + (l.title.ko || '(제목 없음)') + ': ';
      var add = function (msg) { out.push(name + msg); };
      if (empty(l.title)) add('제목이 비어 있습니다.');
      var noVideo = [];
      VCL.config.languages.forEach(function (lang) {
        var url = ((l.video || {})[lang.code] || {}).url;
        if (!url) noVideo.push(lang.label);
        else if (/(youtube\.com|youtu\.be|vimeo\.com|drive\.google\.com)/i.test(url)) add(lang.label + ' 영상 주소가 공유 페이지 주소입니다. mp4·webm 파일 주소만 재생됩니다.');
      });
      if (!l.scenes.length && noVideo.length) add('장면이 없고 영상 주소도 없는 언어가 있습니다 (' + noVideo.join(', ') + ').');
      if (l.scenes.some(function (s) { return empty(s.text); })) add('대사가 빈 장면이 있습니다.');
      if (!l.quiz.length) add('퀴즈가 없어 수료할 수 없습니다.');
      if (l.quiz.some(function (q) { return empty(q.q) || q.options.some(empty); })) add('문제나 보기가 빈 퀴즈가 있습니다.');
    });
    d.notices.forEach(function (n) { if (empty(n.title) || empty(n.body)) out.push('공지 (' + (n.title.ko || n.date) + '): 제목이나 내용이 비어 있습니다.'); });
    d.schedules.forEach(function (s) { if (empty(s.title) || !s.date) out.push('일정 (' + (s.title.ko || s.date || '새 일정') + '): 제목이나 날짜가 비어 있습니다.'); });
    return out;
  }
  function publish() {
    var go = function () {
      if (!VCL.config.cloud) { S.publish(); ui.toast('게시했습니다.'); VCL.render(); return; }
      VCL.cloud.publish().then(function () { ui.toast('게시했습니다. 학생은 다시 로그인하거나 새로고침하면 보입니다.'); VCL.render(); }, function () {});
    };
    var list = problems();
    if (!list.length) return go();
    ui.modal('게시 전 확인', h('div', null, h('p', null, '아래 항목은 학생에게 빈 화면이 보이거나 학습이 막힐 수 있습니다. 한국어 원문 기준입니다.'),
      h('ul', null, list.map(function (x) { return h('li', null, x); }))), [{ label: '돌아가서 고치기', kind: 'primary' }, { label: '그래도 게시', run: go }]);
  }
  function publishBar() {
    var dirty = JSON.stringify(S.db.draft) !== JSON.stringify(S.db.published);
    var bar = h('div', { class: 'publish' }, h('span', { class: 'grow' }, '수정 내용은 초안에 저장됩니다. 게시해야 학생에게 보입니다.' + (dirty ? ' (게시 전 변경 있음)' : '')),
      h('button', { class: 'btn', onclick: function () { ui.modal('초안 되돌리기', h('p', null, '게시된 상태로 초안을 되돌립니다. 게시 전 수정은 사라집니다.'), [{ label: '취소' }, { label: '되돌리기', kind: 'danger', run: function () { S.revert(); VCL.render(); } }]); } }, '되돌리기'),
      h('button', { class: 'btn primary', onclick: publish }, '게시'));
    return bar;
  }

  /* ── 학생 현황: 신호 목록 → 학생별 분석과 피드백 ── */
  var TIER = { general: '일반', freshman: '신입생 인증', student: '재학생 인증' };
  var SIGNAL = { red: '🔴 집중 지원', yellow: '🟡 관심', green: '🟢 순항' };
  var TYPE = { video: '영상', info: '정보', practice: '연습', quiz: '퀴즈' };
  var openLessons = function () { return S.db.published.lessons.filter(function (l) { return l.status === 'open'; }); };
  var deptName = function (u) { var d = S.db.published.departments.filter(function (x) { return x.id === u.dept; })[0]; return d ? d.name.ko : '—'; };
  var lessonLabel = function (id) { var l = S.db.published.lessons.filter(function (x) { return x.id === id; })[0]; return l ? 'Lv.' + l.level + ' ' + l.title.ko : id; };
  var pct = function (v) { return v === null ? '—' : v + '%'; };
  function table(head, rows) {
    return h('div', { class: 'table' }, h('table', null, h('thead', null, h('tr', null, head.map(function (x) { return h('th', null, x); }))),
      h('tbody', null, rows.map(function (r) { return h('tr', null, r.map(function (x) { return h('td', null, x); })); }))));
  }

  function studentList() {
    var order = { red: 0, yellow: 1, green: 2 }, c = VCL.config.signal;
    var students = S.db.users.filter(function (u) { return !VCL.config.cloud || u.id !== S.db.session; }); // 서버 모드: 교사 본인 제외
    var list = students.map(function (u) { return { u: u, s: VCL.records.status(u) }; }).sort(function (a, b) { return order[a.s.level] - order[b.s.level] || b.s.idle - a.s.idle; });
    var count = function (k) { return list.filter(function (x) { return x.s.level === k; }).length; };
    return h('div', null,
      h('div', { class: 'chips' }, ['red', 'yellow', 'green'].map(function (k) { return h('span', { class: 'badge' }, SIGNAL[k] + ' ' + count(k) + '명'); })),
      h('p', { class: 'muted' }, '🔴 ' + c.idleRed + '일 이상 미학습 또는 정답률 ' + c.accRed + '% 미만 · 🟡 ' + c.idleYellow + '일 이상 미학습 또는 정답률 ' + c.accYellow + '% 미만 · 🟢 그 외. 개인 할 일과 비밀번호는 표시하지 않습니다.'),
      list.length ? table(['신호', '아이디', '구분', '학과', '마지막 학습', '미학습', '활동', '정답률', '전체 진도'], list.map(function (x) {
        return [SIGNAL[x.s.level], h('a', { href: '#/admin/students/' + x.u.id }, x.u.loginId), TIER[x.u.tier], deptName(x.u), x.s.last || '없음', x.s.idle + '일', x.s.count + '회', pct(x.s.accuracy), VCL.quests.overall(x.u).pct + '%'];
      })) : h('p', null, '가입한 학생이 없습니다.'),
      VCL.config.cloud ? null : h('p', { class: 'warn' }, '지금은 이 브라우저에서 가입·학습한 학생만 보입니다. 서버를 연결하면 모든 학생이 표시됩니다.'));
  }

  function studentDetail(u) {
    var logs = VCL.records.of(u.id), s = VCL.records.status(u), quizzes = logs.filter(function (x) { return x.type === 'quiz'; });
    var recent = quizzes.slice(0, 10).reverse(), missed = {};
    quizzes.forEach(function (x) { (x.answers || []).forEach(function (a) { if (a.ok) return; var k = x.lessonId + '|' + a.q.ko; missed[k] = missed[k] || { lesson: x.lessonId, q: a.q.ko, n: 0 }; missed[k].n++; }); });
    var wrong = Object.keys(missed).map(function (k) { return missed[k]; }).sort(function (a, b) { return b.n - a.n; });
    var text = h('textarea', { rows: 3, maxlength: 300, 'aria-label': '피드백 내용', placeholder: '학생이 이해할 수 있는 언어로 적어 주세요 (300자 이내)' });
    var link = '';
    var target = ui.select([['', '일반 피드백 (특정 기록 없음)']].concat(quizzes.slice(0, 10).map(function (x) { return [x.id, x.date + ' ' + lessonLabel(x.lessonId) + ' ' + x.score + '/' + x.total]; })), '', function (v) { link = v; }, '연결할 기록');
    var sent = VCL.records.feedback(u.id);
    return h('div', null,
      h('div', { class: 'row between no-print' }, h('a', { href: '#/admin/students' }, '← 학생 목록'), h('button', { class: 'btn', onclick: function () { window.print(); } }, '🖨 보고서 인쇄·PDF 저장')),
      h('section', { class: 'card' }, h('h2', null, u.loginId + ' · ' + SIGNAL[s.level]),
        h('p', null, TIER[u.tier] + ' · ' + deptName(u) + ' · 작성일 ' + S.today()),
        h('p', null, '활동 ' + s.count + '회 · 마지막 학습 ' + (s.last || '없음') + ' · 정답률 ' + pct(s.accuracy) + ' · 전체 진도 ' + VCL.quests.overall(u).pct + '%')),
      h('section', { class: 'card' }, h('h2', null, '정답률 추이 (최근 퀴즈 ' + recent.length + '회)'),
        recent.length ? h('ol', { class: 'trend' }, recent.map(function (x) { var v = Math.round(x.score / x.total * 100); return h('li', { 'aria-label': x.date + ' ' + v + '%' }, h('b', null, v + '%'), h('i', { style: 'height:' + Math.max(4, v) + 'px' }), h('small', null, x.date.slice(5))); })) : h('p', { class: 'muted' }, '퀴즈 기록이 없습니다.')),
      h('section', { class: 'card' }, h('h2', null, '학습별 성취'), table(['학습', '진도', '최고 점수', '시도', '정답률', '평균 풀이 시간'], openLessons().map(function (l) {
        var mine = quizzes.filter(function (x) { return x.lessonId === l.id; }), r = VCL.quests.record(u.id, l.id);
        return [lessonLabel(l.id), VCL.quests.percent(u.id, l.id) + '%', r.best === null ? '—' : r.best + '점', mine.length + '회', pct(VCL.records.accuracy(mine)), mine.length ? Math.round(mine.reduce(function (a, x) { return a + x.seconds; }, 0) / mine.length) + '초' : '—'];
      }))),
      h('section', { class: 'card' }, h('h2', null, '자주 틀린 문제'), wrong.length ? table(['학습', '문제', '틀린 횟수'], wrong.slice(0, 10).map(function (w) { return [lessonLabel(w.lesson), w.q, w.n + '회']; })) : h('p', { class: 'muted' }, '틀린 문제가 없습니다.')),
      h('section', { class: 'card' }, h('h2', null, '최근 활동'), logs.length ? table(['날짜', '활동', '학습', '점수'], logs.slice(0, 15).map(function (x) { return [x.date, TYPE[x.type], lessonLabel(x.lessonId), x.type === 'quiz' ? x.score + '/' + x.total : '—']; })) : h('p', { class: 'muted' }, '활동이 없습니다.')),
      h('section', { class: 'card no-print' }, h('h2', null, '피드백 보내기'), target, text,
        h('button', { class: 'btn primary', onclick: function () {
          var v = text.value.trim(); if (!v) return text.focus();
          var item = { id: S.uid(), userId: u.id, logId: link, text: v, date: S.today(), time: Date.now(), read: false };
          if (VCL.config.cloud) {
            var button = this; button.disabled = true;
            VCL.cloud.sendFeedback(item).then(function () { VCL.render(); ui.toast('보냈습니다. 학생이 다시 로그인하거나 새로고침하면 표시됩니다.'); }, function () { button.disabled = false; });
            return;
          }
          S.db.feedback.push(item);
          redraw(); ui.toast('보냈습니다. 학생이 홈에 들어오면 표시됩니다.');
        } }, '보내기')),
      h('section', { class: 'card' }, h('h2', null, '보낸 피드백'), sent.length ? table(['날짜', '연결한 기록', '내용', '확인'], sent.map(function (f) {
        var x = VCL.records.linked(f);
        return [f.date, x ? x.date + ' ' + lessonLabel(x.lessonId) + ' ' + x.score + '/' + x.total : '일반', f.text, f.read ? '읽음' : '안 읽음'];
      })) : h('p', { class: 'muted' }, '없습니다.')));
  }

  var views = {
    students: function (id) {
      var u = S.db.users.filter(function (x) { return x.id === id; })[0];
      return u ? studentDetail(u) : studentList();
    },

    lessons: function (id) {
      var list = S.db.draft.lessons;
      var l = list.filter(function (x) { return x.id === id; })[0];
      if (!l) {
        return h('div', null, publishBar(),
          h('ul', { class: 'rows card' }, list.slice().sort(function (a, b) { return a.level - b.level; }).map(function (x) {
            return h('li', null, h('b', null, 'Lv.' + x.level), h('a', { class: 'grow', href: '#/admin/lessons/' + x.id }, x.title.ko || '(제목 없음)'), h('small', null, (x.required ? '필수' : '선택') + ' · ' + (x.status === 'open' ? '공개' : '준비 중')));
          })),
          h('button', { class: 'btn primary', onclick: function () {
            var n = { id: 'l' + S.uid(), level: Math.max.apply(null, [0].concat(list.map(function (x) { return x.level; }))) + 1, required: false, status: 'soon', video: {}, title: blank('새 학습'), goals: [], scenes: [], info: [], practice: { intro: [], cards: [], outro: [] }, quiz: [] };
            list.push(n); save(); VCL.go('admin/lessons/' + n.id);
          } }, '+ 새 레벨'), ' ',
          // 앱 파일(data/*.js)의 기본 내용을 초안으로 가져옴. 게시 전까지 학생 화면은 그대로 (2026-12-13)
          h('button', { class: 'btn', onclick: function () {
            ui.modal('기본 내용 불러오기', h('p', null, '초안의 학습 퀘스트·일정·학과를 앱 파일의 기본 내용으로 바꿉니다. 지금 초안에서 직접 고친 레벨·일정·학과는 덮어써집니다. 공지·학생 계정·학습 기록은 그대로이고, [게시]를 눌러야 학생에게 보입니다.'), [{ label: '취소' }, { label: '불러오기', kind: 'primary', run: function () {
              var seed = JSON.parse(JSON.stringify({ lessons: VCL.seed.lessons, schedules: VCL.seed.schedules, departments: VCL.seed.departments }));
              S.db.draft.lessons = seed.lessons; S.db.draft.schedules = seed.schedules; S.db.draft.departments = seed.departments;
              redraw(); ui.toast('기본 내용을 초안에 불러왔어요. 미리보기로 확인한 뒤 게시하세요.');
            } }]);
          } }, '↺ 기본 내용 불러오기'),
          h('p', { class: 'muted' }, '새 필수 레벨은 게시 후 가입하는 학생부터 적용됩니다. 기존 학생의 전체 진도율은 유지됩니다.'));
      }
      // 화면을 열기만 해서는 초안이 바뀌지 않도록, 입력했을 때만 저장 (둘 다 비우면 항목 제거)
      var video = l.video[editLang] || { url: '', vtt: '' };
      var keepVideo = function () { if (video.url || video.vtt) l.video[editLang] = video; else delete l.video[editLang]; };
      var group = function (title, items, render, make) {
        return h('details', { class: 'card' }, h('summary', null, h('strong', null, title + ' (' + items.length + ')')),
          items.map(function (item, n) { return h('fieldset', null, h('legend', null, (n + 1) + ''), render(item), del(items, item, title)); }),
          h('button', { class: 'btn small', onclick: function () { items.push(make()); redraw(); } }, '+ 추가'));
      };
      var trackField = function (item) { return l.tracks ? pick(item, 'track', '대상', [['', '공통'], ['dom', '국내 입학'], ['abroad', '해외 입학']]) : null; };
      var lineList = function (title, lines) {
        return group(title, lines, function (x) {
          return h('div', null, pick(x, 'r', '화자', [['me', '학생'], ['staff', '학과사무실']]), input(x, 'ko', '한국어 문장 ({dept} = 학과명)'), editLang === 'ko' ? null : ml(x.tr, '번역'));
        }, function () { return { r: 'me', ko: '', tr: blank() }; });
      };
      var req = h('input', { type: 'checkbox', checked: l.required, onchange: function (e) { l.required = e.target.checked; save(); } });
      return h('div', null, publishBar(),
        h('div', { class: 'row between' }, h('a', { href: '#/admin/lessons' }, '← 목록'), h('button', { class: 'btn', onclick: function () {
          if (l.status !== 'open') return ui.toast('상태를 "공개"로 바꾼 뒤 미리보기 하세요.');
          if (!S.user()) return ui.toast('미리보기는 학생 계정으로 로그인한 상태에서 가능합니다.');
          S.preview = true; VCL.go('lesson/' + l.id);
        } }, '👁 미리보기')),
        langBar(l),
        h('section', { class: 'card' }, ml(l.title, '제목'), input(l, 'level', '레벨 번호', 'number', function () { l.level = Number(l.level) || 1; }),
          pick(l, 'status', '상태', [['open', '공개'], ['soon', '준비 중']]), h('label', { class: 'check' }, req, h('span', null, '필수 퀘스트')),
          input(video, 'url', '영상 파일 주소 (' + editLang + ', mp4/webm · 비우면 임시 장면 영상)', 'text', keepVideo), input(video, 'vtt', '자막 파일 주소 (vtt)', 'text', keepVideo)),
        group('학습 목표', l.goals, function (x) { return ml(x, '목표'); }, function () { return blank(); }),
        group('장면(임시 영상 대본)', l.scenes, function (x) { return h('div', null, pick(x, 'who', '인물', [['Harry', 'Harry'], ['Lon', 'Lon']]), input(x, 'icon', '아이콘(이모지)'), ml(x.text, '대사')); }, function () { return { who: 'Harry', icon: '💬', text: blank() }; }),
        group('학교정보', l.info, function (x) { return h('div', null, trackField(x), ml(x.text, '안내'), input(x, 'link', '링크 주소 (선택, https://)', 'url')); }, function () { return { text: blank() }; }),
        lineList('전화 대본 · 인사', l.practice.intro),
        group('전화 대본 · 질문 카드', l.practice.cards, function (c) { return h('div', null, ml(c.label, '카드 이름'), lineList('대화', c.lines)); }, function () { return { label: blank(), lines: [] }; }),
        lineList('전화 대본 · 마무리', l.practice.outro),
        group('퀴즈', l.quiz, function (q) {
          return h('div', null, trackField(q), ml(q.q, '문제'), q.options.map(function (o, n) { return ml(o, '보기 ' + (n + 1)); }),
            h('label', { class: 'field' }, h('span', null, '정답'), ui.select(q.options.map(function (_, n) { return [String(n), '보기 ' + (n + 1)]; }), String(q.answer), function (v) { q.answer = Number(v); save(); }, '정답')),
            ml(q.why, '해설'));
        }, function () { return { q: blank(), options: [blank(), blank(), blank()], answer: 0, why: blank() }; }));
    },

    schedules: function () { return posts('schedules', false); },
    notices: function () { return posts('notices', true); },

    departments: function () {
      var list = S.db.draft.departments;
      return h('div', null, publishBar(), langBar(list), list.map(function (d) {
        var touch = function () { d.updated = S.today(); };
        return h('section', { class: 'card grid2' }, ml(d.name, '학과명'), input(d, 'phone', '전화', 'text', touch), input(d, 'office', '사무실', 'text', touch), input(d, 'email', '이메일', 'text', touch), h('small', null, '최종 수정 ' + d.updated), del(list, d, d.name.ko));
      }), h('button', { class: 'btn primary', onclick: function () { list.push({ id: 'd' + S.uid(), name: blank('새 학과'), phone: '', office: '', email: '', updated: S.today() }); redraw(); } }, '+ 학과'));
    },

    roster: function () {
      var box = h('textarea', { rows: 5, 'aria-label': '명단 CSV', placeholder: '수험번호,학번,학과ID\n202700010,,hotel' });
      var newCode = function () { var a = new Uint8Array(8); crypto.getRandomValues(a); var s = Array.from(a, function (x) { return 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 32]; }).join(''); return s.slice(0, 4) + '-' + s.slice(4); };
      var depts = S.db.published.departments.map(function (d) { return d.id; });
      var cloud = VCL.config.cloud;
      var keep = function (message) {
        var done = function () { VCL.render(); if (message) ui.toast(message); };
        if (!cloud) { S.save(); return done(); }
        VCL.cloud.saveRoster().then(done, function () {});
      };
      return h('div', null, h('p', { class: 'warn' }, '시연 단계에서는 가상 명단만 사용하세요. 실제 학생 명단은 서버 구축과 개인정보보호 검토 후에 올립니다.'),
        cloud ? h('p', { class: 'muted' }, '학생은 내 정보 → 학교 계정 연동에서 번호(학번이 있으면 학번, 없으면 수험번호)와 연동코드를 입력합니다.') : null,
        h('section', { class: 'card' }, h('p', null, '한 줄에 한 명:수험번호,학번,학과ID (학번은 비워도 됨) · 학과ID: ' + depts.join(', ')), box,
          h('button', { class: 'btn primary', onclick: function () {
            var added = 0, skipped = 0;
            box.value.split(/\r?\n/).forEach(function (line) {
              if (!line.trim()) return;
              var c = line.split(',').map(function (x) { return x.trim(); });
              if (!/^\d+$/.test(c[0]) || (c[1] && !/^\d+$/.test(c[1])) || depts.indexOf(c[2]) < 0) { skipped++; return; }
              var row = S.db.roster.filter(function (r) { return r.examNo === c[0]; })[0];
              if (row) { if (c[1] && c[1] !== row.studentNo) { row.studentNo = c[1]; row.code = newCode(); } row.dept = c[2]; }
              else S.db.roster.push({ examNo: c[0], studentNo: c[1] || '', dept: c[2], code: newCode(), usedBy: '' });
              added++;
            });
            keep(added + '건 반영, ' + skipped + '건 제외');
          } }, '명단 반영')),
        h('div', { class: 'table' }, h('table', null, h('thead', null, h('tr', null, ['수험번호', '학번', '학과', '연동코드', '연동 계정', ''].map(function (x) { return h('th', null, x); }))),
          h('tbody', null, S.db.roster.map(function (r) {
            var u = S.db.users.filter(function (x) { return x.id === r.usedBy; })[0];
            var used = cloud && r.usedBy;
            var release = function () {
              var reissue = function () { r.usedBy = ''; r.code = newCode(); keep(); };
              if (cloud) { if (u) VCL.cloud.unlink(u).then(reissue, function () {}); else reissue(); return; }
              u.tier = 'general'; u.dept = ''; u.studentNo = ''; u.examNo = ''; reissue();
            };
            return h('tr', null, h('td', null, r.examNo), h('td', null, r.studentNo || '—'), h('td', null, r.dept), h('td', null, used ? '사용됨' : r.code || (u ? '사용됨' : '새 코드 필요')), h('td', null, u ? u.loginId : used ? '탈퇴한 계정' : '미연동'),
              h('td', null, used ? null : h('button', { class: 'btn small', onclick: function () { r.code = newCode(); keep(); } }, '새 코드'),
                u || used ? h('button', { class: 'link danger', onclick: release }, '연동 해제') : null));
          })))));
    },

    comments: function () {
      var list = S.db.comments.slice().reverse();
      if (!list.length) return h('p', null, '댓글이 없습니다.');
      return h('div', null, list.map(function (c) {
        var u = S.db.users.filter(function (x) { return x.id === c.userId; })[0];
        var reply = h('input', { 'aria-label': '공식 답변', placeholder: '학교 공식 답변 작성' });
        return h('section', { class: 'card' }, h('small', null, c.lessonId + ' · ' + (c.official ? '학교 공식' : u ? u.nickname : '—') + ' · ' + c.date + (c.reports.length ? ' · 🚩 신고 ' + c.reports.length : '')), h('p', null, c.text),
          h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: function () { c.hidden = !c.hidden; redraw(); } }, c.hidden ? '다시 표시' : '숨기기'),
            c.parent || c.official ? null : [reply, h('button', { class: 'btn small primary', onclick: function () { if (!reply.value.trim()) return; S.db.comments.push({ id: S.uid(), lessonId: c.lessonId, parent: c.id, userId: '', text: reply.value.trim(), date: S.today(), likes: [], reports: [], hidden: false, official: true }); redraw(); } }, '답변')]));
      }));
    },

    backup: function () {
      var file = h('input', { type: 'file', accept: '.json', 'aria-label': '백업 파일', onchange: function (e) {
        var f = e.target.files[0]; if (!f) return;
        f.text().then(function (txt) { S.importAll(JSON.parse(txt)); ui.toast('불러왔습니다.'); VCL.render(); }).catch(function () { ui.toast('올바른 백업 파일이 아닙니다.'); });
      } });
      return h('section', { class: 'card' }, h('p', null, '백업 파일에는 계정과 학습 기록이 포함됩니다. 공개된 곳(GitHub 등)에 올리지 마세요.'),
        h('button', { class: 'btn primary', onclick: function () { ui.download('vcl-backup-' + S.today() + '.json', JSON.stringify(S.db, null, 2)); } }, '전체 백업 내려받기'),
        h('h3', null, '백업 불러오기'), file,
        h('h3', null, '초기화'), h('button', { class: 'btn danger', onclick: function () { ui.modal('초기화', h('p', null, '모든 계정·학습 기록·수정 내용이 삭제됩니다.'), [{ label: '취소' }, { label: '모두 삭제', kind: 'danger', run: function () { S.resetAll(); unlocked = false; VCL.go('login'); } }]); } }, '모든 데이터 초기화'));
    }
  };

  function posts(kind, isNotice) {
    var list = S.db.draft[kind];
    var depts = [['', '전체 학과']].concat(S.db.draft.departments.map(function (d) { return [d.id, d.name.ko]; }));
    return h('div', null, publishBar(), langBar(list),
      h('button', { class: 'btn primary', onclick: function () {
        var item = { id: S.uid(), date: S.today(), cat: 'academic', audience: 'all', dept: '', title: blank() };
        if (isNotice) { item.body = blank(); item.reviewed = []; }
        list.unshift(item); redraw();
      } }, isNotice ? '+ 공지' : '+ 일정'),
      list.map(function (x) {
        var reviewed = null;
        if (isNotice && editLang !== 'ko') {
          var box = h('input', { type: 'checkbox', checked: x.reviewed.indexOf(editLang) >= 0, onchange: function (e) { x.reviewed = x.reviewed.filter(function (c) { return c !== editLang; }); if (e.target.checked) { x.reviewed.push(editLang); mark(x.title, editLang, false); mark(x.body, editLang, false); } save(); } });
          reviewed = h('label', { class: 'check' }, box, h('span', null, '이 언어 번역 검수 완료 (체크해야 학생에게 번역 표시)'));
        }
        var deptBox = isNotice ? h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!x.deptList, onchange: function (e) { x.deptList = e.target.checked; save(); } }),
          h('span', null, '학과 연락처 목록 붙이기 (학과 탭의 이름·사무실·전화가 자동으로 표시)')) : null;
        return h('section', { class: 'card grid2' }, ml(x.title, '제목', isNotice), isNotice ? ml(x.body, '내용', true) : null, deptBox, input(x, 'date', '날짜', 'date'), pick(x, 'cat', '분류', CAT), pick(x, 'audience', '대상', AUD), pick(x, 'dept', '학과', depts), reviewed, del(list, x, x.title.ko));
      }));
  }

  function gate() {
    var first = !S.db.admin;
    var pw = ui.field('관리자 비밀번호', { type: 'password', autocomplete: first ? 'new-password' : 'current-password' }, first ? '처음 접속: 사용할 비밀번호를 만드세요 (8자 이상, 영문+숫자)' : null);
    var err = h('p', { class: 'error', role: 'alert' });
    return h('form', { class: 'card auth', onsubmit: async function (e) {
      e.preventDefault();
      var L = VCL.auth.limiter;
      if (first) {
        if (!VCL.auth.strong(pw.input.value)) { err.textContent = '8자 이상, 영문과 숫자를 포함하세요.'; return; }
        S.db.admin = await VCL.auth.makePassword(pw.input.value); S.save();
      } else {
        if (L.locked('admin')) { err.textContent = '잠시 후 다시 시도하세요.'; return; }
        if (!(await VCL.auth.checkPassword(S.db.admin, pw.input.value))) { L.fail('admin'); err.textContent = '비밀번호가 틀렸습니다.'; return; }
        L.ok('admin');
      }
      unlocked = true; VCL.render();
    } }, ui.logo(), h('h1', null, '관리자'), pw, err, h('button', { class: 'btn primary block' }, first ? '설정하고 들어가기' : '들어가기'), h('a', { href: '#/' }, '← 학생 화면'));
  }

  VCL.route('admin', function (args) {
    var cloud = VCL.config.cloud;
    var blocked = cloud ? VCL.cloud.teacherGate() : !unlocked && gate();
    if (blocked) return blocked;
    // 서버 모드: 댓글과 백업은 아직 연결하지 않음
    var tabs = cloud ? TABS.filter(function (x) { return x[0] !== 'comments' && x[0] !== 'backup'; }) : TABS;
    var tab = tabs.some(function (x) { return x[0] === args[0]; }) ? args[0] : 'students';
    return h('div', { class: 'admin' },
      h('header', { class: 'row between' }, ui.logo(), h('span', { class: 'row' }, h('a', { class: 'btn', href: '#/' }, '학생 화면'),
        cloud ? [h('button', { class: 'btn', onclick: VCL.cloud.reload }, '새로고침'), h('button', { class: 'btn', onclick: VCL.logout }, '로그아웃')]
          : h('button', { class: 'btn', onclick: function () { unlocked = false; VCL.render(); } }, '잠그기'))),
      h('nav', { class: 'tabs' }, tabs.map(function (x) { return h('a', { href: '#/admin/' + x[0], class: x[0] === tab ? 'on' : '' }, x[1]); })),
      views[tab](args[1]));
  }, { public: true, wide: true });
})();
