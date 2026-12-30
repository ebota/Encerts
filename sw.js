'use strict';
const VERSION='0.6.10', PREFIX='encerts-app-', CACHE=PREFIX+VERSION;
const root=new URL('./',self.location.href),index=new URL('index.html',root).href;
const assets=['index.html','manifest.webmanifest','icons/ball.svg'].map(p=>new URL(p,root).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{const cache=await caches.open(CACHE);try{const responses=await Promise.all(assets.map(u=>fetch(u,{cache:'no-store'})));if(responses.some(r=>!r.ok))throw Error('Asset unavailable');if(!(await responses[0].clone().text()).includes('name="encerts-version" content="'+VERSION+'"'))throw Error('Version mismatch');await Promise.all(assets.map((u,i)=>cache.put(u,responses[i])))}catch(err){await caches.delete(CACHE);throw err}})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('message',e=>{
 const type=e.data?.type;
 if(type==='ACTIVATE_UPDATE'||type==='ACTIVATE_IF_SINGLE')e.waitUntil(self.skipWaiting());
 else if(type==='GET_VERSION')e.source?.postMessage({type:'APP_VERSION',version:VERSION});
});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin!==root.origin)return;const nav=e.request.mode==='navigate'&&(u.pathname===root.pathname||u.pathname===new URL(index).pathname);if(!nav&&!assets.includes(u.href))return;e.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(nav?index:u.href)||fetch(e.request)})())});
