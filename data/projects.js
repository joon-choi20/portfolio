/* =========================================================
   프로젝트 목록
   - 홈의 Works 그리드는 이 목록의 순서대로 표시됩니다.
   - 새 프로젝트는 마지막 WIP 항목의 title, year, cover, link를 채우세요.
   - 상세 페이지에서 .detail-gallery 안에 이미지를 넣으면 대표 이미지와 함께 슬라이더에 자동으로 반영됩니다.
   - 상세 이미지에 width와 height를 지정하면 로딩 전부터 원본 비율을 유지합니다.
   - category : Object / Graphic / Photography 등.
   - client   : "Personal" 또는 의뢰처 이름. 비워두면 표시하지 않아요.
   - link     : 상세 페이지 경로. cover 또는 link가 비어 있으면 회색 카드로 표시합니다.
   - cover    : 목록에 보이는 대표 이미지
========================================================= */
window.PROJECTS = [
  {
    title: "Twin",
    category: "Object",
    client: "",
    type: "Wall-mounted power strip",
    year: "2024",
    desc: "A wall-mounted power strip that looks like a geometric graphic. It stands upright, wraps excess cables neatly, and mounts on walls, desks, or partitions.",
    cover: "assets/project1.jpg",
    link: "projects/twin/"
  },
  {
    title: "Preseter",
    category: "Object",
    client: "",
    type: "Real-time interface for photography editing",
    year: "2024",
    desc: "A physical device that brings the app's real-time settings interface to the camera. Exposure, luminance, and contrast are controlled by knob sliders, and presets are saved and recalled with a wheel.",
    cover: "assets/project3.jpg",
    link: "projects/pre/"
  },
  {
    title: "Bloom",
    category: "Object",
    client: "",
    type: "Cat tower that grows with the cat",
    year: "2023",
    desc: "",   /* Bloom 설명을 입력하세요 */
    cover: "assets/project2.jpg",
    link: "projects/bloom/"
  },
  {
    title: "UR Stool Series",
    category: "Object / Strategy",
    client: "",
    type: "Upcycling & recycling plastic brand strategy",
    year: "2023",
    desc: "An upcycling stool brand that restores broken resource circulation by combining accessible, standard-design furniture with participatory recycling experiences.",
    cover: "assets/project4.jpg",
    link: "projects/ur2/"
  },
  { title: "WIP", year: "", cover: "", link: "" }
];
