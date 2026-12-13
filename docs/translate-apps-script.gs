/* VISA CARE LAB 자동 번역 초안 웹앱 (Google Apps Script, 무료 LanguageApp).
   교사 화면의 "자동 번역 초안" 버튼이 부릅니다. 교사(Firestore admins/{uid} 문서가 있고 이메일 인증한 계정)만 사용 가능.
   설정 방법: docs/자동번역-설정-안내.md
   - API_KEY 는 config/firebase.js 의 apiKey 와 같은 공개용 값입니다. 서비스 계정 키는 넣지 않습니다.
   - 하루 번역 한도: 개인 Google 계정 약 5,000번 (문장 1개 × 언어 1개 = 1번) */
var API_KEY = 'AIzaSyAI-kJ2sA2Ch7rFIS1FLEN7sPDFNQWHrXc';
var PROJECT = 'visa-care-lab';
var LANGS = ['en', 'vi', 'uz', 'my', 'mn'];
var MAX_ITEMS = 60;      // 한 번에 받는 문장 수
var MAX_LENGTH = 2000;   // 문장 하나의 최대 글자 수

function doPost(e) {
  try {
    var req = JSON.parse(e.postData.contents);
    if (!teacher(req.token)) return reply({ error: 'denied' });
    var items = (req.items || []).slice(0, MAX_ITEMS);
    var texts = items.map(function (it) {
      if (!it || LANGS.indexOf(it.lang) < 0 || typeof it.text !== 'string' || !it.text.trim() || it.text.length > MAX_LENGTH) return '';
      return translate(it.text, it.lang);
    });
    return reply({ ok: true, texts: texts });
  } catch (err) {
    return reply({ error: String((err && err.message) || err) });
  }
}

function doGet() {
  return reply({ ok: true, info: 'VISA CARE LAB translate' });
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* 로그인 증명(idToken)으로 계정을 확인하고, 그 계정이 admins 문서를 읽을 수 있으면(=교사) uid 를 돌려줌 */
function teacher(token) {
  if (!token || typeof token !== 'string' || token.length > 4000) return null;
  var cache = CacheService.getScriptCache();
  var key = 't' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token));
  var hit = cache.get(key);
  if (hit) return hit;
  var r = UrlFetchApp.fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + API_KEY, {
    method: 'post', contentType: 'application/json', payload: JSON.stringify({ idToken: token }), muteHttpExceptions: true
  });
  if (r.getResponseCode() !== 200) return null;
  var user = (JSON.parse(r.getContentText()).users || [])[0];
  if (!user || !user.emailVerified) return null;
  var a = UrlFetchApp.fetch('https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/admins/' + encodeURIComponent(user.localId), {
    headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true
  });
  if (a.getResponseCode() !== 200) return null;
  cache.put(key, user.localId, 300);
  return user.localId;
}

/* 한국어 → 대상 언어. {dept} 같은 자리표시는 번역하지 않고, 줄바꿈은 유지 */
function translate(text, lang) {
  var html = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\{(\w+)\}/g, '<span class="notranslate" translate="no">{$1}</span>')
    .replace(/\r?\n/g, '<br>');
  var out = LanguageApp.translate(html, 'ko', lang, { contentType: 'html' });
  return out.replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'")
    .replace(/&#(\d+);/g, function (_, n) { return String.fromCharCode(Number(n)); })
    .replace(/&amp;/g, '&')
    .trim();
}

/* 배포 전에 한 번 실행해 권한을 허용하고 결과를 확인하는 함수 (편집기 위쪽에서 testTranslate 선택 → 실행) */
function testTranslate() {
  LANGS.forEach(function (lang) {
    Logger.log(lang + ': ' + translate('안녕하세요. 저는 {dept}에 합격했습니다.\n개강일은 언제인가요?', lang));
  });
}
