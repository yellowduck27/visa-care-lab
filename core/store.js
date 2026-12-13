/* 데이터 저장소. 지금은 브라우저 localStorage.
   Supabase/Firebase 로 바꿀 때는 이 파일과 modules/auth 만 교체합니다. */
(function () {
  var KEY = 'vcl.db.v1';
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  function fresh() {
    var content = clone({ lessons: VCL.seed.lessons, departments: VCL.seed.departments, schedules: VCL.seed.schedules, notices: VCL.seed.notices });
    return { published: content, draft: clone(content), roster: clone(VCL.seed.roster), users: [], session: null, progress: {}, todos: {}, comments: [], reactions: {}, locks: {}, logs: [], feedback: [], admin: null, lang: 'ko' };
  }
  var db;
  var cloud = VCL.config.cloud; // 서버 모드: 학생 정보는 브라우저에 남기지 않음 (modules/cloud)
  try { db = cloud ? null : JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
  if (!db || !db.published) db = fresh();
  if (cloud) { db.roster = []; try { db.lang = localStorage.getItem('vcl.lang') || db.lang; } catch (e) { /* 저장공간 없음 */ } }
  // 이전에 저장한 데이터와 백업에는 없을 수 있는 항목
  var fill = function (d) { d.logs = d.logs || []; d.feedback = d.feedback || []; return d; };
  fill(db);

  VCL.store = {
    db: db,
    preview: false,
    content: function () { return this.preview ? this.db.draft : this.db.published; },
    save: function () {
      if (cloud) { try { localStorage.setItem('vcl.lang', this.db.lang); } catch (e) { /* 언어 기억 실패는 무시 */ } if (VCL.cloud) VCL.cloud.schedule(); return; }
      try { localStorage.setItem(KEY, JSON.stringify(this.db)); }
      catch (e) { if (VCL.ui) VCL.ui.toast('저장할 수 없습니다 (브라우저 저장공간 확인)'); }
    },
    publish: function () { this.db.published = clone(this.db.draft); this.save(); },
    revert: function () { this.db.draft = clone(this.db.published); this.save(); },
    importAll: function (data) {
      if (!data || !data.published || !data.draft || !Array.isArray(data.users)) throw new Error('format');
      this.db = fill(data); this.save();
    },
    resetAll: function () { this.db = fresh(); if (cloud) this.db.roster = []; this.save(); },
    user: function () {
      var id = this.db.session;
      return this.db.users.filter(function (u) { return u.id === id; })[0] || null;
    },
    uid: function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); },
    today: function () {
      var d = new Date();
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
  };
})();
