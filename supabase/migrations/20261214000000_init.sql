-- Rugproof: one row of app state per user. All money is fictitious (demo account).
create table if not exists public.user_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 40),
  progress jsonb not null default '{}'::jsonb,
  portfolio jsonb not null default '{}'::jsonb,
  weekly_xp integer not null default 0,
  week_start date,
  share_leaderboard boolean not null default false,
  friend_code text unique default substr(md5(random()::text), 1, 8),
  updated_at timestamptz not null default now()
);

alter table public.user_state enable row level security;

create policy "own state: select" on public.user_state
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own state: insert" on public.user_state
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own state: update" on public.user_state
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own state: delete" on public.user_state
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Friends (optional weekly leaderboard). A friendship is one row per direction.
create table if not exists public.friendships (
  user_id uuid not null references auth.users (id) on delete cascade,
  friend_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);
alter table public.friendships enable row level security;
create policy "own friendships: select" on public.friendships
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own friendships: delete" on public.friendships
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Add a friend by code (security definer: the caller cannot read other users' rows directly).
create or replace function public.add_friend(code text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare fid uuid;
begin
  select user_id into fid from public.user_state where friend_code = code;
  if fid is null or fid = auth.uid() then return false; end if;
  insert into public.friendships (user_id, friend_id) values (auth.uid(), fid), (fid, auth.uid())
    on conflict do nothing;
  return true;
end;
$$;
revoke all on function public.add_friend(text) from public, anon;
grant execute on function public.add_friend(text) to authenticated;

-- Weekly leaderboard limited to me + my friends who opted in. Exposes only name and weekly XP.
create or replace function public.weekly_leaderboard()
returns table (display_name text, weekly_xp integer, is_me boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(s.display_name, 'Anonyme'),
         case when s.week_start = date_trunc('week', now())::date then s.weekly_xp else 0 end,
         s.user_id = auth.uid()
  from public.user_state s
  where s.user_id = auth.uid()
     or (s.share_leaderboard and s.user_id in (select friend_id from public.friendships where user_id = auth.uid()))
  order by 2 desc
  limit 50;
$$;
revoke all on function public.weekly_leaderboard() from public, anon;
grant execute on function public.weekly_leaderboard() to authenticated;
