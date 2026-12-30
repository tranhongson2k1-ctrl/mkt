const $=id=>document.getElementById(id),uid=document.querySelector('meta[name=skill-user]').content
const names={grant:'Cấp gói',cancel:'Thu hồi gói',block:'Khóa tài khoản',unblock:'Mở khóa'}
let offset=0,selected,query='',version=0,busy=false
const date=t=>new Date(t).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'})
async function api(action,body){
 const res=await fetch('/api/backend?op='+action,body?{method:'POST',headers:{'Content-Type':'application/json','X-Skill-User':uid},body:JSON.stringify(body)}:{cache:'no-store'})
 if(res.status===401){location.replace('/login?admin=1');throw Error('Hết phiên')}
 const d=await res.json()
 if(!res.ok)throw Error(d.error)
 return d
}
function row(table,cells){
 const tr=document.createElement('tr')
 for(const x of cells){
  const td=document.createElement('td')
  if(Array.isArray(x)){
   const sub=document.createElement('span')
   sub.textContent=x[1];td.append(x[0],sub)
  }else td.append(x)
  tr.append(td)
 }
 $(table).append(tr)
}
async function list(){
 const seq=++version
 $('status').textContent='Đang tải…'
 try{
  const data=await api('people&offset='+offset+'&search='+encodeURIComponent(query))
  if(seq!==version)return
  $('people').replaceChildren();$('events').replaceChildren()
  for(const p of data.rows){
   const btn=document.createElement('button')
   btn.className='minor';btn.textContent='Quản lý';btn.onclick=()=>show(p)
   const count=k=>p.progress.find(x=>x.course===k)?.completed??'—'
   row('people',[[p.name||'Chưa đặt tên',p.email],p.is_admin?'Quản trị viên':p.blocked?'Đã khóa':'Hoạt động',count('marketing')+' · '+count('ai'),[p.plan?.title||'Cơ bản',p.plan?date(p.plan.expires):''],p.used+' / '+(p.plan?.monthly_tests||0),btn])
  }
  for(const ev of data.events)row('events',[date(ev.created_at),[names[ev.action],ev.detail.title||''],ev.target,ev.actor])
  $('page').textContent='Trang '+(offset/20+1)
  $('prev').disabled=offset===0;$('next').disabled=!data.more
  $('status').textContent=data.rows.length?'':'Không tìm thấy học viên.'
 }catch(e){$('status').textContent=e.message}
}
function show(p){
 selected=p
 $('err').textContent=''
 $('target').textContent=p.email
 $('current').textContent='ID · '+p.id+' — '+(p.plan?.title||'Cơ bản')
 $('plan').reset()
 $('block').hidden=p.is_admin
 $('block').textContent=p.blocked?names.unblock:names.block
 $('cancel').hidden=!p.plan
 $('edit').showModal()
}
async function change(cmd,values={}){
 if(busy||!confirm(names[cmd]+' cho '+selected.email+'?'+(cmd==='grant'?' Gói '+values.title+' · '+values.days+' ngày · '+values.limit+' lượt AI mỗi tháng.':'')))return
 busy=true
 try{await api('change',{...values,id:selected.id,cmd});$('edit').close();await list()}
 catch(e){$('err').textContent=e.message}
 finally{busy=false}
}
$('plan').onsubmit=e=>{
 e.preventDefault()
 const v=Object.fromEntries(new FormData(e.target))
 for(const key of ['days','price','limit'])v[key]=Number(v[key])
 change('grant',v)
}
$('cancel').onclick=()=>change('cancel')
$('block').onclick=()=>change(selected.blocked?'unblock':'block')
$('close').onclick=()=>$('edit').close()
$('prev').onclick=()=>{offset=Math.max(0,offset-20);list()}
$('next').onclick=()=>{offset+=20;list()}
$('search').onsubmit=e=>{e.preventDefault();query=e.target.querySelector('input').value.trim();offset=0;list()}
$('logout').onclick=async()=>{try{await api('logout',{});location.replace('/login?admin=1')}catch(e){$('status').textContent=e.message}}
list()
