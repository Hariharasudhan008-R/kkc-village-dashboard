create table public.site_content (
  id text primary key check (id = 'site'),
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

create table public.site_admin_emails (
  email text primary key check (email = lower(trim(email))),
  created_at timestamptz not null default now()
);

insert into public.site_admin_emails (email)
values ('sudhanhari4500@gmail.com')
on conflict (email) do nothing;

create table public.site_content_audit (
  id bigint generated always as identity primary key,
  editor_id uuid not null references auth.users (id) on delete restrict,
  updated_at timestamptz not null default now(),
  changed_fields text[] not null default '{}'
);

insert into public.site_content (id, content)
values ('site', '{}'::jsonb)
on conflict (id) do nothing;

alter table public.site_content enable row level security;
alter table public.site_admin_emails enable row level security;
alter table public.site_content_audit enable row level security;

revoke all on public.site_admin_emails from anon, authenticated;
revoke all on public.site_content_audit from anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant update on public.site_content to authenticated;
grant select on public.site_content_audit to authenticated;
grant insert on public.site_content_audit to authenticated;

create or replace function public.is_site_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and exists (
      select 1
      from public.site_admin_emails
      where email = lower(coalesce(auth.jwt() ->> 'email', ''))
    );
$$;

revoke all on function public.is_site_admin() from public, anon;
grant execute on function public.is_site_admin() to authenticated;

create policy "Anyone can read published site content"
on public.site_content
for select
to anon, authenticated
using (true);

create policy "Admins can update site content"
on public.site_content
for update
to authenticated
using (public.is_site_admin())
with check (public.is_site_admin());

create policy "Admins can read content audit"
on public.site_content_audit
for select
to authenticated
using (public.is_site_admin());

create policy "Admins can write content audit"
on public.site_content_audit
for insert
to authenticated
with check (public.is_site_admin() and editor_id = auth.uid());

create or replace function public.update_site_content(
  p_content jsonb,
  p_expected_updated_at timestamptz,
  p_changed_fields text[]
)
returns public.site_content
language plpgsql
security invoker
set search_path = ''
as $$
declare
  updated_row public.site_content;
begin
  if not public.is_site_admin() then
    raise exception 'Admin access required' using errcode = '42501';
  end if;

  update public.site_content
  set content = p_content,
      updated_at = clock_timestamp(),
      updated_by = auth.uid()
  where id = 'site'
    and updated_at = p_expected_updated_at
  returning * into updated_row;

  if not found then
    raise exception 'Content changed on the server. Reload before saving.' using errcode = '40001';
  end if;

  insert into public.site_content_audit (editor_id, updated_at, changed_fields)
  values (auth.uid(), updated_row.updated_at, coalesce(p_changed_fields, '{}'));

  return updated_row;
end;
$$;

revoke all on function public.update_site_content(jsonb, timestamptz, text[]) from public, anon;
grant execute on function public.update_site_content(jsonb, timestamptz, text[]) to authenticated;
