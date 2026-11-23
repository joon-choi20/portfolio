적용 방법
1. 이 폴더의 파일을 저장소에 같은 경로로 덮어쓰기
   index.html, about.html, contact.html, style.css, tune.js
   data/ (새 폴더), js/ (새 폴더), projects/*/index.html
2. 삭제: projects/twin|bloom|pre|ur2/style.css  (루트 style.css 하나만 사용)
3. 커밋 후 푸시

내용 고치는 곳
- data/projects.js : 프로젝트 목록 (제목, 분류, 연도, 설명, 대표 이미지, 상세 링크)
                     새 프로젝트는 항목을 복사해 추가
- data/site.js     : 이름, 이메일, SNS 링크, About 소개/학력/경력/수상/전시
                     비어 있는 섹션은 화면에 나타나지 않음

디자인 조정
- 주소 뒤에 ?tune 을 붙이면 슬라이더 패널이 나타남 (T 키로 접기, ?tune=off 로 끄기)
- [CSS 복사] → style.css 맨 위 :root 안의 같은 이름 줄과 교체
