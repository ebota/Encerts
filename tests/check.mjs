import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
for(const p of ['index.html','control_basquet_0.6.1.html']){
 const html=read(p),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
 assert.equal(scripts.length,1,p);new vm.Script(scripts[0][1],{filename:p});
 assert.ok(html.includes('0.6.1'));assert.ok(html.includes('id="backup-save"'));assert.ok(html.includes('id="pwa-install"'));assert.ok(html.includes('beforeinstallprompt'));
}
const sw=read('sw.js');new vm.Script(sw,{filename:'sw.js'});
const manifest=JSON.parse(read('manifest.webmanifest'));
assert.equal(manifest.display,'standalone');assert.equal(manifest.start_url,'./');
assert.ok(read('index.html').includes('name="encerts-version" content="0.6.1"'));
assert.ok(sw.includes("VERSION='0.6.1'"));
for(const icon of manifest.icons)assert.ok(read(icon.src).length);
console.log('Comprovacions estàtiques correctes');
