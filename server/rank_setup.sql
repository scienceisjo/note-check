-- Handy Note(옛 이름 쌤 노트 채점) · 스피드 OX퀴즈 이번 주 랭킹
-- 하는 법: Supabase 대시보드 → SQL Editor → 이 파일 전체를 붙여 넣고 Run. 여러 번 돌려도 된다.
-- 돌린 뒤에는 따로 할 일이 없다. 화면이 서버를 찾으면 랭킹 칸이 저절로 나타난다.
--
-- 담는 것: 범위(board) · 그 주 월요일(week) · 기기 번호(device, 화면이 만든 무작위 값) · 별명 번호 3개 · 점수.
-- 이름·학번·글자로 친 별명은 받지 않는다. 별명은 아래 낱말 목록에서 번호로만 고른다.
-- 표는 밖에서 직접 읽거나 쓸 수 없고, 아래 함수 두 개로만 드나든다.

create table if not exists public.nc_scores (
  board      text        not null,
  week       date        not null,
  device     uuid        not null,
  a          smallint    not null,
  n          smallint    not null,
  num        smallint    not null,
  score      smallint    not null,
  combo      smallint    not null default 0,
  updated_at timestamptz not null default now(),
  primary key (board, week, device)
);
create index if not exists nc_scores_week on public.nc_scores (week);
alter table public.nc_scores enable row level security;
revoke all on public.nc_scores from public, anon, authenticated;

-- 별명: 번호 → 낱말. src/app.html 의 ADJ · NOUN 과 순서까지 같아야 한다(build.py 가 대조한다).
create or replace function public.nc_nick(p_a int, p_n int, p_num int) returns text
language sql immutable set search_path = public as $$
  select (array['빠른','조용한','용감한','졸린','배고픈','꼼꼼한','느긋한','반짝이는','씩씩한','엉뚱한','차분한','든든한','수줍은','신난','똑똑한','날쌘','포근한','당찬','말랑한','튼튼한'])[p_a + 1]
      || ' ' ||
         (array['전자','원자핵','전구','건전지','나침반','자석','코일','전동기','스피커','번개','혜성','성운','성단','은하','북극성','리겔','시리우스','망원경','탐사차','누리호'])[p_n + 1]
      || ' ' || p_num::text
$$;

-- 이번 주(한국 시각 월요일 0시부터)
create or replace function public.nc_week() returns date
language sql stable set search_path = public as $$
  select date_trunc('week', (now() at time zone 'utc') + interval '9 hours')::date
$$;

-- 랭킹 읽기: 이번 주 위에서 10명 + 내 순위. 기기 번호는 돌려주지 않는다.
create or replace function public.nc_board(p_board text, p_device uuid) returns json
language sql stable security definer set search_path = public as $$
  with r as (
    select s.device, public.nc_nick(s.a, s.n, s.num) as nick, s.score,
           row_number() over (order by s.score desc, s.combo desc, s.updated_at asc, s.device) as rk
    from public.nc_scores s
    where s.board = p_board and s.week = public.nc_week()
  )
  select json_build_object(
    'week',  public.nc_week(),
    'total', (select count(*) from r),
    'top',   coalesce((select json_agg(json_build_object('rank', t.rk, 'nick', t.nick, 'score', t.score, 'me', t.device = p_device) order by t.rk)
                       from (select * from r order by rk limit 10) t), '[]'::json),
    'me',    (select json_build_object('rank', r.rk, 'nick', r.nick, 'score', r.score) from r where r.device = p_device)
  )
$$;

-- 점수 올리기: 그 주 최고 점수만 남긴다. 점수 0 은 별명만 바꿀 때 쓴다(기록이 없으면 아무것도 넣지 않는다).
create or replace function public.nc_submit(p_board text, p_device uuid, p_a int, p_n int, p_num int, p_score int, p_combo int) returns json
language plpgsql security definer set search_path = public as $$
declare
  wk  date := public.nc_week();
  cur public.nc_scores%rowtype;
  up  boolean;
begin
  if p_board is null or p_board !~ '^(all|all@[a-z]{2,8}|[a-z][0-9]{1,2})$' then raise exception 'bad board'; end if;
  if p_device is null then raise exception 'bad device'; end if;
  if p_a is null or p_n is null or p_num is null
     or p_a not between 0 and 19 or p_n not between 0 and 19 or p_num not between 10 and 99 then raise exception 'bad nick'; end if;
  if p_score is null or p_combo is null or p_score not between 0 and 100 or p_combo not between 0 and p_score then raise exception 'bad score'; end if;

  delete from public.nc_scores where week < wk - 56;          -- 8주 지난 기록은 지운다

  select * into cur from public.nc_scores where board = p_board and week = wk and device = p_device;
  if not found then
    -- 한 주에 범위마다 5000명까지만 받는다(누가 장난으로 표를 채우지 못하게)
    if p_score > 0 and (select count(*) from public.nc_scores where board = p_board and week = wk) < 5000 then
      insert into public.nc_scores (board, week, device, a, n, num, score, combo)
      values (p_board, wk, p_device, p_a, p_n, p_num, p_score, p_combo);
    end if;
  else
    -- 한 판이 60초라 20초 안에 점수가 또 오를 수는 없다. 별명은 언제든 바뀐다.
    up := p_score > cur.score and now() - cur.updated_at > interval '20 seconds';
    update public.nc_scores
       set a = p_a, n = p_n, num = p_num,
           score      = case when up then p_score else cur.score end,
           combo      = case when up then p_combo else cur.combo end,
           updated_at = case when up then now()   else cur.updated_at end
     where board = p_board and week = wk and device = p_device;
  end if;
  return public.nc_board(p_board, p_device);
end $$;

-- 밖에서 부를 수 있는 것은 두 함수뿐이다.
grant usage on schema public to anon, authenticated;
revoke all on function public.nc_submit(text, uuid, int, int, int, int, int) from public;
revoke all on function public.nc_board(text, uuid) from public;
grant execute on function public.nc_submit(text, uuid, int, int, int, int, int) to anon, authenticated;
grant execute on function public.nc_board(text, uuid) to anon, authenticated;
grant execute on function public.nc_nick(int, int, int) to anon, authenticated;
grant execute on function public.nc_week() to anon, authenticated;

-- 확인: 아래 줄을 돌려 {"week": …, "total": 0, "top": [], "me": null} 꼴이 나오면 된 것이다.
-- select public.nc_board('c1', gen_random_uuid());
