# TubeVote 설계 문서

작성일: 2026-06-29

## 1. 개요

TubeVote는 사용자들이 유튜브 영상을 게시판에 등록하고, 각 영상을 추천/비추천으로 투표하는 웹앱이다. 메인 화면은 썸네일(왼쪽) + 제목/링크로 구성된 랭킹 게시판이며, 순점수(추천 − 비추천)가 높은 순으로 정렬된다.

### 핵심 결정 사항
- **등록**: 누구나 유튜브 링크를 붙여넣어 등록하는 사용자 제출형. 중복 등록 허용(같은 영상이 여러 줄로 보일 수 있음).
- **투표**: 로그인 없이 누구나 투표. 브라우저 기준 1인 1표(익명 UUID). 한 번 투표하면 변경·취소 불가.
- **정렬**: 순점수(추천 − 비추천) 높은 순, 동점 시 최신순. 페이지당 10개, 페이지네이션.
- **메타데이터**: YouTube oEmbed로 제목·썸네일 자동 수집(API 키 불필요).
- **스택**: Next.js(App Router) + Supabase(PostgreSQL). 실시간 갱신 없음(새로고침 시 갱신).
- **렌더링**: 게시판 목록은 서버 컴포넌트 SSR, 등록·투표는 Server Action.

## 2. 아키텍처 & 데이터 흐름

```
[브라우저]
  ├─ 게시판 페이지 (서버 컴포넌트, SSR)
  │     └─ Supabase 조회 → 순점수순 정렬 → 10개씩 페이지네이션
  ├─ 등록 폼 (클라이언트, 모달) ──Server Action──▶ oEmbed로 제목·썸네일 조회 → DB insert
  └─ 투표 버튼 (클라이언트) ──Server Action──▶ DB에 vote 기록 + 집계
                              └─ 낙관적 UI로 숫자 즉시 반영
```

- **렌더링**: 게시판 목록은 서버 컴포넌트에서 SSR → 항상 최신 랭킹. 페이지 이동(`?page=2`)도 서버에서 처리.
- **쓰기 작업**(등록·투표): 전부 Server Action. Supabase service 키는 서버에만 둔다.
- **중복 투표 방지**: 브라우저에 익명 ID(`localStorage`의 UUID)를 만들어 투표 시 함께 전송. DB에서 (영상, 브라우저ID) 조합으로 1표 제한.
- **oEmbed**: 등록 시 서버에서 `https://www.youtube.com/oembed?url=...&format=json` 호출해 제목·썸네일 URL 확보.

## 3. 데이터 모델 (Supabase / PostgreSQL)

### videos
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | uuid | PK, 기본값 `gen_random_uuid()` |
| youtube_id | text | 유튜브 영상 ID (예: `dQw4w9WgXcQ`) |
| url | text | 원본 링크 |
| title | text | oEmbed로 가져온 제목 |
| thumbnail_url | text | oEmbed로 가져온 썸네일 |
| created_at | timestamptz | 기본값 `now()` |

> 중복 등록을 허용하므로 `youtube_id`에 UNIQUE 제약을 걸지 않는다.

### votes
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | uuid | PK |
| video_id | uuid | FK → `videos.id` (on delete cascade) |
| voter_id | text | 브라우저 익명 UUID (localStorage) |
| value | int | +1(추천) 또는 −1(비추천) |
| created_at | timestamptz | 기본값 `now()` |

> `UNIQUE(video_id, voter_id)` — 영상당 한 브라우저 1표. insert 전용(변경·취소 없음).

### 집계 뷰: video_scores
영상별 점수를 노출하는 뷰로 매 조회 시 집계 부담을 줄인다.
- `video_id`, `up_count`(value=+1 개수), `down_count`(value=−1 개수), `score`(SUM(value))
- 정렬 쿼리: `ORDER BY score DESC, created_at DESC`

## 4. 화면 & 컴포넌트

화면은 메인 한 페이지.

```
┌─────────────────────────────────────────────┐
│  TubeVote                      [+ 영상 등록]   │
├─────────────────────────────────────────────┤
│ [썸네일] 제목 텍스트              ▲ 12         │  ← 1줄
│          youtube.com/watch...    ▼ 3          │
│                                  순점수 9      │
├─────────────────────────────────────────────┤
│ ... (총 10줄)                                  │
├─────────────────────────────────────────────┤
│         ◀ 이전   1 2 3 ...   다음 ▶            │
└─────────────────────────────────────────────┘
```

- **`BoardPage`** (서버 컴포넌트): `?page` 읽어 Supabase 조회, 목록 렌더.
- **`VideoRow`** (서버): 썸네일(왼쪽) + 제목/링크 + 점수 표시. 한 줄 단위.
- **`VoteButtons`** (클라이언트): ▲▼ 버튼, 낙관적 UI, Server Action 호출. `voter_id`는 클라이언트에서 주입.
- **`SubmitForm`** (클라이언트, 모달): 링크 입력 → Server Action.
- **Server Actions**: `submitVideo(url)`, `castVote(videoId, value, voterId)`.

스타일: Tailwind CSS로 가벼운 목록 UI. 모바일에서도 한 줄 레이아웃 유지(썸네일 작게).

## 5. 에러 처리

- **잘못된 유튜브 링크**: URL에서 영상 ID 추출 실패하거나 oEmbed가 404면 모달에 "유효한 유튜브 링크가 아닙니다" 표시, 등록 안 함.
- **oEmbed 호출 실패(네트워크/비공개 영상)**: 사용자에게 실패 안내, 재시도 가능.
- **중복 투표**: `UNIQUE` 위반 시 조용히 무시하고 "이미 투표한 영상입니다" 토스트. 낙관적 UI는 롤백.
- **빈 게시판**: 영상이 없으면 "첫 영상을 등록해보세요" 안내.
- **범위 밖 페이지**: `?page`가 너무 크면 빈 목록 + 마지막 페이지로 안내.

## 6. 테스트 (TDD 지향)

- **유틸 단위 테스트**: 유튜브 URL → 영상 ID 추출 함수 (`watch?v=`, `youtu.be/`, `shorts/` 등 다양한 형식).
- **Server Action 테스트**: `submitVideo`(정상/잘못된 링크/oEmbed 실패), `castVote`(정상/중복).
- **정렬·페이지네이션 로직**: 순점수순 정렬, 페이지 경계.
- **통합**: 등록 → 목록 표시 → 투표 → 점수 갱신 흐름 (Supabase 테스트 환경 또는 모킹).
- **프레임워크**: Vitest + React Testing Library.

## 7. 범위 밖 (YAGNI)

- 로그인/회원 기능
- 영상 삭제·신고·모더레이션
- 댓글, 카테고리, 검색
- 실시간 투표 반영
- 투표 변경·취소
