import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PGlite} from '@electric-sql/pglite'
test('PostgreSQL • RLS, admin, quota, logging and expiry',async()=>{
 const pg=new PGlite()
 try{
 const a='00000000-0000-4000-8000-000000000011',t='00000000-0000-4000-8000-000000000022'
 const value=async q=>Object.values((await pg.query(q)).rows[0])[0]
 await pg.exec("create role anon; create role authenticated;create role service_role bypassrls; create schema auth;create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);")
 await pg.exec(readFileSync('supabase/001_skilllab.sql','utf8'))
 await pg.exec(`insert into auth.users values('${a}','admin@example.org',now()),('${t}','student@example.org',now());insert into public.sl_people(id,email) select id,email from auth.users;`)
 await pg.exec(readFileSync('supabase/002_first_admin.sql','utf8').replace('00000000-0000-0000-0000-000000000000',a))
 const grant=(actor)=>`select public.sl_change('${actor}','${t}','grant','{"title":"Lab","description":"Test","days":30,"limit":1,"price":0}')`
 const take=`select public.sl_take('${t}','2026-12')`
 for(const role of ['anon','authenticated']){
  await pg.exec('set role '+role)
  await assert.rejects(pg.query('select * from public.sl_people'),/permission denied/)
  await assert.rejects(pg.query(grant(a)),/permission denied/)
  await pg.exec('reset role')
 }
 await pg.exec('set role service_role')
 await assert.rejects(pg.query(grant(t)),/admin required/)
 assert.equal(await value(take),-1)
 await pg.query(grant(a))
 assert.equal(await value(take),1)
 assert.equal(await value(take),-1)
 await pg.query(`select public.sl_refund('${t}','2026-12')`)
 await pg.query(`select public.sl_change('${a}','${t}','block','{}')`)
 assert.equal(await value(take),-1)
 await pg.query(`select public.sl_change('${a}','${t}','unblock','{}')`)
 assert.equal(await value(take),1)
 await pg.query(grant(a))
 assert.equal(await value(take),-1)
 await pg.query(`select public.sl_change('${a}','${t}','cancel','{}')`)
 assert.equal(await value(take.replace('2026-12','2027-01')),-1)
 assert.equal(await value('select count(*)::int from public.sl_events'),5)
 assert.equal(await value("select public.sl_limit('key',1)"),true)
 assert.equal(await value("select public.sl_limit('key',1)"),false)
 await pg.query(grant(a))
 await pg.query("update public.sl_plans set expires=now()-interval '1 hour'")
 assert.equal(await value(take.replace('2026-12','2027-01')),-1)
 }finally{await pg.close()}
})
