import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
for(const p of ['index.html','control_basquet_0.6.7.html']){
 const html=read(p),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
 assert.equal(scripts.length,1,p);new vm.Script(scripts[0][1],{filename:p});
 assert.ok(html.includes('0.6.7'));assert.ok(html.includes('id="backup-save"'));assert.ok(html.includes('id="pwa-install"'));assert.ok(html.includes('beforeinstallprompt'));assert.ok(html.includes('id="settings-close"'));assert.ok(html.includes('id="score-graph"'));assert.ok(html.includes('id="score-share"'));assert.ok(html.includes('id="chart-score"'));assert.equal([...html.matchAll(/id="close-chart"/g)].length,1);assert.ok(html.includes('aplicació web progressiva'));assert.ok(!html.includes('id="pwa-apply"'));assert.ok(html.includes('Actualització pendent'));assert.ok(html.includes('return i===0?hit+miss:miss+hit'));
}
const sw=read('sw.js');new vm.Script(sw,{filename:'sw.js'});
const manifest=JSON.parse(read('manifest.webmanifest'));
assert.equal(manifest.display,'standalone');assert.equal(manifest.start_url,'./');
assert.ok(read('index.html').includes('name="encerts-version" content="0.6.7"'));
assert.ok(sw.includes("VERSION='0.6.7'"));assert.ok(sw.includes('UPDATE_BLOCKED'));assert.ok(read('index.html').includes('controllerChanged'));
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
