-- Run once as postgres in a new Supabase project.
begin;
create table public.sl_people(
 id uuid primary key references auth.users(id) on delete cascade,
 email text not null, name text not null default '' check(length(name)<=64),
 job text not null default '' check(length(job)<=90), joined timestamptz not null default now(),
 blocked boolean not null default false, is_admin boolean not null default false
);
create table public.sl_plans(
 id bigint generated always as identity primary key, uid uuid not null references public.sl_people(id) on delete cascade,
 title text not null check(length(title) between 1 and 60), description text not null,
 starts timestamptz not null default now(), expires timestamptz not null,
 status text not null default 'paid' check(status in ('paid','cancelled','replaced')),
 monthly_tests int not null check(monthly_tests between 0 and 10000), paid_vnd bigint not null check(paid_vnd>=0)
);
create unique index sl_current on public.sl_plans(uid) where status='paid';
create index sl_history on public.sl_plans(uid,starts desc);
create table public.sl_usage(uid uuid references public.sl_people(id) on delete cascade, period text, used integer not null default 0 check(used>=0), primary key(uid,period));
create table public.sl_progress(uid uuid references public.sl_people(id) on delete cascade, course text check(course in ('ai','marketing')), completed integer not null check(completed between 0 and 180), payload jsonb not null, updated_at timestamptz not null default now(),primary key(uid,course));
create table public.sl_events(id bigint generated always as identity primary key, actor uuid not null, target uuid not null, action text not null, detail jsonb not null, created_at timestamptz not null default now());
create table public.sl_rate(bucket text primary key, hits int not null, until_at timestamptz not null);
alter table public.sl_people enable row level security;
alter table public.sl_plans enable row level security;
alter table public.sl_usage enable row level security;
alter table public.sl_events enable row level security;
alter table public.sl_progress enable row level security;
alter table public.sl_rate enable row level security;
-- The browser has no direct table access. All requests pass through Vercel.
revoke all on public.sl_people,public.sl_plans,public.sl_usage,public.sl_events,public.sl_progress,public.sl_rate from public, anon, authenticated;
grant select,insert,update,delete on public.sl_people,public.sl_plans,public.sl_usage,public.sl_events,public.sl_progress,public.sl_rate to service_role;
grant usage,select on sequence public.sl_plans_id_seq,public.sl_events_id_seq to service_role;
create function public.sl_limit(k text,cap int) returns boolean language plpgsql security invoker set search_path='' as $$
declare n int;
begin
 insert into public.sl_rate as r values(k,1,now()+interval '10 minutes')
 on conflict(bucket) do update set hits=case when r.until_at<=now() then 1 else r.hits+1 end,
 until_at=case when r.until_at<=now() then now()+interval '10 minutes' else r.until_at end returning hits into n;
 if random()<0.01 then delete from public.sl_rate where until_at<now(); end if;
 return n<=cap;
end $$;
create function public.sl_change(a uuid,t uuid,cmd text,d jsonb) returns void language plpgsql security invoker set search_path='' as $$
begin
 if not exists(select 1 from public.sl_people where id=a and is_admin and not blocked) then raise exception 'admin required'; end if;
 perform 1 from public.sl_people where id=t for update;
 if not found then raise exception 'unknown learner'; end if;
 if cmd in ('block','unblock') then
  if exists(select 1 from public.sl_people where id=t and is_admin) then raise exception 'protected admin'; end if;
  update public.sl_people set blocked=(cmd='block') where id=t;
 elsif cmd='grant' then
  if (d->>'days')::int not between 1 and 3650 then raise exception 'invalid term'; end if;
  update public.sl_plans set status='replaced' where uid=t and status='paid';
  insert into public.sl_plans(uid,title,description,expires,monthly_tests,paid_vnd)
  values(t,d->>'title',d->>'description',now()+make_interval(days=>(d->>'days')::int),(d->>'limit')::int,(d->>'price')::bigint);
 elsif cmd='cancel' then
  update public.sl_plans set status='cancelled' where uid=t and status='paid' and expires>now();
  if not found then raise exception 'no active plan'; end if;
 else raise exception 'invalid command'; end if;
 insert into public.sl_events(actor,target,action,detail) values(a,t,cmd,d);
end $$;
create function public.sl_take(t uuid,m text) returns integer language plpgsql security invoker set search_path='' as $$
declare cap int; n int;
begin
 select p.monthly_tests into cap from public.sl_plans p join public.sl_people u on u.id=p.uid
 where p.uid=t and not u.blocked and p.status='paid' and p.starts<=now() and p.expires>now() for update of p;
 if coalesce(cap,0)<1 then return -1; end if;
 insert into public.sl_usage as u values(t,m,1) on conflict(uid,period) do update set used=u.used+1 where u.used<cap returning used into n;
 return coalesce(n,-1);
end $$;
create function public.sl_refund(t uuid,m text) returns void language sql security invoker set search_path='' as $$
 update public.sl_usage set used=greatest(used-1,0) where uid=t and period=m
$$;
revoke execute on function public.sl_limit(text,int), public.sl_change(uuid,uuid,text,jsonb), public.sl_take(uuid,text), public.sl_refund(uuid,text) from public,anon,authenticated;
grant execute on function public.sl_limit(text,int), public.sl_change(uuid,uuid,text,jsonb), public.sl_take(uuid,text), public.sl_refund(uuid,text) to service_role;
commit;
