import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const nodes=new Map(),listeners={},document={querySelector(k){if(!nodes.has(k))nodes.set(k,{innerHTML:'',querySelector:()=>null});return nodes.get(k);},addEventListener(k,fn){listeners[k]=fn;}};
new Function('document','localStorage','setTimeout','clearTimeout','assert','listeners',code+String.raw`
const click=(action,id,seat)=>listeners.click({target:{closest:()=>({dataset:{action,id,p:seat},disabled:false})}});
const ids=Object.keys(IDOL.PRISM);
rosterGroup='prism';assert.deepEqual(rosterIDs(),ids);assert.equal(ids.length,11);rosterGroup='all';
for(const id of ids){assert.equal(cardSeries('character',id),'extra');assert.equal(cardSeries('event',id),'extra');assert.match(artworkLabel('idol-'+id),new RegExp(CHAR[id].name));team=[id,'hana','kayo'];chosenEvents=[];eventFilter='available';assert(compactEventIDs().includes(id));assert(eventChoicesHTML().includes('data-id="'+id+'"'));modal={kind:'setup-detail',id};renderModal();assert(!$('#modal').innerHTML.includes('undefined'));}
team=['kayo','hana','natsume'];chosenEvents=[];assert(!compactEventIDs().includes('ageha'));assert(!compactEventIDs().includes('mimino'));assert(!cpuEventPool(team).includes('ageha'));
state=IDOL.create(['mimino','dragon','ageha'],'mimino',['kayo','hana','natsume'],'kayo',0,5);screen='match';modal=null;
let p=state.players[0],q=state.players[1];p.chips=4;q.fans=[{uid:'lucky-target',type:'core',lock:null}];assert.match(matchHTML(),/幸運を置く／移す/);click('luck-support');assert.match($('#modal').innerHTML,/幸運チップ/);assert.match($('#modal').innerHTML,/lucky-target/);click('luck-place','lucky-target');p=state.players[0];q=state.players[1];assert(q.fans[0].luck);assert.equal(IDOL.score(p),2);
p.extraLeaders=['dragon'];q.fanChips=10;assert.match(matchHTML(),/✦1 独占/);click('lock');assert.match($('#modal').innerHTML,/声援チップ1枚/);
state.pending={kind:'prism',p:0,op:'queenSupport',text:'クイーン',options:['buff','draw']};modal=null;renderModal();assert.match($('#modal').innerHTML,/次のFAN＋1/);assert.match($('#modal').innerHTML,/1枚ドロー/);
state.pending={kind:'prism',p:0,op:'boostDiscard',text:'手札選択',options:[p.hand[0].uid,'skip'],selected:[]};renderModal();assert($('#modal').innerHTML.includes(IDOL.song(p.hand[0]).name));assert.match($('#modal').innerHTML,/今回は使わない/);
state.pending=null;p.star='dragon';p.futureGranted=true;p.masterpieces=[1,2,3].flatMap(n=>Array.from({length:3},(_,j)=>({uid:'master'+n+j,owner:'dragon',n})));const c={uid:'future-check',owner:'dragon',n:0,special:'future'};p.hand.push(c);p.ready=[false,true,false];
assert.match(tableSong(c),/future-open/);assert.match(tableSong(c),/special-future.webp/);assert.match(tableSong(c),/data-owner="dragon"/);assert.match(tableSong(c),/idol-dragon.webp/);assert(!tableSong(c).includes('disabled'));
click('future-open',c.uid);assert.match($('#modal').innerHTML,/20人/);assert.match($('#modal').innerHTML,/future-confirm/);assert(!$('#modal').innerHTML.includes('使用して勝利'));assert.equal(artworkLabel('special-future'),'未来');
p.ready[1]=false;assert.match(tableSong(c),/disabled/);
`)(document,{getItem:()=>null,setItem(){}},()=>0,()=>{},assert,listeners);
console.log('PRISM UI: 11 extra members/events, team filtering, private labeled choices, luck, discounted lock and selected-star Future composition passed');
