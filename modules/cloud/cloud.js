/* 서버 연결 (config.cloud 가 true 일 때만): Firebase 로그인, 학생 정보 저장, 학번 연동, 교사의 학생 현황·피드백·명단.
   저장 위치: students/{uid} = 계정 정보·진도·성장 캐릭터, 그 아래 logs = 활동 기록, feedback = 교사 피드백
             private/{uid} = 개인 할 일, links/{번호-코드} = 연동 명단과 일회용 코드, admins/{uid} = 교사 (콘솔에서 추가)
             content/published = 게시한 수업·일정·공지·학과, content/draft = 교사의 게시 전 초안
   접근 규칙: docs/firestore.rules. 댓글은 아직 서버에 연결하지 않음.
   서버 모드에서는 학생 정보를 이 브라우저(localStorage)에 남기지 않고, 로그인은 창을 닫으면 풀림(공용 PC). */
(function () {
  if (!VCL.config.cloud) return;
  var h = VCL.h, t = VCL.t, S = VCL.store, ui = VCL.ui;
  var SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  var auth, db, fb, uid = null, started = false, timer = null, saved = {}, savedLogs = {}, savedRead = {}, notice = '';
  var teacher = '', links = {}; // 교사 화면 상태('' | loading | ready | denied | error)와 불러온 연동 코드
  var savedDraft = '';
  // 게시 내용(수업·일정·공지·학과)은 문서 하나에 JSON 글자로 보관. Firestore 문서 한도(1MiB)보다 낮게 제한
  var LIMIT = 900000;
  var content = function (name) { return db.collection('content').doc(name); };
  function packed(data) {
    var text = JSON.stringify(data);
    if (new Blob([text]).size > LIMIT) { var e = new Error('too large'); e.code = 'too-large'; throw e; }
    return { json: text, updated: S.today() };
  }
  /* 저장된 내용이 없으면 null (앱에 들어 있는 예시를 씀) */
  async function readContent(name) { var snap = await content(name).get(); return snap.exists ? JSON.parse(snap.data().json) : null; }
  // 연동할 때와 교사가 해제할 때만 바뀌는 항목. 평소 저장에서는 보내지 않음
  var LINKED = ['tier', 'dept', 'studentNo', 'examNo', 'linkId', 'created'];
  var copy = function (o) { return JSON.parse(JSON.stringify(o)); };

  function script(src) {
    return new Promise(function (ok, fail) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = fail; document.head.appendChild(s); });
  }
  var student = function (id) { return db.collection('students').doc(id); };
  var mine = function (id) { return db.collection('private').doc(id); };

  /* ── 저장 ── */
  function documents() {
    var u = S.db.users.filter(function (x) { return x.id === uid; })[0];
    if (!u) return null;
    var profile = copy(u); delete profile.id; delete profile.email; delete profile.pw;
    LINKED.forEach(function (k) { delete profile[k]; });
    profile.progress = copy(S.db.progress[uid] || {});
    return { student: profile, private: { todos: copy(S.db.todos[uid] || []) } };
  }
  function flush() {
    clearTimeout(timer); timer = null;
    var d = uid && documents(); if (!d) return Promise.resolve();
    var jobs = [], id = uid;
    [['student', student(id)], ['private', mine(id)]].forEach(function (x) {
      var text = JSON.stringify(d[x[0]]);
      if (saved[x[0]] === text) return;
      saved[x[0]] = text;
      var write = x[0] === 'student' ? x[1].update(d[x[0]]) : x[1].set(d[x[0]]);
      jobs.push(write.catch(function (e) { delete saved[x[0]]; throw e; }));
    });
    S.db.feedback.filter(function (f) { return f.userId === id && f.read && !savedRead[f.id]; }).forEach(function (f) {
      savedRead[f.id] = true;
      jobs.push(student(id).collection('feedback').doc(f.id).update({ read: true }).catch(function (e) { delete savedRead[f.id]; throw e; }));
    });
    S.db.logs.filter(function (l) { return l.userId === id && !savedLogs[l.id]; }).forEach(function (l) {
      savedLogs[l.id] = true;
      jobs.push(student(id).collection('logs').doc(l.id).set(copy(l)).catch(function (e) { delete savedLogs[l.id]; throw e; }));
    });
    if (teacher === 'ready') { // 교사의 게시 전 초안
      var draft = JSON.stringify(S.db.draft);
      if (draft !== savedDraft) {
        savedDraft = draft;
        jobs.push(Promise.resolve().then(function () { return content('draft').set(packed(JSON.parse(draft))); }).catch(function (e) { savedDraft = ''; throw e; }));
      }
    }
    return Promise.all(jobs).catch(function (e) { console.error('save', e.code || e.message); ui.toast(t('cloudSaveFail')); });
  }

  /* ── 불러오기 ── */
  function clear() { uid = null; saved = {}; savedLogs = {}; savedRead = {}; teacher = ''; links = {}; savedDraft = ''; clearTimeout(timer);var lang = S.db.lang; S.resetAll(); S.db.lang = lang; }
  async function load(user) {
    await user.getIdToken(true); // 방금 인증한 계정도 접근 규칙이 최신 상태를 보도록
    // 게시 내용을 못 읽어도 로그인은 되어야 하므로 예시 내용으로 계속
    var published = await readContent('published').catch(function (e) { console.warn('content', e.code || e.message); return null; });
    var lessons = (published || S.db.published).lessons;
    var ref = student(user.uid), snap = await ref.get(), profile;
    if (snap.exists) profile = snap.data();
    else {
      var name = user.displayName || user.email.split('@')[0];
      profile = { loginId: name, nickname: name, lang: S.db.lang, tier: 'general', dept: '', term: VCL.config.currentTerm, track: '', onboarded: false, welcomed: false, created: S.today(), progress: {},
        required: lessons.filter(function (l) { return l.required && l.status === 'open'; }).map(function (l) { return l.id; }) };
      await ref.set(profile);
    }
    var results = await Promise.all([mine(user.uid).get(), ref.collection('logs').get(), ref.collection('feedback').get()]);
    clear(); uid = user.uid;
    if (published) { S.db.published = published; S.db.draft = copy(published); }
    var u = Object.assign({}, profile, { id: uid, email: user.email }); delete u.progress;
    S.db.users = [u]; S.db.session = uid; S.db.lang = u.lang || S.db.lang;
    S.db.progress[uid] = profile.progress || {};
    S.db.todos[uid] = results[0].exists ? results[0].data().todos || [] : [];
    results[1].forEach(function (doc) { S.db.logs.push(doc.data()); savedLogs[doc.id] = true; });
    results[2].forEach(function (doc) { var f = doc.data(); S.db.feedback.push(f); if (f.read) savedRead[f.id] = true; });
    S.db.feedback.sort(byTime);
    var d = documents(); saved = { student: JSON.stringify(d.student), private: results[0].exists ? JSON.stringify(d.private) : '' };
  }
  var byTime = function (a, b) { return a.time - b.time; };

  /* ── 교사: 모든 학생과 연동 명단을 불러와 기존 관리자 화면이 쓰는 자리에 채움 ── */
  async function loadClass() {
    var me = uid;
    if (!(await db.collection('admins').doc(me).get()).exists) return 'denied';
    var results = await Promise.all([db.collection('students').get(), db.collection('links').get(), readContent('published'), readContent('draft')]);
    var people = [], jobs = [];
    results[0].forEach(function (doc) { if (doc.id !== me) people.push({ id: doc.id, data: doc.data() }); });
    people.forEach(function (p) { jobs.push(Promise.all([student(p.id).collection('logs').get(), student(p.id).collection('feedback').get()])); });
    var records = await Promise.all(jobs);
    if (uid !== me) return '';
    var own = function (x) { return x.userId === me; };
    S.db.users = S.db.users.filter(function (u) { return u.id === me; });
    S.db.logs = S.db.logs.filter(own); S.db.feedback = S.db.feedback.filter(own);
    people.forEach(function (p, n) {
      var u = Object.assign({}, p.data, { id: p.id }); delete u.progress;
      S.db.users.push(u); S.db.progress[p.id] = p.data.progress || {};
      records[n][0].forEach(function (doc) { S.db.logs.push(doc.data()); });
      records[n][1].forEach(function (doc) { S.db.feedback.push(doc.data()); });
    });
    S.db.feedback.sort(byTime);
    links = {}; S.db.roster = [];
    results[1].forEach(function (doc) {
      var d = doc.data(), code = doc.id.split('-')[1];
      links[doc.id] = JSON.stringify([d.examNo, d.studentNo, d.dept]);
      S.db.roster.push({ examNo: d.examNo, studentNo: d.studentNo, dept: d.dept, code: code.slice(0, 4) + '-' + code.slice(4), usedBy: d.usedBy });
    });
    S.db.roster.sort(function (a, b) { return a.examNo < b.examNo ? -1 : 1; });
    if (results[2]) S.db.published = results[2];
    S.db.draft = results[3] || copy(S.db.published);
    savedDraft = JSON.stringify(S.db.draft);
    return 'ready';
  }
  var plain = function (code) { return String(code).toUpperCase().replace(/[^A-Z0-9]/g, ''); };
  var linkId = function (r) { return (r.studentNo || r.examNo) + '-' + plain(r.code); };
  function failed(e) { console.error('admin', e.code || e.message); ui.toast(t('cloudSaveFail')); teacher = ''; VCL.render(); }
  async function changed(user) {
    var page = location.hash.replace(/^#\/?/, '').split('/')[0];
    try {
      if (user && user.emailVerified) {
        await load(user);
        if (['', 'login', 'signup', 'reset', 'verify'].indexOf(page) >= 0) location.hash = '#/home';
      } else {
        clear();
        if (user) location.hash = '#/verify';
        else if (page === 'verify') location.hash = '#/login';
      }
    } catch (e) { console.error('load', e.code || e.message); clear(); notice = t('cloudLoadFail'); location.hash = '#/login'; }
    if (!started) { started = true; VCL.start(); } else VCL.render();
  }

  /* ── 화면 ── */
  function message(e) {
    var map = { 'auth/email-already-in-use': 'errTaken', 'auth/weak-password': 'errPw', 'auth/invalid-email': 'errEmail', 'auth/too-many-requests': 'errLock', 'auth/network-request-failed': 'cloudSaveFail' };
    console.error('auth', e.code || e.message);
    return t(map[e.code] || 'errLogin');
  }
  function page(title, form, links) {
    return h('section', { class: 'card auth' }, ui.logo(), h('h1', null, title), form, links || null);
  }
  function form(fields, label, run) {
    var err = h('p', { class: 'error', role: 'alert' }, notice); notice = '';
    var button = h('button', { class: 'btn primary block' }, label);
    return h('form', { onsubmit: async function (e) {
      e.preventDefault(); err.textContent = ''; button.disabled = true;
      try { var fail = await run(); if (fail) err.textContent = fail; } catch (x) { err.textContent = message(x); }
      button.disabled = false;
    } }, fields, err, button);
  }
  var email = function () { return ui.field(t('email'), { type: 'email', autocomplete: 'email', required: true }); };
  var password = function (label, auto, hint) { return ui.field(label, { type: 'password', autocomplete: auto, required: true }, hint); };

  VCL.route('login', function () {
    var m = email(), p = password(t('password'), 'current-password');
    return page(t('platform'), form([m, p], t('login'), async function () { await auth.signInWithEmailAndPassword(m.input.value.trim(), p.input.value); }),
      h('div', null, h('div', { class: 'row between' }, h('a', { href: '#/signup' }, t('signup')), h('a', { href: '#/reset' }, t('reset'))), h('a', { href: '#/admin', class: 'admin-link' }, '관리자 / Staff')));
  }, { public: true });

  VCL.route('signup', function () {
    var id = ui.field(t('userId'), { autocomplete: 'username', maxlength: 20, required: true }, t('idRule'));
    var m = email(), p = password(t('password'), 'new-password', t('pwRule')), p2 = password(t('password2'), 'new-password');
    var agree = h('input', { type: 'checkbox' });
    return page(t('signup'), form([id, m, p, p2, h('details', { open: true }, h('summary', null, t('privacy')), h('p', null, t('cloudPrivacy') + ' ' + t('cloudTeacher'))),h('label', { class: 'check' }, agree, h('span', null, t('agree')))], t('signup'), async function () {
      var name = id.input.value.trim();
      if (!/^[A-Za-z0-9]{4,20}$/.test(name)) return t('errId');
      if (!VCL.auth.strong(p.input.value)) return t('errPw');
      if (p.input.value !== p2.input.value) return t('errPw2');
      if (!agree.checked) return t('errAgree');
      var made = await auth.createUserWithEmailAndPassword(m.input.value.trim(), p.input.value);
      await made.user.updateProfile({ displayName: name });
      auth.languageCode = VCL.lang();
      await made.user.sendEmailVerification();
    }), h('a', { href: '#/login' }, t('back')));
  }, { public: true });

  VCL.route('verify', function () {
    var user = auth.currentUser;
    if (!user) { setTimeout(function () { VCL.go('login'); }); return h('div'); }
    return page(t('verify'), h('div', null, h('p', null, t('cloudVerify', { email: user.email })), form([], t('cloudChecked'), async function () {
      await user.reload();
      if (!auth.currentUser.emailVerified) return t('cloudNotYet');
      await auth.currentUser.getIdToken(true); // 접근 규칙이 보는 인증 상태를 새로 받음
      await changed(auth.currentUser);
    }), h('button', { class: 'btn block', onclick: async function (e) {
      e.target.disabled = true;
      try { auth.languageCode = VCL.lang(); await user.sendEmailVerification(); ui.toast(t('cloudSent')); } catch (x) { ui.toast(message(x)); }
    } }, t('resend'))), h('button', { class: 'link', onclick: function () { VCL.logout(); } }, t('logout')));
  }, { public: true });

  VCL.route('reset', function () {
    var m = email();
    return page(t('reset'), form([m], t('confirm'), async function () {
      auth.languageCode = VCL.lang();
      await auth.sendPasswordResetEmail(m.input.value.trim());
      ui.toast(t('cloudSent')); VCL.go('login'); // 가입 여부는 알려 주지 않음
    }), h('a', { href: '#/login' }, t('back')));
  }, { public: true });

  VCL.logout = async function () {
    // 인터넷이 끊겨 저장이 끝나지 않아도 공용 PC에서 로그아웃은 되어야 함
    await Promise.race([flush(), new Promise(function (ok) { setTimeout(ok, 4000); })]);
    await auth.signOut();
    VCL.go('login');
  };

  VCL.cloud = {
    schedule: function () { if (!uid) return; clearTimeout(timer); timer = setTimeout(flush, 600); },
    flush: flush,
    reauth: function (pw) { var u = auth.currentUser; return u.reauthenticateWithCredential(fb.auth.EmailAuthProvider.credential(u.email, pw)); },
    changePassword: async function (current, next) { await VCL.cloud.reauth(current); await auth.currentUser.updatePassword(next); },
    withdraw: async function (pw) {
      await VCL.cloud.reauth(pw);
      clearTimeout(timer); var id = uid; uid = null; // 삭제하는 동안 다시 저장하지 않음
      var lists = await Promise.all([student(id).collection('logs').get(), student(id).collection('feedback').get()]), jobs = [];
      lists.forEach(function (list) { list.forEach(function (doc) { jobs.push(doc.ref.delete()); }); });
      await Promise.all(jobs); await mine(id).delete(); await student(id).delete();
      await auth.currentUser.delete();
      VCL.go('login');
    },
    message: message,
    /* 자동 번역 웹앱이 교사인지 확인할 때 쓰는 로그인 증명 (1시간 유효) */
    idToken: function () { return auth.currentUser.getIdToken(); },
    /* 학교 계정 연동. 번호나 코드가 맞지 않거나 이미 쓴 코드면 false */
    link: async function (number, code) {
      var u = S.user(), id = number + '-' + plain(code);
      if (!/^\d+-[A-Z0-9]{8}$/.test(id)) return false;
      await flush();
      var ref = db.collection('links').doc(id), snap = await ref.get(), d = snap.exists && snap.data();
      if (!d || d.usedBy || (u.examNo && u.examNo !== d.examNo)) return false;
      var fields = { linkId: id, dept: d.dept, examNo: d.examNo, studentNo: d.studentNo, tier: d.studentNo ? 'student' : 'freshman' };
      var batch = db.batch(); batch.update(ref, { usedBy: uid }); batch.update(student(uid), fields); await batch.commit();
      Object.assign(u, fields);
      return true;
    },
    /* 관리자 화면 앞의 확인. 보여 줄 안내가 있으면 그 화면을, 교사이고 불러오기가 끝났으면 null */
    teacherGate: function () {
      var box = function (kids) { return h('section', { class: 'card auth' }, ui.logo(), h('h1', null, '관리자'), kids, h('a', { href: '#/' }, '← 학생 화면')); };
      if (!uid) return box(h('p', null, '교사 계정으로 먼저 로그인한 뒤 다시 들어오세요.'));
      if (teacher === 'ready') return null;
      if (teacher === 'denied') return box([h('p', null, '교사 권한이 없는 계정입니다. 교사로 지정하려면 Firebase 콘솔 → Firestore → 데이터에서 컬렉션 admins 에 아래 값을 문서 ID 로 추가하세요.'),
        h('p', null, h('code', null, uid)), h('button', { class: 'btn primary block', onclick: function () { teacher = ''; VCL.render(); } }, '추가했어요')]);
      if (teacher === 'error') return box([h('p', { role: 'alert' }, '불러오지 못했습니다. 인터넷 연결과 접근 규칙 게시를 확인하세요.'), h('button', { class: 'btn primary block', onclick: function () { teacher = ''; VCL.render(); } }, '다시 시도')]);
      if (!teacher) {
        teacher = 'loading';
        loadClass().then(function (state) { teacher = state; VCL.render(); }, function (e) { console.error('admin', e.code || e.message); teacher = 'error'; VCL.render(); });
      }
      return box(h('p', null, '불러오는 중…'));
    },
    reload: function () { flush().then(function () { teacher = ''; VCL.render(); }); },
    /* 초안을 학생에게 게시. 서버 저장에 성공한 뒤에만 게시된 것으로 표시 */
    publish: async function () {
      try {
        var data = packed(S.db.draft);
        await content('published').set(data);
        S.db.published = JSON.parse(data.json); S.save();
      } catch (e) {
        console.error('publish', e.code || e.message);
        ui.toast(e.code === 'too-large' ? '내용이 너무 커서 게시할 수 없습니다.' : '게시하지 못했습니다. 인터넷 연결과 접근 규칙을 확인하세요.');
        throw e;
      }
    },
    sendFeedback: function (item) {
      return student(item.userId).collection('feedback').doc(item.id).set(item).then(function () { S.db.feedback.push(item); }).catch(function (e) { failed(e); throw e; });
    },
    /* 화면의 명단(S.db.roster)과 서버의 차이만 반영. 코드가 바뀐 줄은 새 문서가 되고 예전 코드는 사라짐 */
    saveRoster: function () {
      var next = {}, jobs = [], ref = function (id) { return db.collection('links').doc(id); };
      S.db.roster.forEach(function (r) {
        var id = linkId(r), now = JSON.stringify([r.examNo, r.studentNo, r.dept]);
        next[id] = now;
        if (!(id in links)) { r.usedBy = ''; jobs.push(ref(id).set({ examNo: r.examNo, studentNo: r.studentNo, dept: r.dept, usedBy: '' })); }
        else if (links[id] !== now) jobs.push(ref(id).update({ examNo: r.examNo, studentNo: r.studentNo, dept: r.dept }));
      });
      Object.keys(links).forEach(function (id) { if (!(id in next)) jobs.push(ref(id).delete()); });
      return Promise.all(jobs).then(function () { links = next; }).catch(function (e) { failed(e); throw e; });
    },
    unlink: function (u) {
      var fields = { tier: 'general', dept: '', studentNo: '', examNo: '', linkId: '' };
      return student(u.id).update(fields).then(function () { Object.assign(u, fields); }).catch(function (e) { failed(e); throw e; });
    },
    /* firebase 객체를 받아 연결 (점검할 때는 가짜 객체를 넘김) */
    connect: async function (firebase) {
      fb = firebase;
      if (!fb.apps.length) fb.initializeApp(VCL.firebase);
      auth = fb.auth(); db = fb.firestore();
      await auth.setPersistence(fb.auth.Auth.Persistence.SESSION);
      auth.onAuthStateChanged(changed);
    },
    boot: async function () {
      try {
        if (!window.firebase) for (var f of ['firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-firestore-compat.js']) await script(SDK + f);
        await VCL.cloud.connect(window.firebase);
      } catch (e) {
        console.error('boot', e.code || e.message);
        var root = document.getElementById('app'); root.textContent = '';
        root.appendChild(h('div', { class: 'bare' }, h('main', null, h('section', { class: 'card auth' }, ui.logo(), h('p', { role: 'alert' }, t('cloudLoadFail'))))));
      }
    }
  };
  window.addEventListener('pagehide', function () { flush(); });
})();
