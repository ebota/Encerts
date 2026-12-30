import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
for(const p of ['index.html','control_basquet_0.6.5.html']){
 const html=read(p),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
 assert.equal(scripts.length,1,p);new vm.Script(scripts[0][1],{filename:p});
 assert.ok(html.includes('0.6.5'));assert.ok(html.includes('id="backup-save"'));assert.ok(html.includes('id="pwa-install"'));assert.ok(html.includes('beforeinstallprompt'));assert.ok(html.includes('id="settings-close"'));assert.ok(html.includes('aplicació web progressiva'));assert.ok(!html.includes('id="pwa-apply"'));assert.ok(html.includes('Actualització pendent'));assert.ok(html.includes('return i===0?hit+miss:miss+hit'));
}
const sw=read('sw.js');new vm.Script(sw,{filename:'sw.js'});
const manifest=JSON.parse(read('manifest.webmanifest'));
assert.equal(manifest.display,'standalone');assert.equal(manifest.start_url,'./');
assert.ok(read('index.html').includes('name="encerts-version" content="0.6.5"'));
assert.ok(sw.includes("VERSION='0.6.5'"));assert.ok(sw.includes('UPDATE_BLOCKED'));assert.ok(read('index.html').includes('controllerChanged'));
for(const icon of manifest.icons)assert.ok(read(icon.src).length);
console.log('Comprovacions estàtiques correctes');
