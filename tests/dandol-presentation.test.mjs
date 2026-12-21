import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const data=JSON.parse(readFileSync(new URL('../docs/dandol-presentation-data.json',import.meta.url)));
const nodes=new Map();
const document={createElement:()=>({setAttribute(){},remove(){}}),body:{append(){},classList:{toggle(){}}},documentElement:{scrollTop:0,classList:{toggle(){}}},querySelector(k){if(!nodes.has(k))nodes.set(k,{innerHTML:'',querySelector:()=>null,remove(){}});return nodes.get(k);},querySelectorAll:()=>[],addEventListener(){}};
const context=vm.createContext({document,localStorage:{getItem:()=>null,setItem(){}},setTimeout:()=>0,clearTimeout(){},assert,data});
vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],context);
for(const path of Object.values(data.artwork))assert(existsSync(new URL('../'+path,import.meta.url)),path);
vm.runInContext(String.raw`
const originalRules=JSON.stringify(IDOL.CHAR),originalFans=JSON.stringify(IDOL.FAN),originalArt=JSON.stringify(ARTWORK);
const groupOrder=IDOL_GROUPS.flatMap(g=>g.members);
for(const mode of ['jodol','dandol']){
 idolMode=mode;rosterQuery='';rosterFilter='all';rosterGroup='all';rosterPage=0;
 assert.deepEqual(modeCharacterIDs(),groupOrder,'Shared corresponding positions: '+mode);
 assert.deepEqual(rosterIDs(),groupOrder);
 const normal=[...rosterResultsHTML().matchAll(/data-action="team" data-id="([^"]+)"/g)].map(m=>m[1]);
 const compact=[...compactRosterHTML().matchAll(/data-action="team" data-id="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(normal,groupOrder.slice(0,normal.length));assert.deepEqual(compact,groupOrder.slice(0,compact.length));
 modal={kind:'rules',section:'characters',character:'kayo'};renderModalContent();
 assert(!$('#modal').innerHTML.includes('あなたにとってアイドルとは'));assert(!$('#modal').innerHTML.includes('guide-theme'));
 assert(FAN.dream.text.includes(mode==='jodol'?'春またはイエヒメ':'触出または雫夢'));
}
modal=null;

idolMode='dandol';
assert.equal(Object.keys(DANDOL).length,54);
assert.equal(Object.keys(DANDOL_ARTWORK).length,239);
for(const [id,alias] of Object.entries(data.characters)){
 assert.equal(CHAR[id].name,alias.name);
 assert.equal(CHAR[id].skillName,alias.skillName);
 assert.equal(EVENTS[id].event,alias.event);
 assert(alias.theme,id+' theme');
 for(let n=1;n<=3;n++){
  const c={owner:id,n};const shown=displayDetail(c),original=IDOL.detail(c);
  assert.equal(shown.name,alias.songs[n-1]);
  for(const key of ['vol','fan','need'])assert.equal(shown[key],original[key]);
  assert.equal(artworkSource('song-'+id+'-'+n),DANDOL_ARTWORK['song-'+id+'-'+n]);
 }
 for(const text of [alias.name,alias.short,alias.skillName,alias.event,alias.theme,...alias.songs])assert.equal(presentationText(text),text,'Accepted text remains intact: '+text);
 assert.equal(presentationText(presentationText(IDOL.CHAR[id].skill)),presentationText(IDOL.CHAR[id].skill),'Nested projection is stable: '+id);
}
assert.equal(presentationText('青春・豪華・100円'),'青春・豪華・100円');
assert.equal(presentationText('春がメンバーなら1PT'),'触出がメンバーなら1PT');
assert.equal(FAN.dream.name,'奥様ファン');assert.equal(FAN.local.name,'従属者');
assert.equal(presentationText('愛情・経験・刺激・家族'), '積立・勇気・反撃・認定');
assert.equal(costLabel(EVENTS.mizuchi),'任意7メモリー（蛟採用時は5枚）');
for(const [key,title] of Object.entries(DANDOL_TITLES))assert(artworkLabel(key).includes(title),key+' label');
// Changing visible labels must never change identifiers, input values or URLs.
const safe=presentationHTML('<button data-id="家族" title="家族"><img src="家族.webp" alt="家族"><input value="家族">家族</button>');
assert.match(safe,/data-id="家族"/);assert.match(safe,/src="家族.webp"/);assert.match(safe,/value="家族"/);assert.match(safe,/title="認定"/);assert.match(safe,/alt="認定"/);
// Actual rendered CPU/mixed boards and opponent detail dialogs resolve per holder.
state=IDOL.create(['shion','urumi','nitro'],'shion',['shion','urumi','nitro'],'urumi',0,123);
screen='match';state.players.forEach(p=>{p.stimulus=2;p.familyCapacity=3;});
const dream={uid:'dream-copy',type:'dream',lock:null};
for(const mode of ['jodol','dandol']){idolMode=mode;net=null;const label=mode==='jodol'?'春またはイエヒメ':'触出または雫夢';assert(presentationHTML(tableFan(dream,0)).includes(label));assert(fanHTML(dream,null,state.players[0]).includes(label));}
assert.equal(IDOL.fanPoints({team:['iehime']},dream),1);assert.equal(IDOL.fanPoints({team:['kayo']},dream),0);

net={mode:'room',presentationModes:['dandol','jodol']};modal=null;render();
let board=$('#app').innerHTML;
let opponent=board.split('<section class="unit-zone opponent-zone"')[1].split('</section>')[0];
let own=board.split('<section class="unit-zone player-zone"')[1].split('</section>')[0];
assert.match(opponent,/刺激 2/);assert.match(opponent,/家族/);assert(!opponent.includes('assets/art/dandol/'));
assert.match(own,/反撃 2/);assert.match(own,/認定/);assert.match(own,/assets\/art\/dandol/);
modal={kind:'member-info',p:1,j:0};renderModalContent();assert.match($('#modal').innerHTML,/雲居時音/);assert(!$('#modal').innerHTML.includes('西園寺彩花'));
lastMove={who:'相手',title:IDOL.CHAR.shion.event,art:'event-shion',detail:''};assert(!presentationHTML(moveNotice()).includes('assets/art/dandol/event-shion.webp'));
recordMove({type:'event',id:'shion'},{...state,active:1});assert.equal(lastMove.title,IDOL.CHAR.shion.event);lastMove=null;
net.presentationModes=['jodol','dandol'];renderModalContent();assert.match($('#modal').innerHTML,/西園寺彩花/);assert(!$('#modal').innerHTML.includes('雲居時音'));
modal={kind:'mod-info',p:1};renderModalContent();assert.match($('#modal').innerHTML,/調理デッキ/);assert.match($('#modal').innerHTML,/強火仕上げ/);assert.match($('#modal').innerHTML,/assets\/art\/dandol\/mod-power.webp/);
// Both CPU players, the guide, special victory cards and roster search use accepted titles.
net=null;modal=null;render();assert(!$('#app').innerHTML.includes('刺激 2'));
screen='setup';rosterQuery=DANDOL.kayo.songs[0];rosterGroup='all';rosterFilter='all';assert.deepEqual(rosterIDs(),['kayo']);
modal={kind:'rules',section:'characters',character:'mizuchi'};renderModalContent();assert.match($('#modal').innerHTML,/鳳紅/);assert(!$('#modal').innerHTML.includes('あなたにとってアイドルとは'));assert(!$('#modal').innerHTML.includes('guide-theme'));assert.equal(CHAR.mizuchi.name,'鳳紅');assert.equal(CHAR.mizuchi.short,'紅');assert.equal(CHAR.mizuchi.reading,'おおとりあかね');for(const query of ['鳳紅','おおとり','あかね','茜']){rosterQuery=query;assert(rosterIDs().includes('mizuchi'));}rosterQuery='';
assert.equal(artworkSource('special-future'),DANDOL_ARTWORK['special-future']);
assert.equal(displaySong({owner:'ageha',n:1,special:'future'}).name,'夢時代');
assert.equal(displaySong({owner:'mizuchi',n:0,special:'curtain'}).name,'完遂');
modal={kind:'gallery',category:'all',character:'all'};for(const key of Object.keys(DANDOL_ARTWORK))assert(galleryKeys().includes(key),key+' is in the gallery');assert(galleryKeys().filter(key=>key.startsWith('event-')).every(key=>cardSeries('event',key.slice(6))!=='special')); 
assert.equal(JSON.stringify(IDOL.CHAR),originalRules);assert.equal(JSON.stringify(IDOL.FAN),originalFans);assert.equal(JSON.stringify(ARTWORK),originalArt);
idolMode='jodol';assert.equal(CHAR.riri.name,IDOL.CHAR.riri.name);assert.equal(EVENTS.kayo.event,IDOL.EVENTS.kayo.event);assert.equal(artworkSource('song-kayo-1'),ARTWORK['song-kayo-1']);
assert.equal(presentationText('家族・未来・現金'),'家族・未来・現金');
`,context);
console.log('DANDOL complete presentation: 54 aliases/leaders/themes, 216 titles, 239 assets, mixed seats, safe labels, guides, search, gallery and unchanged rules passed');
