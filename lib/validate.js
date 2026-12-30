export function check(ok,message='Dữ liệu chưa hợp lệ.',status=400){
 if(!ok)throw Object.assign(new Error(message),{httpStatus:status})
}
export const field=(v,max,required=false)=>{
 check(typeof v==='string'&&v.length<=max&&(!required||v.trim()))
 return v.trim()
}
export function grant(d){
 const {price,days,limit}=d
 check(Number.isSafeInteger(price)&&price>=0&&price<=1e12&&Number.isInteger(days)&&days>=1&&days<=3650&&Number.isInteger(limit)&&limit>=0&&limit<=10000)
 return {title:field(d.title,60,true),description:field(d.description,300),price,days,limit}
}
export function validate(course,p){
 check(['ai','marketing'].includes(course)&&p&&typeof p==='object'&&!Array.isArray(p))
 check(Buffer.byteLength(JSON.stringify(p))<=3000000,'Bản lưu quá 3 MB. Hãy xuất tệp về máy.')
 const ai=course==='ai'
 const strings=(ai?'raw final check prompt':'note text done company a b c follow log logtype').split(' ')
 const flags=(ai?'open mock done correct':'quiz open star').split(' ')
 let done=0
 for(const [id,r] of Object.entries(p)){
  check(/^[1-9]\d{0,2}$/.test(id)&&+id<=180&&r&&typeof r==='object'&&!Array.isArray(r))
  for(const [k,v] of Object.entries(r)){
   if(strings.includes(k))check(typeof v==='string')
   else if(flags.includes(k))check(typeof v==='boolean')
   else check(['score','left',ai?'start':'started'].includes(k)&&(Number.isFinite(v)||(k==='started'&&v===null)))
  }
  if(r.done){
   check((+id===1||p[id-1]?.done)&&r.score>=80&&r.score<=100)
   check(ai?r.correct&&r.final?.trim():r.quiz&&r.text?.trim()&&/^\d{4}-\d\d-\d\d$/.test(r.done))
   done++
  }
 }
 return done
}
