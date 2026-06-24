# GitHub 활동 대시보드 — 설계 문서

- **작성일:** 2026-06-24
- **작성자:** 신지환 (Jihwan Shin) + Claude Code
- **상태:** 승인됨 (구현 계획 작성 단계로 진행)

---

## 1. 목적

GitHub 공개 REST API를 활용해 특정 유저의 프로필·레포지토리·언어 통계·커밋 활동을
시각적으로 보여주는 웹 대시보드. 백엔드 없이 공개 API만으로 완성하여 Vercel에 배포한다.

**최우선 목표:** React를 *이해하면서* 배우는 것. 코드 완성보다 개념 학습이 우선이다.

## 2. 기술 스택

| 영역 | 선택 | 비고 |
|------|------|------|
| Framework | Next.js 14+ (App Router) | 한국 FE 채용 JD 최다 요구 |
| Language | TypeScript | |
| Styling | Tailwind CSS | 퍼블리셔 강점(CSS) 발휘 |
| 데이터 | GitHub 공개 REST API | 인증 없이 사용 (개발 중) |
| 차트 | **Recharts** | 컴포넌트 조립 방식 → React 학습에 적합 (Chart.js 대신 결정) |
| 배포 | Vercel | |

## 3. 아키텍처

```
[브라우저]
  검색창(유저명 입력)
      │  fetch
      ▼
[GitHub 공개 REST API]  ← 4개 엔드포인트
      │
      ▼
[화면 렌더] 프로필 · 레포목록 · 언어차트 · 커밋차트
```

- 백엔드 없음. Next.js 한 덩어리 + 외부 공개 API.
- **사용 API 엔드포인트 4개:**
  - `GET /users/{user}` — 프로필 (아바타, 이름, 팔로워 등)
  - `GET /users/{user}/repos` — 퍼블릭 레포 목록
  - `GET /repos/{owner}/{repo}/languages` — 레포별 언어 통계
  - `GET /users/{user}/events/public` — 최근 공개 활동 (커밋 활동 산출용)

## 4. 폴더 구조

```
app/
  layout.tsx        # 공통 뼈대 (다크모드 토글 위치)
  page.tsx          # 메인 페이지
components/
  SearchBar.tsx     # 검색 입력 (Client Component)
  ProfileCard.tsx   # 아바타/이름/팔로워
  RepoList.tsx      # 레포 카드 목록
  LanguageChart.tsx # 언어 비율 (Recharts)
  CommitChart.tsx   # 일별 커밋 (Recharts)
lib/
  github.ts         # API 호출 함수 모음 (UI와 분리)
types/
  github.ts         # TypeScript 타입 정의
```

**설계 원칙:** 각 파일은 한 가지 일만 한다. 데이터 가져오기(`lib/github.ts`)와
화면 그리기(`components/*`)를 분리해, UI를 안 건드리고 API만 고칠 수 있게 한다.

## 5. 데이터 흐름 (React 핵심 학습 포인트)

1. 사용자가 검색창에 입력 → `useState`로 입력값 보관
2. 검색 버튼 클릭 → `lib/github.ts`의 함수 호출 (`fetch`)
3. 응답 도착 → `useState`에 결과 저장 → 상태 변경 시 React가 화면을 자동 재렌더
4. 로딩 / 에러(없는 유저 등) 상태도 함께 관리

"입력 → 상태 → 자동 렌더"가 React의 핵심이며, 첫 슬라이스에서 직접 익힌다.

## 6. 에러 / 제약 처리

- **없는 유저(404), 네트워크 에러** → 사용자에게 친절한 메시지 표시.
- **커밋 활동 데이터 제약:** GitHub의 초록 잔디(contribution graph)는 공개 REST API로
  가져올 수 없다(GraphQL + 인증 필요). 대신 `events/public`(약 90일·최대 300개)을 한 번
  받아 **날짜별 커밋 수로 집계 → 일별 막대차트**로 표시한다.
- **Rate limit (인증 없이 시간당 60회):** 첫 슬라이스 및 개발 중에는 60회로 충분.
  **배포 직전에** Next.js 서버 라우트로 토큰을 숨겨 5000회로 올리는 작업을
  *별도 학습 단계*(서버/클라이언트 경계 학습)로 진행한다.

## 7. 빌드 순서 — 수직 슬라이스

세팅 후 "검색 → 프로필 1개 표시"를 끝까지 완성하고 **먼저 배포**한 뒤, 기능을 하나씩 추가한다.

| # | 마일스톤 | 새로 배우는 React/Next 개념 |
|---|----------|---------------------------|
| 0 | 프로젝트 세팅 | Next.js 구조, 개발 서버 |
| 1 | 검색 → 프로필 표시 **+ 배포** | `useState`, 이벤트 핸들링, fetch, 조건부 렌더 |
| 2 | 레포 목록 | 배열 `.map()` 렌더, `key`, props |
| 3 | 언어 비율 차트 | 컴포넌트 조립(Recharts), 데이터 가공 |
| 4 | 커밋 막대차트 | 데이터 변환, 컴포넌트 재사용 |
| 5 | 다크모드 + 반응형 | Tailwind, layout 설계 (CSS 강점 발휘) |
| (배포 전) | 서버 라우트 + 토큰 | Server/Client 경계, 환경변수, rate limit |

## 8. 검증 방식

- 각 마일스톤 종료 시 **실제 브라우저에서 동작 확인** (예: "octocat 검색 → 프로필 표시").
- 복잡한 데이터 가공 함수(언어 비율 계산 등)는 작은 단위 테스트를 붙일 수 있다.
- 초보 단계이므로 기본 검증은 "브라우저 육안 확인"으로 한다.

## 9. 산출물 (README 필수 항목)

완성 후 포트폴리오(https://ykgod7.github.io)에 카드로 추가한다. README에 포함:
프로젝트 설명 / 사용 기술 스택 / 기술 선택 이유 / 라이브 데모 링크 / 로컬 실행 방법.

## 10. v1 범위 밖 (YAGNI)

- 로그인/인증 기반 개인 대시보드
- 여러 유저 비교
- 데이터 캐싱/DB 저장
- 초록 잔디 그래프 (공개 API 불가)
