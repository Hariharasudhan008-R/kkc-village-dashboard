insert into public.site_admin_emails (email)
values ('karuppukurichyivillage@gmail.com')
on conflict (email) do nothing;
