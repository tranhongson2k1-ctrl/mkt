import {createServer} from 'node:http'
import {existsSync,readFileSync} from 'node:fs'
import {resolve,extname,sep} from 'node:path'
import handler from './api/backend.js'
if(existsSync('.env.local'))process.loadEnvFile('.env.local')
const routes={'/':'home','/marketing.html':'marketing','/admin':'admin','/ai':'ai','/ai/':'ai'}
const mime={'.ttf':'font/ttf','.svg':'image/svg+xml','.js':'text/javascript','.css':'text/css','.html':'text/html','.txt':'text/plain'}
const headers=JSON.parse(readFileSync('vercel.json')).headers[0].headers
createServer(async(req,res)=>{
 try{
  for(const x of headers)res.setHeader(x.key,x.value)
  const url=new URL(req.url,'http://localhost:3000')
  const path=url.pathname
  if(Object.hasOwn(routes,path)||path==='/api/backend'){
   req.query=Object.fromEntries(url.searchParams)
   if(Object.hasOwn(routes,path))req.query.op=routes[path]
   if(req.method==='POST'){
    const chunks=[];let size=0
    for await(const chunk of req){size+=chunk.length;if(size>3500000){res.writeHead(413);return res.end()}chunks.push(chunk)}
    req.body=JSON.parse(Buffer.concat(chunks).toString())
   }
   return await handler(req,res)
  }
  const file=resolve('public','.'+(path==='/login'?'/auth.html':path))
  if(!file.startsWith(resolve('public')+sep)||!mime[extname(file)]||!existsSync(file))throw Error()
  res.setHeader('Content-Type',mime[extname(file)])
  res.end(readFileSync(file))
 }catch{res.writeHead(404);res.end('Not found')}
}).listen(3000,'127.0.0.1',()=>console.log('http://localhost:3000/login'))
