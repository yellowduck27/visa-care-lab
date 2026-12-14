# VISA CARE LAB — AI 개발 도구용 안내

서정대학교 외국인 유학생 통합 학습 플랫폼 (수업 시연 MVP). 설치·빌드 없는 HTML/CSS/JS. `index.html` 을 열면 실행.

## 수정 규칙 (토큰 절약)
1. 아래 표에서 해당 파일만 읽고 고친다. 전체 코드를 답변에 출력하지 않는다.
2. 학습 내용·일정·공지·학과·명단 변경은 코드가 아니라 관리자 화면(`#/admin`)에서 한다.
3. 새 화면 문구는 `locales/` 6개 파일(ko,en,vi,uz,my,mn) 모두에 같은 키로 추가한다. 학습 내용 한국어 원문을 바꾸면 data/mn.js 의 키도 함께 바꾼다.
4. 변경 후 PC와 모바일(375px) 화면, 브라우저 콘솔 오류를 확인한다.

## 어디를 고치나
| 바꾸려는 것 | 파일 |
|---|---|
| 색상·버튼·메뉴 틀 | styles/base.css |
| 화면별 모양 | styles/pages.css |
| 언어 목록, 진도 비율, 통과 기준 | config/config.js |
| 화면 문구 | locales/{ko,en,vi,uz,my,mn}.js |
| 최초 예시 데이터 | data/seed.js, data/lesson1.js, data/lesson2.js, data/lesson3.js |
| 영상·자막 파일 | media/ (first.* = 레벨 1 lesson1.js, room.* = 레벨 2 lesson3.js. 레벨 3 외국인등록 lesson2.js 는 영상 없음) |
| 라우터·사이드바·하단 메뉴 | core/app.js |
| 저장 방식(DB 교체 지점) | core/store.js |
| 서버 연결(주소에 ?cloud=1) / 접근 규칙 | modules/cloud / docs/firestore.rules (저장 항목을 바꾸면 규칙도 함께, 콘솔에 다시 게시) |
| 로그인·가입·온보딩 | modules/auth |
| 성장 캐릭터 승급·화면 / 그림 | modules/pet/pet.js / pet-art.js (기간은 config.js 의 growth) |
| 진도 계산·퀘스트 카드 | modules/quests |
| 대시보드 | modules/home |
| 학습 기록·출석·피드백·현황 신호 | modules/records (기준은 config.js 의 signal, 교사 화면은 admin.js 의 students) |
| 영상 / 정보·연습·퀴즈 | modules/learning/player.js / learning.js |
| 댓글·감정 반응 | modules/community |
| 일정 / 할 일 / 공지 | modules/schedule / tasks / notices |
| 내 학과 찾기(검색·전화) | modules/depts |
| 내 정보·학번 연동 | modules/profile |
| 관리자 | modules/admin |
| 자동 번역 초안(교사만) | admin.js 의 autoTranslate·mlItems, 웹앱 docs/translate-apps-script.gs, 주소 config.js 의 translateUrl. 검수 전 언어는 obj.mt 에 기록되고 core/i18n.js 의 VCL.tx 가 숨김 |

## 반드시 지킬 것
- 사용자 입력은 `VCL.h()` 로 텍스트 삽입. `innerHTML` 금지.
- 진도는 `VCL.quests` 를 통해서만 읽고 쓴다. 진도율과 퀴즈 점수는 분리 저장.
- 영상은 중간에 멈추지 않는다. 순서: 영상 → 정보 → 연습 → 퀴즈.
- 개인 할 일은 관리자에게 보여주지 않는다. 댓글에는 닉네임만. 아바타 기능은 제거함(2026-11-29).
- 학번 연동은 일회용 코드 필수. 실제 학생 정보·API 키를 코드나 저장소에 넣지 않는다 (예외: config/firebase.js 의 공개용 웹 설정값. 서비스 계정 키는 금지).
- 데이터 구조를 바꾸면 `core/store.js` 의 KEY 버전과 이전 데이터 처리를 함께 검토한다. data/*.js 수정은 이미 저장된 브라우저에는 반영되지 않는다(관리자 > 백업 > 초기화).

## 배포 (GitHub Pages)
- 저장소 yellowduck27/visa-care-lab, main 브랜치 루트 = 홈페이지. 1~2분 뒤 반영.
- 기본: Claude 에게 "github-upload 올려줘" → USB github-upload 폴더와 저장소를 비교해 바뀐 파일만 main 에 commit → push.
- 예비(PC방 등): 상위 폴더 make-upload.ps1 → github-upload 폴더 → 저장소 페이지 'Add file > Upload files' 에 바뀐 파일만 같은 폴더 경로로 올림.
- github.io 에서는 기본 서버판(config.js 의 cloud), ?demo=1 이면 시연판.
- 올리지 않는 것은 .gitignore (HANDOFF.md, 시험 계정, 캡처, preview/).
