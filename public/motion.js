(()=>{
 const bar=document.createElement('div')
 bar.className='readline'
 bar.setAttribute('aria-hidden','true')
 document.body.append(bar)
 let scheduled=false
 function refresh(){
  if(scheduled)return
  scheduled=true
  requestAnimationFrame(()=>{
   scheduled=false
   const doc=document.documentElement
   const h=doc.scrollHeight-doc.clientHeight
   const inLesson=/^#(learn|lesson)\//.test(location.hash)
   bar.style.transform='scaleX('+(h>0&&inLesson?Math.max(0,Math.min(1,window.scrollY/h)):0)+')'
  })
 }
 for(const event of ['scroll','resize','pageshow','hashchange'])window.addEventListener(event,refresh,{passive:true})
 if(window.ResizeObserver)new ResizeObserver(refresh).observe(document.body)
 refresh()
})()
