-- 1. Create your own account on the website first (open /account and choose "Create account").
-- 2. Replace the email below with that account's email, then Run.
insert into public.orex_admins (user_id)
select id from auth.users where lower(email) = lower('YOUR_EMAIL@example.com')
on conflict do nothing;
select u.email as admin_email from public.orex_admins a join auth.users u on u.id = a.user_id;
