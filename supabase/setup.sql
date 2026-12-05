-- Run once in the Supabase SQL editor.
-- A "public" bucket only allows reads; uploads with the anon key need an insert policy.
-- Hackathon-grade: anyone holding the anon key can upload images up to 8 MB here.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('rooms', 'rooms', true, 8388608, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "rooms anon insert" on storage.objects;
create policy "rooms anon insert" on storage.objects
  for insert to anon
  with check (
    bucket_id = 'rooms'
    and (storage.foldername(name))[1] in ('uploads', 'generated', 'edited')
  );
