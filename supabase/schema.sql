-- TubeVote 데이터베이스 스키마: 영상, 투표 테이블과 점수 집계 뷰
create extension if not exists "pgcrypto";

create table videos (
  id uuid primary key default gen_random_uuid(),
  youtube_id text not null,
  url text not null,
  title text not null,
  thumbnail_url text not null,
  created_at timestamptz not null default now()
);

create table votes (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references videos(id) on delete cascade,
  voter_id text not null,
  value int not null check (value in (1, -1)),
  created_at timestamptz not null default now(),
  unique (video_id, voter_id)
);

create view video_scores as
select
  v.id,
  v.youtube_id,
  v.url,
  v.title,
  v.thumbnail_url,
  v.created_at,
  coalesce(sum(case when vt.value = 1 then 1 else 0 end), 0)::int as up_count,
  coalesce(sum(case when vt.value = -1 then 1 else 0 end), 0)::int as down_count,
  coalesce(sum(vt.value), 0)::int as score
from videos v
left join votes vt on vt.video_id = v.id
group by v.id;

-- anon 키로는 접근 불가. 서버의 service_role 키만 RLS를 우회해 접근한다.
alter table videos enable row level security;
alter table votes enable row level security;
