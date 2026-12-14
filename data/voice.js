/* 전화·길 묻기 연습의 녹음 음성 목록 (media/voice/<id>.mp3). id = 한국어 문장의 FNV-1a 해시 (core/ui.js 의 voiceUrl).
   목록에 없는 문장은 기기의 한국어 음성(TTS)으로 읽는다. 연습 문장을 바꾸면 음성을 다시 만들어야 한다 (HANDOFF.md 참고). */
VCL.voices = {};
