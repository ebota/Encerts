import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
for(const file of ['index.html','control_basquet_0.9.0.html']){
 const content=read(file),scripts=[...content.matchAll(/<script>([\s\S]*?)<\/script>/g)];
 assert.equal(scripts.length,1,file);new vm.Script(scripts[0][1],{filename:file});
 const ids=[...content.slice(0,content.indexOf('<script>')).matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length);
 for(const id of ['matches-home','match-screen','new-match','matches-menu','select-all-matches','export-matches','delete-matches','import-matches','matches-back','score-graph','score-share','chart-score'])assert.ok(ids.includes(id),id);
 assert.ok(!ids.includes('reset'));assert.ok(!ids.includes('backup-save'));assert.ok(content.includes('0.9.0'));assert.ok(content.includes('return i===0?hit+miss:miss+hit'));assert.ok(content.includes('Cronòmetre aturat en canviar de quart'));assert.ok(content.includes('translateY(-4vh)'));assert.ok(content.includes('translateY(4vh)'));
 const button=id=>content.match(new RegExp('<button[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)<\\/button>'))?.[1];
 assert.equal(button('graph-toggle'),button('score-graph'));assert.equal(button('share-menu'),button('score-share'));
 const model=content.split('// BEGIN MATCH MODEL')[1].split('// END MATCH MODEL')[0];
 const ctx=vm.createContext({hasQuarterData:p=>p.clock.running||p.clock.elapsed>0||p.events.length>0,localDate:d=>d.toISOString().slice(0,10),KEY:'k',QUARTER_KEY:'q',tr:k=>k});
 vm.runInContext(model,ctx);
 vm.runInContext("var s={names:['',''],nextId:1,periods:[{events:[],clock:{elapsed:0,running:false,startedAt:null}}]};",ctx);
 assert.equal(vm.runInContext('hasActivity(s)',ctx),false);
 vm.runInContext("s.names[0]='Vic'",ctx);assert.equal(vm.runInContext('hasActivity(s)',ctx),true);
 vm.runInContext("s.periods[0].clock={elapsed:1000,running:true,startedAt:2000};var r=makeRecord(s,1,'test',2000);var x=exportRecords([r],5000)",ctx);
 assert.equal(vm.runInContext('x.matches[0].state.periods[0].clock.elapsed',ctx),4000);
 assert.equal(vm.runInContext('x.matches[0].state.periods[0].clock.running',ctx),false);
 assert.equal(vm.runInContext('r.state.periods[0].clock.running',ctx),true);
 assert.equal(vm.runInContext('parseImport(x)[0].id',ctx),'test');
 assert.equal(vm.runInContext('x.format',ctx),'encerts-partits-2');
 assert.equal(vm.runInContext("'shots' in x.matches[0].state.periods[0]",ctx),false);
 vm.runInContext("var legacy={names:['A','B'],nextId:5,periods:[{clock:{elapsed:1200,running:false,startedAt:null},shots:[[{id:2,p:2,hit:true,at:3000,gameMs:1000}],[]],events:[{id:1,type:'start',at:2000,gameMs:0},{id:2,type:'shot',team:0,p:2,hit:true,at:3000,gameMs:1000},{id:3,type:'pause',at:3200,gameMs:1200}]}]};var normalized=validateState(legacy)",ctx);
 assert.equal(vm.runInContext("normalized.periods[0].events.filter(e=>e.type==='shot').length",ctx),1);
 assert.equal(vm.runInContext("normalized.periods[0].events.length",ctx),3);
 assert.equal(vm.runInContext("'shots' in normalized.periods[0]",ctx),false);
 assert.equal(vm.runInContext("parseImport({format:'encerts-partits-1',exportedAt:4000,matches:[{id:'legacy',createdAt:2000,state:legacy,quarter:1}]} )[0].state.periods[0].events.length",ctx),3);
 assert.equal(vm.runInContext("parseImport({format:'encerts-backup-1',data:{k:JSON.stringify(legacy),q:'1'}})[0].state.periods[0].events.length",ctx),3);
 assert.equal(vm.runInContext("validateState(normalized).periods[0].events.length",ctx),3);
 assert.throws(()=>vm.runInContext("parseImport({format:'invalid'})",ctx));
 assert.equal(vm.runInContext('clampQuarter(s,99)',ctx),1);
}
const sw=read('sw.js');new vm.Script(sw);assert.ok(sw.includes("VERSION='0.9.0'"));assert.ok(sw.includes('ACTIVATE_IF_SINGLE'));assert.ok(!sw.includes('matchAll'));
const manifest=JSON.parse(read('manifest.webmanifest'));assert.equal(manifest.display,'standalone');for(const icon of manifest.icons)assert.ok(read(icon.src).length);
let skipped=0;const handlers={};vm.runInNewContext(sw,{URL,self:{location:{href:'https://example.test/Encerts/sw.js'},addEventListener:(n,f)=>handlers[n]=f,skipWaiting:()=>{skipped++;return Promise.resolve()}}});
for(const type of ['ACTIVATE_UPDATE','ACTIVATE_IF_SINGLE'])handlers.message({data:{type},waitUntil:()=>{}});assert.equal(skipped,2);
new vm.Script(read('actualitza.html').match(/<script>([\s\S]*?)<\/script>/)[1]);
console.log('Comprovacions de model, HTML i PWA correctes');

for(const file of ['index.html','control_basquet_0.9.0.html']){
 const content=read(file),source=content.split('function historyShotIcon(s,team){')[1].split('\nfunction render()')[0];
 const ctx=vm.createContext({});vm.runInContext('function historyShotIcon(s,team){'+source,ctx);
 for(const team of [0,1])for(const hit of [false,true])for(const p of [1,2,3]){
  const svg=vm.runInContext('historyShotIcon('+JSON.stringify({p,hit})+','+team+')',ctx);
  assert.equal((svg.match(/<circle /g)||[]).length,p+1);
  assert.ok(svg.includes('r="10" fill="'+(hit?(team?'#df7930':'#1676d2'):'#fff')+'"'));
 }
 assert.ok(content.includes('main.innerHTML=historyShotIcon(s,i);main.append(document.createTextNode'));
 assert.ok(content.includes('id="matches-back" type="button" aria-label="Tornar als partits"><svg'));
}

for(const file of ['index.html','control_basquet_0.9.0.html']){
 const content=read(file);
 assert.ok(content.includes('RECENT_LIMIT=10'));assert.ok(content.includes("index.openCursor(range,'prev')"));
 assert.ok(content.includes("id=\"load-all-matches\""));assert.ok(content.includes("loadFullHistory(true)"));
 assert.ok(!content.includes('await migrateStoredRecords()'));
 const source=content.split('const DB_VERSION=2,RECENT_LIMIT=10;')[1].split('function openDatabase()')[0];
 const ctx=vm.createContext({});vm.runInContext(source,ctx);
 assert.equal(vm.runInContext("JSON.stringify(indexedRecord({id:'m',createdAt:100,startedAt:200,deletedAt:null,state:{periods:[{clock:{running:true}}]}}).listKey)",ctx),'[0,200]');
 assert.equal(vm.runInContext("indexedRecord({createdAt:100,deletedAt:300,state:{periods:[{clock:{running:true}}]}}).runningKey",ctx),undefined);
}

for(const file of ['index.html','control_basquet_0.9.0.html']){
 const content=read(file);
 assert.ok(!content.includes('id="trash-view"'));assert.ok(!content.includes('id="restore-matches"'));assert.ok(!content.includes('trashMode'));
 assert.ok(content.includes("await changeRecords(rows.map(r=>({id:r.id,allowed:[r.rev],record:null})))"));
 assert.ok(content.includes('Vols eliminar definitivament'));
}

for(const file of ['index.html','control_basquet_0.9.0.html']){
 const content=read(file),source=content.split('function createTranslator(messages')[1].split('function bindStaticTranslations')[0],ctx=vm.createContext({navigator:{languages:['fr-FR','es-MX']}});
 vm.runInContext('function createTranslator(messages'+source,ctx);
 assert.equal(vm.runInContext("createTranslator({'Nou partit':{es:'Nuevo partido',en:'New game'}}).tr('Nou partit')",ctx),'Nuevo partido');
 assert.equal(vm.runInContext("createTranslator({'Nou partit':{es:'Nuevo partido',en:'New game'}},'en').tr('Nou partit')",ctx),'New game');
 assert.equal(vm.runInContext("var a=createTranslator({});a.set('auto');a.language()",ctx),'es');
}

for(const file of ['index.html','control_basquet_0.9.0.html']){
 const content=read(file),source=content.split('// BEGIN DOMINANCE ENGINE')[1].split('// END DOMINANCE ENGINE')[0],ctx=vm.createContext({});
 vm.runInContext(source,ctx);
 const shot=(id,team,hit,p=2,gameMs=id*1000)=>({id,type:'shot',team,p,hit,gameMs});
 const q1={events:[shot(1,0,false),shot(2,0,true),shot(3,0,true),shot(4,1,false),shot(5,1,true,1),shot(6,0,true),shot(7,0,false)]};
 const q2={events:[shot(8,0,true),shot(9,1,true),shot(10,1,false),shot(11,1,true)]};
 ctx.periods=[q1,q2];const run=q=>JSON.parse(vm.runInContext('JSON.stringify(calculateDominance(periods,'+q+'))',ctx));
 const global=run('null'),first=run(0),second=run(1);
 assert.deepEqual(global.teams.map(t=>t.attempts),[6,4]);assert.deepEqual(global.teams.map(t=>t.runs),[[3,2,1],[1,3]]);
 assert.deepEqual(global.teams.map(t=>t.max),[3,3]);assert.equal(global.teams[0].mean,2);assert.equal(global.teams[0].distribution[1],1);assert.equal(global.teams[1].freeThrows,1);
 assert.equal(global.transitions,8);assert.equal(global.changes,3);assert.equal(global.alternation,37.5);
 assert.equal(first.teams[0].afterHitOwn,2);assert.equal(first.teams[0].afterHitRival,1);assert.equal(first.teams[0].afterMissOwn,1);assert.equal(first.teams[1].afterMissRival,0);assert.equal(first.teams[0].continuation,2/3*100);
 assert.deepEqual(second.teams.map(t=>t.runs),[[1],[3]]);
 assert.equal(global.teams[0].maxDuration,2000);
 ctx.periods=[{events:[]}];assert.equal(run('null').alternation,null);assert.equal(run('null').teams[0].share,null);assert.equal(run('null').teams[0].mean,null);
 ctx.periods=[{events:[shot(1,0,true,1),shot(2,0,true,1)]}];assert.equal(run('null').total,0);assert.equal(run('null').teams[0].freeThrows,2);
 ctx.periods=[{events:[shot(2,0,true),shot(1,1,false),shot(3,0,true)]}];assert.deepEqual(run('null').teams[0].runs,[2]);
 ctx.periods=[{events:[shot(1,0,true),shot(2,1,true),shot(3,0,true)]},{events:[shot(4,0,true)]}];assert.equal(run('null').alternation,100);assert.deepEqual(run('null').teams[0].runs,[1,1,1]);
 ctx.periods=[q1,q2];const html=vm.runInContext("dominanceHTML(periods,null,['<img src=x onerror=alert(1)>','B'],(s,args={})=>s.replace('{n}',args.n),'ca')",ctx);
 assert.ok(!html.includes('<img'));assert.ok(html.includes('&lt;img'));assert.ok(html.includes('data-dom-metric="max"'));assert.ok(html.includes('data-dom-length="3"'));
}
console.log('Proves de domini i ratxes: quarts, alternança, tirs lliures i transicions correctes');
