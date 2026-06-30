# GitHub 활동 대시보드

> GitHub 공개 API로 특정 유저의 프로필·레포지토리·언어 통계·커밋 활동을 시각화하는 웹 대시보드

🔗 **라이브 데모:** https://portfolio-github-dashboard.vercel.app

<!-- TODO: 완성 후 대표 스크린샷 추가 (예: docs/screenshot.png) -->

---

## 📌 프로젝트 소개

GitHub 유저명을 검색하면 그 사람의 공개 활동을 한눈에 보여주는 대시보드입니다.
백엔드 없이 **GitHub 공개 REST API**만으로 동작하며, **퍼블리셔(HTML/CSS) 경력을 바탕으로
React/Next.js를 학습하며 직접 구현**한 프로젝트입니다.

## ✨ 기능

**구현 완료**
- [x] GitHub 유저명 검색 → 프로필 표시 (아바타·이름·소개·팔로워/팔로잉·레포 수)
- [x] 로딩 / 에러 상태 처리 (없는 유저, 네트워크 오류 등 친절한 메시지)

**로드맵**
- [ ] 퍼블릭 레포지토리 목록 (언어·스타 수·설명)
- [ ] 언어별 사용 비율 차트 (Recharts)
- [ ] 최근 커밋 활동 시각화
- [ ] 다크모드 + 반응형 레이아웃

## 🛠 기술 스택

| 영역 | 기술 |
|------|------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| UI | React 19 |
| Styling | Tailwind CSS v4 |
| 데이터 | GitHub 공개 REST API |
| 차트 (예정) | Recharts |
| 배포 | Vercel |

## 🤔 기술 선택 이유

- **Next.js + TypeScript** — 한국 프론트엔드 채용에서 가장 많이 요구되는 스택. App Router로 서버/클라이언트 컴포넌트 개념을 학습.
- **백엔드 없이 공개 API** — 빠르게 완성·배포할 수 있고, 데이터 페칭·비동기·에러 처리에 집중 가능.
- **Tailwind CSS** — 퍼블리셔로서의 CSS 강점을 빠르게 UI로 옮기기 위해 선택.
- **Recharts (예정)** — 차트를 컴포넌트 조립 방식으로 다뤄 React 학습에 적합.

> 💡 이 프로젝트는 마크업·CSS 전문(퍼블리셔)에서 프론트엔드 개발자로 전환하며,
> 강점인 UI 구현력을 살리고 React 핵심 개념을 직접 익히는 데 목적을 두었습니다.

## 🚀 로컬 실행 방법

```bash
# 1. 저장소 클론
git clone https://github.com/ykgod7/portfolio-github-dashboard.git
cd portfolio-github-dashboard

# 2. 의존성 설치
npm install

# 3. 개발 서버 실행
npm run dev
```

실행 후 브라우저에서 [http://localhost:3000](http://localhost:3000) 접속.

> ℹ️ 인증 없는 GitHub 공개 API는 시간당 60회로 제한됩니다. 많은 호출이 필요해지면
> 서버 라우트 + 토큰으로 5000회까지 상향할 예정입니다.

## 📁 프로젝트 구조

```
app/         # 페이지 (메인 페이지, 레이아웃)
components/  # UI 컴포넌트 (SearchBar, ProfileCard)
lib/         # API 호출 함수 (UI와 분리)
types/       # TypeScript 타입 정의 (공용 도메인 타입)
```

데이터 가져오기(`lib/`)와 화면 그리기(`components/`)를 분리해, UI를 건드리지 않고 API만 수정할 수 있도록 설계했습니다.

## 📝 학습 포인트

- `useState` 기반 상태 관리와 "상태 변경 → 자동 재렌더" 흐름
- controlled component (입력값을 React 상태가 단일 진실원으로 관리)
- Server Component vs Client Component 경계 (`"use client"`)
- `fetch`의 에러 처리 (404/500은 throw되지 않아 `res.ok`를 직접 검사)
- 관심사 분리 / 의존성 방향을 고려한 폴더 설계
