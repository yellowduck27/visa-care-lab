/* Level 3 「외국인등록 준비」 (id l2 유지, 2026-12-13 레벨 2→3, 영상 없음 = 그림 장면). track: 'dom'(국내 입학) | 'abroad'(해외 입학) | 없음(공통)
   기한·서류·절차는 게시 전에 반드시 출입국·외국인청 공식 안내(1345, 하이코리아)와 학교 담당자 확인이 필요합니다.
   Level 4·5 는 준비 중 카드입니다 (Level 2 「내 강의실 찾기」는 lesson3.js). */
(function (L) {
  var no = function (n) { return L('준비 중', 'Coming soon', 'Sắp có', 'Tez orada', 'မကြာမီ'); };
  VCL.seed.lessons.push({
    id: 'l2', level: 3, required: true, status: 'open', video: {}, tracks: true, /* 2026-12-14 외국인등록 문의는 학과가 아니라 입학본부(신입생)·학생성공처(재학생) → 학과 연락처 숨김 */
    title: L('외국인등록 준비', 'Preparing alien registration', 'Chuẩn bị đăng kí thẻ người nước ngoài', 'Chet el fuqarosi roʻyxatiga tayyorgarlik', 'နိုင်ငံခြားသား မှတ်ပုံတင် ပြင်ဆင်ခြင်း'),
    goals: [
      L('내 상황의 신청 기한 확인 방법을 안다', 'Know how to check my deadline', 'Biết cách kiểm tra thời hạn của mình', 'Oʻz muddatimni bilish yoʻli', 'ကိုယ့်နောက်ဆုံးရက် စစ်နည်း သိ'),
      L('필요한 서류를 확인하고 준비할 수 있다', 'Check and prepare documents', 'Kiểm tra và chuẩn bị giấy tờ', 'Hujjatlarni aniqlab tayyorlash', 'စာရွက်စာတမ်း စစ်၍ ပြင်ဆင်နိုင်')
    ],
    scenes: [
      { who: 'Harry', icon: '🪪', text: L('외국인등록은 언제, 어떻게 해야 해?', 'When and how do I register as a foreigner?', 'Đăng kí thẻ người nước ngoài khi nào và thế nào?', 'Roʻyxatdan qachon va qanday oʻtaman?', 'နိုင်ငံခြားသား မှတ်ပုံတင် ဘယ်တော့၊ ဘယ်လို လုပ်ရမလဲ။') },
      { who: 'Lon', icon: '⏰', text: L('90일을 넘게 머물면 보통 입국일부터 90일 안에 신청해야 해. 내 기한은 공식 안내로 꼭 확인해!', 'If you stay over 90 days, you usually must apply within 90 days of entry. Confirm your deadline officially!', 'Nếu ở quá 90 ngày, thường phải đăng ký trong 90 ngày từ khi nhập cảnh. Hãy xác nhận chính thức!', '90 kundan ortiq tursang, odatda kirgan kundan 90 kun ichida ariza berasan. Rasman tekshir!', '၉၀ ရက်ထက် ကြာနေမည်ဆိုလျှင် ဝင်ရောက်ရက်မှ ၉၀ ရက်အတွင်း လျှောက်ရလေ့ရှိသည်။ တရားဝင် စစ်ပါ!') },
      { who: 'Lon', icon: '📄', text: L('필요한 서류는 체류자격마다 달라. 학교 담당자가 알려주는 목록을 확인해.', 'Documents differ by visa type. Check the list from the school office.', 'Giấy tờ khác nhau theo loại visa. Hãy xem danh sách của trường.', 'Hujjatlar viza turiga qarab farq qiladi. Universitet roʻyxatini koʻr.', 'စာရွက်စာတမ်း ဗီဇာအမျိုးအစားအလိုက် ကွဲသည်။ ကျောင်း၏စာရင်း စစ်ပါ။') },
      { who: 'Harry', icon: '✅', text: L('알겠어. 입국일을 적고, 서류를 확인하고, 입학본부에 전화해서 물어볼게!', 'Got it. I’ll note my entry date, check documents, and call 입학본부 (Admissions Office)!', 'Hiểu rồi. Mình sẽ ghi ngày nhập cảnh, kiểm tra giấy tờ và gọi cho 입학본부 (Phòng Tuyển sinh) để hỏi!', 'Tushundim. Kirish sanasini yozaman, hujjatlarni tekshiraman va 입학본부 (Qabul boʻlimi)ga qoʻngʻiroq qilaman!', 'နားလည်ပြီ။ ဝင်ရက်မှတ်၊ စာရွက်စစ်ပြီး 입학본부 (ဝင်ခွင့်ရုံး)ကို ဖုန်းဆက်မေးမယ်!', 'Ойлголоо. Ирсэн өдрөө тэмдэглэж, бичиг баримтаа шалгаад, 입학본부 (Элсэлтийн алба)-нд залгаж асууя!') }
    ],
    info: [
      { text: L('외국인등록 문의: 신입생은 입학본부 031-860-5298, 재학생은 학생성공처 031-860-5295.', 'Alien registration questions: new students call 입학본부 (Admissions Office) 031-860-5298; current students call 학생성공처 (Student Success Office) 031-860-5295.', 'Hỏi về đăng kí thẻ người nước ngoài: tân sinh viên gọi 입학본부 (Phòng Tuyển sinh) 031-860-5298, sinh viên đang học gọi 학생성공처 (Phòng Hỗ trợ Sinh viên) 031-860-5295.', 'Roʻyxatdan oʻtish boʻyicha savollar: yangi talabalar 입학본부 (Qabul boʻlimi) 031-860-5298, oʻqiyotgan talabalar 학생성공처 (Talabalar muvaffaqiyati boʻlimi) 031-860-5295.', 'နိုင်ငံခြားသား မှတ်ပုံတင်ခြင်း မေးမြန်းရန်: ကျောင်းသားသစ်များ 입학본부 (ဝင်ခွင့်ရုံး) 031-860-5298၊ လက်ရှိကျောင်းသားများ 학생성공처 (ကျောင်းသားအောင်မြင်ရေးရုံး) 031-860-5295။') },
      { track: 'dom', text: L('국내 입학: 이미 외국인등록증이 있다면 체류기간과 체류자격 변경이 필요한지 학교에 확인하세요.', 'Inside Korea: if you already have a card, ask the school about your period of stay and status change.', 'Trong nước: nếu đã có thẻ, hỏi trường về thời hạn lưu trú và việc đổi tư cách.', 'Koreya ichida: kartangiz boʻlsa, muddat va maqom oʻzgarishini soʻrang.', 'ပြည်တွင်း: ကတ်ရှိပြီးပါက နေထိုင်ခွင့်သက်တမ်းနှင့် အမျိုးအစားပြောင်းရန် လို/မလို မေးပါ။') },
      { track: 'abroad', text: L('해외 입학: 입국일을 기록하고 학교가 안내하는 서류 제출일을 확인하세요.', 'From abroad: record your entry date and check the school’s document submission day.', 'Từ nước ngoài: ghi ngày nhập cảnh và xem ngày nộp giấy tờ của trường.', 'Chet eldan: kirish sanasini yozing va hujjat topshirish kunini bilib oling.', 'ပြည်ပမှ: ဝင်ရက်မှတ်ပြီး ကျောင်း၏ စာရွက်တင်ရက် စစ်ပါ။') },
      { text: L('공식 안내: 외국인종합안내센터 ☎1345, 하이코리아(www.hikorea.go.kr)', 'Official help: 외국인종합안내센터 (Immigration Contact Center) ☎1345, HiKorea (www.hikorea.go.kr)', 'Hỗ trợ chính thức: 외국인종합안내센터 ☎1345, HiKorea (www.hikorea.go.kr)', 'Rasmiy yordam: 외국인종합안내센터 ☎1345, HiKorea (www.hikorea.go.kr)', 'တရားဝင်အကူအညီ: 외국인종합안내센터 ☎1345, HiKorea (www.hikorea.go.kr)') }
    ],
    showContacts: false,
    practice: {
      who: 'office', // 상대 = 입학본부·학생성공처 (learning.js)
      intro: [ { r: 'me', ko: '안녕하세요. 저는 서정대학교 신입생입니다. 외국인등록에 대해 여쭤보고 싶습니다.', tr: L('', 'Hello. I am a new student at Seojeong University. I have a question about alien registration.', 'Xin chào. Em là tân sinh viên Đại học Seojeong. Em muốn hỏi về đăng kí thẻ người nước ngoài.', 'Salom. Men Seojeong universitetining yangi talabasiman. Roʻyxatdan oʻtish haqida savolim bor.', 'မင်္ဂလာပါ။ Seojeong တက္ကသိုလ် ကျောင်းသားသစ်ပါ။ နိုင်ငံခြားသား မှတ်ပုံတင်အကြောင်း မေးချင်ပါတယ်။', 'Сайн байна уу. Би Seojeong их сургуулийн шинэ оюутан. Гадаадын иргэний бүртгэлийн талаар асуух зүйл байна.') } ],
      cards: [
        { label: L('서류', 'Documents', 'Giấy tờ', 'Hujjatlar', 'စာရွက်စာတမ်း'), lines: [
          { r: 'me', ko: '어떤 서류를 준비해야 하나요?', tr: L('', 'Which documents should I prepare?', 'Em cần chuẩn bị giấy tờ gì?', 'Qaysi hujjatlar kerak?', 'ဘာစာရွက်တွေ ပြင်ရမလဲ။') },
          { r: 'staff', ko: '서류 목록을 안내해 드릴게요.', tr: L('', 'I will give you the document list.', 'Tôi sẽ gửi danh sách giấy tờ.', 'Hujjatlar roʻyxatini beraman.', 'စာရင်း ပေးပါမယ်။') } ] },
        { label: L('제출일', 'Due date', 'Ngày nộp', 'Topshirish kuni', 'တင်ရမည့်ရက်'), lines: [
          { r: 'me', ko: '언제까지, 어디에 제출해야 하나요?', tr: L('', 'By when and where should I submit them?', 'Em nộp trước ngày nào và ở đâu?', 'Qachongacha va qayerga topshiraman?', 'ဘယ်တော့နောက်ဆုံး၊ ဘယ်မှာ တင်ရမလဲ။') },
          { r: 'staff', ko: '○월 ○일까지 ○○○호에 제출해 주세요.', tr: L('', 'Please submit by (date) to room (number).', 'Hãy nộp trước ngày … tại phòng …', '…-sanagacha …-xonaga topshiring.', '… ရက် နောက်ဆုံး အခန်း … မှာ တင်ပါ။') } ] }
      ],
      outro: [ { r: 'me', ko: '감사합니다.', tr: L('', 'Thank you.', 'Cảm ơn.', 'Rahmat.', 'ကျေးဇူးတင်ပါတယ်။') } ]
    },
    quiz: [
      { scene: 1, q: L('나의 신청 기한은 어떻게 확인해야 하나요?', 'How should you confirm your deadline?', 'Nên xác nhận thời hạn thế nào?', 'Muddatni qanday aniqlaysiz?', 'နောက်ဆုံးရက်ကို ဘယ်လို အတည်ပြုမလဲ။'),
        options: [L('친구의 날짜를 따라 한다', 'Copy a friend’s date', 'Theo ngày của bạn', 'Doʻstning sanasiga qarayman', 'သူငယ်ချင်းရက် လိုက်'), L('공식 안내와 학교 담당자에게 확인한다', 'Check official guidance and the school', 'Hỏi nguồn chính thức và nhà trường', 'Rasmiy manba va universitetdan', 'တရားဝင်လမ်းညွှန်နှင့် ကျောင်းကို စစ်'), L('확인하지 않는다', 'Do not check', 'Không kiểm tra', 'Tekshirmayman', 'မစစ်ပါ')], answer: 1,
        why: L('상황에 따라 다를 수 있으므로 공식 확인이 필요합니다.', 'It can differ by case, so confirm officially.', 'Mỗi trường hợp khác nhau, cần xác nhận chính thức.', 'Holatga qarab farq qiladi.', 'အခြေအနေအလိုက် ကွဲနိုင်သည်။') },
      { scene: 2, q: L('필요한 서류에 대해 맞는 것은?', 'Which is true about documents?', 'Điều nào đúng về giấy tờ?', 'Hujjatlar haqida qaysi toʻgʻri?', 'စာရွက်စာတမ်းနှင့်ပတ်သက်၍ မည်သည် မှန်သလဲ။'),
        options: [L('모두 똑같다', 'Same for everyone', 'Ai cũng giống nhau', 'Hammaga bir xil', 'လူတိုင်း တူ'), L('체류자격 등에 따라 다를 수 있다', 'They can differ by visa type', 'Có thể khác theo loại visa', 'Viza turiga qarab farq qiladi', 'ဗီဇာအလိုက် ကွဲနိုင်'), L('필요 없다', 'None are needed', 'Không cần', 'Kerak emas', 'မလိုပါ')], answer: 1,
        why: L('학교가 안내하는 최신 목록을 확인하세요.', 'Check the latest list from the school.', 'Xem danh sách mới nhất của trường.', 'Eng yangi roʻyxatni koʻring.', 'နောက်ဆုံးစာရင်း စစ်ပါ။') },
      { scene: 3, q: L('외국인등록은 어디에 물어보나요?', 'Where do you ask about alien registration?', 'Hỏi về đăng kí thẻ người nước ngoài ở đâu?', 'Roʻyxatdan oʻtish haqida qayerga murojaat qilasiz?', 'နိုင်ငံခြားသား မှတ်ပုံတင်အကြောင်း ဘယ်မှာ မေးရမလဲ။', 'Гадаадын иргэний бүртгэлийн талаар хаана асуух вэ?'),
        options: [L('학과 사무실', 'My department office', 'Văn phòng khoa', 'Kafedra ofisi', 'ဌာနရုံး', 'Тэнхимийн оффис'), L('신입생은 입학본부, 재학생은 학생성공처', 'New students: 입학본부 (Admissions Office); current students: 학생성공처 (Student Success Office)', 'Tân sinh viên: 입학본부 (Phòng Tuyển sinh); sinh viên đang học: 학생성공처 (Phòng Hỗ trợ Sinh viên)', 'Yangi talaba: 입학본부 (Qabul boʻlimi); oʻqiyotgan talaba: 학생성공처 (Talabalar muvaffaqiyati boʻlimi)', 'ကျောင်းသားသစ်: 입학본부 (ဝင်ခွင့်ရုံး)၊ လက်ရှိကျောင်းသား: 학생성공처 (ကျောင်းသားအောင်မြင်ရေးရုံး)', 'Шинэ оюутан: 입학본부 (Элсэлтийн алба); одоо суралцаж буй: 학생성공처 (Оюутны амжилтын алба)'), L('친구에게만 물어본다', 'Only ask a friend', 'Chỉ hỏi bạn bè', 'Faqat doʻstimdan soʻrayman', 'သူငယ်ချင်းကိုသာ မေး', 'Зөвхөн найзаасаа асууна')], answer: 1,
        why: L('외국인등록 문의: 신입생은 입학본부 031-860-5298, 재학생은 학생성공처 031-860-5295.', 'Alien registration questions: new students call 입학본부 (Admissions Office) 031-860-5298; current students call 학생성공처 (Student Success Office) 031-860-5295.', 'Hỏi về đăng kí thẻ người nước ngoài: tân sinh viên gọi 입학본부 (Phòng Tuyển sinh) 031-860-5298, sinh viên đang học gọi 학생성공처 (Phòng Hỗ trợ Sinh viên) 031-860-5295.', 'Roʻyxatdan oʻtish boʻyicha savollar: yangi talabalar 입학본부 (Qabul boʻlimi) 031-860-5298, oʻqiyotgan talabalar 학생성공처 (Talabalar muvaffaqiyati boʻlimi) 031-860-5295.', 'နိုင်ငံခြားသား မှတ်ပုံတင်ခြင်း မေးမြန်းရန်: ကျောင်းသားသစ်များ 입학본부 (ဝင်ခွင့်ရုံး) 031-860-5298၊ လက်ရှိကျောင်းသားများ 학생성공처 (ကျောင်းသားအောင်မြင်ရေးရုံး) 031-860-5295။') },
      { scene: 3, track: 'abroad', q: L('해외에서 입국한 학생이 바로 기록할 것은?', 'What should a student arriving from abroad record?', 'Sinh viên từ nước ngoài cần ghi lại gì?', 'Chet eldan kelgan talaba nimani yozadi?', 'ပြည်ပမှ ရောက်လာသူ ဘာမှတ်ရမလဲ။'),
        options: [L('입국일', 'Entry date', 'Ngày nhập cảnh', 'Kirish sanasi', 'ဝင်ရောက်ရက်'), L('좋아하는 음식', 'Favorite food', 'Món ăn yêu thích', 'Sevimli taom', 'အကြိုက်အစာ'), L('버스 번호', 'Bus number', 'Số xe buýt', 'Avtobus raqami', 'ဘတ်စ်နံပါတ်')], answer: 0,
        why: L('기한을 확인할 때 입국일이 필요합니다.', 'The entry date is needed for the deadline.', 'Cần ngày nhập cảnh để tính hạn.', 'Muddat uchun kirish sanasi kerak.', 'နောက်ဆုံးရက်အတွက် ဝင်ရက် လိုသည်။') },
      { scene: 2, track: 'dom', q: L('이미 등록증이 있는 학생이 확인할 것은?', 'What should a student who already has a card check?', 'Sinh viên đã có thẻ cần kiểm tra gì?', 'Kartasi bor talaba nimani tekshiradi?', 'ကတ်ရှိပြီးသူ ဘာစစ်ရမလဲ။'),
        options: [L('체류기간과 변경 절차', 'Period of stay and any change needed', 'Thời hạn lưu trú và thủ tục thay đổi', 'Muddat va oʻzgartirish tartibi', 'နေထိုင်ခွင့်သက်တမ်းနှင့် ပြောင်းလဲရန်'), L('카드 색깔', 'Card color', 'Màu thẻ', 'Karta rangi', 'ကတ်အရောင်'), L('확인할 것이 없다', 'Nothing', 'Không cần gì', 'Hech narsa', 'ဘာမှမလို')], answer: 0,
        why: L('체류기간 만료와 자격 변경 여부를 확인합니다.', 'Check expiry and status change.', 'Kiểm tra ngày hết hạn và việc đổi tư cách.', 'Muddat tugashi va maqomni tekshiring.', 'သက်တမ်းကုန်ရက်နှင့် အမျိုးအစား စစ်ပါ။') }
    ]
  });
  [
    [4, L('한국 대학생활 적응', 'Adjusting to university life', 'Thích nghi đời sống đại học', 'Universitet hayotiga moslashish', 'တက္ကသိုလ်ဘဝ လိုက်လျောညီထွေ')],
    [5, L('나의 미래 준비', 'Preparing my future', 'Chuẩn bị tương lai', 'Kelajakka tayyorgarlik', 'အနာဂတ် ပြင်ဆင်ခြင်း')]
  ].forEach(function (x) {
    VCL.seed.lessons.push({ id: 'l' + x[0], level: x[0], required: false, status: 'soon', video: {}, title: x[1], goals: [], scenes: [], info: [], practice: { intro: [], cards: [], outro: [] }, quiz: [] });
  });
})(VCL.L);
