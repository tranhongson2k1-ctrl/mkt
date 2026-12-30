const $=id=>document.getElementById(id),params=new URLSearchParams(location.search),admin=params.has('admin')
const fragment=new URLSearchParams(location.hash.slice(1)),code=fragment.get('code')
const mode=code?fragment.get('type')==='recovery'?'reset':'confirm':!admin&&['forgot','register'].includes(params.get('mode'))?params.get('mode'):'login'
history.replaceState(null,'',location.pathname+location.search)
const labels={login:'Đăng nhập',register:'Đăng ký',forgot:'Quên mật khẩu',reset:'Đặt mật khẩu mới',confirm:'Xác nhận email'}
const twice=['register','reset'].includes(mode)
if(admin)$('badge').textContent='DÀNH CHO QUẢN TRỊ VIÊN'
$('title').textContent=labels[mode]
$('submit').textContent=mode==='forgot'?'Gửi liên kết khôi phục':labels[mode]
for(const [id,visible] of [['mail',!code],['pass',twice||mode==='login'],['again',twice]]){
 $(id).hidden=!visible;$(id).querySelector('input').disabled=!visible
}
if(twice){
 const p=$('pass').querySelector('input');p.autocomplete='new-password';p.minLength=12;p.placeholder='Ít nhất 12 ký tự'
 $('again').querySelector('input').required=true
}
$('options').innerHTML=mode==='login'?'<a href="/login?mode=forgot">Quên mật khẩu?</a>'+(admin?'<a href="/login">Tài khoản học viên</a>':'<a href="/login?mode=register">Đăng ký tài khoản</a><a href="/login?admin=1">Quản trị viên →</a>'):'<a href="/login">Về đăng nhập</a>'
if(params.has('changed'))$('status').textContent='Đã cập nhật mật khẩu. Hãy đăng nhập lại.'
$('auth').onsubmit=async e=>{
 e.preventDefault()
 const {email,password,again}=Object.fromEntries(new FormData(e.target))
 if(twice&&password!==again){$('status').textContent='Hai mật khẩu chưa khớp.';return}
 $('submit').disabled=true
 $('status').textContent='Đang xử lý…'
 try{
  const response=await fetch('/api/backend?op='+mode,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,admin,code})})
  const data=await response.json()
  if(data.next||data.changed){location.replace(data.changed?'/login?changed=1':data.next);return}
  $('status').textContent=data.notice||data.error
  if(data.notice)e.target.reset()
 }catch{$('status').textContent='Không kết nối được máy chủ.'}finally{$('submit').disabled=false}
}
