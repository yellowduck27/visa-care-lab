/* 내 정보: 닉네임 · 학교 계정 연동 · 비밀번호 · 개인정보 · 탈퇴 */
(function () {
  var h = VCL.h, t = VCL.t, S = VCL.store, ui = VCL.ui;
  function section(title, body) { return h('details', { class: 'card' }, h('summary', null, h('strong', null, title)), body); }

  VCL.route('profile', function () {
    var u = S.user();
    var nick = ui.field(t('nickname'), { value: u.nickname, maxlength: 20 });
    var nickname = section('✏️ ' + t('nickname'), h('form', { onsubmit: function (e) {
      e.preventDefault(); u.nickname = nick.input.value.trim() || u.loginId; S.save(); ui.toast(t('saved')); VCL.render();
    } }, nick, h('button', { class: 'btn primary' }, t('save'))));

    // 학교 계정 연동: 번호만으로는 연동 불가, 일회용 코드 필수. 오류 문구는 하나로 통일
    var num = ui.field(t('examNo') + ' / ' + t('studentNo'), { inputmode: 'numeric' });
    var code = ui.field(t('linkCode'), { autocomplete: 'off' });
    var err = h('p', { class: 'error', role: 'alert' });
    var link = section('🏫 ' + t('link'), h('form', { onsubmit: async function (e) {
      e.preventDefault();
      var key = 'link:' + u.id, L = VCL.auth.limiter;
      if (L.locked(key)) { err.textContent = t('errLock'); return; }
      if (VCL.config.cloud) {
        try {
          if (!(await VCL.cloud.link(num.input.value.trim(), code.input.value.trim()))) { L.fail(key); err.textContent = t('errLink'); return; }
        } catch (x) { console.error('link', x.code || x.message); err.textContent = t('cloudSaveFail'); return; }
        L.ok(key); ui.toast(t('linked')); VCL.render(); VCL.pet.welcome(u); return;
      }
      var n = num.input.value.trim(), c = code.input.value.trim().toUpperCase();
      var row = S.db.roster.filter(function (r) { return n && (r.examNo === n || r.studentNo === n) && r.code && r.code === c && (!r.usedBy || r.usedBy === u.id); })[0];
      var taken = row && S.db.roster.some(function (r) { return r !== row && r.usedBy === u.id && r.examNo !== row.examNo; });
      if (!row || taken) { L.fail(key); err.textContent = t('errLink'); return; }
      L.ok(key);
      row.usedBy = u.id; row.code = '';   // 코드는 1회용
      u.dept = row.dept; u.tier = row.studentNo === n ? 'student' : 'freshman'; u.examNo = row.examNo; u.studentNo = row.studentNo === n ? n : u.studentNo;
      S.save(); ui.toast(t('linked')); VCL.render();
      VCL.pet.welcome(u);   // 처음 연동하면 알 선물 팝업
    } }, h('p', { class: 'muted' }, t('linkDesc')), num, code, err, h('button', { class: 'btn primary' }, t('link'))));

    var cur = ui.field(t('curPw'), { type: 'password', autocomplete: 'current-password' });
    var nw = ui.field(t('newPassword'), { type: 'password', autocomplete: 'new-password' }, t('pwRule'));
    var pwErr = h('p', { class: 'error', role: 'alert' });
    var pw = section('🔑 ' + t('changePw'), h('form', { onsubmit: async function (e) {
      e.preventDefault();
      if (VCL.config.cloud) {
        if (!VCL.auth.strong(nw.input.value)) { pwErr.textContent = t('errPw'); return; }
        try { await VCL.cloud.changePassword(cur.input.value, nw.input.value); ui.toast(t('saved')); VCL.render(); } catch (x) { pwErr.textContent = VCL.cloud.message(x); }
        return;
      }
      if (!(await VCL.auth.checkPassword(u.pw, cur.input.value))) { pwErr.textContent = t('errLogin'); return; }
      if (!VCL.auth.strong(nw.input.value)) { pwErr.textContent = t('errPw'); return; }
      u.pw = await VCL.auth.makePassword(nw.input.value); S.save(); ui.toast(t('saved')); VCL.render();
    } }, cur, nw, pwErr, h('button', { class: 'btn primary' }, t('save'))));

    var dept = S.content().departments.filter(function (d) { return d.id === u.dept; })[0];
    var rows = [[t('userId'), u.loginId], [t('email'), u.email], [t('dept'), dept ? VCL.tx(dept.name) : '—']];
    if (u.studentNo) rows.push([t('studentNo'), u.studentNo]);

    return h('div', { class: 'narrow' }, h('h1', null, t('profile')),
      h('section', { class: 'card profile-head' }, h('div', null, h('h2', null, u.nickname), h('span', { class: 'badge' }, t(u.tier)),
        h('dl', { class: 'contact' }, rows.map(function (r) { return [h('dt', null, r[0]), h('dd', null, r[1])]; })))),
      nickname, link, pw,
      section('🛡️ ' + t('privacy'), h('div', null, h('p', null, VCL.config.cloud ? t('cloudPrivacy') + ' ' + t('cloudTeacher') : t('privacyText')),
        h('button', { class: 'btn', onclick: function () {
          var safe = Object.assign({}, u); delete safe.pw;
          ui.download('my-data.json', JSON.stringify({ account: safe, progress: S.db.progress[u.id] || {}, todos: S.db.todos[u.id] || [], comments: S.db.comments.filter(function (c) { return c.userId === u.id; }), records: VCL.records.of(u.id), feedback: VCL.records.feedback(u.id) }, null, 2));
        } }, t('myData')))),
      h('div', { class: 'row between' }, h('button', { class: 'btn', onclick: VCL.logout }, t('logout')),
        h('button', { class: 'link danger', onclick: function () {
          if (VCL.config.cloud) { // 서버 계정 삭제는 비밀번호를 다시 확인
            var again = ui.field(t('curPw'), { type: 'password', autocomplete: 'current-password' });
            ui.modal(t('withdraw'), h('div', null, h('p', null, t('withdrawAsk')), again), [{ label: t('cancel') }, { label: t('withdraw'), kind: 'danger', run: function () {
              VCL.cloud.withdraw(again.input.value).catch(function (x) { ui.toast(VCL.cloud.message(x)); });
            } }]);
            return;
          }
          ui.modal(t('withdraw'), h('p', null, t('withdrawAsk')), [{ label: t('cancel') }, { label: t('withdraw'), kind: 'danger', run: function () {
            var db = S.db;
            db.users = db.users.filter(function (x) { return x.id !== u.id; });
            delete db.progress[u.id]; delete db.todos[u.id];
            db.comments = db.comments.filter(function (c) { return c.userId !== u.id; });
            db.logs = db.logs.filter(function (x) { return x.userId !== u.id; });
            db.feedback = db.feedback.filter(function (x) { return x.userId !== u.id; });
            Object.keys(db.reactions).forEach(function (k) { delete db.reactions[k][u.id]; });
            db.roster.forEach(function (r) { if (r.usedBy === u.id) r.usedBy = ''; });
            VCL.logout();
          } }]);
        } }, t('withdraw'))));
  });
})();
