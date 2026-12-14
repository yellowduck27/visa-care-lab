/* 최초 실행 시 한 번 저장되는 예시 데이터. 이후 수정은 관리자 화면(#/admin)에서 합니다.
   모든 학과·일정·명단은 가상 데이터입니다. 실제 학생 정보를 이 파일에 넣지 마세요. */
// mn(몽골어)은 6번째 인자, 없으면 data/mn.js 의 VCL.MN 에서 찾음 (키 = 한국어, 한국어가 빈 칸이면 영어)
VCL.L = function (ko, en, vi, uz, my, mn) { return { ko: ko, en: en, vi: vi, uz: uz, my: my, mn: mn || ((VCL.MN || {})[ko || en]) || '' }; };
(function (L) {
  VCL.seed = {
    version: 1,
    lessons: [],   // data/lesson*.js 에서 추가
    // 학과 연락처: 사용자 제공 실제 정보 (2026-12-13). 학과·건물 이름의 다른 언어 번역은 원어민 검수 필요
    departments: [
      { id: 'gcare', name: L('글로벌요양복지과', 'Global Elderly Care & Welfare', 'Khoa Phúc lợi Chăm sóc Toàn cầu', 'Global keksalarni parvarishlash va ijtimoiy taʼminot', 'ကမ္ဘာ့ သက်ကြီးစောင့်ရှောက်မှုနှင့် လူမှုဖူလုံရေး'), phone: '031-860-5186', office: '서정관 3층', email: '', updated: '2026-12-13' },
      { id: 'gkwelfare', name: L('글로벌한국어복지학과', 'Global Korean Language & Welfare', 'Khoa Tiếng Hàn và Phúc lợi Toàn cầu', 'Global koreys tili va ijtimoiy taʼminot', 'ကမ္ဘာ့ ကိုရီးယားဘာသာနှင့် လူမှုဖူလုံရေး'), phone: '031-860-5186', office: '서정관 3층', email: '', updated: '2026-12-13' },
      { id: 'medcoord', name: L('의료코디네이션과', 'Medical Coordination', 'Khoa Điều phối Y tế', 'Tibbiy koordinatsiya', 'ဆေးဘက်ဆိုင်ရာ ညှိနှိုင်းရေး'), phone: '031-860-5089', office: '서강관 5층', email: '', updated: '2026-12-13' },
      { id: 'care', name: L('사회복지학부', 'Division of Social Welfare', 'Khoa Công tác Xã hội', 'Ijtimoiy taʼminot fakulteti', 'လူမှုဖူလုံရေး ဌာန'), phone: '031-860-5081', office: '서정관 3층', email: '', updated: '2026-12-13' },
      { id: 'korean', name: L('한국어과', 'Korean Language', 'Khoa Tiếng Hàn', 'Koreys tili', 'ကိုရီးယားဘာသာ'), phone: '031-860-5032', office: '국제관 별관 3층', email: '', updated: '2026-12-13' },
      { id: 'gtech', name: L('글로벌테크노경영과', 'Global Techno Management', 'Khoa Quản trị Công nghệ Toàn cầu', 'Global texno-menejment', 'ကမ္ဘာ့ နည်းပညာ စီမံခန့်ခွဲမှု'), phone: '031-860-5028', office: '서강관 3층', email: '', updated: '2026-12-13' },
      { id: 'hotel', name: L('호텔관광과', 'Hotel & Tourism', 'Khoa Khách sạn – Du lịch', 'Mehmonxona va turizm', 'ဟိုတယ်နှင့် ခရီးသွား'), phone: '031-860-5044', office: '서강관 5층', email: '', updated: '2026-12-13' },
      { id: 'culinary', name: L('호텔외식조리과', 'Hotel Food Service & Culinary Arts', 'Khoa Nấu ăn và Dịch vụ Ẩm thực Khách sạn', 'Mehmonxona ovqatlanish va pazandalik', 'ဟိုတယ် စားသောက်ဝန်ဆောင်မှုနှင့် ချက်ပြုတ်ရေး'), phone: '031-860-5079', office: '본관 7층', email: '', updated: '2026-12-13' },
      { id: 'food', name: L('그린식품가공과', 'Green Food Processing', 'Khoa Chế biến Thực phẩm Xanh', 'Yashil oziq-ovqat qayta ishlash', 'စိမ်းလန်း အစားအစာ ထုတ်လုပ်ရေး'), phone: '031-860-5133', office: '공학관 2층', email: '', updated: '2026-12-13' },
      { id: 'beauty', name: L('뷰티아트과', 'Beauty Art', 'Khoa Nghệ thuật Làm đẹp', 'Goʻzallik sanʼati', 'အလှအပ အနုပညာ'), phone: '031-860-5085', office: '서정관 4층', email: '', updated: '2026-12-13' },
      { id: 'root', name: L('글로벌뿌리산업공학과(첨단산업공학과)', 'Global Root Industry Engineering (Advanced Industrial Engineering)', 'Khoa Kỹ thuật Công nghiệp Nền tảng Toàn cầu (Kỹ thuật Công nghiệp Tiên tiến)', 'Global asosiy sanoat muhandisligi (Ilgʻor sanoat muhandisligi)', 'ကမ္ဘာ့ အခြေခံစက်မှု အင်ဂျင်နီယာ (အဆင့်မြင့် စက်မှုအင်ဂျင်နီယာ)'), phone: '031-860-5207', office: '공학관 5층', email: '', updated: '2026-12-13' },
      { id: 'fashion', name: L('글로벌섬유패션비즈니스과', 'Global Textile & Fashion Business', 'Khoa Kinh doanh Dệt may và Thời trang Toàn cầu', 'Global toʻqimachilik va moda biznesi', 'ကမ္ဘာ့ အထည်အလိပ်နှင့် ဖက်ရှင် စီးပွားရေး'), phone: '031-860-5053', office: '공학관 5층', email: '', updated: '2026-12-13' },
      { id: 'mobility', name: L('스마트모빌리티과', 'Smart Mobility', 'Khoa Ô Tô', 'Aqlli mobillik', 'စမတ် မိုဘီလီတီ'), phone: '031-860-5127', office: '공학관 4층', email: '', updated: '2026-12-13' },
      { id: 'aicom', name: L('글로벌AI컴퓨터공학과', 'Global AI & Computer Engineering', 'Khoa Kỹ thuật Máy tính và AI Toàn cầu', 'Global AI va kompyuter muhandisligi', 'ကမ္ဘာ့ AI နှင့် ကွန်ပျူတာ အင်ဂျင်နီယာ'), phone: '031-860-5030', office: '서강관 3층', email: '', updated: '2026-12-13' },
      // 층수 미확인 (사용자 확인 필요)
      { id: 'cmach', name: L('글로벌건설기계공학과', 'Global Construction Machinery Engineering', 'Khoa Kỹ thuật Máy xây dựng Toàn cầu', 'Global qurilish mashinalari muhandisligi', 'ကမ္ဘာ့ ဆောက်လုပ်ရေးစက်ယန္တရား အင်ဂျင်နီယာ'), phone: '031-860-5237', office: '공학관', email: '', updated: '2026-12-13' }
    ],
    // 사용자 제공 실제 일정 (2026-12-13). 예시 일정(장학금 마감·학과 모임·한국생활 프로그램)은 뺐음 → 관리자 화면에서 추가
    schedules: [
      { id: 's2e', date: '2027-02-22', cat: 'academic', audience: 'all', dept: '', title: L('신입생 오리엔테이션 (영어트랙) · 오전 10시 · 공학관 콘서트홀', 'New student orientation (English track) · 10 a.m. · 공학관 콘서트홀 (Engineering Hall Concert Hall)', 'Định hướng tân sinh viên (hệ tiếng Anh) · 10 giờ sáng · 공학관 콘서트홀 (Hội trường tòa Kỹ thuật)', 'Yangi talabalar yigʻilishi (ingliz treki) · soat 10:00 · 공학관 콘서트홀 (Muhandislik binosi konsert zali)', 'ကျောင်းသားသစ် မိတ်ဆက်ပွဲ (အင်္ဂလိပ်လမ်းကြောင်း) · နံနက် ၁၀ နာရီ · 공학관 콘서트홀 (အင်ဂျင်နီယာဆောင် ဖျော်ဖြေရေးခန်းမ)') },
      { id: 's2', date: '2027-02-23', cat: 'academic', audience: 'all', dept: '', title: L('신입생 오리엔테이션 (한국어트랙) · 오전 10시 · 공학관 콘서트홀', 'New student orientation (Korean track) · 10 a.m. · 공학관 콘서트홀 (Engineering Hall Concert Hall)', 'Định hướng tân sinh viên (hệ tiếng Hàn) · 10 giờ sáng · 공학관 콘서트홀 (Hội trường tòa Kỹ thuật)', 'Yangi talabalar yigʻilishi (koreys treki) · soat 10:00 · 공학관 콘서트홀 (Muhandislik binosi konsert zali)', 'ကျောင်းသားသစ် မိတ်ဆက်ပွဲ (ကိုရီးယားလမ်းကြောင်း) · နံနက် ၁၀ နာရီ · 공학관 콘서트홀 (အင်ဂျင်နီယာဆောင် ဖျော်ဖြေရေးခန်းမ)') },
      { id: 's3', date: '2027-03-02', cat: 'academic', audience: 'all', dept: '', title: L('1학기 개강 (화요일)', 'Spring semester begins (Tuesday)', 'Khai giảng học kỳ 1 (thứ Ba)', '1-semestr boshlanishi (seshanba)', 'ပထမနှစ်ဝက် စတင် (အင်္ဂါနေ့)') }
    ],    notices: [
      { id: 'n2', date: '2026-12-13', cat: 'department', audience: 'all', dept: '', deptList: true, reviewed: ['en', 'vi', 'uz', 'my', 'mn'],
        title: L('학과별 사무실 전화번호와 건물명', 'Department office phones and buildings', 'Số điện thoại và tòa nhà văn phòng các khoa', 'Kafedra ofislari telefonlari va binolari', 'ဌာနရုံး ဖုန်းနံပါတ်နှင့် အဆောက်အအုံ', 'Тэнхимийн оффисын утас ба байр'),
        body: L('학과 사무실 위치와 전화번호입니다. 궁금한 점은 학과 사무실에 문의하세요.', 'Here are the locations and phone numbers of department offices. Contact your department office with any questions.', 'Đây là vị trí và số điện thoại văn phòng các khoa. Có thắc mắc hãy liên hệ văn phòng khoa.', 'Kafedra ofislarining joylashuvi va telefon raqamlari. Savollar boʻlsa, kafedra ofisiga murojaat qiling.', 'ဌာနရုံးများ၏ တည်နေရာနှင့် ဖုန်းနံပါတ်များ ဖြစ်သည်။ မေးစရာရှိလျှင် ဌာနရုံးသို့ ဆက်သွယ်ပါ။', 'Тэнхимийн оффисын байршил ба утасны дугаар. Асуух зүйл байвал тэнхимийн оффист хандана уу.') },
      { id: 'n1', date: '2026-11-28', cat: 'academic', audience: 'all', dept: '', reviewed: ['en', 'vi', 'uz', 'my'],
        title: L('VISA CARE LAB 시범 버전 안내', 'About this VISA CARE LAB trial', 'Về bản thử nghiệm VISA CARE LAB', 'VISA CARE LAB sinov versiyasi', 'VISA CARE LAB စမ်းသပ်ဗားရှင်း'),
        body: L('이 화면의 일정과 연락처는 바뀔 수 있습니다. 최신 정보는 학교 공식 안내를 확인하세요.', 'Dates and contacts here may change. Check official school notices for the latest.', 'Lịch và liên hệ ở đây có thể thay đổi. Hãy xem thông báo chính thức mới nhất của trường.', 'Bu yerdagi sana va aloqalar oʻzgarishi mumkin. Eng soʻnggi rasmiy eʼlonni tekshiring.', 'ဤနေရာရှိ ရက်စွဲနှင့် ဆက်သွယ်ရန်များ ပြောင်းလဲနိုင်သည်။ နောက်ဆုံး တရားဝင်ကြေညာချက်ကို စစ်ပါ။') }
    ],
    // 가상 학적 명단 (시연용). 연동코드는 한 번만 사용할 수 있습니다.
    roster: [
      { examNo: '202700001', studentNo: '', dept: 'hotel', code: 'DEMO-FR01', usedBy: '' },
      { examNo: '202700002', studentNo: '27000002', dept: 'hotel', code: 'DEMO-ST02', usedBy: '' }
    ]
  };
})(VCL.L);
