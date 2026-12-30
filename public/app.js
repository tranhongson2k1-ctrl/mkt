const lessons=mods.flatMap(m=>m.lessons),$=id=>document.getElementById(id),main=document.querySelector('main'),storeKey='ml-180-work-v2:'+document.querySelector('meta[name=skill-user]').content,pad=n=>String(n).padStart(2,'0'),colors=['#d7f1e4','#deebff','#ffe7d4','#eae5fb','#ffefd0'],esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),date=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
let db={},saved=true,toastTimer,cur=1,active=0
try{db=JSON.parse(localStorage.getItem(storeKey)||'{}')}catch{saved=false}
const rec=n=>db[n]||{},update=(n,o)=>{db[n]={...rec(n),...o};persist()},persist=()=>{try{localStorage.setItem(storeKey,JSON.stringify(db));saved=true}catch{saved=false;notify('Không thể lưu. Hãy xuất bản sao ở Hồ sơ.')}},notify=s=>{$('toast').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',3300)},modal=s=>{$('inside').innerHTML=s;$('dlg').showModal()}
const link=(h,t,c='link')=>`<a class="${c}" href="#${h}">${t}</a>`,btn=(fn,t,c='btn')=>`<button type="button" class="${c}" onclick="${fn}">${t}</button>`,header=(h,b='')=>`<div class="head"><h1>${h}</h1>${b}</div>`
function count(m){return m.lessons.filter(l=>l.id<cur).length}
function status(n){return n<cur?`<span class="badge">${icon('check',17)}Đã đạt</span>`:n>cur?`<span class="badge locked">${icon('lock',17)}Đã khóa</span>`:`<span class="badge">${icon('play',16)}${rec(n).open?'Đang học':'Sẵn sàng'}</span>`}
function row(l){return `<a class="item ${l.id>cur?'dim':''}" href="#lesson/${l.id}"><span class="num">${pad(l.id)}</span><span><b>${l.name}</b><small>${l.product} · ${rec(l.id).done?rec(l.id).score+' điểm · '+rec(l.id).done:'60 phút'}</small></span>${status(l.id)}</a>`}
function banner(i){return `<div class="banner" style="background:${colors[i%5]}">${illustration(i)}<span class="tag">Học phần ${pad(i+1)}</span><span class="status">${mods[i].lessons[0].id>cur?icon('lock',18):count(mods[i])===mods[i].lessons.length?icon('check'):''}</span></div>`}
function cards(ms){return '<div class="grid">'+ms.map(m=>{let i=mods.indexOf(m);return link('module/'+i,banner(i)+`<div class="box"><h3>${m.title}</h3><p class="cardout">${m.out}</p><div class="row muted"><span class="meta">${icon('road',16)}${m.lessons.length} bài học</span><span>${count(m)}/${m.lessons.length} bài</span></div><div class="track"><i style="width:${count(m)*100/m.lessons.length}%"></i></div></div>`,'card')}).join('')+'</div>'}
function home(){
let d=new Date(),n=Math.min(cur,180),l=lessons[n-1],pct=Math.round((cur-1)/180*100),wk=Array.from({length:7},(_,i)=>{let a=new Date(d);a.setDate(d.getDate()-(d.getDay()+6)%7+i);let done=Object.values(db).some(r=>r.done===date(a))
return `<div class="day ${done?'done':''} ${date(a)==date(d)?'today':''}">${i==6?'CN':'T'+(i+2)}<i>${done?icon('check',16):a.getDate()}</i></div>`}).join('')
let start=Math.min(l.m,10)
return header('Marketing cho người đi làm',`<div class="meta">${icon('cal')}${['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'][d.getDay()]}, ${d.getDate()} tháng ${d.getMonth()+1}, ${d.getFullYear()}</div>`)+`
<div class="dash"><section class="hero"><img src="study.svg" alt=""><div class="eyebrow">${cur>180?'Đã hoàn thành khóa học':'Thực hành hôm nay'}</div><h2 class="${l.name.length>35?'long':''}">${l.name}</h2><div class="targetout">${l.product}</div><div class="meta">Bài ${pad(n)} &nbsp;·&nbsp; Học phần ${pad(l.m+1)} &nbsp;·&nbsp; ${icon('time',17)} 60 phút</div>
${link('lesson/'+n,icon('play',18)+(cur>180?'Ôn tập':rec(n).open?'Tiếp tục học':'Bắt đầu học'),'btn')}</section>
<section class="panel"><h3>Tiến độ học tập</h3><div class="stats"><div class="ring" style="--p:${pct}%"><strong>${pct}%</strong></div><div><b>${cur-1} / 180</b><div class="muted">Bài đã hoàn thành</div><span class="meta">${icon('road',16)}${mods.filter(m=>count(m)==m.lessons.length).length}/13 học phần</span></div></div><div class="week" aria-label="Ngày hoàn thành bài trong tuần">${wk}</div></section></div>
<div class="orient"><span>${icon("target",22)} Từ số 0 · 180 bài thực hành · 13 học phần</span>${btn("startGuide()","Cách học trong 60 phút","link")}</div><div class="row section"><h2>Lộ trình học tập</h2>${link('road','Xem tất cả (13)')}</div>${cards(mods.slice(start,start+3))}`}
function road(){return header('Lộ trình học tập','<span class="meta">13 học phần · 180 bài học</span>')+`<label class="search">${icon('find')}<input type="search" placeholder="Tìm bài theo tên, số bài hoặc chủ đề…" oninput="filterLessons(this.value)"></label><div id="matches">${cards(mods)}</div>`}
function filterLessons(q){const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d');q=clean(q.trim())
$('matches').innerHTML=!q?cards(mods):'<div class="panel">'+(lessons.filter(l=>clean(l.name+' '+l.product+' '+l.body+' '+mods[l.m].title).includes(q)||+q===l.id).map(row).join('')||'Chưa tìm thấy bài phù hợp.')+'</div>'}
function modulePage(i){let m=mods[i];return link('road','Lộ trình học tập / Học phần '+pad(i+1),'back')+`<div class="panel module"><div class="row">${banner(i)}<div><h2>${m.title}</h2><p>${m.goal}</p><p class="muted">Sản phẩm cuối phần · ${m.out}</p>${btn("sample("+i+")","Xem mẫu bàn giao","link")}</div></div><div class="list">${m.lessons.map(row).join('')}</div></div>`}
const customs={
1:['Quán có 40 người hỏi nhưng chỉ 12 người mua. Bước đầu nào có căn cứ nhất?', 'Đọc các cuộc chưa mua, hỏi nguyên nhân rồi kiểm tra giờ giao có khả thi không.','Mua thêm quảng cáo vì chắc chắn quán đang thiếu người biết đến.','Giảm giá toàn bộ thực đơn vì chắc chắn khách đang ngại giá.'],
2:['Việc nào thuộc bán hàng trực tiếp?', 'Xác nhận món, giá, thời gian và địa điểm của một đơn cụ thể.','So nhu cầu ăn trưa của ba tòa nhà.','Mua lượt hiển thị thực đơn.'],
3:['Nhận cọc 20% của 5 đơn giá 4 triệu mỗi đơn. Quán thu được bao nhiêu?', '4 triệu','20 triệu','1 triệu'],
4:['Khách nói muốn học nhóm tối, tối đa 1 triệu mỗi tháng. Chi tiết nào là giới hạn chi trả?', 'Mức một triệu mỗi tháng','Lịch tối','Học nhóm'],
5:['Dịch vụ đắt hơn 20.000 đồng nhưng tiết kiệm một giờ di chuyển. Cần làm gì để hiểu mức giá trị?', 'Hỏi khách đánh đổi giữa thời gian và tiền thế nào.','Luôn coi dịch vụ đắt hơn là tốt hơn.','Chỉ so giá niêm yết.'],
6:['Phí vận chuyển nằm trong phần nào của mô hình kinh doanh nếu doanh nghiệp trả cho đối tác giao hàng?', 'Cơ cấu chi phí','Nguồn thu','Nhóm khách'],
7:['Quy định khách nhận suất ăn tại sảnh thuộc quyết định nào?','Phân phối','Giá bán','Xúc tiến'],
8:['Mã phiếu khách có thể tra cứu minh họa rõ nhất cho yếu tố nào?', 'Bằng chứng hữu hình của dịch vụ','Giá niêm yết','Kênh quảng cáo'],
9:['Để xem khung giờ mới có thuận tiện hơn, chọn số nào?', 'Tỷ lệ có mặt trên số lịch xác nhận và lý do vắng','Lượt thích bài đăng','Tổng người theo dõi'],
10:['90 người để số, 36 đã khảo sát. Tỷ lệ từ số tới khảo sát là bao nhiêu?','40%','60%','25%'],
11:['Muốn có 20 hợp đồng với tỷ lệ chốt sau khảo sát là 25%, cần bao nhiêu khảo sát?','80','50','100'],
102:['6 triệu đồng cho 120.000 hiển thị. CPM là bao nhiêu?','50.000 đồng','30.000 đồng','500 đồng'],
105:['Chi 6 triệu, doanh thu quy gán 300 triệu. ROAS bằng bao nhiêu?','50 lần','5 lần','12,5 lần'],
108:['Biên gộp 25%. Chỉ xét quảng cáo và giá vốn, ROAS hòa vốn là bao nhiêu?','4 lần','2,5 lần','25 lần']}
function quiz(l){let n=l.id,m=mods[l.m].lessons.filter(x=>x.id!=n),q=customs[n]||['Để hoàn thành “'+l.product+'”, thao tác nào giải quyết trực tiếp nhiệm vụ của bài này?',l.steps[1],m[(n*3)%m.length].steps[1],m[(n*3+3)%m.length].steps[1]],order=[[1,2,3],[2,1,3],[3,2,1],[3,1,2],[2,3,1],[1,3,2]][(n*13+3)%6]
return `<div id="quiz"><h2>Kiểm tra nhanh</h2><p>${q[0]}</p>${order.map(x=>`<label><input type="radio" name="quick" ${rec(n).quiz&&x===1?'checked':''} onchange="choose(${n},${x})"><span>${q[x]}</span></label>`).join('')}<strong id="feedback" class="badge">${rec(n).quiz?'Chính xác. Bạn có thể làm bài thực hành.':''}</strong></div>`}
function choose(n,x){update(n,{quiz:x===1});$('feedback').textContent=x===1?'Chính xác. Bạn có thể làm bài thực hành.':'Chưa đúng. Đọc lại ví dụ và chọn lại nhé.'}
function lesson(n){let l=lessons[n-1],m=mods[l.m],r=rec(n),crumb=link('module/'+l.m,'Học phần '+pad(l.m+1)+' / '+m.title,'back')
if(n>cur)return crumb+`<div class="panel"><h2 class="flex">${icon('lock',24)} Bài ${pad(n)} · ${l.name}</h2><p class="section">Hãy hoàn thành bài ${pad(cur)} trước. Bạn cần trả lời đúng câu kiểm tra, làm bài thực hành, đạt ít nhất 80/100 điểm tự chấm và sửa toàn bộ lỗi cốt lõi.</p>${link('lesson/'+cur,'Học bài '+pad(cur),'btn')}</div>`
active=n;update(n,{open:true})
return crumb+`<div class="learn"><article class="panel article"><div class="row"><span class="eyebrow">Bài ${pad(n)} / 180</span>${btn('star('+n+')',icon('save',17)+'<span id="star">'+(r.star?'Đã lưu':'Lưu bài')+'</span>','light')}</div><h1>${l.name}</h1>${guide(l)}${n<cur?'<div class="example"><strong>Đã hoàn thành · '+r.score+'/100 điểm</strong>Ngày đạt '+r.done+'</div>':quiz(l)}
${work(l)}<div class="muted" id="savestatus">${saved?'Tự lưu trên trình duyệt này':'Trình duyệt chưa lưu được dữ liệu'}</div>
<div class="actions">${n==cur?btn('review('+n+')','Đối chiếu và tự chấm'):n<180?link('lesson/'+(n+1),'Bài tiếp theo','btn'):link('home','Tổng quan','btn')}${btn('copyWork('+n+')','Sao chép để gửi gia sư','light')}${btn('exportWork('+n+')','Xuất phiếu','light')}</div>
<div id="review">${n<cur?solution(l):''}</div>
<div id="note"><h2>Ghi chú cá nhân</h2>${hint("Không bắt buộc và không tính điểm. Ghi điều bạn dễ quên hoặc muốn thử trong công việc.","Lần sau, kiểm tra số người hỏi trùng trước khi tính tỷ lệ chốt.")}<textarea rows="4" placeholder="Điều cần nhớ, ví dụ mới hoặc lỗi cần sửa…" oninput="update(${n},{note:this.value})">${esc(r.note)}</textarea></div></article>
<aside class="stack"><div class="panel"><h3>Buổi học</h3><div id="clock" class="timer"></div><div class="actions">${btn('toggleTimer()','<span id="toggle"></span>')}${btn('resetTimer()','Đặt lại','light')}</div><div class="muted" id="phase"></div></div>
<div class="panel"><h3>Hỗ trợ làm bài</h3>${tools()}</div>
<div class="panel"><h3>Trong học phần</h3>${m.lessons.map(x=>`<a href="#lesson/${x.id}" class="item ${x.id>cur?'dim':''}" style="font-size:.89rem">${x.id<cur?icon('check',16):x.id>cur?icon('lock',16):icon('play',16)} <span>${x.id}. ${x.name}</span></a>`).join('')}</div></aside></div>`}
function star(n){update(n,{star:!rec(n).star});$('star').textContent=rec(n).star?'Đã lưu':'Lưu bài'}
const rubric=n=>['Hiểu đúng vấn đề','Lập luận và phương pháp','Khả năng áp dụng','Số liệu và căn cứ','Bảo vệ quyết định']
const weights=n=>[20,20,25,20,15]
function review(n){if(!rec(n).quiz)return notify('Bạn cần trả lời đúng câu kiểm tra nhanh.')
if(!['a','b','c','text'].every(k=>rec(n)[k]?.trim()))return notify('Cần điền cả ba bước và bản gửi quản lý trước khi đối chiếu.')
$('review').innerHTML=solution(lessons[n-1])+`<div class="rubric"><h3>Tự chấm bài</h3><p class="muted">Bạn tự đánh giá phần tự luận theo gợi ý hoặc nhận xét của gia sư. Chọn đủ khi câu trả lời có bằng chứng, một phần nếu chưa giải thích rõ, thiếu nếu chưa thực hiện hoặc sai bản chất. Website chấm tự động câu kiểm tra nhanh.</p>${rubric(n).map((t,i)=>`<label><span>${t}${hint(scoreHelp[i])}</span><select onchange="score()" class="rates"><option value="0">Thiếu · 0</option><option value=".5">Một phần · ${weights(n)[i]/2}</option><option value="1">Đủ · ${weights(n)[i]}</option></select></label>`).join('')}</div><label><input type="checkbox" id="fixed"> Tôi đã kiểm tra và sửa hết lỗi kiến thức cốt lõi.</label><div class="actions"><b id="points">0 / 100 điểm</b>${btn('finish('+n+')',n===180?'Hoàn tất khóa học':'Hoàn thành và mở bài mới')}</div><p class="muted">Cần đạt từ 80 điểm. Nếu chưa đạt, chỉnh lại bài làm và chấm lại.</p>`
$('review').scrollIntoView({block:'start',behavior:'smooth'})}
function score(){let pts=[...document.querySelectorAll('.rates')].reduce((a,v,i)=>a+Number(v.value)*weights(active)[i],0);$('points').textContent=pts+' / 100 điểm';return pts}
function finish(n){if(n!==cur||!rec(n).quiz||!rec(n).text?.trim()||score()<80||!$('fixed').checked)return notify('Cần đạt 80 điểm và xác nhận đã sửa lỗi.')
update(n,{done:date(new Date()),score:score(),started:null,left:0});if(!saved)return;location.hash=n<180?'lesson/'+(n+1):'home';notify(n<180?'Bạn đã mở bài '+pad(n+1)+'!':'Bạn đã hoàn thành 180 bài!')}
async function copyWork(n){let l=lessons[n-1];if(!rec(n).text?.trim())return notify('Hãy nhập bài làm trước.')
let s='Hãy chấm bài '+n+' – '+l.name+' của tôi trên thang 100 theo các mục '+rubric(n).map((r,i)=>r+' '+weights(n)[i]).join(', ')+'. Chỉ ra lỗi cần sửa và chờ tôi sửa nếu chưa đạt 80 hoặc còn lỗi cốt lõi.\nVí dụ: '+l.ex+'\n'+dossier(l)
try{await navigator.clipboard.writeText(s);notify('Đã sao chép. Dán vào cuộc trò chuyện để gửi gia sư.')}catch{modal('<h3>Sao chép bài làm</h3><textarea rows="10" onclick="this.select()">'+esc(s)+'</textarea>')}}
function remain(n){let r=rec(n);return Math.max(0,(r.left??3600)-(r.started?Math.floor((Date.now()-r.started)/1000):0))}
function tick(){if(!active||!$('clock'))return;let t=remain(active);$('clock').textContent=pad(Math.floor(t/60))+':'+pad(t%60);$('toggle').textContent=t==0?'Học lại':rec(active).started?'Tạm dừng':t==3600?'Bắt đầu':'Tiếp tục';$('phase').textContent=t>3300?'00–05′ · Ôn lại kiến thức':t>2580?'05–17′ · Đọc bài':t>1800?'17–30′ · Phân tích ví dụ':t>600?'30–50′ · Thực hành':t?'50–60′ · Đối chiếu và sửa lỗi':'Đã hết 60 phút. Bạn có thể tiếp tục làm bài.'}
function toggleTimer(){let t=remain(active);update(active,{left:t||3600,started:rec(active).started&&t?null:Date.now()});tick()}
function resetTimer(){update(active,{left:3600,started:null});tick()}
setInterval(tick,1000)
function dataTable(){let tab=a=>'<div class="scroll"><table>'+a.map((s,i)=>'<tr>'+s.split('|').map(v=>i?'<td>'+v+'</td>':'<th>'+v+'</th>').join('')+'</tr>').join('')+'</table></div>'
modal('<h2>Số liệu giả định</h2><p>Đơn vị tiền là triệu đồng. Mỗi tin tương ứng một người nhắn duy nhất.</p><h3>Ba tháng</h3>'+tab(['Kỳ|Chi|Tiếp cận|Tin|SĐT|Khảo sát|Ký|Doanh số','T1|15|150.000|250|100|40|10|500','T2|20|230.000|400|140|42|8|400','T3|25|350.000|625|175|35|5|250'])+'<h3>Ba chiến dịch · Biên gộp 25%</h3>'+tab(['Chỉ số|A|B|C','Chi|6|6|6','Hiển thị|200.000|120.000|80.000','Nhấp|4.000|3.600|1.600','Tin|200|120|60','SĐT|60|72|48','Khảo sát|12|24|24','Đơn ký|2|6|8','Doanh số|100|300|400'])) }
function calc(){modal('<h2>Máy tính phễu bán hàng</h2><p>Nhập các giả định để tính ngược từ doanh số về số khách cần có.</p><div class="calc">'+['Mục tiêu (triệu đồng)','Mỗi đơn (triệu đồng)','Tin nhắn thành số (%)','Số thành khảo sát (%)','Khảo sát thành đơn (%)','Chi quảng cáo (triệu đồng)'].map((x,i)=>'<label>'+x+'<input type="number" step="any" oninput="recalc()" value="'+[1000,50,40,40,25,30][i]+'"></label>').join('')+'</div><div id="result" class="results"></div><p class="muted">Làm tròn lên từng bước. Chi phí mục tiêu mỗi tin theo ngân sách không phải mức hòa vốn.</p>');recalc()}
function recalc(){let ns=[...document.querySelectorAll('.calc input')].map(x=>Number(x.value)),[a,b,c,d,e,f]=ns,o=Math.ceil(a/b),ks=Math.ceil(o*100/e),s=Math.ceil(ks*100/d),t=Math.ceil(s*100/c);$('result').innerHTML=ns.some(n=>!(n>0))||Math.max(c,d,e)>100||!Number.isSafeInteger(t)?'Nhập số dương. Tỷ lệ không vượt 100%.':['Hợp đồng','Khảo sát','Số điện thoại','Người nhắn','Trần chi mỗi người nhắn (đ)'].map((k,i)=>'<div class="row">'+k+'<b>'+[o,ks,s,t,Math.floor(f*1e6/t)][i].toLocaleString('vi-VN')+'</b></div>').join('')}
function account(){return header('Hồ sơ học tập')+`<div class="stack"><section class="panel"><h2>Marketing thực hành</h2><p>${cur-1} bài đã đạt · ${Object.values(db).filter(x=>x.star).length} bài đánh dấu</p></section><section class="panel"><h3>Sao lưu tiến độ</h3><p class="section">Phiên bản học từ số 0 có tiến độ riêng, không ghi đè dữ liệu phiên bản trước. Bài làm, ghi chú, điểm và tiến độ lưu trong trình duyệt này. Xuất bản sao trước khi xóa dữ liệu hoặc chuyển thiết bị. Chỉ nhập tệp do bạn tạo và tránh lưu thông tin riêng của khách hàng.</p><div class="actions">${btn('backup()','Xuất bản sao')}${btn("$('upload').click()",'Nhập bản sao','light')}<input type="file" id="upload" accept=".json" hidden onchange="restore(this)"></div></section><section class="panel"><h3>Quy tắc học tập</h3><p>Đọc bài, trả lời câu kiểm tra tự động, làm bài thực hành và tự chấm theo năm tiêu chí. Chỉ mở bài tiếp theo khi đạt ít nhất 80/100 và xác nhận đã sửa hết lỗi. Để được nhận xét riêng, sao chép bài làm và dán vào cuộc trò chuyện với gia sư.</p></section></div>`}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:2,db})],{type:'application/json'}));a.download='Marketing-Lab-'+date(new Date())+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
async function restore(input){if(!input.files.length)return;try{let f=input.files[0];if(f.size>6000000)throw 0;let b=JSON.parse(await f.text()),x=b.db
if(b.version!==2||!x||Array.isArray(x)||typeof x!=='object')throw 0
for(let [k,r] of Object.entries(x)){if(!/^[1-9]\d{0,2}$/.test(k)||+k>180||typeof r!=='object'||!r||Array.isArray(r))throw 0
for(let [key,v] of Object.entries(r)){if(['note','text','done','company','a','b','c','follow','log','logtype'].includes(key)?typeof v!='string':['left','started','score'].includes(key)?!(Number.isFinite(v)&&v>=0||key==='started'&&v===null):!(['quiz','open','star'].includes(key)&&typeof v==='boolean'))throw 0}
if(r.done&&(!/^\d{4}-\d{2}-\d{2}$/.test(r.done)||!(r.score>=80&&r.score<=100)||!r.text?.trim()||!r.quiz||+k>1&&!x[k-1]?.done))throw 0}
if(confirm('Thay thế tiến độ đang lưu bằng bản sao có '+Object.values(x).filter(r=>r.done).length+' bài đạt?')){localStorage.setItem(storeKey,JSON.stringify(x));db=x;render();notify('Đã nhập tiến độ.')}}catch{notify('Không nhập được. Kiểm tra tệp sao lưu và dung lượng trống.')}input.value=''}
function render(){
active=0;cur=1;while(cur<=180&&rec(cur).done)cur++
let [k,v]=location.hash.slice(1).split('/'),n=Number(v)
let menus=[['home','Tổng quan'],['road','Lộ trình'],['note','Hồ sơ'],['files','Công cụ']]
if(!['home','road','module','lesson','note','files','account'].includes(k))k='home'
document.querySelector('nav').innerHTML=menus.map(([key,t])=>link(key,icon(key)+t,(key===k||key==='road'&&['lesson','module'].includes(k))?'on':'')).join('')
if($('dlg').open)$('dlg').close()
main.innerHTML=k==='lesson'&&Number.isInteger(n)&&n>0&&n<=180?lesson(n):k==='module'&&Number.isInteger(n)&&mods[n]?modulePage(n):({home,road,note:notes,files:resources,account}[k]||home)()
document.title=(main.querySelector('h1,h2')?.textContent||'Khóa học')+' · Marketing Lab'
tick();window.scrollTo(0,0)}
window.addEventListener('hashchange',render)
Object.assign(customs,{
12:['Có 40 lịch và tỷ lệ ký 25%. Nếu không có đơn khác, dự kiến bao nhiêu hợp đồng?','10','12','16'],
13:['Muốn hiểu vì sao khách không quay lại, việc nào phù hợp nhất để khám phá lý do?','Hỏi về lần gần nhất họ chọn nơi khác.','Chỉ đếm lượt xem của người mới.','Dùng tỷ lệ mở email để kết luận khách không hài lòng.'],
19:['500 công ty phù hợp, giá 50 triệu mỗi gói. Quy mô thị trường phục vụ được là bao nhiêu?','25 tỷ','100 tỷ','2,5 tỷ'],
21:['“Có lớp sau 20 giờ không?” cho biết chắc điều gì?','Người hỏi đang tìm thông tin về khung giờ.','Người hỏi sẵn sàng đóng học phí.','Mọi khách đều muốn học sau 20 giờ.'],
24:['Chi 3 triệu có 9 lịch, mỗi lịch tốn khoảng bao nhiêu?','333.333 đồng','300.000 đồng','270.000 đồng'],
34:['Khách hỏi ba lần về hỗ trợ chuyển dữ liệu. Kết luận nào phù hợp?','Có thể khách lo gián đoạn, cần xác minh thêm.','Chắc chắn khách không biết dùng máy.','Khách đã chọn mua.'],
37:['Ba cuộc trò chuyện, hai người hỏi giá và hai người hỏi lịch. Nếu một người hỏi cả hai, có mấy người duy nhất?','3','4','2'],
42:['Nhóm có điểm 5, 3, 4 và trọng số 50%, 30%, 20%. Tổng điểm là bao nhiêu?','4,2','4,0','3,8'],
47:['Giá vốn 36 triệu, bán 45 triệu. Biên gộp theo giá bán là bao nhiêu?','20%','25%','9%'],
49:['Mỗi đơn sau quà đóng góp 9 triệu. Cần tối thiểu bao nhiêu đơn để vượt 50 triệu?','6','5','7'],
50:['60 người xác nhận, 36 đến. Tỷ lệ đến trên xác nhận bằng bao nhiêu?','60%','36%','40%'],
63:['Có 43 người nhận ra thương hiệu, đã bao gồm 18 người tự nhắc. Số nhận ra thêm là bao nhiêu?','25','61','43'],
66:['30 video, 40% cho nhóm dự toán. Cần bao nhiêu video?','12','10','15'],
74:['Từ giây 2 còn 800 người tới giây 5 còn 440. Tỷ lệ rơi riêng đoạn này là bao nhiêu?','45%','36%','55%'],
77:['Cùng lượng hiển thị, yêu cầu hợp lệ tăng từ 25 lên 35. Mức tăng tương đối là bao nhiêu?','40%','10%','28,57%'],
79:['30 video mất 45 phút mỗi video. Thêm dự phòng 20%, cần bao nhiêu giờ?','27 giờ','22,5 giờ','25 giờ'],
81:['80.000 đồng tạo ra 4 cuộc trò chuyện. Giá một cuộc là bao nhiêu?','20.000 đồng','80.000 đồng','40.000 đồng'],
85:['4 triệu cho 100 tin, có 20 lịch đến. Mỗi lượt đến tốn bao nhiêu?','200.000 đồng','40.000 đồng','50.000 đồng'],
87:['Nhóm rộng có 150 tin, trong đó 30 hợp lệ. Tỷ lệ hợp lệ là bao nhiêu?','20%','30%','25%'],
92:['Muốn đánh giá riêng tác động của lời kêu gọi hành động, nên thay gì?','Chỉ thay câu mời, giữ cách phân phối tương đương.','Đổi cả video và khu vực.','Đổi sản phẩm và ngân sách.'],
94:['Một sự kiện gửi hai lần cùng mã, một sự kiện khác gửi một lần. Tổng hành động duy nhất?','2','3','1'],
95:['Một đơn 50 triệu được hai nền tảng cùng ghi nhận. Doanh số thực của đơn?','50 triệu','100 triệu','25 triệu'],
97:['Chi tăng 4 triệu, ký thêm 2 đơn. Chi phí trên mỗi đơn tăng thêm?','2 triệu','1 triệu','4 triệu'],
99:['30 triệu, 40.000 đồng mỗi tin. Dự kiến có bao nhiêu cuộc trong 30 ngày?','750','600','1.200'],
101:['Cần 12 đơn, chốt 25%, chia đều bốn tuần. Mỗi tuần cần bao nhiêu khảo sát?','12','48','3'],
103:['Tổng chi thu hút 9 triệu cho 2 khách mới. CAC là bao nhiêu?','4,5 triệu','3 triệu','9 triệu'],
104:['Có 10 đơn trên 260 tin. Tỷ lệ gộp xấp xỉ bao nhiêu?','3,85%','7,17%','26%'],
106:['Đóng góp ban đầu 10 triệu. Có 20% khả năng đóng góp thêm 2 triệu. Giá trị kỳ vọng?','10,4 triệu','12 triệu','10,2 triệu'],
107:['Giá bán mới 45 triệu, vốn 37,5 triệu. Lãi gộp mỗi đơn?','7,5 triệu','12,5 triệu','5 triệu'],
109:['Chi phí cố định 70 triệu, dư 8 triệu mỗi đơn. Tối thiểu bao nhiêu đơn để bù chi?','9','8','10'],
111:['Nhóm mới chỉ có 30 ngày theo dõi. Nên so với nhóm cũ ở mốc nào?','Ngày 30 kể từ lúc phát sinh của từng nhóm','Kết quả cuối năm của nhóm cũ','Ngày 60 của nhóm cũ'],
112:['Các đơn ký sau 2, 5, 8, 15 và 60 ngày. Trung vị bằng bao nhiêu?','8 ngày','18 ngày','15 ngày'],
113:['Tối đa 60 lịch, 25% ký, mỗi đơn 50 triệu. Giá trị ký dự báo?','750 triệu','1 tỷ','600 triệu'],
114:['Khu thử tăng 6 đơn, khu so sánh tăng 4. Chênh lệch hai mức tăng?','2 đơn','10 đơn','6 đơn'],
118:['9.200 lượt nhấp trên 400.000 lượt hiển thị. CTR gộp?','2,3%','2,33%','23%'],
128:['18 liên hệ hợp lệ trên 1.000 lượt truy cập. Tỷ lệ hợp lệ trên truy cập?','1,8%','18%','6%'],
134:['Một cơ hội 80 triệu, xác suất ký 50%. Giá trị dự báo có trọng số?','40 triệu','80 triệu','50 triệu'],
136:['40 trong 50 khách được tư vấn đúng hạn. Tỷ lệ đúng hạn?','80%','40%','90%'],
137:['20 yêu cầu, 16 đã đóng trong đó 3 mở lại. Còn bao nhiêu yêu cầu mở?','7','4','3'],
138:['Chương trình 2 triệu có 8 liên hệ và 2 hợp đồng. Chi mỗi hợp đồng?','1 triệu','250.000 đồng','2 triệu'],
144:['AI tự thêm một quyền lợi mà nguồn không nhắc. Xử lý thế nào?','Giữ bản nháp để kiểm tra hoặc bỏ chi tiết đó.','Đăng ngay vì công cụ có vẻ tự tin.','Ghi thành chính sách cho mọi sản phẩm.'],
153:['Nguồn ghi 18 triệu nhưng bảng tổng chỉ 12 triệu. Bước tiếp theo?','Tạm dừng và tìm khoản chênh 6 triệu.','Tăng ngân sách theo số 12 triệu.','Chọn trung bình 15 triệu cho báo cáo.'],
157:['3.000 lượt chạy thêm 10% lượt thử lại. Tổng lượt dùng để dự toán?','3.300','3.030','3.100'],
159:['Tiết kiệm 500 phút nhưng mất 2 giờ thiết lập. Còn bao nhiêu thời gian tiết kiệm?','6 giờ 20 phút','8 giờ 20 phút','5 giờ'],
164:['Ngân sách 40 triệu, đã chi 17, cam kết 8, dự phòng 4. Còn tự do?','11 triệu','15 triệu','23 triệu'],
165:['12 tỷ với mỗi hợp đồng 50 triệu cần bao nhiêu hợp đồng?','240','24','600'],
168:['Cần 92 giờ, có 80 giờ. Phải giảm hoặc bố trí thêm bao nhiêu?','12 giờ','20 giờ','32 giờ'],
170:['Tổng chi 12 triệu và 60 khách đạt chuẩn. Chi phí trên khách hợp lệ?','200.000 đồng','60.000 đồng','50.000 đồng'],
173:['Chi thêm 10 triệu, đóng góp 4 triệu mỗi đơn. Số đơn tăng thêm tối thiểu để bù chi?','3','2','4'],
179:['500 tin, 40% để số, 40% khảo sát, 25% ký. Dự báo bao nhiêu đơn?','20','40','50'],
180:['Giảm từ 500 xuống 400 tin nhưng vẫn cần 20 đơn. Tỷ lệ mua toàn phễu cần đạt?','5%','4%','6,25%']
})
render()
