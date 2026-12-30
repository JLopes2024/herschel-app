import { readdirSync,writeFileSync,readFileSync } from 'node:fs'
import {createHash} from 'node:crypto'
const assets = ['index.html',...readdirSync('dist/assets').map(n=>'assets/'+n)]
const hash=createHash('sha256')
for(const file of assets)hash.update(readFileSync('dist/'+file))
writeFileSync('dist/sw.js',`
const cacheName='slough-${hash.digest('hex').slice(0,16)}'
const files=${JSON.stringify(assets.map(n=>'/'+n))}
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const n of await caches.keys()) if(n.startsWith('slough-') && n!==cacheName)await caches.delete(n)
  await self.clients.claim()
})()))
self.addEventListener('fetch', e=>{
  const u=new URL(e.request.url)
  if(u.origin!==location.origin || e.request.method!=='GET')return
  const key=u.pathname==='/'?'/index.html':u.pathname
  if(!files.includes(key))return
  e.respondWith((async()=>{
    const stored=await (await caches.open(cacheName)).match(key)
    if(!stored)return fetch(e.request)
    const range=e.request.headers.get('range')
    if(!range)return stored
    const [a,b]=range.slice(6).split('-')
    const data=await stored.blob(),start=Number(a),end=b?Math.min(Number(b),data.size-1):data.size-1
    return new Response(data.slice(start,end+1),{status:206,headers:{
      'Content-Type':data.type,'Content-Length':String(end-start+1),
      'Content-Range':'bytes '+start+'-'+end+'/'+data.size,'Accept-Ranges':'bytes'}})
  })())
})
`)
