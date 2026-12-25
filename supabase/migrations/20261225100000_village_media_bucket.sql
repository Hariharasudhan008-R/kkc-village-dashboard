-- Public read / Admin-only write storage bucket for village photos & videos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'village-media',
  'village-media',
  true,
  52428800,
  array[
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/gif',
    'video/mp4',
    'video/webm',
    'video/ogg',
    'audio/mpeg',
    'audio/mp3',
    'audio/wav',
    'audio/ogg',
    'audio/webm',
    'audio/mp4',
    'audio/aac',
    'audio/x-m4a'
  ]
)
on conflict (id) do update
set public = true,
    file_size_limit = 52428800,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view village media" on storage.objects;
create policy "Public can view village media"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'village-media');

drop policy if exists "Admins can upload village media" on storage.objects;
create policy "Admins can upload village media"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'village-media' and public.is_site_admin());

drop policy if exists "Admins can update village media" on storage.objects;
create policy "Admins can update village media"
on storage.objects
for update
to authenticated
using (bucket_id = 'village-media' and public.is_site_admin())
with check (bucket_id = 'village-media' and public.is_site_admin());

drop policy if exists "Admins can delete village media" on storage.objects;
create policy "Admins can delete village media"
on storage.objects
for delete
to authenticated
using (bucket_id = 'village-media' and public.is_site_admin());
