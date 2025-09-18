-- Enable extensions (if not already enabled in your project)
create extension if not exists pgcrypto;

-- Profiles
create table if not exists public.profiles (
	id uuid primary key references auth.users(id) on delete cascade,
	username text unique,
	created_at timestamptz not null default now()
);

-- Polls
create table if not exists public.polls (
	id uuid primary key default gen_random_uuid(),
	owner_id uuid not null references public.profiles(id) on delete cascade,
	question text not null,
	slug text not null unique,
	is_public boolean not null default true,
	allow_multiple boolean not null default false,
	expires_at timestamptz null,
	created_at timestamptz not null default now()
);

-- Options
create table if not exists public.poll_options (
	id uuid primary key default gen_random_uuid(),
	poll_id uuid not null references public.polls(id) on delete cascade,
	label text not null,
	position int not null,
	unique (poll_id, position)
);
create index if not exists idx_poll_options_poll_id_position on public.poll_options (poll_id, position);

-- Votes
create table if not exists public.votes (
	id uuid primary key default gen_random_uuid(),
	poll_id uuid not null references public.polls(id) on delete cascade,
	option_id uuid not null references public.poll_options(id) on delete cascade,
	voter_user_id uuid null references public.profiles(id),
	voter_fingerprint text null,
	created_at timestamptz not null default now(),
	check (voter_user_id is not null or voter_fingerprint is not null)
);
create index if not exists idx_votes_poll_id on public.votes (poll_id);

-- Deduplicate single-choice voting by user or fingerprint
create unique index if not exists votes_unique_user_per_poll
	on public.votes (poll_id, voter_user_id) where voter_user_id is not null;
create unique index if not exists votes_unique_fingerprint_per_poll
	on public.votes (poll_id, voter_fingerprint) where voter_fingerprint is not null;

-- RLS
alter table public.polls enable row level security;
alter table public.poll_options enable row level security;
alter table public.votes enable row level security;

-- Policies
do $$ begin
  -- polls: public readable if is_public, owners manage
  if not exists (
    select 1 from pg_policies where tablename = 'polls' and policyname = 'public polls are readable'
  ) then
    create policy "public polls are readable" on public.polls for select using (is_public or owner_id = auth.uid());
  end if;

  if not exists (
    select 1 from pg_policies where tablename = 'polls' and policyname = 'owners manage polls'
  ) then
    create policy "owners manage polls" on public.polls for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
  end if;

  -- poll_options: readable if poll readable; owners manage
  if not exists (
    select 1 from pg_policies where tablename = 'poll_options' and policyname = 'read options if poll readable'
  ) then
    create policy "read options if poll readable" on public.poll_options for select
    using (exists (select 1 from public.polls p where p.id = poll_options.poll_id and (p.is_public or p.owner_id = auth.uid())));
  end if;

  if not exists (
    select 1 from pg_policies where tablename = 'poll_options' and policyname = 'owners manage options'
  ) then
    create policy "owners manage options" on public.poll_options for all
    using (exists (select 1 from public.polls p where p.id = poll_options.poll_id and p.owner_id = auth.uid()))
    with check (exists (select 1 from public.polls p where p.id = poll_options.poll_id and p.owner_id = auth.uid()));
  end if;

  -- votes: insert if poll open and option belongs; readable if poll readable
  if not exists (
    select 1 from pg_policies where tablename = 'votes' and policyname = 'insert vote'
  ) then
    create policy "insert vote" on public.votes for insert
    with check (
      exists (
        select 1 from public.polls p
        join public.poll_options o on o.poll_id = p.id and o.id = votes.option_id
        where p.id = votes.poll_id
          and (p.is_public or p.owner_id = auth.uid())
          and (p.expires_at is null or now() < p.expires_at)
      )
    );
  end if;

  if not exists (
    select 1 from pg_policies where tablename = 'votes' and policyname = 'read votes for readable polls'
  ) then
    create policy "read votes for readable polls" on public.votes for select
    using (exists (select 1 from public.polls p where p.id = votes.poll_id and (p.is_public or p.owner_id = auth.uid())));
  end if;
end $$;


