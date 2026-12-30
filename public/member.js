;(()=>{
const slot=document.getElementById('user-slot'),scope=document.querySelector('meta[name=skill-user]').content
const safe=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const person='<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'
const svg=path=>'<svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="none" aria-hidden="true">'+path+'</svg>'
const menus=[['info','Thông tin tài khoản',person],['plan','Gói hiện có','<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/>'],['ai','Hạn mức AI','<path d="M10 3Q11 12 20 13Q11 14 10 23Q9 14 1 13Q9 12 10 3ZM19 1v6m-3-3h6"/>']]
const signout='/login'
slot.innerHTML='<button id="userbtn" title="Tài khoản" aria-label="Tài khoản" aria-controls="user-menu" aria-expanded="false">'+svg(person)+'</button><div hidden id="user-menu"><div id="username">Tài khoản Skill Lab</div>'+menus.map(([id,title,icon])=>'<button data-view="'+id+'">'+svg(icon)+title+'</button>').join('')+'<a href="'+signout+'" target="_top">'+svg('<path d="M10 4H4v16h6M9 12h12m-5-5 5 5-5 5"/>')+'Đăng xuất</a></div>'
const logout=slot.querySelector('a')
if(document.querySelector('meta[name=skill-admin]')){
 const link=document.createElement('a')
 link.href='/admin';link.textContent='Trang quản trị';logout.before(link)
}
logout.onclick=async e=>{
 e.preventDefault()
 try{await request('logout',{});location.replace('/login')}catch(err){alert(err.message)}
}
const by=id=>document.getElementById(id),menu=by('user-menu'),toggle=by('userbtn')
const dlg=document.createElement('dialog')
dlg.id='member-dialog'
dlg.setAttribute('aria-labelledby','member-title')
document.body.append(dlg)
const keys=['ml-180-work-v2','ai-studio-v1']
const read=k=>{try{return localStorage.getItem(k)}catch{return null}}
window.addEventListener('hashchange',()=>{if(dlg.open)dlg.close()})
dlg.addEventListener('click',event=>{if(event.target.closest('a[href^="/"]'))dlg.close()})
let data,view='',pending=false
function openMenu(show){menu.hidden=!show;toggle.setAttribute('aria-expanded',String(show))}
toggle.onclick=()=>openMenu(menu.hidden)
document.addEventListener('click',e=>{if(!slot.contains(e.target))openMenu(false)})
document.addEventListener('focusin',e=>{if(!slot.contains(e.target))openMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){openMenu(false);toggle.focus()}})
dlg.onclose=()=>{view='';data=null;toggle.focus()}
dlg.onclick=e=>{if(e.target===dlg&&!pending)dlg.close()}
function change(e){
 const target=e.target.closest('[data-view]')
 if(target&&!pending)show(target.dataset.view)
}
slot.addEventListener('click',change)
dlg.addEventListener('click',change)
async function request(path,body){
 const res=await fetch('/api/backend?op='+path,body?{method:'POST',headers:{'Content-Type':'application/json','X-Skill-User':scope},body:JSON.stringify(body)}:{cache:'no-store'})
 if(res.status===401){location.assign('/login');throw Error('Phiên đăng nhập đã hết.')}
 if(!res.headers.get('Content-Type')?.includes('application/json'))throw Error('Cần đăng nhập vào website để tải thông tin.')
 const x=await res.json()
 if(!res.ok)throw Error(x.error||'Không thể hoàn tất yêu cầu.')
 if(x.who&&x.who!==scope)throw Error('Tài khoản đã thay đổi. Hãy tải lại trang.')
 return x
}
function identify(x){
 data=x
 by('username').textContent=x.member?.name||x.name||x.email||'Tài khoản Skill Lab'
}
const date=s=>s?new Date(s.includes('T')?s:s.replace(' ','T')+'Z').toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}):'Không giới hạn'
const tabs=()=>'<div class="member-tabs">'+[['info','Thông tin cơ bản'],['progress','Tiến trình']].map(([k,t])=>'<button data-view="'+k+'" aria-pressed="'+(view===k)+'">'+t+'</button>').join('')+'</div>'
const access='<div class="member-access"><a href="/login?mode=forgot">Đặt lại mật khẩu qua email →</a></div>'
function progress(){
 let total=0
 const cards=keys.map((k,i)=>{
 let db={},n=0
 try{db=JSON.parse(read(k+':'+scope))||{}}catch{}
 while(n<180&&db[n+1]?.done)n++
 total+=n
 const path=i?'/ai#learn/':'/marketing.html#lesson/'
 return '<section class="member-stat"><div><b>'+(i?'AI Studio':'Marketing')+'</b><span>'+n+' / 180 buổi</span></div><progress max="180" value="'+n+'"></progress><div><a href="'+path+Math.min(180,n+1)+'">'+(n===180?'Ôn lại':'Học buổi '+(n+1))+' →</a><a href="'+(i?'/ai#backup':'/marketing.html#account')+'">Tệp sao lưu</a></div><div class="sync"><button data-upload="'+i+'">Lưu lên máy chủ</button><button data-pull="'+i+'">Tải về máy này</button></div></section>'
 }).join('')
 return tabs()+'<p>Đã hoàn thành <b>'+total+' / 360 buổi</b> trên trình duyệt này. Sao lưu từng khóa trước khi chuyển máy.</p>'+cards

}
function basics(){
 return tabs()+'<form id="member-form"><label>Tên hiển thị<input name="name" autocomplete="name" required maxlength="64" placeholder="Họ và tên" value="'+safe(data.member?.name||data.name)+'"></label><label>Email đăng nhập<input readonly value="'+safe(data.email||'Email đã xác nhận')+'"></label><label>Nghề nghiệp · Tùy chọn<input name="job" maxlength="90" placeholder="Ví dụ · Chuyên viên Marketing" value="'+safe(data.member?.job)+'"></label><p>'+(data.member?'Đã đăng ký hồ sơ ngày '+date(data.member.joined):'Bạn đã đăng nhập. Tạo hồ sơ học viên để lưu thông tin này trên Skill Lab.')+'</p><button class="primary">'+(data.member?'Lưu thay đổi':'Đăng ký hồ sơ học viên')+'</button></form><details><summary>Khôi phục mật khẩu</summary>'+access+'</details>'
}
function plan(){
 const p=data.plan
 return '<section class="member-plan"><small>GÓI HIỆN CÓ</small><h3>'+safe(p?.title||'Cơ bản')+'</h3><p>'+safe(p?.description||'Quyền học Marketing và AI Studio theo quyền truy cập website. Không thu phí khóa học tại đây.')+'</p><div>Thời hạn · '+(p?date(p.starts)+' – '+date(p.expires):'Theo quyền truy cập website')+'</div><div>'+data.limit+' lượt thử AI / tháng</div></section><h3>Lịch sử mua gói</h3>'+(data.history.map(h=>'<section class="member-stat"><b>'+safe(h.title)+'</b><p>'+date(h.starts)+' – '+date(h.expires)+' · '+(h.active?'Đang hiệu lực':h.status==='paid'?'Ngoài thời hạn':h.status==='refunded'?'Đã hoàn tiền':h.status==='cancelled'?'Đã hủy':'Chờ xác nhận')+'</p>'+ (h.paid_vnd!=null?Number(h.paid_vnd).toLocaleString('vi-VN')+' ₫':'')+'</section>').join('')||'<p>Chưa có giao dịch mua gói trên Skill Lab.</p>')+'<button class="primary" data-view="ai">Xem hạn mức AI →</button>'
}
function ai(){
 const ok=data.connected&&data.member&&data.used<data.limit
 return '<section class="member-stat"><div><b>Tháng '+data.period.split('-').reverse().join('/')+'</b><span>'+data.used+' / '+data.limit+' lượt</span></div><progress max="'+Math.max(1,data.limit)+'" value="'+data.used+'"></progress><p>'+(data.connected?'Đã cấu hình API':'Chưa cấu hình API trên máy chủ')+' · Còn '+Math.max(0,data.limit-data.used)+' lượt</p></section><h3>Thử AI trên Skill Lab</h3>'+(ok?'<form id="try-api"><label>Câu lệnh thử<textarea name="prompt" required maxlength="1200" rows="3" placeholder="Nhập yêu cầu, tối đa 1.200 ký tự"></textarea></label><p>Khi bấm chạy, nội dung sẽ được gửi tới OpenAI. Không nhập dữ liệu riêng tư hoặc khóa API.</p><button class="primary">Chạy thử · 1 lượt</button></form><div id="api-answer"></div>':'<p>'+(data.member?'':'Đăng ký hồ sơ học viên trong Thông tin tài khoản. ')+'Để chạy thử, quản trị viên cần kết nối API và cấp lượt cho gói của bạn.</p>')+'<h3>Mua tín dụng API riêng</h3><p>Thanh toán trên trang OpenAI chỉ nạp tín dụng cho tài khoản API của bạn. Giao dịch này không tăng hạn mức hay tự kết nối với Skill Lab.</p><div class="member-access"><a class="primary" href="https://platform.openai.com/settings/organization/billing/overview" target="_blank" rel="noopener">Mua tín dụng API ↗</a><a href="https://platform.openai.com/playground" target="_blank" rel="noopener">Thử trên OpenAI ↗</a></div>'
}
function frame(html){
 dlg.innerHTML='<section class="member-body"><div class="member-head"><h2 id="member-title">'+(menus.find(x=>x[0]===view)?.[1]||'Thông tin tài khoản')+'</h2><button aria-label="Đóng" id="close-user">×</button></div>'+html+'<div id="member-msg" role="status"></div></section>'
 by('close-user').onclick=()=>dlg.close()
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
async function show(key){
 openMenu(false)
 view=key
 if(key!=='progress'&&!data){
  frame('<p>Đang tải thông tin…</p>')
  try{identify(await request('me'))}catch(e){if(view===key)frame('<p>'+safe(e.message)+'</p><button class="primary" data-view="'+key+'">Thử lại</button>'+access);return}
  if(view!==key)return
 }
 frame(({progress,info:basics,plan,ai})[key]())
 for(const button of dlg.querySelectorAll('[data-upload],[data-pull]'))button.onclick=async()=>{
  const push=button.hasAttribute('data-upload'),i=Number(button.dataset.upload??button.dataset.pull)
  const course=i?'ai':'marketing',key=keys[i]+':'+scope,msg=by('member-msg')
  if(pending)return
  pending=true
  try{
   if(push){
    const payload=JSON.parse(read(key)||'{}')
    if(!Object.keys(payload).length)throw Error('Chưa có dữ liệu để lưu.')
    if(!confirm('Ghi đè bản trên máy chủ của khóa này bằng tiến trình và nội dung bài làm trên máy hiện tại?'))return
    await request('save',{course,payload})
    msg.textContent='Đã lưu khóa '+(i?'AI':'Marketing')+' lên máy chủ.'
   }else{
    const r=await request('backup&course='+course)
    if(!confirm('Thay tiến độ khóa này trên máy bằng bản lưu ngày '+date(r.updated_at)+'?'))return
    localStorage.setItem(key,JSON.stringify(r.payload));location.reload()
   }
  }catch(e){msg.textContent=e.message}finally{pending=false}
 }
 const form=dlg.querySelector('form')
 if(form)form.onsubmit=async e=>{
  e.preventDefault()
  if(pending)return
  pending=true
  const button=form.querySelector('button'),msg=by('member-msg')
  button.disabled=true
  msg.textContent='Đang xử lý…'
  try{
   const isTest=form.id==='try-api'
   const result=await request(isTest?'test':'profile',Object.fromEntries(new FormData(form)))
   if(isTest)data.used=result.used
   else identify(result)
   if(!dlg.open||view!==key)return
   await show(key)
   if(isTest){const response=document.createElement('p');response.textContent=result.answer;response.className='member-stat';dlg.querySelector('section.member-stat').after(response)}
   else by('member-msg').textContent='Đã lưu hồ sơ.'
  }catch(err){msg.textContent=err.message;button.disabled=false}finally{pending=false}
 }
}
})()
