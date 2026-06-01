-- =====================
-- PRODE APP - DB SCHEMA
-- =====================

-- Profiles (linked to auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  avatar_url text,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;
create policy "Profiles are public" on public.profiles for select using (true);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Tournaments
create table public.tournaments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text unique not null,  -- e.g. 'PD', 'BL1', 'CL'
  logo_url text,
  active boolean default true,
  created_at timestamptz default now()
);

alter table public.tournaments enable row level security;
create policy "Tournaments are public" on public.tournaments for select using (true);

-- Matches
create table public.matches (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid references public.tournaments(id) on delete cascade,
  external_id integer unique not null,
  home_team text not null,
  away_team text not null,
  home_logo text,
  away_logo text,
  match_date timestamptz not null,
  matchday integer not null,
  status text not null default 'SCHEDULED',
  home_score integer,
  away_score integer,
  result text check (result in ('1', 'X', '2')),
  updated_at timestamptz default now()
);

alter table public.matches enable row level security;
create policy "Matches are public" on public.matches for select using (true);

-- Predictions
create table public.predictions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  match_id uuid references public.matches(id) on delete cascade,
  value text not null check (value in ('1', 'X', '2')),
  points integer,
  created_at timestamptz default now(),
  unique(user_id, match_id)
);

alter table public.predictions enable row level security;
create policy "Users read own predictions" on public.predictions for select using (auth.uid() = user_id);
create policy "Users insert own predictions" on public.predictions for insert with check (auth.uid() = user_id);
create policy "Users update own predictions" on public.predictions for update using (auth.uid() = user_id);

-- Score predictions when match finishes
create function public.score_predictions()
returns trigger language plpgsql security definer as $$
begin
  if new.result is not null and old.result is null then
    update public.predictions
    set points = case when value = new.result then 3 else 0 end
    where match_id = new.id;
  end if;
  return new;
end;
$$;

create trigger on_match_result
  after update on public.matches
  for each row execute procedure public.score_predictions();

-- Ranking view
create view public.ranking_view as
select
  p.id as user_id,
  p.username,
  p.avatar_url,
  coalesce(sum(pr.points), 0) as total_points,
  count(pr.id) filter (where pr.points > 0) as correct_predictions,
  count(pr.id) filter (where pr.points is not null) as total_predictions
from public.profiles p
left join public.predictions pr on pr.user_id = p.id
group by p.id, p.username, p.avatar_url;
