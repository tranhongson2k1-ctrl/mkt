import {createClient} from '@supabase/supabase-js'
import {readFileSync} from 'node:fs'
import {createHash,randomBytes} from 'node:crypto'
import {check,field,grant,validate} from '../lib/validate.js'
const env=process.env
// Use the domain assigned to this deployment. Never trust an Origin by itself.
function localDevelopment(){
 return env.VERCEL!=='1' && !env.VERCEL_URL && !env.VERCEL_PROJECT_PRODUCTION_URL && env.NODE_ENV!=='production'
}
export function sameOrigin(headers){
 const host=headers.host?.toLowerCase()
 if(!host || !headers.origin)return false
 if(localDevelopment()){
  return ['localhost:3000','127.0.0.1:3000'].includes(host) && headers.origin==='http://'+host
 }
 if(headers.origin!=='https://'+host)return false
 if(headers['sec-fetch-site'] && headers['sec-fetch-site']!=='same-origin')return false
 const domains=[env.VERCEL_URL,env.VERCEL_BRANCH_URL]
 if(env.VERCEL_ENV==='production' || (!env.VERCEL_ENV && env.NODE_ENV==='production')){
  domains.push('skill.portfoliobyson.site','mkt-gold.vercel.app')
 }
 if(!env.VERCEL_ENV || env.VERCEL_ENV==='production')domains.push(env.VERCEL_PROJECT_PRODUCTION_URL)
 if(domains.some(domain=>domain && domain.toLowerCase()===host))return true
 return false
}
const period=()=>new Date(Date.now()+25200000).toISOString().slice(0,7)
const hash=x=>createHash('sha256').update(x).digest('hex')
const client=k=>createClient(env.SUPABASE_URL,k,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})
const load=k=>readFileSync(process.cwd()+'/pages/'+k,'utf8')
const pages=['home','ai','marketing','admin']
const isActive=p=>p.status==='paid'&&Date.parse(p.expires)>Date.now()&&Date.parse(p.starts)<=Date.now()
async function db(query){
 const {data,error}=await query
 check(!error,'Không xử lý được dữ liệu. Kiểm tra cấu hình hoặc tải lại.',503)
 return data
}
function cookie(res,session){
 const secure=localDevelopment()?'':'; Secure'
 const values=[['access',session?.access_token],['refresh',session?.refresh_token]]
 res.setHeader('Set-Cookie',values.map(([k,v])=>'sl_'+k+'='+encodeURIComponent(v||'')+'; HttpOnly; Path=/; SameSite=Lax; Max-Age='+(v?604800:0)+secure))
}
async function current(req,res,sb){
 const jar=Object.fromEntries((req.headers.cookie||'').split(';').map(x=>x.trim().split('=')))
 let token=jar.sl_access
 let user=token?(await sb.auth.getUser(token)).data.user:null
 if(!user&&jar.sl_refresh){
  const {data,error}=await sb.auth.refreshSession({refresh_token:jar.sl_refresh})
  if(!error&&data.session){
   cookie(res,data.session)
   user=data.user
   token=data.session.access_token
  }
 }
 return {user,token}
}
async function throttle(req,svc,op,email){
 const ip=req.headers['x-vercel-forwarded-for']||req.headers['x-real-ip']||req.socket?.remoteAddress||'local'
 for(const [k,cap] of [[ip,40],['mail:'+email,10]]){
  check(await db(svc.rpc('sl_limit',{k:hash(op+'|'+k),cap})),'Quá nhiều yêu cầu. Hãy thử lại sau 10 phút.',429)
 }
}
async function auth(req,res,sb,svc,op,b){
 const email=field(b.email||'',254).toLowerCase()
 if(!['confirm','reset'].includes(op))check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),'Kiểm tra lại email.')
 const password=b.password
 if(['login','register','reset'].includes(op))check(typeof password==='string'&&password.length>=(op==='login'?1:12)&&password.length<=128,'Kiểm tra độ dài mật khẩu.')
 await throttle(req,svc,op,email||hash(String(b.code)))
 if(op==='forgot'){
  await sb.auth.resetPasswordForEmail(email)
  return {notice:'Nếu email hợp lệ, bạn sẽ nhận được liên kết đặt lại mật khẩu. Hãy kiểm tra cả thư rác.'}
 }
 if(op==='register'){
  const {data,error}=await sb.auth.signUp({email,password})
  check(!error||error.code==='user_already_exists','Chưa đăng ký được. Kiểm tra mật khẩu và giới hạn gửi email.')
  if(data?.session){cookie(res,data.session);return {next:'/'}}
  return {notice:'Kiểm tra email để xác nhận đăng ký. Nếu đã có tài khoản, hãy đăng nhập hoặc đặt lại mật khẩu.'}
 }
 if(op==='login'){
  const {data,error}=await sb.auth.signInWithPassword({email,password})
  check(!error&&data.session,'Email hoặc mật khẩu chưa đúng, hoặc email chưa được xác nhận.',401)
  cookie(res,data.session)
  return {next:b.admin?'/admin':'/'}
 }
 const {data,error}=await sb.auth.verifyOtp({type:op==='reset'?'recovery':'signup',token_hash:field(b.code,512,true)})
 check(!error&&data.session,'Liên kết đã hết hạn hoặc đã dùng. Hãy yêu cầu email mới.')
 if(op==='reset'){
  const change=await sb.auth.updateUser({password})
  await sb.auth.signOut({scope:'global'})
  cookie(res,null)
  check(!change.error,'Chưa đổi được mật khẩu. Hãy yêu cầu liên kết mới và dùng mật khẩu khác.')
  return {changed:true}
 }
 cookie(res,data.session)
 return {next:'/'}
}
async function admin(svc,me,op,b,q){
 check(me.is_admin,'Tài khoản không có quyền quản trị.',403)
 if(op==='change'){
  check(/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(b.id)&&['grant','block','unblock','cancel'].includes(b.cmd))
  await db(svc.rpc('sl_change',{a:me.id,t:b.id,cmd:b.cmd,d:b.cmd==='grant'?grant(b):{}}))
  return {ok:true}
 }
 const offset=Math.max(0,Math.min(1000000,Number.parseInt(q.offset)||0))
 let query=svc.from('sl_people').select('id,email,name,joined,blocked,is_admin,sl_plans(title,status,expires,starts,monthly_tests),sl_progress(course,completed),sl_usage(period,used)').order('joined',{ascending:false}).order('id').range(offset,offset+20)
 if(q.search){
  const term=field(q.search,120).replace(/[%_\\]/g,'')
  query=query.ilike('email','%'+term+'%')
 }
 const rows=await db(query)
 const events=await db(svc.from('sl_events').select('actor,target,action,detail,created_at').order('id',{ascending:false}).limit(25))
 return {more:rows.length>20,events,rows:rows.slice(0,20).map(({sl_plans,sl_progress,sl_usage,...row})=>({...row,plan:sl_plans.find(isActive),progress:sl_progress,used:sl_usage.find(x=>x.period===period())?.used||0}))}
}
async function aiTest(svc,id,b){
 check(env.OPENAI_API_KEY,'Chưa cấu hình API.',503)
 const prompt=field(b.prompt,1200,true),args={t:id,m:period()}
 const used=await db(svc.rpc('sl_take',args))
 check(used>0,'Chưa có gói hoặc đã hết lượt.',429)
 try{
  const r=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:'Bearer '+env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:env.OPENAI_MODEL||'gpt-5.4-mini',input:prompt,store:false,max_output_tokens:500}),signal:AbortSignal.timeout(30000)})
  if(!r.ok)throw Error()
  const answer=(await r.json()).output.flatMap(o=>o.content||[]).filter(o=>o.type==='output_text').map(o=>o.text).join('\n')
  if(!answer)throw Error()
  return {answer,used}
 }catch{
  await db(svc.rpc('sl_refund',args))
  check(false,'AI chưa trả lời. Đã hoàn lượt thử.',502)
 }
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 const send=(x,status=200,type='application/json')=>{
  res.statusCode=status;res.setHeader('Content-Type',type+'; charset=utf-8')
  res.end(type==='application/json'?JSON.stringify(x):x)
 }
 const q=req.query||{},op=q.op,isPage=pages.includes(op),post=req.method==='POST'
 try{
  check(typeof op==='string'&&(post?['login','logout','forgot','register','confirm','reset','test','profile','change','save'].includes(op):req.method==='GET'&&(isPage||['me','people','backup'].includes(op))),'Đường dẫn không hợp lệ.',404)
  check(env.SUPABASE_URL&&env.SUPABASE_SECRET_KEY&&env.SUPABASE_PUBLISHABLE_KEY,'Chưa cấu hình môi trường. Xem README.md.',503)
  if(post)check(sameOrigin(req.headers)&&req.headers['content-type']?.split(';')[0]==='application/json','Yêu cầu sai nguồn.',403)
  const b=post?req.body:{}
  check(b&&typeof b==='object'&&!Array.isArray(b))
  const svc=client(env.SUPABASE_SECRET_KEY),sb=client(env.SUPABASE_PUBLISHABLE_KEY)
  if(['login','forgot','register','confirm','reset'].includes(op))return send(await auth(req,res,sb,svc,op,b))
  const {user,token}=await current(req,res,sb)
  if(op==='logout'){
   cookie(res,null)
   if(token)await svc.auth.admin.signOut(token,'local')
   return send({ok:true})
  }
  if(!user&&isPage){res.writeHead(302,{Location:op==='admin'?'/login?admin=1':'/login'});return res.end()}
  check(user&&user.email_confirmed_at,'Phiên đã hết. Vui lòng đăng nhập lại.',401)
  const id=user.id
  let me=await db(svc.from('sl_people').select('*').eq('id',id).maybeSingle())
  if(!me||me.email!==user.email)me=await db(svc.from('sl_people').upsert({id,email:user.email},{onConflict:'id'}).select().single())
  check(!me.blocked,'Tài khoản đã bị khóa. Liên hệ quản trị viên.',403)
  if(isPage){
   if(op==='admin')check(me.is_admin,'Bạn cần quyền quản trị để mở trang này.',403)
   let html=load(op+'.html').replace('__SCOPE__',id)
   for(const k of ['ai','marketing'])if(html.includes('<!--'+k.toUpperCase()+'-->'))html=html.replace('<!--'+k.toUpperCase()+'-->',()=>'<script>'+load(k+'.js')+'</script>')
   if(me.is_admin)html=html.replace('</head>','<meta name="skill-admin" content="yes"></head>')
   const nonce=randomBytes(18).toString('base64')
   html=html.replaceAll('<script>','<script nonce="'+nonce+'">')
   res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'nonce-"+nonce+"'; script-src-attr 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'")
   if(op==='admin')res.setHeader('Content-Security-Policy',"default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'")
   return send(html,200,'text/html')
  }
  if(post)check(req.headers['x-skill-user']===id,'Tài khoản đã thay đổi. Tải lại trang.',403)
  if(['people','change'].includes(op))return send(await admin(svc,me,op,b,q))
  if(op==='test')return send(await aiTest(svc,id,b))
  if(op==='save'){
   const completed=validate(b.course,b.payload)
   await db(svc.from('sl_progress').upsert({uid:id,course:b.course,payload:b.payload,completed,updated_at:new Date().toISOString()}))
   return send({ok:true})
  }
  if(op==='backup'){
   check(['marketing','ai'].includes(q.course))
   const data=await db(svc.from('sl_progress').select('payload,updated_at').eq('uid',id).eq('course',q.course).maybeSingle())
   check(data,'Chưa có bản sao trên máy chủ.',404)
   validate(q.course,data.payload)
   return send(data)
  }
  if(op==='profile')me=await db(svc.from('sl_people').update({name:field(b.name,64,true),job:field(b.job,90)}).eq('id',id).select().single())
  const history=(await db(svc.from('sl_plans').select('*').eq('uid',id).order('starts',{ascending:false}))).map(p=>({...p,active:isActive(p)}))
  const plan=history.find(p=>p.active)
  const used=(await db(svc.from('sl_usage').select('used').eq('uid',id).eq('period',period()).maybeSingle()))?.used||0
  return send({who:id,email:user.email,name:me.name,member:me,history,plan,used,limit:plan?.monthly_tests||0,period:period(),connected:!!env.OPENAI_API_KEY})
 }catch(e){
  const code=e.httpStatus||500,error=e.httpStatus?e.message:'Lỗi máy chủ. Hãy thử lại sau.'
  if(isPage)return send('<!doctype html><html lang="vi"><meta charset="utf-8"><link rel="stylesheet" href="/style.css"><main class="wrap"><h1>'+code+'</h1><p>'+error+'</p><a href="/">Về trang chủ</a><a href="/login">Đăng nhập tài khoản khác</a></main></html>',code,'text/html')
  send({error},code)
 }
}
