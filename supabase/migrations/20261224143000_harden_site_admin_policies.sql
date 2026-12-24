create index if not exists site_content_updated_by_idx
  on public.site_content (updated_by);

create index if not exists site_content_audit_editor_id_idx
  on public.site_content_audit (editor_id);

revoke all on public.site_admin_emails from anon, authenticated;
grant select on public.site_admin_emails to authenticated;

drop policy if exists "Admins can read own allowlist entry"
  on public.site_admin_emails;
create policy "Admins can read own allowlist entry"
on public.site_admin_emails
for select
to authenticated
using (
  email = lower(coalesce((select auth.jwt() ->> 'email'), ''))
);

create or replace function public.is_site_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select (select auth.uid()) is not null
    and exists (
      select 1
      from public.site_admin_emails
      where email = lower(coalesce((select auth.jwt() ->> 'email'), ''))
    );
$$;

revoke all on function public.is_site_admin() from public, anon, authenticated;
grant execute on function public.is_site_admin() to authenticated;

drop policy if exists "Admins can update site content"
  on public.site_content;
create policy "Admins can update site content"
on public.site_content
for update
to authenticated
using ((select public.is_site_admin()))
with check ((select public.is_site_admin()));

drop policy if exists "Admins can read content audit"
  on public.site_content_audit;
create policy "Admins can read content audit"
on public.site_content_audit
for select
to authenticated
using ((select public.is_site_admin()));

drop policy if exists "Admins can write content audit"
  on public.site_content_audit;
create policy "Admins can write content audit"
on public.site_content_audit
for insert
to authenticated
with check (
  (select public.is_site_admin())
  and editor_id = (select auth.uid())
);
