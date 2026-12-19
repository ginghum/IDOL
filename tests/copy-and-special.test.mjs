import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {IDOL as server} from '../room-server/idol-engine.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),source=html.match(/const IDOL = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0],browser=new Function(source+';return IDOL')();
for(const G of [server,browser]){
 assert.equal(G.CHAR.ageha.name,'寐羅莉乃愛夏羽');assert.equal(G.CHAR.ageha.reading,'ぬらりのあげは');assert(G.CHAR.ageha.searchAliases.includes('塗離愛夏羽'));
 assert.equal(G.ORIGINAL_CARDS.characters.length,9);assert.equal(G.ORIGINAL_CARDS.events.length,16);assert.equal(G.EXTRA_CARDS.characters.length,45);assert.equal(G.EXTRA_CARDS.events.length,55);assert(Object.isFrozen(G.EXTRA_CARDS.characters));assert(Object.isFrozen(G.EXTRA_CARDS.events));
 for(const id of Object.keys(G.CHAR))assert.equal(G.cardSeries('character',id),G.ORIGINAL_CARDS.characters.includes(id)?'original':'extra');assert.equal(G.cardSeries('character','new-id-after-extra'),'special');assert.equal(G.cardSeries('event','new-common-after-extra'),'special');
 for(const id of Object.keys(G.PRISM))for(const n of [1,2,3]){const d=G.detail({owner:id,n});assert.deepEqual([d.vol,d.fan,d.need],[10*n+(id==='ichiru'?10:0),n,40+20*n]);for(const key of ['volText','fanText'])if(d[key]){assert(d[key].endsWith('。'),id+' '+key);assert(!/声援[123]枚。|[123]枚ドロー。/.test(d[key]),d[key]);}}
 for(const n of [1,2,3]){const d=G.detail({owner:'queen',n});assert.equal(d.volText,'声援チップを1枚得る。');if(n===3){assert(d.fanText.startsWith('声援チップを1枚得る。'));assert(d.fanText.includes('各自分ターン1回'));}else assert.equal(d.fanText,'');}
}
const code=html.match(/<script>([\s\S]*?)<\/script>/)[1],nodes=new Map(),document={querySelector(k){if(!nodes.has(k))nodes.set(k,{innerHTML:'',querySelector:()=>null});return nodes.get(k);},addEventListener(){}};
new Function('document','localStorage','setTimeout','clearTimeout','assert',code+String.raw`
rosterFilter='all';rosterGroup='all';for(const q of ['寐羅莉乃愛夏羽','ぬらりのあげは','塗離愛夏羽','ぬらりあげは']){rosterQuery=q;assert.deepEqual(rosterIDs(),['ageha']);}
rosterQuery='';rosterFilter='series-special';assert.equal(rosterIDs().length,0);eventFilter='series-special';assert.equal(compactEventIDs().length,22);assert.match(compactFiltersHTML(),/series-special/);assert.match(compactEventsHTML(),/スペシャル/);assert.match(eventChoicesHTML(),/スペシャル/);assert.match(legacySetupHTML(),/スペシャル/);
`)(document,{getItem:()=>null,setItem(){}},()=>0,()=>{},assert);
console.log('Copy and tiers: both engines, renamed identity/aliases, fixed 9/45 and 16/65 boundaries, future Special, Queen wording/base values and compact/legacy empty filters passed');
