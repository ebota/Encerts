import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const server=createServer(async(req,res)=>{try{const p=new URL(req.url,'http://localhost').pathname;const f=p==='/'?'index.html':p.slice(1);const body=await readFile(new URL('../'+f,import.meta.url));res.setHeader('Content-Type',f.endsWith('.js')?'application/javascript':f.endsWith('.svg')?'image/svg+xml':f.endsWith('.webmanifest')?'application/manifest+json':'text/html');res.end(body)}catch{res.writeHead(404).end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({headless:true});const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true,locale:'ca-ES'});
const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
const click=id=>page.locator('#'+id).click();const ready=()=>page.locator('#new-match:enabled').waitFor();
const count=async n=>{await page.waitForFunction(n=>document.querySelectorAll('.match-row').length===n,n)};
try{
 await page.goto(url);await ready();await count(0);
 await click('home-info');await page.locator('#info-dialog:visible').waitFor();assert.ok(await page.locator('#info-install').isVisible());assert.match(await page.locator('#info-dialog').innerText(),/Els partits es desen només/);await click('info-close');await page.locator('#info-dialog').waitFor({state:'hidden'});
 await click('new-match');await page.locator('#match-screen:visible').waitFor();const emptyName=page.locator('#teams .name').first();await emptyName.focus();assert.equal(await emptyName.inputValue(),'');assert.equal(await emptyName.evaluate(e=>getComputedStyle(e,'::placeholder').color),'rgba(0, 0, 0, 0)');await click('matches-back');await ready();await count(0);
 await click('new-match');await page.locator('#teams .name').first().fill('Vic');await page.locator('#teams .name').last().fill('Manlleu');
 await page.locator('#teams .team').first().locator('[data-p="2"][data-hit="1"]').click();
 assert.equal(await page.locator('.entry.last-game').count(),1);assert.equal(await page.locator('.last-label').count(),0);
 const marker=page.locator('#teams .team').first().locator('.entry .history-symbol').first();assert.equal(await marker.locator('circle').count(),3);assert.equal(await marker.locator('circle').first().getAttribute('fill'),'#1676d2');
 const back=await page.locator('#matches-back').boundingBox(),arrow=await page.locator('#matches-back svg').boundingBox();assert.ok(Math.abs((back.y+back.height/2)-(arrow.y+arrow.height/2))<1);
 await page.locator('[data-quarter="2"]').click();await page.locator('#teams .team').last().locator('[data-p="3"][data-hit="0"]').click();
 await click('clock-toggle');await click('matches-back');await ready();await count(1);
 assert.match(await page.locator('.match-card').innerText(),/Vic/);assert.match(await page.locator('.match-card').innerText(),/100%/);
 await page.reload();await ready();await count(1);await page.locator('.match-card').click();await page.locator('#match-screen:visible').waitFor();
 assert.equal(await page.locator('.quarter-buttons .selected').innerText(),'2');assert.equal(await page.locator('#clock-status').innerText(),'En pausa');
 await click('score-expand');await page.locator('#score-overlay:visible').waitFor();await click('score-graph');await page.locator('#chartbox:visible').waitFor();await click('chart-score');await click('score-overlay-close');await page.waitForTimeout(100);
 await click('score-expand');await click('score-analysis');await page.locator('#analysis-overlay:visible').waitFor();
 const metric=(key)=>page.locator('#analysis-body [data-dom-metric="'+key+'"] td').allTextContents();
 assert.deepEqual(await metric('attempts'),['1','1']);assert.deepEqual(await metric('max'),['1','1']);
 await page.locator('[data-analysis-scope="0"]').click();assert.deepEqual(await metric('attempts'),['1','0']);
 await page.locator('[data-analysis-scope="1"]').click();assert.deepEqual(await metric('attempts'),['0','1']);
 await page.locator('[data-analysis-scope="2"]').click();assert.deepEqual(await metric('attempts'),['0','0']);
 await click('analysis-score');await page.locator('#score-overlay:visible').waitFor();await click('score-overlay-close');await page.waitForTimeout(100);
 await page.evaluate(()=>{Object.defineProperty(navigator,'share',{value:undefined,configurable:true})});
 await click('share-menu');const viewerDownload=page.waitForEvent('download');await click('share-chart');const viewer=await viewerDownload;const viewerPath=await viewer.path();const html=await readFile(viewerPath,'utf8');
 assert.ok(!html.includes('"shots":'));assert.ok(html.includes('"type":"shot"'));
 const viewerPage=await context.newPage();viewerPage.on('pageerror',e=>errors.push(e.message));await viewerPage.setContent(html);assert.match(await viewerPage.locator('#name0').innerText(),/Vic/);assert.match(await viewerPage.locator('#total0').innerText(),/2/);assert.ok(await viewerPage.locator('#chart svg, #chart circle').count()>0);await viewerPage.locator('#next').click();await viewerPage.locator('#language-select').selectOption('en');assert.equal(await viewerPage.locator('html').getAttribute('lang'),'en');assert.match(await viewerPage.locator('#subtitle').innerText(),/Quarter/);assert.match(await viewerPage.locator('#name0').innerText(),/Vic/);assert.match(await viewerPage.locator('#viewer-dominance h2').innerText(),/Dominance and streaks/);assert.deepEqual(await viewerPage.locator('#viewer-dominance-body [data-dom-metric="attempts"] td').allTextContents(),['1','0']);assert.ok(await viewerPage.locator('.dom-print-scope').count()>=3);await viewerPage.close();
 await click('matches-back');await ready();await count(1);
 await click('new-match');await page.locator('#teams .team').first().locator('[data-p="1"][data-hit="1"]').click();await click('matches-back');await ready();await count(2);
 await click('matches-menu');await page.locator('#matches-controls:visible').waitFor();assert.equal(await page.locator('#export-matches').isDisabled(),true);assert.equal(await page.locator('#delete-matches').isDisabled(),true);
 await page.locator('#select-all-matches').check();assert.equal(await page.locator('#export-matches').isEnabled(),true);
 const downloadPromise=page.waitForEvent('download');await click('export-matches');const download=await downloadPromise;const path=await download.path();const data=JSON.parse(await readFile(path,'utf8'));assert.equal(data.matches.length,2);assert.equal(data.format,'encerts-partits-2');for(const m of data.matches)for(const p of m.state.periods){assert.ok(!('shots' in p));assert.ok(Array.isArray(p.events))}
 // Cancel a bulk confirmation, then delete a single match and reimport it.
 await page.evaluate(()=>{window.originalConfirm=window.confirm;window.confirm=()=>false});
 await click('delete-matches');await ready();await count(2);
 await page.evaluate(()=>{window.confirm=window.originalConfirm});
 await page.locator('.match-delete').first().click();await ready();await count(1);
 await page.locator('#import-file').setInputFiles({name:'partits.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});await count(2);await ready();
 await page.locator('#select-all-matches').check();await click('delete-matches');await count(0);await ready();
 // Permanent deletion: IndexedDB must no longer contain the records.
 const remaining=await page.evaluate(()=>new Promise((resolve,reject)=>{const r=indexedDB.open('encerts-partits',2);r.onerror=()=>reject(r.error);r.onsuccess=()=>{const db=r.result,q=db.transaction('matches').objectStore('matches').count();q.onsuccess=()=>{db.close();resolve(q.result)};q.onerror=()=>reject(q.error)}}));
 assert.equal(remaining,0);assert.equal(await page.locator('#delete-matches').isDisabled(),true);
 await page.locator('#import-file').setInputFiles({name:'partits.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});await count(2);
 await page.locator('#import-file').setInputFiles({name:'partits.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});await page.waitForTimeout(300);await count(2);
 await page.reload();await ready();await count(2);
 await page.evaluate(()=>navigator.serviceWorker.ready);await context.setOffline(true);await page.reload();await ready();await count(2);
 await page.locator('.match-card').first().click();await page.locator('#match-screen:visible').waitFor();await page.locator('#teams .team').first().locator('[data-p="1"][data-hit="1"]').click();await page.reload();await ready();await count(2);
 assert.deepEqual(errors,[]);
 await context.setOffline(false);
 await click('home-settings');await page.locator('#language-select').selectOption('en');assert.equal(await page.locator('html').getAttribute('lang'),'en');await click('settings-close');assert.match(await page.locator('#new-match').innerText(),/New game/);
 await page.reload();await ready();assert.equal(await page.locator('html').getAttribute('lang'),'en');
 await click('new-match');await page.locator('#match-screen:visible').waitFor();assert.equal(await page.locator('#teams .name').first().getAttribute('placeholder'),'Home');await click('settings-open');await page.locator('#language-select').selectOption('es');await click('settings-close');assert.equal(await page.locator('#teams .name').last().getAttribute('placeholder'),'Visitante');await click('matches-back');await ready();await count(2);
 await click('home-settings');await page.locator('#language-select').selectOption('auto');await click('settings-close');assert.equal(await page.locator('html').getAttribute('lang'),'ca');
 // Seed a genuine version-1 database. Upgrade must preserve every record and only read 10 at launch.
 const large=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true,locale:'ca-ES'});
 const lp=await large.newPage();lp.on('pageerror',e=>errors.push(e.message));
 await lp.goto(url+'seed');
 await lp.evaluate(async()=>{
  const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('encerts-partits',1);r.onupgradeneeded=()=>r.result.createObjectStore('matches',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
  await new Promise((resolve,reject)=>{const tx=db.transaction('matches','readwrite'),store=tx.objectStore('matches');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
   for(let i=1;i<=13;i++){const at=1700000000000+i*86400000;store.put({id:'test-'+i,createdAt:at,startedAt:at,quarter:1,rev:'r'+i,modifiedAt:at,deletedAt:null,state:{names:['Equip '+i,'Visitant'],nextId:2,dynamicQuarters:true,periods:[{clock:{elapsed:0,running:false,startedAt:null},events:[{id:1,type:'shot',team:0,p:2,hit:true,at,gameMs:0}]}]}})}
   const at=1800000000000;store.put({id:'trash',createdAt:at,startedAt:at,quarter:1,rev:'trash',modifiedAt:at,deletedAt:at,state:{names:['Paperera','Visitant'],nextId:1,dynamicQuarters:true,periods:[{clock:{elapsed:0,running:false,startedAt:null},events:[]}]}})
  });db.close();localStorage.setItem('encerts-migrated-v1','1');
 });
 await lp.addInitScript(()=>{window.fullReads=0;const getAll=IDBObjectStore.prototype.getAll;IDBObjectStore.prototype.getAll=function(...args){window.fullReads++;return getAll.apply(this,args)}});
 await lp.goto(url);await lp.locator('#new-match:enabled').waitFor();
 assert.equal(await lp.locator('.match-row').count(),10);assert.match(await lp.locator('#matches-count').innerText(),/10 de 13/);
 assert.equal(await lp.locator('.match-name').first().innerText(),'Equip 13');assert.equal(await lp.evaluate(()=>window.fullReads),0);
 await lp.locator('#new-match').click();await lp.locator('#match-screen:visible').waitFor();assert.equal(await lp.evaluate(()=>window.fullReads),0);
 await lp.locator('#matches-back').click();await lp.waitForFunction(()=>document.querySelectorAll('.match-row').length===10);
 await lp.locator('#load-all-matches').click();await lp.waitForFunction(()=>document.querySelectorAll('.match-row').length===13);
 assert.equal(await lp.locator('#load-all-matches').isVisible(),false);
 await lp.reload();await lp.locator('#new-match:enabled').waitFor();assert.equal(await lp.locator('.match-row').count(),10);assert.equal(await lp.evaluate(()=>window.fullReads),0);
 await lp.locator('#matches-menu').click();await lp.locator('#matches-controls:visible').waitFor();assert.equal(await lp.locator('.match-row').count(),13);
 await lp.locator('#select-all-matches').check();assert.equal(await lp.locator('#selection-count').innerText(),'13 seleccionats');
 const dlp=lp.waitForEvent('download');await lp.locator('#export-matches').click();const dl=await dlp;const exported=JSON.parse(await readFile(await dl.path(),'utf8'));assert.equal(exported.matches.length,13);assert.ok(exported.matches.every(r=>!('listKey' in r)&&!('runningKey' in r)));
 await lp.evaluate(()=>{window.confirm=()=>true});await lp.locator('#delete-matches').click();await lp.waitForFunction(()=>document.querySelectorAll('.match-row').length===0);await lp.locator('#new-match:enabled').waitFor();await lp.reload();await lp.locator('#new-match:enabled').waitFor();assert.equal(await lp.locator('.match-row').count(),0);
 await large.close();assert.deepEqual(errors,[]);console.log('Càrrega limitada i índexs de migració correctes');
 console.log('Proves reals Chromium: CRUD, importació, exportació, eliminació definitiva, recuperació i offline correctes');
}finally{await browser.close();server.close()}
