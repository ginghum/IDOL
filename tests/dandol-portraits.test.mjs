import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const manifest=JSON.parse(readFileSync(new URL('../docs/dandol-portraits.json',import.meta.url)));
const nodes=new Map();
const document={querySelector(k){if(!nodes.has(k))nodes.set(k,{innerHTML:'',querySelector:()=>null});return nodes.get(k);},querySelectorAll:()=>[],addEventListener(){}};
const storage=new Map();
const context=vm.createContext({document,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},setTimeout:()=>0,clearTimeout(){},assert});
vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],context);
assert.equal(manifest.length,54);assert.equal(new Set(manifest.map(r=>r.id)).size,54);
for(const r of manifest){
 assert(existsSync(new URL('../'+r.portrait,import.meta.url)));
 vm.runInContext(`assert.equal(IDOL.CHAR[${JSON.stringify(r.id)}].name,CHAR[${JSON.stringify(r.id)}].name);`,context);
}
vm.runInContext(String.raw`
const engineBefore=JSON.stringify(IDOL.CHAR),sourceBefore=JSON.stringify(ARTWORK);
idolMode='dandol';
assert.equal(CHAR.kayo.name,'昇日嘉');assert.equal(CHAR.hana.short,'レナ');
assert.equal(CHAR.ageha.name,'西園寺巳凪');assert.equal(CHAR.queen.name,'東条輝樹');
assert.equal(Object.keys(DANDOL).length,54);
for(const id of IDS){assert.equal(CHAR[id].name,DANDOL[id].name);assert.match(art('idol-'+id),new RegExp('assets/art/dandol/idol-'+id+'.webp'));assert.equal(artworkSource('song-'+id+'-1'),ARTWORK['song-'+id+'-1']);assert.equal(CHAR[id].skill,IDOL.CHAR[id].skill);assert.equal(CHAR[id].event,IDOL.CHAR[id].event);}
rosterQuery='巳凪';assert.deepEqual(rosterIDs(),['ageha']);rosterQuery='';
state=IDOL.create(['kayo','hikari','aya'],'kayo',['kayo','hikari','aya'],'kayo',0,123);screen='match';
assert.match(tableMembers(state.players[0],0),/昇日嘉|嘉/);assert.match(tableMembers(state.players[1],1),/assets\/art\/dandol/);
net={mode:'room',presentationModes:['dandol','jodol']};
assert.match(tableMembers(state.players[0],0),/assets\/art\/dandol/);assert(!tableMembers(state.players[1],1).includes('assets/art/dandol/'));
assert.match(tableHUD(state.players[0],0),/嘉/);assert.match(tableHUD(state.players[1],1),/佳代/);
const opening=openingHTML();assert.match(opening,/昇日嘉/);assert.match(opening,/小鳥遊佳代/);
modal={kind:'member-info',p:1,j:0};renderModalContent();assert.match($('#modal').innerHTML,/小鳥遊佳代/);assert(!$('#modal').innerHTML.includes('assets/art/dandol/'));
net.presentationModes=['jodol','dandol'];assert(!tableMembers(state.players[0],0).includes('assets/art/dandol/'));assert.match(tableMembers(state.players[1],1),/assets\/art\/dandol/);
assert.equal(JSON.stringify(IDOL.CHAR),engineBefore);assert.equal(JSON.stringify(ARTWORK),sourceBefore);
net=null;screen='setup';idolMode='jodol';assert.equal(CHAR.kayo.name,'小鳥遊佳代');assert(!art('idol-kayo').includes('assets/art/dandol/'));
`,context);
console.log('DANDOL portraits: all 54 mappings/assets, search, CPU, mixed seats, opening, detail, reversibility and unchanged rules/art passed');
