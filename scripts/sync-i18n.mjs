import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const messages=JSON.parse(read('i18n/messages.json'));
for(const [key,entry] of Object.entries(messages)){
 assert.deepEqual(Object.keys(entry).sort(),['en','es'],key);
 const params=s=>[...s.matchAll(/\{([a-zA-Z]+)\}/g)].map(m=>m[1]).sort();
 for(const lang of ['es','en']){assert.ok(entry[lang],key+' '+lang);assert.deepEqual(params(entry[lang]),params(key),key+' '+lang)}
}
for(const file of ['index.html','control_basquet_0.9.0.html','actualitza.html']){
 const content=read(file),pattern=/\/\* BEGIN I18N MESSAGES \*\/\nconst I18N_MESSAGES=(.*);\n\/\* END I18N MESSAGES \*\//;
 const match=content.match(pattern);assert.ok(match,file);
 const subset=file==='actualitza.html'?Object.fromEntries(["Aplicant la nova versió…","Actualitza Control de bàsquet","Utilitza aquesta pàgina si una versió antiga no et permet actualitzar. No esborra ni modifica les dades del partit.","Actualitza i obre l’aplicació","Torna a l’aplicació","Comprovant la nova versió…","Navegador no compatible","Descàrrega incompleta","Activació incompleta","No s’ha pogut actualitzar. Revisa la connexió i torna-ho a provar."].map(k=>[k,messages[k]])):messages;
 const next=content.replace(pattern,()=> '/* BEGIN I18N MESSAGES */\nconst I18N_MESSAGES='+JSON.stringify(subset).replace(/</g,'\\u003c')+';\n/* END I18N MESSAGES */');
 if(process.argv.includes('--check'))assert.equal(next,content,file+' diccionari no sincronitzat');else writeFileSync(new URL(file,root),next);
}
console.log(Object.keys(messages).length+' claus i18n; diccionaris sincronitzats');
