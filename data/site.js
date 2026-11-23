/* =========================================================
   사이트 공통 정보 (이름, 연락처, About 내용)
   여기만 고치면 About / Contact 페이지에 반영됩니다.
   비어 있는 항목(rows: [])은 화면에 나타나지 않아요.
========================================================= */
window.SITE = {
  name: "Junseo Choi",
  location: "Based on Seoul, South Korea",
  email: "your@email.com",
  links: [
    ["Instagram", "#"],
    ["LinkedIn", "#"],
    ["Behance", "#"]
  ],
  about: {
    photo: "assets/profile.jpg",
    edu: "BFA in Industrial Design, Konkuk University",
    bio: [
      "I am an industrial and product designer based in Seoul, Korea.",
      "I discover hidden insights and trends across IT, technology, and user behavior,",
      "and propose new perspectives through meaningful product experiences and storytelling.",
      "My work bridges digital and physical experiences, blending function with aesthetics."
    ],
    /* [기간, 내용] 형식으로 한 줄씩 추가하세요. 예) ["2024 – Present", "Company, Role"] */
    sections: [
      { title: "Education",  rows: [["", "Konkuk University, BFA in Industrial Design"]] },
      { title: "Experience", rows: [] },
      { title: "Awards",     rows: [] },
      { title: "Exhibition", rows: [] }
    ]
  }
};
