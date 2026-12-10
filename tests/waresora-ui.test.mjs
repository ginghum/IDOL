import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const nodes=new Map(),listeners={},document={querySelector(k){if(!nodes.has(k))nodes.set(k,{innerHTML:'',querySelector:()=>null});return nodes.get(k);},addEventListener(k,fn){listeners[k]=fn;}};
new Function('document','localStorage','setTimeout','clearTimeout','assert','listeners',code+String.raw`
const click=(action,id,seat)=>listeners.click({target:{closest:()=>({dataset:{action,id,p:seat},disabled:false})}});
rosterQuery='ワレソラ';assert.deepEqual(rosterIDs(),['mizuchi','juliet','minerva']);rosterQuery='ジュリエット';assert.deepEqual(rosterIDs(),['juliet']);rosterQuery='';
assert.equal(cardSeries('character','mizuchi'),'extra');assert.equal(cardSeries('event','minerva'),'extra');
// Dedicated event candidates must follow the selected team in both setup layouts.
eventFilter='available';team=['kayo','hana','natsume'];chosenEvents=[];
assert(!compactEventIDs().includes('mizuchi'));assert(!eventChoicesHTML().includes('data-id=\"mizuchi\"'));
team=['mizuchi','juliet','minerva'];assert(compactEventIDs().includes('mizuchi'));assert(eventChoicesHTML().includes('data-id=\"mizuchi\"'));
eventFilter='common';assert(!compactEventIDs().includes('mizuchi'));assert(!eventChoicesHTML().includes('data-id=\"mizuchi\"'));
eventFilter='all';team=['kayo','hana','natsume'];assert(compactEventIDs().includes('mizuchi'));
eventFilter='available';chosenEvents=['mizuchi'];assert(compactEventIDs().includes('mizuchi'),'selected off-team event stays removable');
assert(!cpuEventPool(team).includes('mizuchi'));assert(cpuEventPool(['mizuchi','juliet','minerva']).includes('mizuchi'));
assert.equal(CHAR.mizuchi.vol,30);assert.equal(CHAR.mizuchi.hand,6);assert.match(CHAR.mizuchi.skill,/声援チップ1枚/);
chosenEvents=[];eventFilter='available';
state=IDOL.create(['mizuchi','juliet','minerva'],'mizuchi',['kayo','hana','natsume'],'kayo',0,37);screen='match';modal=null;renderModal();assert.match($('#modal').innerHTML,/主役を1人指定/);assert.match($('#modal').innerHTML,/data-id="minerva"/);
click('choose','juliet');assert.equal(state.players[0].star,'juliet');assert.match(tableHUD(state.players[0],0),/代表作 0\/3/);
click('masterpieces',null,'0');assert.equal(modal.kind,'masterpieces');assert.match($('#modal').innerHTML,/主役：在部友里恵/);
const p=state.players[0];modal=null;p.masterpieces=Array.from({length:9},(_,j)=>({uid:'m'+j,owner:'juliet',n:Math.floor(j/3)+1}));p.curtainGranted=true;const c={uid:'curtain-check',owner:'juliet',n:0,special:'curtain'};p.hand.push(c);
const card=tableSong(c);assert.match(card,/curtain-open/);assert.match(card,/data-owner="juliet"/);assert.match(card,/special-curtain.webp/);assert.match(card,/idol-juliet.webp/);assert(!card.includes('data-owner="mizuchi"'));
click('curtain-open',c.uid);assert.match($('#modal').innerHTML,/終演を使用して勝利/);assert.match($('#modal').innerHTML,/curtain-confirm/);
modal={kind:'event',id:'mizuchi'};selection={memory:[],discard:[],targets:[],target:null,actor:null};renderModal();assert.match($('#modal').innerHTML,/0 \/ 5枚/);assert.match($('#modal').innerHTML,/楽曲を揃え、未行動にするメンバー/);
state.pending={kind:'minervaCounter',p:0,options:['skip'],selected:[],text:'反応'};modal=null;renderModal();assert.match($('#modal').innerHTML,/声援6枚を支払い済み/);assert.match($('#modal').innerHTML,/data-id="skip"/);
assert.equal(CHAR.shion.skillName,'あなたも家族でいいよね？');assert.equal(CHAR.madoka.skillName,'ムキになったら、こっちのもの');assert.equal(CHAR.urumi.skillName,'その程度で、やめるんですか？');
`)(document,{getItem:()=>null,setItem(){}},()=>0,()=>{},assert,listeners);
console.log('Waresora UI: aliases/Extra, star/archives, selected-portrait victory composition, discounted payment, counter choices, and forbidoom names passed');
