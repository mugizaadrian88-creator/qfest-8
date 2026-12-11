create table if not exists public.memories (
  x smallint not null check (x between 0 and 143),
  y smallint not null check (y between 0 and 59),
  name text not null check (char_length(name) between 1 and 60),
  caption text not null check (char_length(caption) between 1 and 100),
  note text not null default '' check (char_length(note) <= 400),
  media_type text not null check (media_type in ('image', 'video')),
  media_path text not null,
  created_by uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (x, y),
  constraint memories_media_path_owner check (
    media_path like (created_by::text || '/%')
  )
);

alter table public.memories enable row level security;

revoke all on public.memories from anon, authenticated;
grant select on public.memories to anon, authenticated;
grant insert on public.memories to authenticated;
grant all on public.memories to service_role;

drop policy if exists "Anyone can read QFest memories" on public.memories;
create policy "Anyone can read QFest memories"
  on public.memories for select to anon, authenticated
  using (true);

drop policy if exists "Users can add their own QFest memories" on public.memories;
create policy "Users can add their own QFest memories"
  on public.memories for insert to authenticated
  with check (
    created_by = (select auth.uid())
    and media_path like ((select auth.uid())::text || '/%')
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'qfest-memories',
  'qfest-memories',
  true,
  26214400,
  array['image/*', 'video/*']::text[]
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "QFest memory media is publicly readable" on storage.objects;
create policy "QFest memory media is publicly readable"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'qfest-memories');

drop policy if exists "Users can upload their own QFest memory media" on storage.objects;
create policy "Users can upload their own QFest memory media"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'qfest-memories'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
