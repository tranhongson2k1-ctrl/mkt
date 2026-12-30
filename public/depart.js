;(()=>{
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 let busy=false,timer,resetTimer,scene,original,base
 const reset=()=>{
  clearTimeout(timer);clearTimeout(resetTimer)
  scene?.remove();base?.remove()
  if(original)original.style.visibility=''
  busy=false
 }
 window.addEventListener('pageshow',reset)
 window.addEventListener('pagehide',reset)
 function element(parent,cls){
  const el=document.createElement('div')
  el.className=cls
  parent.append(el)
  return el
 }
 function animate(node,frames,duration,delay=0,easing='linear'){
  return node.animate(frames,{duration,delay,easing,fill:'both'})
 }
 function depart(course,ai){
  const img=original=course.querySelector('.cover img')
  const rect=img.getBoundingClientRect()
  const w=innerWidth,h=innerHeight
  const width=img.offsetWidth,height=img.offsetHeight
  const size=Math.min(width,height*1.15)
  const visible=rect.bottom>60&&rect.top<h-60
  const x=visible?rect.x+rect.width/2:w*.48
  const y=visible?rect.y+rect.height/2:h*.62
  const cx=x+size*(ai?.03:.083),cy=y+size*(ai?-.03:-.14)
  const art=launchArt[Number(ai)]
  const xf=getComputedStyle(img).transform
  base=element(img.parentNode,'still-art')
  base.setAttribute('aria-hidden','true')
  Object.assign(base.style,{left:img.offsetLeft+'px',top:img.offsetTop+'px',width:width+'px',height:height+'px',transform:xf})
  base.innerHTML=art[0]
  img.style.visibility='hidden'
  scene=element(document.body,'departure'+(ai?' digital':''))
  scene.setAttribute('aria-hidden','true')
  const wash=element(scene,'course-wash')
  const origin=cx+'px '+cy+'px'
  const radius=Math.ceil(Math.hypot(Math.max(cx,w-cx),Math.max(cy,h-cy)))
  animate(wash,[{clipPath:'circle(0px at '+origin+')'},{clipPath:'circle('+radius+'px at '+origin+')'}],650,ai?160:105,'cubic-bezier(.48,.02,.19,1)')
  const actor=element(scene,'flight-art')
  Object.assign(actor.style,{left:x-width/2+'px',top:y-height/2+'px',width:width+'px',height:height+'px'})
  actor.innerHTML=art[1]
  const title=element(scene,'flight-title')
  title.textContent=ai?'AI Studio':'Marketing'
  animate(title,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}],260,550,'ease-out')
  if(ai){
   const dx=w/2-cx,dy=h*.42-cy
   const target=Math.min(245,w*.57,h*.33)/size
   animate(actor,[{transform:xf},{transform:'scale(.93) rotate(-7deg)',offset:.15},{transform:'translate('+dx+'px,'+dy+'px) scale('+target+') rotate(9deg)',offset:.69},{transform:'translate('+dx+'px,'+(dy-5)+'px) scale('+target+') rotate(6deg)',offset:.87},{opacity:1,transform:'translate('+dx+'px,'+dy+'px) scale('+target+') rotate(9deg)'}],1100,0,'cubic-bezier(.38,0,.23,1)')
   for(let i=0;i<3;i++){
    const ring=element(scene,'signal')
    ring.style.left=cx+'px';ring.style.top=cy+'px'
    animate(ring,[{opacity:0,transform:'scale(.26)'},{opacity:.88,offset:.19},{opacity:0,transform:'scale(3.8)'}],575,i*90,'ease-out')
   }
   const orbit=element(scene,'neural')
   orbit.innerHTML='<svg viewBox="0 0 320 320"><g fill="none" stroke="#c0baff" stroke-width="1.5"><circle cx="160" cy="160" r="128" opacity=".7" stroke-dasharray="3 7"/><circle cx="160" cy="160" r="152" opacity=".48"/><ellipse cx="160" cy="160" rx="153" ry="78" transform="rotate(-32 160 160)"/></g><g fill="#9dffe7"><circle cx="32" cy="160" r="6"/><circle cx="160" cy="8" r="5"/><circle cx="288" cy="160" r="5"/><circle cx="160" cy="312" r="7"/></g></svg>'
   animate(orbit,[{opacity:0,transform:'scale(.4) rotate(-70deg)'},{opacity:1,offset:.54},{opacity:1,transform:'scale(1) rotate(18deg)'}],770,310,'ease-out')
  }else{
   const rise=cy+size*1.15
   const run=Math.min(w*.42,rise*.68)
   animate(actor,[{transform:xf},{transform:'translate(-5px,8px) rotate(-4deg)',offset:.19},{transform:'translate('+run*.22+'px,'+(-rise*.28)+'px) rotate(-6deg) scale(1.12)',offset:.53},{transform:'translate('+run+'px,'+(-rise)+'px) rotate(8deg) scale(1.32)'}],840,0,'cubic-bezier(.36,0,.66,.58)')
   for(let i=0;i<18;i++){
    const star=element(scene,'jet-spark')
    star.style.left=cx-size*.09+'px';star.style.top=cy+size*.16+'px'
    const ang=i*2.4,r=30+i*5
    animate(star,[{opacity:0,transform:'scale(.25)'},{opacity:1,offset:.25},{opacity:0,transform:'translate('+(Math.cos(ang)*r-38)+'px,'+(Math.sin(ang)*r+65)+'px) scale(.3)'}],420,140+i*13,'ease-out')
   }
   for(let i=0;i<22;i++){
    const line=element(scene,'streak')
    line.style.left=(i*37%100)+'%';line.style.top=(i*61%120-20)+'%'
    animate(line,[{opacity:0,transform:'rotate(32deg) translateY(-120px)'},{opacity:.6,offset:.45},{opacity:0,transform:'rotate(32deg) translateY(180px)'}],405,300+(i%8)*44)
   }
  }
 }
 document.addEventListener('click',event=>{
  const a=event.target.closest('.course a')
  if(!a||event.defaultPrevented||event.button!==0||event.ctrlKey||event.shiftKey||event.altKey||event.metaKey||a.target||reduce.matches||!Element.prototype.animate)return
  event.preventDefault()
  if(busy)return
  busy=true
  const course=a.closest('.course'),ai=course===document.querySelector('.course+.course'),url=a.href
  try{depart(course,ai)}catch{reset();location.assign(url);return}
  timer=setTimeout(()=>{
   try{sessionStorage.setItem('skill-enter',JSON.stringify({url,at:Date.now(),ai}))}catch{}
   location.assign(url)
   resetTimer=setTimeout(reset,5000)
  },ai?1100:940)
 })
})()
