import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
for(const p of ['index.html','control_basquet_0.6.11.html']){
 const html=read(p),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
 assert.equal(scripts.length,1,p);new vm.Script(scripts[0][1],{filename:p});
 assert.ok(html.includes('0.6.11'));assert.ok(html.includes('id="backup-save"'));assert.ok(html.includes('id="pwa-install"'));assert.ok(html.includes('beforeinstallprompt'));assert.ok(html.includes('id="settings-close"'));assert.ok(html.includes('id="score-graph"'));assert.ok(html.includes('id="score-share"'));assert.ok(html.includes('id="chart-score"'));assert.equal([...html.matchAll(/id="close-chart"/g)].length,1);assert.ok(html.includes('aplicació web progressiva'));assert.ok(!html.includes('id="pwa-apply"'));assert.ok(html.includes('ACTIVATE_UPDATE'));assert.ok(!html.includes('id="pwa-update-dialog"'));assert.ok(html.includes('return i===0?hit+miss:miss+hit'));
}
const sw=read('sw.js');new vm.Script(sw,{filename:'sw.js'});
const manifest=JSON.parse(read('manifest.webmanifest'));
assert.equal(manifest.display,'standalone');assert.equal(manifest.start_url,'./');
assert.ok(read('index.html').includes('name="encerts-version" content="0.6.11"'));
assert.ok(sw.includes("VERSION='0.6.11'"));assert.ok(sw.includes('ACTIVATE_IF_SINGLE'));assert.ok(sw.includes('ACTIVATE_UPDATE'));assert.ok(!sw.includes('matchAll'));assert.ok(read('index.html').includes('persistBeforeUpdate'));
for(const icon of manifest.icons)assert.ok(read(icon.src).length);
console.log('Comprovacions estàtiques correctes');

const old=read('control_basquet_0.6.6.html');new vm.Script([...old.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1]);assert.ok(old.includes('id="score-graph"'));assert.ok(old.includes('id="score-share"'));
const html=read('index.html'),nav=html.split('// BEGIN CONSULT NAVIGATION')[1].split('// END CONSULT NAVIGATION')[0];
const elements=Object.fromEntries(['score-overlay','chartbox','graph-toggle','score-overlay-close','close-chart','score-expand','share-dialog','teams'].map(id=>[id,{hidden:true,inert:false,isConnected:true,focus(){},close(){this.open=false}}]));
const history={state:null,pushState(s){this.state=s},replaceState(s){this.state=s},back(){this.state=null;listeners.popstate({state:null})}};
const listeners={};let draws=0,scores=0,wakes=0;const context=vm.createContext({$:id=>elements[id],document:{activeElement:elements['score-expand'],querySelectorAll:()=>[elements.teams,elements.chartbox]},history,window:{addEventListener:(n,fn)=>listeners[n]=fn},setTimeout:()=>{},chartQuarter:null,renderScoreOverlay:()=>scores++,updateClock:()=>{},drawChart:()=>draws++,syncWake:()=>wakes++});
vm.runInContext(nav,context);
const go=view=>vm.runInContext('navigateConsult('+JSON.stringify(view)+')',context);
go('score');assert.equal(elements['score-overlay'].hidden,false);assert.equal(elements.chartbox.hidden,true);assert.equal(elements.teams.inert,true);
go('chart');assert.equal(elements['score-overlay'].hidden,true);assert.equal(elements.chartbox.hidden,false);assert.equal(draws,1);
go('score');assert.equal(elements.chartbox.hidden,true);assert.equal(scores,2);
go('main');assert.equal(elements['score-overlay'].hidden,true);assert.equal(elements.chartbox.hidden,true);assert.equal(elements.teams.inert,false);
go('chart');listeners.popstate({state:null});assert.equal(elements.chartbox.hidden,true);assert.equal(elements.teams.inert,false);assert.ok(wakes>=4);
console.log('Proves de navegació correctes');

const update=html.split('// BEGIN PWA UPDATE')[1].split('// END PWA UPDATE')[0];
let raw='{"nextId":2}',writes=0,reloads=0,messages=[],saved='{"nextId":2}';
const btn={},stat={},w={postMessage:m=>messages.push(m)};
const updateCtx=vm.createContext({$:id=>id==='pwa-check'?btn:stat,document:{querySelector:()=>null},navigator:{},location:{protocol:'file:',reload:()=>reloads++},state:{nextId:2},KEY:'k',lastSavedState:saved,localStorage:{getItem:()=>raw},save:()=>{writes++;raw=JSON.stringify(updateCtx.state);updateCtx.lastSavedState=raw;return true},clearTimeout:()=>{},setTimeout:()=>1});
vm.runInContext(update,updateCtx);
vm.runInContext('registration={waiting:null,installing:null};reloadPending=true',updateCtx);
raw='{"nextId":3}';vm.runInContext('applyUpdate()',updateCtx);assert.equal(reloads,1);assert.equal(writes,0);assert.equal(raw,'{"nextId":3}');
vm.runInContext('applying=false;reloadPending=false;state.nextId=4',updateCtx);
assert.equal(vm.runInContext('persistBeforeUpdate()',updateCtx),false);assert.equal(writes,0);
raw=saved;assert.equal(vm.runInContext('persistBeforeUpdate()',updateCtx),true);assert.equal(raw,'{"nextId":4}');
updateCtx.worker=w;vm.runInContext('registration={waiting:worker};applyUpdate()',updateCtx);assert.equal(messages[0].type,'ACTIVATE_UPDATE');
let skipped=0;const handlers={};const workerContext=vm.createContext({URL,self:{location:{href:'https://example.test/Encerts/sw.js'},addEventListener:(n,f)=>handlers[n]=f,skipWaiting:()=>{skipped++;return Promise.resolve()}}});
vm.runInContext(sw,workerContext);
for(const type of ['ACTIVATE_UPDATE','ACTIVATE_IF_SINGLE'])handlers.message({data:{type},waitUntil:()=>{}});
assert.equal(skipped,2);
const recovery=read('actualitza.html');new vm.Script(recovery.match(/<script>([\s\S]*?)<\/script>/)[1]);assert.ok(!recovery.includes('localStorage'));
console.log('Proves d’actualització correctes');

for(const file of ['index.html','control_basquet_0.6.11.html']){
 const content=read(file);
 const button=id=>content.match(new RegExp('<button[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)<\\/button>'))?.[1];
 assert.ok(button('graph-toggle')?.includes('<svg'));assert.ok(button('share-menu')?.includes('<svg'));
 assert.equal(button('graph-toggle'),button('score-graph'));assert.equal(button('share-menu'),button('score-share'));
 assert.ok(!content.includes("$('graph-toggle').textContent="));
}
console.log('Grafisme dels accessos de consulta correcte');

for(const file of ['index.html','control_basquet_0.6.11.html']){
 const content=read(file);
 const source=content.split('function setQuarter(n){')[1].split('\n')[0];
 let notices=[],pauses=0,refreshes=0,renders=0,running=true;
 const qctx=vm.createContext({quarter:1,period:()=>({clock:{running}}),pause:()=>{pauses++;running=false},localStorage:{setItem(){}},QUARTER_KEY:'quarter',refreshQuarter:()=>refreshes++,render:()=>renders++,toast:msg=>notices.push(msg)});
 vm.runInContext('function setQuarter(n){'+source,qctx);
 vm.runInContext('setQuarter(1)',qctx);assert.equal(pauses,0);assert.equal(notices.length,0);
 vm.runInContext('setQuarter(2)',qctx);assert.equal(qctx.quarter,2);assert.equal(pauses,1);assert.equal(notices[0],'Cronòmetre aturat en canviar de quart');
 vm.runInContext('setQuarter(3)',qctx);assert.equal(qctx.quarter,3);assert.equal(notices.length,1);assert.equal(refreshes,2);assert.equal(renders,2);
}
console.log('Avís de canvi de quart correcte');

for(const file of ['index.html','control_basquet_0.6.11.html']){const content=read(file);assert.ok(content.includes("#shot-feedback:not(.miss):not(.undo) .feedback-content{transform:translateY(-4vh)}\n#shot-feedback.miss .feedback-content{transform:translateY(4vh)}"));}
