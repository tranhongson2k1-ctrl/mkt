-- Replace with the confirmed user's UUID from Authentication > Users.
do $$
declare target uuid := '00000000-0000-0000-0000-000000000000';
begin
 insert into public.sl_people(id,email,is_admin)
 select id,email,true from auth.users where id=target and email_confirmed_at is not null
 on conflict(id) do update set is_admin=true,blocked=false;
 if not found then raise exception 'Check UUID and email confirmation'; end if;
end $$;
