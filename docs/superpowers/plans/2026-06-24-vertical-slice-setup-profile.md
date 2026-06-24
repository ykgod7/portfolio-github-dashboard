# 수직 슬라이스: 세팅 + 검색→프로필→배포 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **단, 이 프로젝트는 학습용이다.** 작업자(신지환)가 React를 *직접 작성하며* 배우는 것이 목표다. 실행 시: **개념 설명 → 본인이 작성 시도 → 막히면 힌트 → 요청 시 전체 코드** 순서로 진행한다. 아래 코드 블록은 "정답 참고용"이며, 먼저 보여주지 말 것.

**Goal:** GitHub 유저명을 검색하면 그 사람의 프로필(아바타·이름·팔로워 등)을 보여주는, Vercel에 배포된 Next.js 앱을 만든다.

**Architecture:** Next.js(App Router) 단일 앱. 브라우저에서 직접 GitHub 공개 REST API를 호출해 상태(`useState`)에 담고 화면을 렌더한다. 백엔드 없음. 데이터 호출(`lib/`)과 화면(`components/`)을 분리한다.

**Tech Stack:** Next.js 14+, TypeScript, Tailwind CSS, GitHub 공개 REST API, Vercel.

## Global Constraints

- Next.js 14+ **App Router** 사용 (Pages Router 아님).
- 언어: **TypeScript**. 스타일: **Tailwind CSS**.
- `src/` 디렉토리 미사용 — `app/`, `components/`, `lib/`, `types/`를 **프로젝트 루트**에 둔다.
- import 별칭: `@/*` (예: `@/lib/github`).
- 백엔드/DB 없음. 인증 없는 공개 REST API만 사용 (이 슬라이스 범위에선 rate limit 60회/시간로 충분).
- 검증 기본은 **브라우저 육안 확인**. 단위 테스트는 이후 마일스톤(순수 함수)에서 도입.
- 환경: Windows, 패키지 매니저 **npm**, 쉘은 PowerShell.
- 코드 주석·설명은 한국어. 초보자 관점에서 새 개념은 한 줄 설명 후 진행.

---

## 파일 구조 (이 슬라이스에서 만지는 파일)

```
app/
  page.tsx          # 메인 페이지 (Client Component). 상태 보관 + 조립
  layout.tsx        # create-next-app 기본 유지 (건드리지 않음)
components/
  SearchBar.tsx     # 검색 입력 (props로 값/콜백 받는 controlled input)
  ProfileCard.tsx   # 프로필 카드 (props로 user 받아 렌더)
lib/
  github.ts         # getUser(): GitHub API 호출 함수
types/
  github.ts         # GitHubUser 타입 정의
```

---

## Milestone 0 — 프로젝트 세팅

### Task 0.1: Next.js 스캐폴딩 + 개발 서버 확인 + 첫 커밋

**Files:**
- Create: 프로젝트 전체 (create-next-app이 생성)
- 주의: 현재 폴더에 `CLAUDE.md`, `docs/`가 이미 있음

**개념 (한 줄):** `create-next-app`은 Next.js 프로젝트의 표준 뼈대(폴더·설정·예제 페이지)를 한 번에 만들어 주는 공식 도구다.

- [ ] **Step 1: 충돌 파일 잠시 피신**
`create-next-app`은 거의 빈 폴더에서만 동작한다. `docs/`는 허용되지만 `CLAUDE.md`는 충돌하므로 잠시 상위로 옮긴다.
```powershell
Move-Item .\CLAUDE.md ..\_CLAUDE_backup.md
```

- [ ] **Step 2: 스캐폴딩 실행 (비대화형 플래그)**
플래그를 모두 주면 질문 없이 진행된다. 각 플래그 = 우리가 brainstorming에서 정한 선택.
```powershell
npx create-next-app@latest . --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm --no-turbopack
```
> 만약 Turbopack 등 추가 질문이 뜨면 기본값(No/Enter)으로 진행. `--ts`=TypeScript, `--tailwind`=Tailwind, `--app`=App Router, `--no-src-dir`=src 폴더 안 씀, `--import-alias "@/*"`=`@/`로 루트 참조.

- [ ] **Step 3: 피신시킨 파일 복귀**
```powershell
Move-Item ..\_CLAUDE_backup.md .\CLAUDE.md
```

- [ ] **Step 4: 개발 서버 실행 → 브라우저 확인**
```powershell
npm run dev
```
브라우저에서 `http://localhost:3000` 열기 → Next.js 기본 환영 페이지가 보이면 성공. 확인 후 터미널에서 `Ctrl+C`로 종료.
**개념:** `npm run dev`는 코드를 고치면 화면이 자동 갱신(Hot Reload)되는 개발 서버다.

- [ ] **Step 5: 첫 커밋**
`create-next-app`이 git 저장소를 자동 초기화하고 초기 커밋까지 만든다. 우리가 되돌린 `CLAUDE.md`와 `docs/`만 추가로 커밋한다.
```powershell
git add CLAUDE.md docs
git commit -m "docs: add project CLAUDE.md and design/plan docs"
```
검증: `git log --oneline` → 커밋 2개 이상(create-next-app 초기 커밋 + 우리 커밋) 보이면 성공.

---

### Task 0.2: 기본 보일러플레이트 정리 + 빈 화면 만들기

**Files:**
- Modify: `app/page.tsx` (예제 내용을 우리 시작점으로 교체)

**개념 (한 줄):** `page.tsx`가 한 페이지의 화면을 그리는 React 컴포넌트다. 함수가 JSX(HTML처럼 생긴 것)를 `return`하면 그게 화면이 된다.

- [ ] **Step 1: `app/page.tsx`를 최소 시작점으로 교체**
기본 예제 마크업을 지우고 우리 제목만 남긴다. (직접 작성 시도 → 막히면 아래 참고)
```tsx
export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <h1 className="text-2xl font-bold">GitHub 활동 대시보드</h1>
    </main>
  );
}
```
**개념:** `className`은 HTML의 `class`다(React에선 `class`가 예약어라 `className`). 값들은 Tailwind 유틸 클래스다.

- [ ] **Step 2: 브라우저 확인**
`npm run dev` 실행 후 `http://localhost:3000` → 흰 화면에 "GitHub 활동 대시보드" 제목만 보이면 성공.

- [ ] **Step 3: 커밋**
```powershell
git add app/page.tsx
git commit -m "chore: reset home page to minimal starting point"
```

---

## Milestone 1 — 검색 → 프로필 표시 + 배포

> 이 마일스톤이 끝나면 "유저명 검색 → 프로필 표시"가 동작하고 Vercel에 배포된다.

### Task 1.1: GitHubUser 타입 정의

**Files:**
- Create: `types/github.ts`

**Interfaces:**
- Produces: `GitHubUser` 인터페이스 (Task 1.2, 1.4, 1.5가 사용)

**개념 (한 줄):** TypeScript의 `interface`는 "이 데이터엔 이런 필드가 있다"를 미리 약속하는 것. 오타·잘못된 필드 접근을 에디터가 미리 잡아준다.

- [ ] **Step 1: 우리가 쓸 필드만 추려서 타입 작성**
GitHub `/users/{u}` 응답은 필드가 매우 많지만, **우리가 화면에 쓸 것만** 정의한다(YAGNI).
```ts
// GitHub /users/{username} 응답 중 우리가 쓰는 필드만
export interface GitHubUser {
  login: string;          // 유저명 (예: "octocat")
  name: string | null;    // 표시 이름 (없을 수 있음)
  avatar_url: string;     // 프로필 이미지 URL
  bio: string | null;     // 자기소개
  followers: number;      // 팔로워 수
  following: number;      // 팔로잉 수
  public_repos: number;   // 공개 레포 수
  html_url: string;       // GitHub 프로필 페이지 링크
}
```
**개념:** `string | null`은 "문자열이거나 null"이라는 뜻(유니온 타입). GitHub에서 이름·소개는 비어 있을 수 있어서 명시한다.

- [ ] **Step 2: 커밋**
```powershell
git add types/github.ts
git commit -m "feat: add GitHubUser type"
```

---

### Task 1.2: API 호출 함수 getUser()

**Files:**
- Create: `lib/github.ts`

**Interfaces:**
- Consumes: `GitHubUser` (`@/types/github`)
- Produces: `getUser(username: string): Promise<GitHubUser>` — 없는 유저면 Error를 throw

**개념 (한 줄):** `fetch`는 네트워크로 데이터를 가져오는 브라우저 내장 함수. 시간이 걸리므로 `async/await`로 "결과가 올 때까지 기다렸다가" 다음 줄로 간다.

- [ ] **Step 1: getUser 작성**
UI(화면)와 분리해서 "데이터 가져오기"만 담당하는 함수. (직접 시도 → 막히면 참고)
```ts
import { GitHubUser } from "@/types/github";

export async function getUser(username: string): Promise<GitHubUser> {
  const res = await fetch(`https://api.github.com/users/${username}`);

  if (res.status === 404) {
    throw new Error("그런 유저를 찾을 수 없어요.");
  }
  if (!res.ok) {
    throw new Error("GitHub에서 데이터를 가져오지 못했어요.");
  }

  return res.json();
}
```
**개념:** `res.ok`는 응답이 정상(200번대)인지 여부. `res.status === 404`는 "없는 유저". 에러를 `throw`하면 호출한 쪽(page.tsx)에서 `catch`로 받아 화면에 메시지를 띄울 수 있다.

- [ ] **Step 2: 커밋**
```powershell
git add lib/github.ts
git commit -m "feat: add getUser API function"
```

---

### Task 1.3: SearchBar 컴포넌트

**Files:**
- Create: `components/SearchBar.tsx`

**Interfaces:**
- Produces: `SearchBar` 컴포넌트. props:
  - `value: string`
  - `onChange: (value: string) => void`
  - `onSearch: () => void`

**개념 (한 줄):** 컴포넌트는 "props(부모가 넘겨주는 입력)를 받아 화면 조각을 돌려주는 함수". 입력창의 값과 변경 처리를 부모가 쥐고 있는 방식을 **controlled component**라 한다(React의 기본 패턴, 면접 단골).

- [ ] **Step 1: SearchBar 작성**
이 컴포넌트는 상태를 직접 갖지 않고, 부모(page.tsx)가 준 `value`를 보여주고 입력이 바뀌면 `onChange`로 알린다.
```tsx
interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
}

export default function SearchBar({ value, onChange, onSearch }: SearchBarProps) {
  return (
    <div className="flex gap-2">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onSearch();
        }}
        placeholder="GitHub 유저명 (예: octocat)"
        className="border rounded px-3 py-2 flex-1"
      />
      <button
        onClick={onSearch}
        className="bg-black text-white rounded px-4 py-2"
      >
        검색
      </button>
    </div>
  );
}
```
**개념:** `onChange`에서 `e.target.value`가 사용자가 친 글자. 그걸 부모에게 그대로 전달한다. `Enter` 키로도 검색되게 `onKeyDown`을 달았다.

- [ ] **Step 2: 커밋**
```powershell
git add components/SearchBar.tsx
git commit -m "feat: add SearchBar component"
```

---

### Task 1.4: ProfileCard 컴포넌트

**Files:**
- Create: `components/ProfileCard.tsx`

**Interfaces:**
- Consumes: `GitHubUser` (`@/types/github`)
- Produces: `ProfileCard` 컴포넌트. props: `user: GitHubUser`

**개념 (한 줄):** 받은 `user` 데이터를 JSX로 그리는 "표현 전용" 컴포넌트. 데이터 흐름이 한 방향(부모 → 자식)인 게 React의 핵심.

- [ ] **Step 1: ProfileCard 작성**
```tsx
import { GitHubUser } from "@/types/github";

interface ProfileCardProps {
  user: GitHubUser;
}

export default function ProfileCard({ user }: ProfileCardProps) {
  return (
    <div className="border rounded-lg p-6 flex gap-6 items-center max-w-md">
      <img
        src={user.avatar_url}
        alt={user.login}
        className="w-24 h-24 rounded-full"
      />
      <div>
        <h2 className="text-xl font-bold">{user.name ?? user.login}</h2>
        <p className="text-gray-500">@{user.login}</p>
        {user.bio && <p className="mt-2">{user.bio}</p>}
        <div className="flex gap-4 mt-3 text-sm">
          <span>팔로워 {user.followers}</span>
          <span>팔로잉 {user.following}</span>
          <span>레포 {user.public_repos}</span>
        </div>
      </div>
    </div>
  );
}
```
**개념:** `{user.name ?? user.login}` — 이름이 `null`이면 대신 `login`을 쓴다(`??` = null 병합). `{user.bio && <p>...}` — bio가 있을 때만 그 `<p>`를 렌더(조건부 렌더링). `{}` 안에는 JS 값을 넣을 수 있다.

- [ ] **Step 2: 커밋**
```powershell
git add components/ProfileCard.tsx
git commit -m "feat: add ProfileCard component"
```

---

### Task 1.5: page.tsx에서 전체 연결 (상태·로딩·에러) + 브라우저 검증

**Files:**
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `getUser` (`@/lib/github`), `SearchBar`, `ProfileCard`, `GitHubUser`

**개념 (한 줄):** 여기가 React의 심장. `useState`로 4개 상태(입력값·유저데이터·로딩·에러)를 들고, 검색하면 `getUser`를 불러 상태를 바꾼다. **상태가 바뀌면 React가 화면을 자동으로 다시 그린다.**

- [ ] **Step 1: page.tsx를 Client Component로 전환하고 상태 연결**
파일 맨 위 `"use client"`는 "이 컴포넌트는 브라우저에서 동작(상태·이벤트 사용)"이라는 선언. (Next.js App Router의 핵심 개념 — 기본은 서버 컴포넌트라 상태를 못 쓴다.)
```tsx
"use client";

import { useState } from "react";
import { getUser } from "@/lib/github";
import { GitHubUser } from "@/types/github";
import SearchBar from "@/components/SearchBar";
import ProfileCard from "@/components/ProfileCard";

export default function Home() {
  const [username, setUsername] = useState("");   // 입력창 값
  const [user, setUser] = useState<GitHubUser | null>(null); // 검색 결과
  const [loading, setLoading] = useState(false);  // 불러오는 중?
  const [error, setError] = useState("");         // 에러 메시지

  async function handleSearch() {
    if (!username.trim()) return; // 빈 입력 무시

    setLoading(true);
    setError("");
    setUser(null);

    try {
      const data = await getUser(username.trim());
      setUser(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "알 수 없는 오류");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">GitHub 활동 대시보드</h1>

      <SearchBar value={username} onChange={setUsername} onSearch={handleSearch} />

      <div className="mt-6">
        {loading && <p>불러오는 중...</p>}
        {error && <p className="text-red-500">{error}</p>}
        {user && <ProfileCard user={user} />}
      </div>
    </main>
  );
}
```
**개념:**
- `const [x, setX] = useState(초기값)` — `x`는 현재 값, `setX(새값)`로 바꾸면 재렌더. 이 한 줄이 React에서 가장 많이 쓰는 패턴.
- `useState<GitHubUser | null>(null)` — 처음엔 결과가 없으니 `null`, 검색 성공하면 `GitHubUser`.
- `try/catch/finally` — 성공하면 `setUser`, 실패하면 `setError`, 어느 쪽이든 마지막에 `setLoading(false)`.
- 맨 아래 `{loading && ...}` 3줄이 **조건부 렌더링**: 로딩이면 로딩 문구, 에러면 빨간 메시지, 유저 있으면 카드.

- [ ] **Step 2: 브라우저 검증 (성공 케이스)**
`npm run dev` → `http://localhost:3000` → `octocat` 입력 후 검색 → octocat 아바타·이름·팔로워가 나오면 성공.

- [ ] **Step 3: 브라우저 검증 (에러 케이스)**
존재하지 않을 유저명(예: `thisuserdoesnotexist99999`) 검색 → 빨간 "그런 유저를 찾을 수 없어요." 메시지가 뜨면 성공. (에러 처리 동작 확인)

- [ ] **Step 4: 커밋**
```powershell
git add app/page.tsx
git commit -m "feat: wire up search to profile display with loading/error states"
```

---

### Task 1.6: Vercel 배포

**Files:** 없음 (배포 작업)

**개념 (한 줄):** Vercel은 GitHub 저장소를 연결하면 push할 때마다 자동으로 빌드·배포해 주는 호스팅 서비스. Next.js를 만든 회사라 설정이 거의 0이다.

> ⚠️ 이 태스크는 **공개 GitHub 저장소 생성 + 외부 배포**라는 되돌리기 어려운/외부 작업을 포함한다. 실행 전 사용자에게 확인받고 진행한다.

- [ ] **Step 1: GitHub에 저장소 만들고 push**
GitHub에서 새 저장소(예: `github-dashboard`)를 만든 뒤, 로컬과 연결해 push한다. (`<주소>`는 생성된 저장소 주소로 교체)
```powershell
git remote add origin https://github.com/ykgod7/github-dashboard.git
git branch -M main
git push -u origin main
```

- [ ] **Step 2: Vercel에서 Import**
[vercel.com](https://vercel.com) 로그인(GitHub 계정) → "Add New… → Project" → 방금 저장소 Import → 설정 그대로 **Deploy** 클릭. (Next.js를 자동 인식하므로 빌드 설정 손댈 것 없음.)

- [ ] **Step 3: 라이브 URL 확인**
배포 완료 후 받은 `https://...vercel.app` 주소를 열어 `octocat` 검색이 동작하면 성공. 🎉 첫 배포 완료.

- [ ] **Step 4: README 시작 + 데모 링크 기록**
스펙 9번대로 README에 프로젝트 설명·스택·기술 선택 이유·데모 링크·로컬 실행법을 적기 시작(이후 마일스톤마다 갱신). 데모 URL을 README 상단에 기록하고 커밋.

---

## Self-Review (작성자 점검)

- **스펙 커버리지:** 이 계획은 스펙 §7 마일스톤 0·1을 구현한다. 레포목록(§7 #2)·언어차트(#3)·커밋차트(#4)·다크모드(#5)·서버라우트는 *의도적으로* 범위 밖 — 각각 후속 계획에서 다룬다.
- **플레이스홀더 스캔:** "TBD/나중에" 없음. 모든 코드 단계에 실제 코드 포함. (Vercel `<주소>`는 사용자별 값이라 실행 시 확정.)
- **타입 일관성:** `GitHubUser`(1.1) → `getUser` 반환(1.2) → `ProfileCard` props(1.4) → `page.tsx` 상태(1.5)에서 동일하게 사용. `getUser(username): Promise<GitHubUser>` 시그니처가 1.2 정의와 1.5 호출에서 일치.
```
