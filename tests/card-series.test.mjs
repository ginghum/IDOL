import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const code=readFileSync(new URL('../index.html',import.meta.url),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1],nodes=new Map();
const document={querySelector(k){if(!nodes.has(k))nodes.set(k,{innerHTML:'',querySelector:()=>null});return nodes.get(k);},addEventListener(){}};
new Function('document','localStorage','setTimeout','clearTimeout','assert',code+`
assert.equal(ORIGINAL_CARDS.characters.length,9);assert.equal(ORIGINAL_CARDS.events.length,16);
for(const id of ORIGINAL_CARDS.characters)assert.equal(cardSeries('character',id),'original');for(const id of ORIGINAL_CARDS.events)assert.equal(cardSeries('event',id),'original');assert.equal(cardSeries('character','hikari'),'extra');assert.equal(cardSeries('event','hikari'),'extra');
rosterFilter='series-original';assert.equal(rosterIDs().length,9);rosterFilter='series-extra';assert.deepEqual(rosterIDs(),['hikari','aya','emi','akina','moe','nina','fukurou','ayame','mimizuku','shiro','hibiki','misa','miyabi','kono','chie','kana','tenko','mitsuha','mitama','riri','chitose','kokone','kazuna','mio','yuu','chris','kagami','nitro','shion','madoka','urumi','mizuchi','juliet','minerva','mimino','hotaru','hataori','nanaho','maimai','queen','dragon','ichiru','iehime','sickle','ageha']);
eventFilter='series-original';assert.equal((eventChoicesHTML().match(/data-action="setup-event"/g)||[]).length,16);eventFilter='series-extra';assert.match(eventChoicesHTML(),/WHITEOUT/);
// New IDs must become Special without touching the original boundary or existing saved lineups.
CHAR.future={...CHAR.kayo,name:'追加テスト'};EVENTS.future={...EVENTS.kayo,event:'追加イベント'};IDS.push('future');COMMON.futureCommon={...COMMON.mc,event:'追加共通'};EVENTS.futureCommon=COMMON.futureCommon;
assert.equal(cardSeries('character','future'),'special');assert.equal(cardSeries('event','future'),'special');assert.equal(cardSeries('event','futureCommon'),'special');assert.equal(ORIGINAL_CARDS.characters.length,9);assert.equal(ORIGINAL_CARDS.events.length,16);
assert.deepEqual(rosterIDs(),['hikari','aya','emi','akina','moe','nina','fukurou','ayame','mimizuku','shiro','hibiki','misa','miyabi','kono','chie','kana','tenko','mitsuha','mitama','riri','chitose','kokone','kazuna','mio','yuu','chris','kagami','nitro','shion','madoka','urumi','mizuchi','juliet','minerva','mimino','hotaru','hataori','nanaho','maimai','queen','dragon','ichiru','iehime','sickle','ageha']);assert.equal((eventChoicesHTML().match(/data-action="setup-event"/g)||[]).length,EXTRA_CARDS.events.length);assert.match(rosterResultsHTML(),/エクストラ/);
rosterFilter='series-special';assert.deepEqual(rosterIDs(),['future']);eventFilter='series-special';assert.equal((eventChoicesHTML().match(/data-action="setup-event"/g)||[]).length,18);
CHAR.kayo.vol=40;assert.equal(cardSeries('character','kayo'),'original','Balance updates preserve collection');
modal={kind:'rules',section:'characters',character:'future'};renderModal();assert.match($('#modal').innerHTML,/series-badge special/);modal={kind:'rules',section:'events'};renderModal();assert.match($('#modal').innerHTML,/エクストラ/);assert.match($('#modal').innerHTML,/オリジナル/);
`)(document,{getItem:()=>null,setItem(){}},()=>0,()=>{},assert);
console.log('Card series: fixed 9 characters/16 events, fixed Extra and automatic future Special classification, labels, filters and balance-update stability passed');
