/* 로그인 · 회원가입 · 이메일 인증(시연) · 비밀번호 재설정 · 첫 방문 온보딩.
   시연용 클라이언트 인증입니다. 실제 운영 시 서버 인증(Supabase/Firebase)으로 교체해야 합니다. */
(function () {
  var h = VCL.h, t = VCL.t, ui = VCL.ui, S = VCL.store, C = VCL.config;
  var pending = null; // 인증 대기 중인 가입/재설정 (메모리에만 보관)

  function randomHex(n) { var a = new Uint8Array(n); crypto.getRandomValues(a); return Array.from(a, function (x) { return x.toString(16).padStart(2, '0'); }).join(''); }
  async function hash(pw, salt) {
    var enc = new TextEncoder();
    if (!crypto.subtle) throw new Error('secure context required');
    var key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
    var bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 150000 }, key, 256);
    return Array.from(new Uint8Array(bits), function (x) { return x.toString(16).padStart(2, '0'); }).join('');
  }
  async function makePassword(pw) { var salt = randomHex(16); return { salt: salt, hash: await hash(pw, salt) }; }
  async function checkPassword(rec, pw) { return !!rec && (await hash(pw, rec.salt)) === rec.hash; }
  var strong = function (pw) { return pw.length >= 8 && /[A-Za-z]/.test(pw) && /\d/.test(pw); };

  // 시도 횟수 제한 (로그인 · 연동코드 · 관리자)
  var limiter = {
    locked: function (k) { var l = S.db.locks[k]; return !!l && l.until > Date.now(); },
    fail: function (k) { var l = S.db.locks[k] || { n: 0, until: 0 }; l.n++; if (l.n >= C.maxTries) { l.n = 0; l.until = Date.now() + C.lockSeconds * 1000; } S.db.locks[k] = l; S.save(); },
    ok: function (k) { delete S.db.locks[k]; S.save(); }
  };
  VCL.auth = { makePassword: makePassword, checkPassword: checkPassword, strong: strong, limiter: limiter };

  function newCode() {
    var a = new Uint32Array(1); crypto.getRandomValues(a);
    pending.code = String(a[0] % 1000000).padStart(6, '0');
    pending.expires = Date.now() + C.otpMinutes * 60000; pending.tries = 0;
  }
  function card(title, kids, submit) {
    var err = h('p', { class: 'error', role: 'alert' });
    var busy = false;
    var form = h('form', { class: 'card auth', novalidate: true, onsubmit: async function (e) {
      e.preventDefault(); if (busy) return; busy = true; err.textContent = '';
      try { var msg = await submit(); if (msg) err.textContent = t(msg); }
      catch (x) { console.error(x); err.textContent = x.message; }
      busy = false;
    } }, ui.logo(), h('h1', null, title), kids[0], err, kids.slice(1));
    return form;
  }

  VCL.route('login', function () {
    var id = ui.field(t('userId'), { autocomplete: 'username', required: true });
    var pw = ui.field(t('password'), { type: 'password', autocomplete: 'current-password', required: true });
    return card(t('platform'), [[id, pw],
      h('button', { class: 'btn primary block' }, t('login')),
      h('div', { class: 'row between' }, h('a', { href: '#/signup' }, t('signup')), h('a', { href: '#/reset' }, t('reset'))),
      h('a', { href: '#/admin', class: 'admin-link' }, '관리자 / Staff')
    ], async function () {
      var name = id.input.value.trim().toLowerCase(), key = 'login:' + name;
      if (limiter.locked(key)) return 'errLock';
      var u = S.db.users.filter(function (x) { return x.loginId === name; })[0];
      if (!u || !(await checkPassword(u.pw, pw.input.value))) { limiter.fail(key); return 'errLogin'; }
      limiter.ok(key); S.db.session = u.id; S.db.lang = u.lang; S.save(); VCL.go('home');
    });
  }, { public: true });

  VCL.route('signup', function () {
    var id = ui.field(t('userId'), { autocomplete: 'username' }, t('idRule'));
    var email = ui.field(t('email'), { type: 'email', autocomplete: 'email' });
    var pw = ui.field(t('password'), { type: 'password', autocomplete: 'new-password' }, t('pwRule'));
    var pw2 = ui.field(t('password2'), { type: 'password', autocomplete: 'new-password' });
    var agree = h('input', { type: 'checkbox' });
    return card(t('signup'), [[id, email, pw, pw2,
      h('label', { class: 'check' }, agree, h('span', null, t('agree'))),
      h('details', { open: true }, h('summary', null, t('privacy')), h('p', { class: 'muted' }, t('privacyText')))],
      h('button', { class: 'btn primary block' }, t('next')),
      h('a', { href: '#/login' }, t('back'))
    ], async function () {
      var name = id.input.value.trim().toLowerCase(), mail = email.input.value.trim().toLowerCase();
      if (!/^[a-z0-9]{4,20}$/.test(name)) return 'errId';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return 'errEmail';
      if (!strong(pw.input.value)) return 'errPw';
      if (pw.input.value !== pw2.input.value) return 'errPw2';
      if (!agree.checked) return 'errAgree';
      if (S.db.users.some(function (u) { return u.loginId === name || u.email === mail; })) return 'errTaken';
      pending = { type: 'signup', loginId: name, email: mail, pw: await makePassword(pw.input.value) };
      newCode(); VCL.go('verify');
    });
  }, { public: true });

  VCL.route('reset', function () {
    var id = ui.field(t('userId'), {}); var email = ui.field(t('email'), { type: 'email' });
    var pw = ui.field(t('newPassword'), { type: 'password', autocomplete: 'new-password' }, t('pwRule'));
    return card(t('reset'), [[id, email, pw], h('button', { class: 'btn primary block' }, t('next')), h('a', { href: '#/login' }, t('back'))], async function () {
      var u = S.db.users.filter(function (x) { return x.loginId === id.input.value.trim().toLowerCase() && x.email === email.input.value.trim().toLowerCase(); })[0];
      if (!u) return 'errNoUser';
      if (!strong(pw.input.value)) return 'errPw';
      pending = { type: 'reset', userId: u.id, email: u.email, pw: await makePassword(pw.input.value) };
      newCode(); VCL.go('verify');
    });
  }, { public: true });

  VCL.route('verify', function () {
    if (!pending) { setTimeout(function () { VCL.go('login'); }); return h('div'); }
    var code = ui.field(t('code'), { inputmode: 'numeric', maxlength: 6, autocomplete: 'one-time-code' });
    var demo = h('div', { class: 'demo' });
    var show = function () { demo.textContent = C.demo ? t('demoMail') + ': ' + pending.code : ''; };
    show();
    return card(t('verify'), [[h('p', null, t('verifyDesc', { email: pending.email })), demo, code],
      h('button', { class: 'btn primary block' }, t('confirm')),
      h('button', { type: 'button', class: 'btn block', onclick: function () { newCode(); show(); } }, t('resend'))
    ], async function () {
      if (!pending || pending.tries >= C.maxTries || Date.now() > pending.expires || code.input.value.trim() !== pending.code) { if (pending) pending.tries++; return 'errCode'; }
      var p = pending; pending = null;
      if (p.type === 'reset') {
        var u = S.db.users.filter(function (x) { return x.id === p.userId; })[0];
        u.pw = p.pw; S.save(); ui.toast(t('saved')); VCL.go('login'); return;
      }
      var user = { id: S.uid(), loginId: p.loginId, email: p.email, pw: p.pw, lang: VCL.lang(), nickname: p.loginId, tier: 'general', dept: '', term: C.currentTerm, track: '', onboarded: false, welcomed: false,
        // 가입 시점의 필수 과정을 고정: 이후 레벨이 추가돼도 기존 진도율이 떨어지지 않음
        required: S.db.published.lessons.filter(function (l) { return l.required && l.status === 'open'; }).map(function (l) { return l.id; }), created: S.today() };
      S.db.users.push(user); S.db.session = user.id; S.save(); VCL.go('welcome');
    });
  }, { public: true });

  // 첫 방문: 언어 → 닉네임 (건너뛰기 가능)
  var step = 0;
  VCL.route('welcome', function () {
    var u = S.user();
    var dots = h('div', { class: 'dots', 'aria-label': (step + 1) + ' / 2' }, [0, 1].map(function (i) { return h('i', { class: i === step ? 'on' : '' }); }));
    var finish = function () { step = 0; u.onboarded = true; S.save(); VCL.go('home'); };
    if (step === 0) {
      return h('section', { class: 'card onboard' }, ui.logo(), dots, h('h1', null, t('chooseLang')),
        h('div', { class: 'lang-grid' }, C.languages.map(function (l) {
          return h('button', { class: 'btn big' + (VCL.lang() === l.code ? ' primary' : ''), lang: l.code, onclick: function () { VCL.setLang(l.code); } }, l.label);
        })),
        h('button', { class: 'btn primary block', onclick: function () { step = 1; VCL.render(); } }, t('next')));
    }
    var nick = ui.field(t('nickname'), { value: u.nickname, maxlength: 20 });
    return h('section', { class: 'card onboard' }, ui.logo(), dots, h('h1', null, t('nickname')), nick,
      h('div', { class: 'row between' },
        h('button', { class: 'btn', onclick: function () { step = 0; VCL.render(); } }, t('prev')),
        h('span', { class: 'row' },
          h('button', { class: 'btn', onclick: finish }, t('skip')),
          h('button', { class: 'btn primary', onclick: function () { u.nickname = nick.input.value.trim() || u.loginId; finish(); } }, t('done')))));
  }, { bare: true });
})();
