/* t('key') = 화면 문구, tx({ko,en,..}) = 콘텐츠 문구. 번역이 없으면 영어 → 한국어 순으로 대체. */
VCL.lang = function () {
  var u = VCL.store.user();
  return (u && u.lang) || VCL.store.db.lang || 'ko';
};
VCL.setLang = function (code) {
  var u = VCL.store.user();
  if (u) u.lang = code;
  VCL.store.db.lang = code;
  VCL.store.save();
  VCL.render();
};
VCL.t = function (key, vars) {
  var s = (VCL.locales[VCL.lang()] || {})[key] || VCL.locales.en[key] || VCL.locales.ko[key] || key;
  Object.keys(vars || {}).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
  return s;
};
// obj.mt = 자동 번역 후 교사가 아직 검수하지 않은 언어 목록. 그 언어는 학생에게 보이지 않음
VCL.tx = function (obj, lang) {
  if (!obj) return '';
  var mt = obj.mt || [], ok = function (c) { return obj[c] && mt.indexOf(c) < 0 ? obj[c] : ''; };
  return ok(lang || VCL.lang()) || ok('en') || obj.ko || '';
};
