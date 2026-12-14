/* Level 2 「내 강의실 찾기」 (2026-12-07 추가, 2026-12-13 레벨 3→2, id l3 유지). 영상: media/room.mp4 (사용자 제작, 80초, 원본 ../학습영상/1206.mp4).
   장면(scenes) 5개는 영상 흐름(0:00 시간표 · 0:20 론 · 0:29 건물·호수 설명 · 0:44 해리 이해 · 0:59 인사)과 사용자 대본 초안
   first-class-ko-script.md 를 따름. 자막 media/room.{언어}.vtt 의 시간은 소리 크기로 추정한 값이라 화면으로 확인 필요.
   4개 언어 번역은 원어민 검수 필요. 건물·강의실 이름은 예시이며 학교 공식 안내로 확인. */
(function (L) {
  var VIDEO = 'media/room.mp4', video = {};
  ['ko', 'en', 'vi', 'uz', 'my', 'mn'].forEach(function (c) { video[c] = { url: VIDEO, vtt: 'media/room.' + c + '.vtt' }; });
  VCL.seed.lessons.push({
    id: 'l3', level: 2, required: true, status: 'open', video: video,
    title: L('내 강의실 찾기', 'Finding my classroom', 'Tìm phòng học của mình', 'Oʻz auditoriyamni topish', 'ကိုယ့်စာသင်ခန်း ရှာခြင်း'),
    goals: [
      L('시간표에서 과목·요일·시간·건물·강의실을 찾을 수 있다', 'Find the course, day, time, building and room in my timetable', 'Tìm môn, thứ, giờ, tòa nhà và phòng trong thời khóa biểu', 'Jadvaldan fan, kun, vaqt, bino va xonani topish', 'အချိန်ဇယားတွင် ဘာသာ၊ ရက်၊ အချိန်၊ အဆောက်အအုံ၊ အခန်း ရှာနိုင်'),
      L('강의실 번호를 읽고 건물을 찾아갈 수 있다', 'Read a room number and find the building', 'Đọc số phòng và tìm đến tòa nhà', 'Xona raqamini oʻqib, binoni topish', 'အခန်းနံပါတ် ဖတ်ပြီး အဆောက်အအုံ ရှာသွားနိုင်')
    ],
    scenes: [
      { who: 'Harry', icon: '📱', text: L('오늘은 첫 수업 날인데… 강의실을 못 찾겠어. 시간표를 봐야겠다.', 'It’s my first day of class… but I can’t find the classroom. I should check my timetable.', 'Hôm nay là buổi học đầu tiên… mà mình không tìm thấy phòng học. Phải xem thời khóa biểu thôi.', 'Bugun birinchi dars kuni… lekin auditoriyani topa olmayapman. Jadvalni koʻrishim kerak.', 'ဒီနေ့ ပထမဆုံး အတန်းနေ့… ဒါပေမဲ့ စာသင်ခန်း ရှာမတွေ့ဘူး။ အချိန်ဇယား ကြည့်ရမယ်။') },
      { who: 'Harry', icon: '🙋', text: L('오늘 첫 수업이야. 강의실을 못 찾겠어. 시간표 좀 봐 줄래?', 'It’s my first class today. I can’t find the room. Can you look at my timetable?', 'Hôm nay là buổi học đầu tiên. Mình không tìm thấy phòng. Xem giúp thời khóa biểu được không?', 'Bugun birinchi darsim. Xonani topa olmayapman. Jadvalimga qarab bera olasanmi?', 'ဒီနေ့ ပထမဆုံး အတန်းပါ။ အခန်း ရှာမတွေ့ဘူး။ အချိန်ဇယား ကြည့်ပေးမလား။') },
      { who: 'Lon', icon: '🏫', text: L('과목 이름 아래를 봐. 위에 있는 서강관은 건물 이름이고, 아래 310호는 강의실 번호야.', 'Look under the course name. 서강관 (Seogang Hall) on top is the building name, and 310 below is the room number.', 'Nhìn xuống dưới tên môn học. 서강관 (tòa Seogang) ở trên là tên tòa nhà, còn 310 ở dưới là số phòng.', 'Fan nomining ostiga qara. Tepadagi 서강관 (Seogang binosi) — bino nomi, pastdagi 310 esa xona raqami.', 'ဘာသာအမည် အောက်ကို ကြည့်။ အပေါ်က 서강관 (ဆော်ဂန်ဆောင်) က အဆောက်အအုံအမည်၊ အောက်က ၃၁၀ က အခန်းနံပါတ်။') },
      { who: 'Harry', icon: '🔢', text: L('아! 앞은 건물 이름이고, 뒤는 강의실 호수구나! 오후 수업은 공학관 402호니까 4층으로 가면 되겠다!', 'Oh! The first part is the building, and the second is the room number! My afternoon class is 공학관 (Engineering Hall) 402, so I go to the 4th floor!', 'À! Phía trước là tên tòa nhà, phía sau là số phòng! Buổi chiều là 공학관 (tòa Kỹ thuật) phòng 402, vậy lên tầng 4!', 'A! Oldingisi bino nomi, keyingisi xona raqami ekan! Tushdan keyin 공학관 (Muhandislik binosi) 402, demak 4-qavat!', 'အာ! ရှေ့က အဆောက်အအုံအမည်၊ နောက်က အခန်းနံပါတ်ပဲ! ညနေအတန်းက 공학관 (အင်ဂျင်နီယာဆောင်) ၄၀၂ ဆိုတော့ ၄ ထပ်!') },
      { who: 'Harry', icon: '✅', text: L('론, 고마워! 이따 점심에 봐!', 'Thanks, Lon! See you at lunch!', 'Cảm ơn Lon! Hẹn gặp lúc ăn trưa!', 'Rahmat, Lon! Tushlikda koʻrishamiz!', 'ကျေးဇူးပဲ Lon! နေ့လယ်စာမှာ တွေ့မယ်!') }
    ],
    info: [
      { link: 'https://www.seojeong.ac.kr/main/intro/campus-layout.do', text: L('건물 위치는 학교 홈페이지의 캠퍼스 약도에서 확인하세요.', 'Find building locations on the campus map on the school website.', 'Xem vị trí các tòa nhà trên sơ đồ khuôn viên ở trang web của trường.', 'Binolar joylashuvini universitet saytidagi kampus xaritasidan koʻring.', 'အဆောက်အအုံ တည်နေရာကို ကျောင်းဝက်ဘ်ဆိုက်ရှိ ကျောင်းဝင်းမြေပုံတွင် ကြည့်ပါ။') },
      { text: L('시간표에서 과목 이름, 요일, 시간, 건물, 강의실 번호를 확인하세요.', 'Check the course name, day, time, building and room number in your timetable.', 'Xem tên môn, thứ, giờ, tòa nhà và số phòng trong thời khóa biểu.', 'Jadvalda fan nomi, kun, vaqt, bino va xona raqamini tekshiring.', 'အချိန်ဇယားတွင် ဘာသာအမည်၊ ရက်၊ အချိန်၊ အဆောက်အအုံ၊ အခန်းနံပါတ် စစ်ပါ။') },
      { text: L('강의실 번호의 앞자리는 보통 층을 뜻하지만 건물마다 다를 수 있어요. 캠퍼스 지도와 건물 안내판을 확인하세요.', 'The first digit of a room number usually means the floor, but it can differ by building. Check the campus map and building signs.', 'Chữ số đầu của số phòng thường là tầng, nhưng có thể khác tùy tòa nhà. Xem bản đồ trường và biển chỉ dẫn.', 'Xona raqamining birinchi raqami odatda qavatni bildiradi, lekin binoga qarab farq qilishi mumkin. Kampus xaritasi va koʻrsatkichlarni koʻring.', 'အခန်းနံပါတ်၏ ရှေ့ဂဏန်းသည် များသောအားဖြင့် အထပ်ကို ဆိုလိုသော်လည်း အဆောက်အအုံအလိုက် ကွဲနိုင်သည်။ ကျောင်းမြေပုံနှင့် ဆိုင်းဘုတ် စစ်ပါ။') },
      { text: L('강의실이 바뀌는 경우가 있어요. 첫 수업 전에 공지와 학과 안내를 다시 확인하고, 조금 일찍 출발하세요.', 'Rooms can change. Check notices and your department guide again before the first class, and leave a little early.', 'Phòng học có thể thay đổi. Trước buổi đầu hãy xem lại thông báo và hướng dẫn của khoa, và đi sớm một chút.', 'Xona oʻzgarishi mumkin. Birinchi darsdan oldin eʼlonlar va boʻlim yoʻriqnomasini qayta koʻring va biroz erta chiqing.', 'စာသင်ခန်း ပြောင်းနိုင်သည်။ ပထမအတန်းမတိုင်မီ ကြေညာချက်နှင့် ဌာနလမ်းညွှန် ပြန်စစ်ပြီး စောစော ထွက်ပါ။') }
    ],
    practice: {
      kind: 'ask',
      intro: [ { r: 'me', ko: '실례합니다. 길 좀 여쭤봐도 될까요?', tr: L('', 'Excuse me. May I ask for directions?', 'Xin lỗi, cho em hỏi đường được không?', 'Kechirasiz, yoʻl soʻrasam boʻladimi?', 'ခွင့်ပြုပါ။ လမ်း မေးလို့ ရမလား။') } ],
      cards: [
        { label: L('건물', 'Building', 'Tòa nhà', 'Bino', 'အဆောက်အအုံ'), lines: [
          { r: 'me', ko: '서강관이 어디에 있어요?', tr: L('', 'Where is 서강관 (Seogang Hall)?', '서강관 (tòa Seogang) ở đâu ạ?', '서강관 (Seogang binosi) qayerda?', '서강관 (ဆော်ဂန်ဆောင်) ဘယ်မှာလဲ။') },
          { r: 'staff', ko: '이 길로 쭉 가면 오른쪽에 있어요.', tr: L('', 'Go straight on this road and it is on your right.', 'Đi thẳng đường này, nó ở bên phải.', 'Shu yoʻldan toʻgʻri borsangiz, oʻng tomonda.', 'ဒီလမ်းအတိုင်း တည့်တည့်သွားရင် ညာဘက်မှာ ရှိတယ်။') } ] },
        { label: L('강의실', 'Room', 'Phòng học', 'Xona', 'စာသင်ခန်း'), lines: [
          { r: 'me', ko: '310호는 몇 층이에요?', tr: L('', 'Which floor is room 310 on?', 'Phòng 310 ở tầng mấy ạ?', '310-xona nechanchi qavatda?', 'အခန်း ၃၁၀ က ဘယ်နှထပ်မှာလဲ။') },
          { r: 'staff', ko: '3층이에요. 엘리베이터는 입구 옆에 있어요.', tr: L('', 'It is on the 3rd floor. The elevator is next to the entrance.', 'Ở tầng 3. Thang máy ở cạnh lối vào.', '3-qavatda. Lift kirish yonida.', '၃ ထပ်မှာပါ။ ဓာတ်လှေကား က ဝင်ပေါက်ဘေးမှာ ရှိတယ်။') } ] }
      ],
      outro: [ { r: 'me', ko: '감사합니다.', tr: L('', 'Thank you.', 'Cảm ơn ạ.', 'Rahmat.', 'ကျေးဇူးတင်ပါတယ်။') } ]
    },
    quiz: [
      { scene: 0, q: L('내 첫 수업 강의실은 어디에서 확인하나요?', 'Where do you check your first classroom?', 'Kiểm tra phòng học buổi đầu ở đâu?', 'Birinchi dars xonasini qayerdan bilasiz?', 'ပထမအတန်း အခန်းကို ဘယ်မှာ စစ်မလဲ။'),
        options: [L('친구의 강의실을 따라간다', 'Follow a friend to their room', 'Đi theo phòng của bạn', 'Doʻstning xonasiga boraman', 'သူငယ်ချင်းအခန်း လိုက်သွား'), L('내 시간표를 확인한다', 'Check my own timetable', 'Xem thời khóa biểu của mình', 'Oʻz jadvalimni koʻraman', 'ကိုယ့်အချိန်ဇယား စစ်'), L('아무 건물에 들어가 본다', 'Walk into any building', 'Vào đại một tòa nhà', 'Istalgan binoga kiraman', 'ကြုံရာ အဆောက်အအုံ ဝင်ကြည့်')], answer: 1,
        why: L('과목마다 건물과 강의실이 다르므로 내 시간표를 봐야 합니다.', 'Each course has its own building and room, so check your own timetable.', 'Mỗi môn có tòa nhà và phòng riêng, nên phải xem thời khóa biểu của mình.', 'Har bir fanning binosi va xonasi boshqa, shuning uchun oʻz jadvalingizni koʻring.', 'ဘာသာတိုင်း အဆောက်အအုံ၊ အခန်း မတူ၍ ကိုယ့်ဇယား ကြည့်ရမည်။') },
      { scene: 3, q: L('"310호"는 보통 몇 층에 있나요?', 'Which floor is "room 310" usually on?', '"Phòng 310" thường ở tầng mấy?', '"310-xona" odatda nechanchi qavatda?', '"အခန်း ၃၁၀" သည် များသောအားဖြင့် ဘယ်နှထပ်လဲ။'),
        options: [L('1층', '1st floor', 'Tầng 1', '1-qavat', '၁ ထပ်'), L('3층', '3rd floor', 'Tầng 3', '3-qavat', '၃ ထပ်'), L('10층', '10th floor', 'Tầng 10', '10-qavat', '၁၀ ထပ်')], answer: 1,
        why: L('앞자리 3이 층을 뜻하는 경우가 많아요. 건물마다 다를 수 있으니 안내판도 확인하세요.', 'The first digit 3 often means the floor. It can differ, so check the signs too.', 'Chữ số 3 đầu thường là tầng. Có thể khác, nên xem cả biển chỉ dẫn.', 'Birinchi 3 raqami koʻpincha qavatni bildiradi. Farq qilishi mumkin, koʻrsatkichni ham koʻring.', 'ရှေ့ဂဏန်း ၃ သည် အထပ်ကို ဆိုလိုလေ့ရှိသည်။ ဆိုင်းဘုတ်လည်း စစ်ပါ။') },
      { scene: 2, q: L('강의실을 찾아갈 때 먼저 확인할 것은?', 'What should you check first when finding your classroom?', 'Khi tìm phòng học, nên kiểm tra gì trước?', 'Xonani qidirganda avval nimani tekshirasiz?', 'စာသင်ခန်း ရှာရာတွင် ဘာကို အရင် စစ်မလဲ။'),
        options: [L('건물 이름', 'The building name', 'Tên tòa nhà', 'Bino nomi', 'အဆောက်အအုံအမည်'), L('건물 색깔', 'The building color', 'Màu tòa nhà', 'Bino rangi', 'အဆောက်အအုံအရောင်'), L('사람이 많은 곳', 'Where many people are', 'Nơi đông người', 'Odam koʻp joy', 'လူများသောနေရာ')], answer: 0,
        why: L('시간표의 건물 이름과 건물 안내판이 같은지 확인한 뒤 층과 호수를 찾습니다.', 'Match the building name in the timetable with the sign, then find the floor and room.', 'Đối chiếu tên tòa nhà trong thời khóa biểu với biển, rồi tìm tầng và phòng.', 'Jadvaldagi bino nomini koʻrsatkich bilan solishtiring, keyin qavat va xonani toping.', 'ဇယားထဲမှ အဆောက်အအုံအမည်နှင့် ဆိုင်းဘုတ် ကိုက်မကိုက် စစ်ပြီး အထပ်နှင့် အခန်း ရှာပါ။') }
    ]
  });
})(VCL.L);
