# 디자인그룹HK 홈페이지

## 글·사진 바꾸기 (코딩 없이)
- 홈페이지 주소 뒤에 `/admin` 을 붙여 들어가요. 예: `https://○○.vercel.app/admin`
- 비밀번호로 로그인 → 칸을 고치거나 사진을 올리고 **저장하기** → 1~2분 뒤 홈페이지에 반영돼요.
- 시공 사례(사진·내용)는 Wix 포트폴리오에서 올려요. 관리자 페이지 위 "시공 사례 관리" 버튼.

## 처음 한 번만 하는 설정 (Vercel → Settings → Environment Variables)
- `ADMIN_PASSWORD` : 관리자 비밀번호
- `GITHUB_TOKEN` : GitHub 토큰 (designgrouphk-site 저장소, Contents 읽기·쓰기 권한)

## 파일 구성
- `index.html` 등 페이지 파일: 홈페이지 틀. `{{...}}` 자리에 `content/site.json` 의 글이 들어가요.
- `content/site.json`: 홈페이지의 모든 글과 사진 주소 (관리자 페이지가 저장하는 파일)
- `build.mjs`: 배포할 때 틀 + 글을 합쳐 `dist/` 를 만들어요 (`vercel.json` 이 자동 실행)
- `admin/`: 관리자 페이지, `api/` + `lib/`: 로그인·저장 기능 (Vercel 함수)
- `images/uploads/`: 관리자 페이지에서 올린 사진
- `js/`: 시공 사례(Wix 포트폴리오)·견적 신청 칸 동작
