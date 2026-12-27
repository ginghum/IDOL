import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const manifest=JSON.parse(readFileSync(new URL('../docs/dandol-portraits.json',import.meta.url)));
const nodes=new Map();
const document={createElement:()=>({setAttribute(){},remove(){}}),body:{append(){},classList:{toggle(){}}},documentElement:{scrollTop:0,classList:{toggle(){}}},querySelector(k){if(!nodes.has(k))nodes.set(k,{innerHTML:'',querySelector:()=>null,remove(){}});return nodes.get(k);},querySelectorAll:()=>[],addEventListener(){}};
const storage=new Map();
const context=vm.createContext({document,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},setTimeout:()=>0,clearTimeout(){},assert});
vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],context);
// The 3:4 forbidoom compensation must not enlarge the 2:3 Slay portraits.
const portraitScaleRules=[...html.matchAll(/([^{}]+)\{width:112\.5%;left:-6\.25%;right:auto\}/g)];
assert.equal(portraitScaleRules.length,1);
assert.match(portraitScaleRules[0][1],/\[data-presentation-mode="jodol"\]/);
for(const id of ['shion','madoka','urumi']){
 assert(portraitScaleRules[0][1].includes('data-art="idol-'+id+'"'));
 vm.runInContext(`for(const mode of ['jodol','dandol']){assert.match(withPresentationMode(mode,()=>art('idol-'+${JSON.stringify(id)})),new RegExp('data-presentation-mode="'+mode+'"'));}`,context);
}
assert.equal(manifest.length,54);assert.equal(new Set(manifest.map(r=>r.id)).size,54);
for(const r of manifest){
 assert(existsSync(new URL('../'+r.portrait,import.meta.url)));
 vm.runInContext(`assert.equal(DANDOL[${JSON.stringify(r.id)}].name,${JSON.stringify(r.name)});assert.equal(DANDOL[${JSON.stringify(r.id)}].portrait,${JSON.stringify(r.portrait)});`,context);
 vm.runInContext(`assert.equal(IDOL.CHAR[${JSON.stringify(r.id)}].name,CHAR[${JSON.stringify(r.id)}].name);`,context);
}
vm.runInContext(String.raw`
const engineBefore=JSON.stringify(IDOL.CHAR),sourceBefore=JSON.stringify(ARTWORK);
idolMode='dandol';
assert.equal(CHAR.kayo.name,'昇日嘉');assert.equal(CHAR.hana.short,'レナ');
assert.equal(CHAR.ageha.name,'西園寺巳凪');assert.equal(CHAR.queen.name,'東条輝樹');
assert.equal(Object.keys(DANDOL).length,54);
for(const id of IDS){assert.equal(CHAR[id].name,DANDOL[id].name);assert(art('idol-'+id).includes(DANDOL[id].portrait));assert.equal(artworkSource('song-'+id+'-1'),DANDOL_ARTWORK['song-'+id+'-1']);assert.equal(CHAR[id].skill,presentationText(IDOL.CHAR[id].skill));assert.equal(CHAR[id].event,DANDOL[id].event);}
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
vm.runInContext(String.raw`
idolMode='dandol';
assert.equal(CHAR.mimizuku.name,'三森千早');assert.equal(CHAR.fukurou.name,'九重偃月');
assert.equal(artworkSource('idol-mimizuku'),'assets/art/dandol/idol-fukurou.webp');
assert.equal(artworkSource('idol-fukurou'),'assets/art/dandol/idol-mimizuku.webp');
assert.equal(CHAR.mimizuku.skill,presentationText(IDOL.CHAR.mimizuku.skill));assert.equal(CHAR.fukurou.effect,presentationText(IDOL.CHAR.fukurou.effect));
assert.deepEqual(idolGroups().map(g=>g.name),['MNEN','ダイナマイト・ソーサラー','armeo','CarpeDiem','ルカットココット','ベルセルク','DARKMESIA','Innocent Angel','はにぃ笑タイム','BOUQUET','Slay','Precious Stone']);
const grouped=idolGroups().flatMap(g=>g.members);assert.equal(grouped.length,54);assert.equal(new Set(grouped).size,54);assert.deepEqual([...grouped].sort(),[...IDS].sort());
assert.deepEqual(idolGroups().map(g=>g.members.length),[4,4,4,4,4,5,4,5,3,11,3,3]);
assert.equal(idolGroup('mimizuku').name,'armeo');assert.equal(idolGroup('fukurou').name,'armeo');
rosterQuery='';rosterFilter='all';
for(const g of idolGroups()){
 rosterGroup=g.id;assert.deepEqual(rosterIDs().sort(),[...g.members].sort());
 rosterGroup='all';
 for(const query of [g.name,...g.searchAliases]){rosterQuery=query;assert.deepEqual(rosterIDs().sort(),[...g.members].sort());}
 rosterQuery='';
}
for(const layout of ['legacy','compact']){setupLayout=layout;setupTab='members';const h=setupHTML();for(const g of idolGroups())assert(h.includes('value="'+g.id+'"'),layout+': '+g.name);}
team=['machi','fukurou','mimizuku'];leader='fukurou';chosenEvents=['machi','fukurou','mimizuku'];
const configBefore=JSON.stringify(unitConfig());rosterGroup='armeo';toggleIdolMode();
assert.equal(idolMode,'jodol');assert.equal(rosterGroup,'all');assert.equal(JSON.stringify(unitConfig()),configBefore);
assert.equal(CHAR.fukurou.name,'月田フクロウ');assert.equal(CHAR.mimizuku.name,'月田ミミズク');
assert.deepEqual(idolGroups().map(g=>g.name),IDOL_GROUPS.map(g=>g.name));
rosterGroup='anastasia';toggleIdolMode();assert.equal(rosterGroup,'all');assert.equal(CHAR.mimizuku.name,'三森千早');assert.equal(JSON.stringify(unitConfig()),configBefore);
`,context);
console.log('DANDOL portraits/groups: 54 mappings/assets, swapped roles, all 12 groups/aliases, both layouts, CPU/mixed seats, reversibility and unchanged rules passed');
