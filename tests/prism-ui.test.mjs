import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const nodes=new Map(),listeners={},document={querySelector(k){if(!nodes.has(k))nodes.set(k,{innerHTML:'',querySelector:()=>null});return nodes.get(k);},addEventListener(k,fn){listeners[k]=fn;}};
new Function('document','localStorage','setTimeout','clearTimeout','assert','listeners',code+String.raw`
const click=(action,id,seat)=>listeners.click({target:{closest:()=>({dataset:{action,id,p:seat},disabled:false})}});
const ids=Object.keys(IDOL.PRISM);modal={kind:'gallery',character:'ageha',category:'all'};assert(galleryKeys().includes('special-future'));modal=null;
rosterGroup='prism';assert.deepEqual(rosterIDs(),ids);assert.equal(ids.length,11);rosterGroup='all';
for(const id of ids){assert.equal(cardSeries('character',id),'extra');assert.equal(cardSeries('event',id),'extra');assert.match(artworkLabel('idol-'+id),new RegExp(CHAR[id].name));team=[id,'hana','kayo'];chosenEvents=[];eventFilter='available';assert(compactEventIDs().includes(id));assert(eventChoicesHTML().includes('data-id="'+id+'"'));modal={kind:'setup-detail',id};renderModal();assert(!$('#modal').innerHTML.includes('undefined'));}
team=['kayo','hana','natsume'];chosenEvents=[];assert(!compactEventIDs().includes('ageha'));assert(!compactEventIDs().includes('mimino'));assert(!cpuEventPool(team).includes('ageha'));
state=IDOL.create(['mimino','dragon','ageha'],'mimino',['kayo','hana','natsume'],'kayo',0,5);screen='match';modal=null;
let p=state.players[0],q=state.players[1];p.chips=4;q.fans=[{uid:'lucky-target',type:'core',lock:null}];assert(!matchHTML().includes('幸運を置く／移す'));
p.extraLeaders=['dragon'];assert.match(matchHTML(),/✦2 独占/);click('lock');assert.match($('#modal').innerHTML,/声援チップ2枚/);
state.pending={kind:'prism',p:0,op:'futureOwner',text:'未来の使用者',options:p.team};modal=null;renderModal();assert.match($('#modal').innerHTML,/data-id="dragon"/);assert.match($('#modal').innerHTML,/飛野龍子/);
state.pending={kind:'prism',p:0,op:'boostDiscard',text:'手札選択',options:[p.hand[0].uid,'skip'],selected:[]};renderModal();assert($('#modal').innerHTML.includes(IDOL.song(p.hand[0]).name));assert.match($('#modal').innerHTML,/今回は使わない/);
state.pending=null;p.star='dragon';p.futureGranted=true;p.futureCompleted=true;p.masterpieces=[1,2,3].flatMap(n=>Array.from({length:3},(_,j)=>({uid:'master'+n+j,owner:'dragon',n})));p.temp=IDOL.score(q);const c={uid:'future-check',owner:'ageha',n:0,special:'future'};p.hand.push(c);p.ready=[false,false,true];
assert.match(tableSong(c),/future-open/);assert.match(tableSong(c),/special-future-ageha-20261212.webp/);assert(!tableSong(c).includes('curtain-star'));assert(!tableSong(c).includes('idol-ageha.webp'));assert.match(tableSong(c),/専用ジャケット/);assert(!tableSong(c).includes('disabled'));
click('future-open',c.uid);assert.match($('#modal').innerHTML,/4回連続/);assert.match($('#modal').innerHTML,/future-confirm/);assert($('#modal').innerHTML.includes('ゲームに勝利')); assert.equal(artworkLabel('special-future'),'未来');
q.temp=(q.temp||0)+1;assert.match(tableSong(c),/disabled/);renderModal();assert.match($('#modal').innerHTML,/相手以上/);assert.match($('#modal').innerHTML,/data-action="future-confirm" disabled/);q.temp--;p.ready[2]=false;assert.match(tableSong(c),/disabled/);
`)(document,{getItem:()=>null,setItem(){}},()=>0,()=>{},assert,listeners);
console.log('PRISM UI: 11 extra members/events, team filtering, private labeled choices, luck, discounted lock and selected-star Future composition passed');
