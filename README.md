# 명지초 파파싱어즈 — 창단 30주년 홈페이지 (1차 동작 시안)

서울 명지초등학교 아버지 합창단 **파파싱어즈**의 30주년(2027) 기념 홈페이지 시안입니다.
빌드 도구 없이 `index.html` 하나를 열면 바로 동작하고, **로그인 · 권한 분기 · 사진/영상 업로드 · 연도별 필터 · 관리자 기능**이 모두 실제로 움직입니다.

- 톤: 네이비 · 골드 · 아이보리, 명조 계열 제목 + 본문 고딕, PC/모바일 완전 반응형
- 데이터: 이 브라우저의 `localStorage` (데모). 서버 없이 100% 동작
- 유지비: 0원 (정적 호스팅 무료 플랜 기준)

---

## 1. 바로 열어 보기

| 방법 | 설명 |
|---|---|
| **가장 쉬움** | `index.html`을 더블클릭 (크롬·사파리·엣지 모두 동작) |
| **권장** | 폴더에서 `python3 -m http.server 8080` 실행 후 `http://localhost:8080` 접속 |

> 파일로 바로 열면 브라우저에 따라 저장이 제한되거나 유튜브 임베드가 막힙니다(오류 153). 그때는 영상이 **썸네일 + "유튜브에서 보기"** 로 표시되고, 로컬 서버나 실제 도메인에서는 임베드 플레이어로 재생됩니다. 사진 업로드·로그인·필터는 파일로 열어도 그대로 동작합니다.

---

## 2. 데모 계정과 5분 체험 순서

| 역할 | 이메일 | 비밀번호 |
|---|---|---|
| 회장(관리자) | `president@papasingers.kr` | `1234` |
| 단원 | `member@papasingers.kr` | `1234` |
| 승인 대기(예시) | `park@example.com` | `1234` |

로그인 창의 **‘회장님(관리자) 체험 로그인’ / ‘단원 체험 로그인’** 버튼을 누르면 입력 없이 바로 들어갑니다.

1. **비로그인 상태**에서 `사진·영상 아카이브` → `＋ 사진·영상 올리기` → **로그인 안내 모달**이 뜨는지 확인
2. **단원 체험 로그인** → 다시 올리기 → 사진 선택(미리보기·연도·제목·설명·공개범위) → **올리기** → 연도 칩으로 필터
3. 내가 올린 카드를 눌러 **수정 / 삭제** (다른 사람 기록은 삭제 버튼이 보이지 않음)
4. **회장님 체험 로그인** → `관리자` 메뉴 → **회원 승인 · 초대코드 발급/중지 · 게시물 삭제 · 가입 문의 확인**
5. 로그아웃 후 `초대코드로 가입` → 코드 `PAPA2027` 입력 → **승인 대기**로 저장 → 회장 계정에서 승인 → 그 계정으로 로그인

> 데모 데이터는 `관리자 → 데이터 → 데모 데이터 초기화`로 언제든 원래대로 되돌릴 수 있습니다. `JSON 내보내기`로 백업도 됩니다.

---

## 3. 권한 구조

| 기능 | 비로그인 방문자 | 단원 | 회장(관리자) |
|---|:---:|:---:|:---:|
| 30주년 소개 · 연혁 · 오시는 길 | ✅ | ✅ | ✅ |
| 아카이브 열람 (전체 공개 기록) | ✅ | ✅ | ✅ |
| 아카이브 열람 (단원 공개 기록) | 🔒 흐림 처리 + 로그인 안내 | ✅ | ✅ |
| 사진·영상 올리기 | ❌ 로그인 모달 | ✅ | ✅ |
| 내가 올린 기록 수정·삭제 | ❌ | ✅ (본인 것만) | ✅ (전체) |
| 연습 일정 전체 / 단원 공지 | ❌ (공개 공지 1건만) | ✅ | ✅ |
| 일정·공지 작성 | ❌ | ❌ | ✅ |
| 회원 승인·삭제, 권한 변경, 초대코드 | ❌ | ❌ | ✅ |
| 가입 문의 폼 제출 | ✅ | ✅ | ✅ |

---

## 4. 파일 구성

```
papa-singers-web/
├── index.html      화면 구조 (홈·30주년 소개·아카이브·단원 공간·모집·관리자)
├── style.css       디자인 토큰과 반응형 레이아웃 (1024 / 860 / 460px 분기)
├── app.js          라우팅·로그인·권한·업로드·필터·관리자 로직 + 초기 데이터
└── README.md
```

- 연도 칩(전체 / 2027 / … / 과거 추억)은 **기록이 있는 해 + 2027 + 과거 추억**으로 자동 생성됩니다. 기록이 없는 해는 칩이 생기지 않습니다.
- 외부 의존성: Google Fonts(Noto Serif KR / Noto Sans KR) 하나뿐. 인터넷이 없으면 시스템 명조·고딕으로 대체됩니다.
- 사진이 없는 기록은 브라우저에서 그려지는 **연도 엠블럼 플레이스홀더**로 표시됩니다(외부 이미지 파일 없음).

### 내용 고칠 곳

| 바꿀 내용 | 위치 |
|---|---|
| 연혁(1997~2027) | `app.js` 상단 `const TIMELINE = [...]` |
| 인사말·소개 문구 | `index.html`의 `#view-home .greeting`, `#view-about .about-copy` |
| 확인 필요 항목(지휘자·반주자·연습 시간) | `index.html`의 `.info-list` 안 `지휘 ○○○` 등 |
| 주소·전화 | `index.html` `.map-info` / `.site-footer` |
| 초기 게시물·공지·일정·초대코드 | `app.js`의 `function seed()` |
| 색·글꼴 | `style.css`의 `:root` 변수 |

### 아직 확인되지 않아 “확인 필요”로 표시한 항목

- 지휘자 / 반주자 이름, 정기 연습 요일·시간·장소, 단원 수와 파트 구성
- 2027 창단 30주년 기념 연주회 일시·장소·레퍼토리
- 제26회 음악학습발표회의 실제 개최일 (학교 공식 영상 공개일 2026.10.28 기준으로 서술)
- 회장 인사말 문장 (현재는 시안용 초안)

창단 연도는 학교 게시판 기록(2012년 「명지파파싱어즈 제1회 연주회」 본문의 “창단 15주년 기념”)으로 **1997년**이 확인됩니다. 근거 문장을 화면에도 함께 적어 두었습니다.

---

## 5. 실제 오픈 — 무료 배포 (10분)

정적 파일만 올리면 되고, 어느 쪽이든 **무료**입니다. 도메인은 무료 주소(`xxx.vercel.app`, `xxx.pages.dev`)로 충분합니다.

### Cloudflare Pages (추천: 대역폭 무제한 무료)
1. <https://dash.cloudflare.com> 로그인 → Workers & Pages → **Create → Pages → Upload assets**
2. `papa-singers-web` 폴더 안의 파일을 그대로 업로드 → Deploy
3. `https://프로젝트명.pages.dev` 주소가 나옵니다

### Vercel
```bash
npm i -g vercel
cd papa-singers-web
vercel --prod
```

### Netlify Drop
<https://app.netlify.com/drop> 에 폴더를 끌어다 놓으면 끝.

### GitHub Pages
새 저장소에 파일을 올리고 Settings → Pages → Branch `main` / root → Save.

> 폴더째 올려 경로가 `.../papa-singers-web/`가 되어도 모든 경로가 상대 경로라 그대로 동작합니다.

---

## 6. 여러 명이 실제로 쓰려면 — Supabase 무료 플랜

지금 시안은 **한 브라우저 안에서만** 저장됩니다. 단원들이 각자 폰에서 사진을 올리고 회장이 승인하려면 데이터를 서버로 옮겨야 합니다. Supabase 무료 플랜으로 Auth(로그인) + Postgres(DB) + Storage(사진)를 한 번에 붙일 수 있습니다. (무료 한도는 시점에 따라 바뀌니 가입 화면의 최신 안내를 확인하세요.)

### 6-1. 준비
1. <https://supabase.com> 가입 → **New project** (리전: `Northeast Asia (Seoul)`)
2. Project Settings → API에서 `Project URL`, `anon public key` 복사

### 6-2. 테이블 만들기 (SQL Editor에 붙여넣기)

```sql
-- 회원 프로필 (auth.users 와 1:1)
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null,
  part text,
  role text not null default 'member' check (role in ('member','admin')),
  status text not null default 'pending' check (status in ('pending','approved')),
  created_at timestamptz default now()
);

-- 초대코드
create table invites (
  code text primary key,
  label text,
  active boolean default true,
  uses int default 0
);

-- 아카이브 게시물
create table posts (
  id uuid primary key default gen_random_uuid(),
  year int not null,
  kind text not null check (kind in ('photo','video')),
  title text not null,
  description text,
  taken_on date,
  visibility text not null default 'public' check (visibility in ('public','members')),
  youtube_id text,
  photos jsonb default '[]'::jsonb,   -- Storage 공개 URL 배열
  author_id uuid references profiles(id) on delete set null,
  author_name text,
  created_at timestamptz default now()
);

-- 공지 / 일정 / 가입 문의
create table notices (
  id uuid primary key default gen_random_uuid(),
  title text not null, body text not null,
  is_public boolean default false,
  author_name text, created_at timestamptz default now()
);
create table schedules (
  id uuid primary key default gen_random_uuid(),
  title text not null, event_date date not null, event_time time,
  place text, memo text
);
create table applications (
  id uuid primary key default gen_random_uuid(),
  name text not null, grade text, phone text, email text, part text, note text,
  handled boolean default false, created_at timestamptz default now()
);

-- 행 수준 보안
alter table profiles enable row level security;
alter table posts enable row level security;
alter table notices enable row level security;
alter table schedules enable row level security;
alter table applications enable row level security;
alter table invites enable row level security;

create policy "본인 프로필 읽기" on profiles for select using (auth.uid() = id);
create policy "본인 프로필 수정" on profiles for update using (auth.uid() = id);

create policy "공개 게시물은 누구나" on posts for select
  using (visibility = 'public' or auth.uid() is not null);
create policy "승인 단원만 올리기" on posts for insert
  with check (exists (select 1 from profiles p where p.id = auth.uid() and p.status = 'approved'));
create policy "본인 글만 수정" on posts for update
  using (author_id = auth.uid());
create policy "본인·회장만 삭제" on posts for delete
  using (author_id = auth.uid() or exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "공지 열람" on notices for select
  using (is_public or auth.uid() is not null);
create policy "일정은 단원에게" on schedules for select using (auth.uid() is not null);
create policy "회장만 쓰기" on notices for insert
  with check (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "회장만 일정 추가" on schedules for insert
  with check (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "문의는 누구나" on applications for insert with check (true);
```

### 6-3. 사진 저장소
Storage → **New bucket** → 이름 `archive` → **Public bucket** 켜기(공개 사진) / 단원 전용 사진은 `archive-private`를 비공개로 두고 signed URL을 씁니다.

### 6-4. 코드에서 바꿀 지점
`app.js`는 데이터 접근이 `load()` / `save()` / `store` 세 곳으로 모여 있습니다. 이 세 곳만 Supabase 호출로 바꾸면 화면 코드는 그대로 씁니다.

```html
<!-- index.html </body> 앞 -->
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
```
```js
const sb = supabase.createClient('https://xxxx.supabase.co', 'anon-public-key');

// 예: 게시물 목록
const { data: posts } = await sb.from('posts').select('*').order('year', { ascending: false });

// 예: 사진 업로드
const { data } = await sb.storage.from('archive').upload(`${Date.now()}-${file.name}`, file);
const url = sb.storage.from('archive').getPublicUrl(data.path).data.publicUrl;
```
로그인은 `sb.auth.signInWithPassword()` 또는 아이폰에서 편한 **매직링크**(`signInWithOtp`)를 권장합니다. 회원가입 시 `profiles`에 `status: 'pending'`으로 넣고, 회장이 승인하면 `approved`로 바꾸면 지금 시안의 승인 흐름과 같아집니다.

### 6-5. 무료로 오래 쓰는 요령
- **영상은 유튜브**에 올리고 링크만 저장 (영상 파일은 저장 용량을 금방 먹습니다)
- 사진은 업로드 전 자동 축소 (지금 시안도 긴 변 1400px·JPEG 82%로 줄여 저장합니다)
- 30주년 행사처럼 트래픽이 몰리는 날은 Cloudflare Pages가 안전합니다

---

## 7. 개인정보·저작권 주의

- 아이들과 학부모가 나온 사진은 **본인(보호자) 동의**를 받은 것만 올려 주세요. 단원 공개(회원 전용) 범위를 활용하면 검색 노출을 피할 수 있습니다.
- 학교 로고·교가·공식 영상은 학교 측 사용 허락 범위를 확인해 주세요. 지금 시안의 제26회 발표회 영상은 **유튜브에 이미 공개된 학교 공식 채널 영상으로의 링크**입니다.
- 가입 문의 폼으로 받은 이름·연락처는 모집 목적에만 쓰고, 필요 없어지면 삭제해 주세요.

---

## 8. 다음 단계 제안

1. 회장님 확인 후 **확인 필요 항목 5개**(지휘자·반주자·연습 시간·단원 구성·30주년 연주회 일정) 채우기
2. 옛 사진 스캔본 10~20장을 연도별로 업로드 → 아카이브가 살아납니다
3. 30주년 준비가 본격화되면 Cloudflare Pages에 올려 단원들에게 주소 공유
4. 단원이 20명을 넘으면 Supabase 연결(6장)

문의: 명지초 파파싱어즈 회장 이승우
