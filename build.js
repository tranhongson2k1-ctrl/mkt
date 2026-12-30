import {readFileSync,readdirSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import vm from 'node:vm'
import assert from 'node:assert/strict'
for(const dir of ['api','lib','public','public/studio','pages']){
 for(const f of readdirSync(dir).filter(x=>x.endsWith('.js')))execFileSync(process.execPath,['--check',dir+'/'+f])
}
const read=f=>readFileSync(f,'utf8')
for(const file of ['home','ai','marketing','admin']){
 const page=read('pages/'+file+'.html')
 assert(page.includes('__SCOPE__'))
 for(const [,url] of page.matchAll(/(?:src|href)="([^"]+\.(?:css|js|svg))"/g)){
  const path=new URL(url,'https://example.org/').pathname
  assert(existsSync('public'+path),'Missing '+path)
 }
}
for(const [type,variable] of [['marketing','mods.flatMap(x=>x.lessons)'],['ai','modules.flatMap(x=>x.rows)']]){
 const data=read('pages/'+type+'.js')
 assert(!/<\/script/i.test(data))
 assert.equal(vm.runInNewContext(data+';'+variable+'.length'),180)
}
if(process.env.VERCEL==='1'){
 for(const k of ['SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY','SUPABASE_SECRET_KEY'])assert(process.env[k], 'Missing '+k)

}
console.log('Skill Lab • checked 360 lessons and Vercel assets')
