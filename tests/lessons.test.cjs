const fs=require('fs'),vm=require('vm')
let el={},env={document:{getElementById:()=>el,querySelector:()=>el},localStorage:{getItem:()=>null,setItem(){}},location:{hash:''},window:{addEventListener(){},scrollTo(){}},setInterval(){},console}
function run(files,tail){vm.runInNewContext(files.map(f=>fs.readFileSync(f+'.js','utf8')).join('\n;')+';'+tail,{...env})}
el.querySelector=()=>null
run(['pages/marketing','public/art','public/work','public/help','public/app'],`for(let i=1;i<=180;i++){cur=i;let html=lesson(i);if((html.match(/class="fieldhelp"/g)||[]).length<6)throw Error(i)}console.log('180 marketing')`)
run(['pages/ai','public/studio/art','public/studio/help','public/studio/app'],`for(let l of all){current=l.n;let html=learn(l);if((html.match(/class="fieldhelp"/g)||[]).length<5)throw Error(l.n)}console.log('180 ai')`)
