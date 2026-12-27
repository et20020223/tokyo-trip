begin;
create table public.tokyo_wishes (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  id text not null check (id ~ '^[a-z0-9-]{1,64}$'),
  details jsonb not null check (
    jsonb_typeof(details) = 'object' and
    char_length(details::text) <= 24000 and
    coalesce(length(trim(details->>'name')),0) between 1 and 120
  ),
  photo_path text check (photo_path ~ ('^'||user_id::text||'/[a-f0-9-]{36}\.(jpg|png|webp)$')),
  revision uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.tokyo_wishes enable row level security;
revoke all on public.tokyo_wishes from public, anon, authenticated;
grant select, insert, delete on public.tokyo_wishes to authenticated;
grant update(details, photo_path, revision) on public.tokyo_wishes to authenticated;
create policy "Own travel plans" on public.tokyo_wishes for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tokyo-wishes','tokyo-wishes',false,3145728,array['image/jpeg','image/png','image/webp']);
create policy "Read own travel photos" on storage.objects for select to authenticated
  using (bucket_id='tokyo-wishes' and (storage.foldername(name))[1]=(select auth.uid()::text));
create policy "Add own travel photos" on storage.objects for insert to authenticated
  with check (bucket_id='tokyo-wishes' and (storage.foldername(name))[1]=(select auth.uid()::text));
create policy "Delete own travel photos" on storage.objects for delete to authenticated
  using (bucket_id='tokyo-wishes' and (storage.foldername(name))[1]=(select auth.uid()::text));
commit;
