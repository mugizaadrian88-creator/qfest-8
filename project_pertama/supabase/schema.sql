create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 100),
  institution text not null check (char_length(institution) between 1 and 120),
  avatar text not null default '🚀' check (char_length(avatar) <= 300000),
  created_at timestamptz not null default now()
);

create table if not exists public.xp_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  event_key text not null,
  event_type text not null,
  xp_amount integer not null check (xp_amount > 0),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint xp_ledger_user_event_unique unique (user_id, event_key),
  constraint xp_ledger_event_type_allowed check (
    event_type in (
      'account_signup',
      'html_express.heading',
      'html_express.paragraph',
      'html_express.image',
      'html_express.link',
      'html_express.button',
      'html_express.list'
    )
  )
);

create index if not exists xp_ledger_user_created_idx
  on public.xp_ledger (user_id, created_at);

alter table public.profiles enable row level security;
alter table public.xp_ledger enable row level security;

revoke all on public.profiles from anon, authenticated;
revoke all on public.xp_ledger from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, institution, avatar) on public.profiles to authenticated;
grant select on public.xp_ledger to authenticated;
grant all on public.profiles to service_role;
grant all on public.xp_ledger to service_role;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists "Users can read their own XP" on public.xp_ledger;
create policy "Users can read their own XP"
  on public.xp_ledger for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.create_qfest_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  profile_name text;
  profile_institution text;
  profile_avatar text;
begin
  profile_name := left(
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''), 'Peserta QFest'),
    100
  );
  profile_institution := left(
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'institution'), ''), 'Belum diisi'),
    120
  );
  profile_avatar := left(
    coalesce(nullif(new.raw_user_meta_data ->> 'avatar', ''), '🚀'),
    300000
  );

  insert into public.profiles (id, full_name, institution, avatar)
  values (new.id, profile_name, profile_institution, profile_avatar)
  on conflict (id) do nothing;

  insert into public.xp_ledger (user_id, event_key, event_type, xp_amount, metadata)
  values (
    new.id,
    'account_signup',
    'account_signup',
    150,
    jsonb_build_object('source', 'auth.users trigger')
  )
  on conflict (user_id, event_key) do nothing;

  return new;
end;
$$;

drop trigger if exists on_qfest_user_created on auth.users;
create trigger on_qfest_user_created
  after insert on auth.users
  for each row execute function public.create_qfest_profile();

insert into public.profiles (id, full_name, institution, avatar)
select
  users.id,
  left(coalesce(nullif(btrim(users.raw_user_meta_data ->> 'full_name'), ''), 'Peserta QFest'), 100),
  left(coalesce(nullif(btrim(users.raw_user_meta_data ->> 'institution'), ''), 'Belum diisi'), 120),
  left(coalesce(nullif(users.raw_user_meta_data ->> 'avatar', ''), '🚀'), 300000)
from auth.users as users
on conflict (id) do nothing;

insert into public.xp_ledger (user_id, event_key, event_type, xp_amount, metadata)
select users.id, 'account_signup', 'account_signup', 150, jsonb_build_object('source', 'auth.users backfill')
from auth.users as users
on conflict (user_id, event_key) do nothing;
