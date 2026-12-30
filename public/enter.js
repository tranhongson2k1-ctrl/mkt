;(()=>{
 try{
  const event=JSON.parse(sessionStorage.getItem('skill-enter'))
  sessionStorage.removeItem('skill-enter')
  if(!event||event.url!==location.href||Date.now()-event.at>8000||matchMedia('(prefers-reduced-motion:reduce)').matches)return
  const el=document.createElement('div')
  el.className='skill-enter'+(event.ai?' digital':'')
  el.setAttribute('aria-hidden','true')
  document.body.append(el)
  setTimeout(()=>el.remove(),550)
 }catch{}
})()
