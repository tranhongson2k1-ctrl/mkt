import {test} from 'node:test'
import assert from 'node:assert/strict'
import {validate,grant} from '../lib/validate.js'
import handler,{sameOrigin} from '../api/backend.js'
test('Server validates plan and progress fields',()=>{
 assert.throws(()=>grant({title:'x',limit:-1,days:1}))
 assert.equal(validate('marketing',{1:{quiz:true,text:'ok',score:85,done:'2026-12-11'}}),1)
 assert.equal(validate('ai',{1:{open:true,correct:true,done:true,score:80,final:'test'}}),1)
 for(const p of [{1:{is_admin:true}},{181:{}},{2:{done:true,correct:true,final:'ok',score:100}},{1:{score:'bad'}}])assert.throws(()=>validate('ai',p))
})
test('No anonymous admin, reject cross-origin, invalid method, user cannot see admin',async()=>{
 Object.assign(process.env,{VERCEL:'1',VERCEL_ENV:'production',VERCEL_PROJECT_PRODUCTION_URL:'example.org',SUPABASE_URL:'https://test.supabase.co',SUPABASE_SECRET_KEY:'test_secret',SUPABASE_PUBLISHABLE_KEY:'test_public'})
 async function call(op,method='GET',headers={},body={}){
  const res={setHeader(){},writeHead(code){this.statusCode=code},end(s){this.body=s}}
  await handler({query:{op},method,headers,body},res)
  return res
 }
 delete process.env.APP_ORIGIN
 const originHeaders={host:'example.org',origin:'https://example.org','content-type':'application/json'}
 assert.equal((await call('logout','POST',originHeaders)).statusCode,200)
 assert.equal((await call('logout','POST',{...originHeaders,origin:'https://other.example'})).statusCode,403)
 assert.equal((await call('admin')).statusCode,302)
 assert.equal((await call('people')).statusCode,401)
 assert.equal((await call('change','POST',{origin:'https://other.example'})).statusCode,403)
 assert.equal((await call('change')).statusCode,404)
 const orig=global.fetch
 let admin=false
 const id='00000000-0000-4000-8000-000000000011'
 global.fetch=async input=>{
  const url=String(input?.url||input)
  if(url.includes('/auth/v1/user'))return Response.json({id,email_confirmed_at:'2026-01-01',email:'test@example.org',user_metadata:{is_admin:true}})
  if(url.includes('sl_people'))return Response.json([{id,email:'test@example.org',is_admin:admin,blocked:false}])
  throw Error('unexpected fetch')
 }
 try{
  const h={cookie:'sl_access=mock'}
  assert.equal((await call('admin','GET',h)).statusCode,403)
  assert.equal((await call('people','GET',h)).statusCode,403)
  for(const op of ['ai','home','marketing']){
   const page=await call(op,'GET',h)
   assert.equal(page.statusCode,200)
   assert.ok(page.body.includes(id)&&!page.body.includes('__SCOPE__')&&!page.body.includes('<!--AI-->'))
  }
  admin=true
  assert.equal((await call('admin','GET',h)).statusCode,200)
 }finally{global.fetch=orig}
})

test('Vercel domains, preview isolation, local development and secure cookies',async()=>{
 const run=(host,origin='https://'+host)=>sameOrigin({host,origin})
 Object.assign(process.env,{SUPABASE_URL:'https://test.supabase.co',SUPABASE_SECRET_KEY:'test_secret',SUPABASE_PUBLISHABLE_KEY:'test_public'})
 Object.assign(process.env,{VERCEL:'1',VERCEL_ENV:'production',VERCEL_PROJECT_PRODUCTION_URL:'prod.example',VERCEL_URL:'test-123.vercel.app',VERCEL_BRANCH_URL:'test-main.vercel.app'})
 delete process.env.APP_ORIGIN
 for(const host of ['skill.portfoliobyson.site','mkt-gold.vercel.app']){
  assert.ok(run(host))
  assert.ok(!run(host,'https://other.example'))
  assert.ok(!run(host+'.other.example'))
  assert.ok(!run(host,'null'))
  assert.ok(!sameOrigin({host,origin:'https://'+host,'sec-fetch-site':'cross-site'}))
 }
 assert.ok(run('prod.example'))
 assert.ok(run('test-123.vercel.app'))
 assert.ok(run('test-main.vercel.app'))
 assert.ok(!run('other.vercel.app'))
 assert.ok(!run('prod.example','http://prod.example'))
 assert.ok(!run('prod.example','https://test-123.vercel.app'))
 assert.ok(!run('prod.example',''))
 assert.ok(!run('localhost:3000','http://localhost:3000'))
 const res={setHeader(k,v){if(k==='Set-Cookie')this.cookies=v},end(){}}
 await handler({method:'POST',query:{op:'logout'},headers:{host:'prod.example',origin:'https://prod.example','content-type':'application/json'},body:{}},res)
 assert.ok(res.cookies.every(s=>s.includes('; Secure')&&s.includes('; HttpOnly')))
 process.env.VERCEL_ENV='preview'
 assert.ok(!run('skill.portfoliobyson.site'))
 assert.ok(!run('mkt-gold.vercel.app'))
 assert.ok(!run('prod.example'))
 assert.ok(run('test-123.vercel.app'))
 for(const k of ['VERCEL','VERCEL_URL','VERCEL_PROJECT_PRODUCTION_URL','VERCEL_BRANCH_URL','VERCEL_ENV'])delete process.env[k]
 process.env.NODE_ENV='development'
 assert.ok(run('localhost:3000','http://localhost:3000'))
 assert.ok(!run('untrusted.example'))
})
