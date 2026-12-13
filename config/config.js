/* 공통 설정. 색상은 styles/base.css 의 :root 에서 바꿉니다. */
window.VCL = window.VCL || {};
VCL.locales = {};
VCL.config = {
  appName: 'VISA CARE LAB',
  school: 'SEOJEONG UNIVERSITY',
  logo: '',                           // 공식 로고를 쓰려면 'assets/logo.png' 처럼 경로 입력 (비우면 글자 로고)
  languages: [
    { code: 'ko', label: '한국어', tts: 'ko-KR' },
    { code: 'en', label: 'English', tts: 'en-US' },
    { code: 'vi', label: 'Tiếng Việt', tts: 'vi-VN' },
    { code: 'uz', label: 'Oʻzbekcha', tts: 'uz-UZ' },
    { code: 'my', label: 'မြန်မာဘာသာ', tts: 'my-MM' },
    { code: 'mn', label: 'Монгол', tts: 'mn-MN' }  // 2026-12-13 추가, 문구는 locales/mn.js, 콘텐츠는 data/mn.js
  ],
  unverified: ['en', 'vi', 'uz', 'my', 'mn'], // 원어민 검수 전 언어 (검수 후 목록에서 제거)
  weights: { video: 50, info: 12.5, practice: 12.5, quiz: 25 },
  passRatio: 2 / 3,                    // 퀴즈 통과 기준: 3문항 중 2개, 4문항 중 3개 이상
  otpMinutes: 5,
  maxTries: 5,
  lockSeconds: 60,
  currentTerm: '2027-1',
  // 서버 연결(Firebase). GitHub Pages(github.io) 에서는 기본으로 서버판, 주소에 ?demo=1 이면 시연판. PC 미리보기(localhost)는 ?cloud=1 일 때만 서버판
  cloud: /[?&]cloud=1(&|$)/.test(location.search) || (/\.github\.io$/.test(location.hostname) && !/[?&]demo=1(&|$)/.test(location.search)),
  // 교사 화면 "자동 번역 초안" 이 부르는 Apps Script 웹앱 주소 (docs/자동번역-설정-안내.md). 비우면 버튼이 안내만 표시
  translateUrl: '',
  growth: {monthsPerStage: 5 },       // 성장 캐릭터: 알에서 5개월마다 한 단계 (20개월에 4단계 졸업)
  // 교사 현황판 신호: 학습하지 않은 날 수와 퀴즈 정답률(%)
  signal: { idleRed: 5, idleYellow: 3, accRed: 40, accYellow: 70 },
  demo: true                          // true: 인증 메일 대신 화면에 코드 표시
};
