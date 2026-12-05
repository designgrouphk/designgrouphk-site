// 관리자 페이지에 보이는 칸 목록. [항목 키, 칸 이름, 종류, 도움말]
// 종류: text(한 줄) · long(여러 줄) · lines(엔터 = 줄바꿈) · list(쉼표로 구분) · photo(사진)
function steps(prefix, n, withPrep) {
  var out = [];
  for (var i = 1; i <= n; i++) {
    out.push({
      title: "0" + i + "단계",
      fields: [
        [prefix + ".step" + i + "Title", "제목", "text"],
        [prefix + ".step" + i + "Desc", "설명", "long"]
      ].concat(withPrep ? [[prefix + ".step" + i + "Prep", "준비하실 것", "text"]] : [])
    });
  }
  return out;
}

var SERVICE_NAMES = ["주거 공간", "상가 · 매장", "병원 · 의원", "사무실 · 건물", "인테리어필름", "보수 · 부분 시공"];

export var SECTIONS = [
  {
    id: "common",
    title: "회사 기본 정보",
    desc: "모든 페이지 위·아래에 나오는 정보예요. 여기서 바꾸면 전 페이지에 한 번에 반영돼요.",
    groups: [
      { title: "로고 · 이름", fields: [
        ["common.logo", "로고 사진", "photo", "가로로 긴 로고(PNG)가 좋아요. 비워 두면 지금처럼 HK 글자 로고가 나와요."],
        ["common.brand", "회사 이름", "text"],
        ["common.brandSub", "로고 아래 작은 글씨", "text"]
      ] },
      { title: "연락처", fields: [
        ["common.phone", "휴대폰", "text", "전화·문자 버튼과 견적 신청 문자를 받는 번호예요."],
        ["common.office", "사무실 전화", "text"],
        ["common.fax", "팩스", "text"],
        ["common.email", "이메일", "text", "이메일로 오는 견적 신청을 받는 주소예요."],
        ["common.hours", "상담 시간", "text"]
      ] },
      { title: "사업자 정보", fields: [
        ["common.ceo", "대표 표시", "text"],
        ["common.bizno", "사업자등록번호", "text"],
        ["common.address", "주소", "text", "쉼표(,) 앞부분으로 네이버 지도를 찾아요."]
      ] }
    ]
  },
  {
    id: "home",
    title: "메인 페이지",
    groups: [
      { title: "첫 화면", fields: [
        ["home.heroPhoto", "대표 사진", "photo", "가장 먼저 보이는 사진이에요. 가로 사진이 잘 어울려요."],
        ["home.heroEyebrow", "제목 위 작은 글씨", "text"],
        ["home.heroTitle", "큰 제목", "lines", "엔터를 치면 홈페이지에서도 줄이 바뀌어요."],
        ["home.heroLead", "소개 문장", "long"],
        ["home.heroBtn", "첫 번째 버튼 글자", "text"]
      ] },
      { title: "약속 4가지 (첫 화면 아래 띠)", fields: [1, 2, 3, 4].flatMap(function (i) {
        return [["home.trust" + i + "Title", i + "번 큰 글씨", "text"], ["home.trust" + i + "Sub", i + "번 작은 글씨", "text"]];
      }) },
      { title: "시공 분야 카드", fields: [["home.svcTitle", "제목", "text"]].concat([1, 2, 3, 4, 5].flatMap(function (i) {
        return [["home.svc" + i + "Title", "카드 " + i + " 제목" + (i === 5 ? " (진한 초록 카드)" : ""), "text"], ["home.svc" + i + "Desc", "카드 " + i + " 설명", "long"]];
      })) },
      { title: "부분 보수", fields: [
        ["home.repTitle", "제목", "text"],
        ["home.repHot", "강조 항목 (진한 초록)", "list"],
        ["home.repItems", "나머지 항목", "list"],
        ["home.repDesc", "설명", "long"]
      ] },
      { title: "진행 과정 (요약 5단계)", fields: [["home.procTitle", "제목", "text"]].concat([1, 2, 3, 4, 5].flatMap(function (i) {
        return [["home.step" + i + "Title", "0" + i + " 제목", "text"], ["home.step" + i + "Desc", "0" + i + " 설명", "long"]];
      })) },
      { title: "시공 사례 · 활동 지역", fields: [
        ["home.worksTitle", "시공 사례 제목", "text"],
        ["home.areaTitle", "활동 지역 제목", "text"],
        ["home.areaDesc", "활동 지역 설명", "long"]
      ].concat([1, 2, 3, 4].flatMap(function (i) {
        return [["home.region" + i + "Name", "지역 " + i, "text"], ["home.region" + i + "Sub", "지역 " + i + " 작은 글씨", "text"]];
      })) },
      { title: "상담 문의 (맨 아래)", fields: [
        ["home.contactTitle", "제목", "text"],
        ["home.contactDesc", "설명", "long"],
        ["home.phoneBoxTitle", "전화 상자 제목", "text"]
      ] }
    ]
  },
  {
    id: "quote",
    title: "견적 신청 칸",
    desc: "메인 맨 아래 견적 신청 칸의 보기와 버튼 문구예요. 보기는 쉼표(,)로 구분해요.",
    groups: [
      { title: "고르는 보기", fields: [
        ["quote.spaceOptions", "공간 종류", "list"],
        ["quote.scopeItems", "부분 시공 항목", "list"],
        ["quote.whenOptions", "희망 공사 시기", "list"],
        ["quote.budgetOptions", "예산", "list"],
        ["quote.stateOptions", "현재 공간 상태", "list"],
        ["quote.calltimeOptions", "연락받기 편한 시간", "list"]
      ] },
      { title: "버튼 · 안내", fields: [
        ["quote.smsBtn", "문자 버튼", "text"],
        ["quote.emailBtn", "이메일 버튼", "text"],
        ["quote.note", "버튼 아래 안내", "lines"],
        ["quote.error", "필수 칸을 안 채웠을 때", "text"]
      ] }
    ]
  },
  {
    id: "service",
    title: "시공 분야 페이지",
    groups: [{ title: "첫 화면", fields: [["service.heroLead", "소개 문장", "long"]] }]
      .concat(SERVICE_NAMES.map(function (name, idx) {
        var i = idx + 1;
        var f = [
          ["service.s" + i + "Photo", "사진", "photo"],
          ["service.s" + i + "Title", "제목", "text"],
          ["service.s" + i + "Desc", "설명", "long"]
        ];
        if (i === 6) f.push(["service.s6Hot", "강조 항목 (진한 초록)", "list"]);
        f.push(["service.s" + i + "Chips", i === 6 ? "나머지 항목" : "항목", "list"]);
        return { title: i + ". " + name, fields: f };
      }))
      .concat([{ title: "아래 상담 상자", fields: [["service.ctaTitle", "제목", "text"], ["service.ctaDesc", "설명", "long"]] }])
  },
  {
    id: "process",
    title: "진행 과정 페이지",
    groups: [{ title: "첫 화면", fields: [["process.heroLead", "소개 문장", "long"]] }]
      .concat(steps("process", 5, true))
      .concat([{ title: "아래 상담 상자", fields: [["process.ctaTitle", "제목", "text"], ["process.ctaDesc", "설명", "long"]] }])
  },
  {
    id: "works",
    title: "시공 사례 페이지",
    desc: "사례 사진과 내용은 Wix 포트폴리오에서 올려요(위 \"시공 사례 관리\" 버튼). 여기서는 페이지 문구만 바꿔요.",
    groups: [
      { title: "사례 목록", fields: [
        ["works.heroTitle", "제목", "text"],
        ["works.heroLead", "소개 문장", "long"],
        ["cases.costHint", "비용 안내 (메인에도 같이 나와요)", "long"],
        ["works.ctaTitle", "아래 상담 상자 제목", "text"],
        ["works.ctaDesc", "아래 상담 상자 설명", "long"]
      ] },
      { title: "사례 상세 (사례를 눌렀을 때)", fields: [
        ["cases.costNote", "대략 비용 안내", "long"],
        ["cases.baTitle", "전후 비교 제목", "text"],
        ["cases.baHint", "전후 비교 안내", "text"],
        ["cases.galleryTitle", "나머지 사진 제목", "text"],
        ["cases.ctaTitle", "아래 상담 상자 제목", "text"],
        ["cases.ctaDesc", "아래 상담 상자 설명", "long"]
      ] }
    ]
  },
  {
    id: "area",
    title: "활동 지역 페이지",
    groups: [{ title: "첫 화면", fields: [["area.heroLead", "소개 문장", "long"]] }]
      .concat([1, 2, 3, 4].map(function (i) {
        return { title: "지역 카드 " + i, fields: [["area.r" + i + "Tag", "꼬리표", "text"], ["area.r" + i + "Name", "지역 이름", "text"], ["area.r" + i + "Desc", "설명", "long"]] };
      }))
      .concat([{ title: "사무실 안내", fields: [["area.note", "안내 문장", "long"]] }])
  },
  {
    id: "seo",
    title: "검색 · 공유 문구",
    desc: "네이버 검색 결과와 카톡으로 링크를 보낼 때 보이는 제목·설명이에요.",
    groups: [["home", "메인"], ["service", "시공 분야"], ["process", "진행 과정"], ["works", "시공 사례"], ["area", "활동 지역"]].map(function (p) {
      return { title: p[1], fields: [
        [p[0] + ".seoTitle", "검색 결과 제목", "text"],
        [p[0] + ".seoDesc", "검색 결과 설명", "long"],
        [p[0] + ".ogTitle", "링크 공유 제목", "text"],
        [p[0] + ".ogDesc", "링크 공유 설명", "long"]
      ] };
    })
  }
];

export var WIX_PORTFOLIO_URL = "https://manage.wix.com/dashboard/31f73887-aa0e-4e07-b6b5-f2c501e08a5d/wix-portfolio/projects";
