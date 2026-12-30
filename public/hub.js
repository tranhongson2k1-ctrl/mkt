const tracks=[
['Marketing','marketing.html#','lesson/','study.svg','ml-180-work-v2:'+document.querySelector('meta[name=skill-user]').content,mods,mods.flatMap(m=>m.lessons.map(l=>[l.name,m.title,l.product]))],
['AI Studio','/ai#','learn/','studio/bot.svg','ai-studio-v1:'+document.querySelector('meta[name=skill-user]').content,modules,modules.flatMap(m=>m.rows.map(l=>[l[0],m.name,l[7]]))]
]
const get=id=>document.getElementById(id),input=document.querySelector('input'),plain=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
function draw(){
let total=0
get('cards').innerHTML=tracks.map(([name,url,route,img,key,parts,list],i)=>{
let db={},done=0
try{db=JSON.parse(localStorage.getItem(key))||{}}catch{}
while(done<180&&db[done+1]?.done)done++
total+=done
let n=Math.min(done+1,180)
return `<section class="course"><a class="cover" href="${url}home"><img src="${img}" alt=""><small>Khóa 0${i+1}</small><h2>${name}</h2><span>${parts.length} học phần · 180 buổi</span></a><div class="inside2"><div class="flex"><b>${done} / 180 buổi</b><span>${Math.floor(done/180*100)}%</span></div><div class="meter"><div style="width:${done/1.8}%"></div></div><small>Buổi ${String(n).padStart(2,'0')} · ${list[n-1][1]}</small><h3>${list[n-1][0]}</h3><div class="actions2"><a class="go" href="${url+route+n}">${done===180?'Ôn lại':done||db[n]?'Học tiếp':'Bắt đầu học'} <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round"><path d="M3 10h14m-6-6 6 6-6 6"/></svg></a><a href="${url}road">Lộ trình</a><a href="${url}${i?'folio':'note'}">${i?'Hồ sơ':'Sổ tay'}</a></div></div></section>`
}).join('')
get('count').innerHTML=`<div aria-hidden="true" class="dial" style="--fill:${total/3.6}%"><svg viewBox="0 0 24 24" width="26" height="26" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="none"><path d="M3 5q5-2 9 1 4-3 9-1v15q-5-2-9 0-4-2-9 0ZM12 6v14"/></svg></div><div><strong>${total} / 360</strong>buổi đã học</div>`
}
input.oninput=()=>{let q=plain(input.value.trim()),out=get('results');out.replaceChildren();if(!q)return
tracks.forEach(([name,url,route,,,,ls])=>ls.forEach(([t,m,p],i)=>{if(i+1!=+q&&!plain([name,t,m,p].join(' ')).includes(q))return
let a=document.createElement('a'),s=document.createElement('small');a.className='entry';a.href=url+route+(i+1);s.textContent=name+' · Buổi '+(i+1)+' · '+m;a.append(s,t);out.append(a)}))
if(!out.children.length)out.textContent='Không tìm thấy bài phù hợp. Hãy thử một từ khóa ngắn hơn.'}
draw();window.onpageshow=draw;window.onstorage=draw;if(location.hash=='#save')get('save').open=true
