# 디자인그룹HK 홈페이지

Vercel에 바로 올릴 수 있는 정적 홈페이지 파일입니다. 별도 설치나 빌드가 필요 없습니다.

## 파일 구성

| 파일 | 내용 |
| --- | --- |
| index.html | 메인 |
| service.html | 시공 분야 |
| process.html | 진행 과정 |
| works.html | 시공 사례 목록 |
| project.html | 시공 사례 상세 |
| area.html | 활동 지역 |
| styles.css | 공통 디자인 |
| js/ | 시공 사례를 불러오는 코드 |

## 시공 사례는 어디서 오나요

시공 사례(사진, 제목, 설명, 분류)는 Wix 포트폴리오에 저장되어 있고, 페이지가 열릴 때 Wix에서 읽어옵니다.
사례 추가와 수정은 Wix 관리 화면(포트폴리오)에서 하면 이 홈페이지에 바로 반영됩니다. Wix 무료 상태로도 동작합니다.

- 연결 설정: `js/wix/config.js` (Wix 사이트의 공개 클라이언트 ID, 비밀번호 아님)
- 나중에 다른 백엔드로 바꾸려면 `js/cards.js`, `js/home.js`, `js/works.js`, `js/project.js`가 받는 데이터 모양만 맞추면 됩니다.

## 올리는 순서 (요약)

1. GitHub 저장소를 만들고 이 폴더 안의 파일을 모두 올립니다.
2. Vercel에서 그 저장소를 가져와(Import) 배포합니다. Framework Preset은 Other.
3. 가비아에서 도메인을 사고, Vercel 프로젝트의 Domains에 도메인을 추가합니다.
4. Vercel이 보여주는 DNS 값을 가비아 DNS 관리에 입력합니다.
