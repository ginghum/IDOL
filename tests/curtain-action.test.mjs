import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {IDOL as server} from '../room-server/idol-engine.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),source=html.match(/const IDOL = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0],browser=new Function(source+';return IDOL')();
for(const G of [server,browser])for(const seat of [0,1])for(const star of ['mizuchi','juliet','minerva']){
 const own=['mizuchi','juliet','minerva'],other=['kayo','hana','natsume'];
 function setup(){const s=seat?G.create(other,'kayo',own,'mizuchi',seat,619):G.create(own,'mizuchi',other,'kayo',seat,619);G.dispatch(s,{type:'choose',value:star});const p=s.players[seat];p.masterpieces=[...p.hand,...p.deck].filter(c=>c.owner===star);p.hand=p.hand.filter(c=>c.owner!==star);p.deck=p.deck.filter(c=>c.owner!==star);p.curtainGranted=true;p.curtainCompletedTurn=0;p.fanChips=1;p.hand.push({uid:'end',owner:star,n:0,special:'curtain'});p.vol=0;return s;}
 const a={type:'curtain',card:'end'};
 // Every readiness combination, including all spent: no action or other resource is consumed.
 for(let mask=0;mask<8;mask++){
  const s=setup(),p=s.players[seat];p.ready=[0,1,2].map(j=>!!(mask&(1<<j)));p.leader=star==='juliet'?'minerva':'juliet';
  const before=structuredClone(p);assert(G.curtainOK(s,seat,'end'));assert.equal(G.song(p.hand.find(c=>c.uid==='end')).n,0);
  assert.equal(G.ai(s).type,'curtain');G.dispatch(s,a);assert.equal(s.winner,seat);assert.equal(s.endReason,'curtain');
  assert.deepEqual(p,{...before,hand:before.hand.filter(c=>c.uid!=='end')});assert(s.exiledCards.some(c=>c.uid==='end'));
 }
 // Invalid authority, incomplete archives, ownership, acquisition, effect/turn/end gates are atomic.
 for(const invalidate of [s=>{s.active=1-seat;},s=>{s.pending={kind:'shio',p:seat,options:['chip','vol']};},s=>{s.ending=true;},s=>{s.winner=1-seat;},s=>{s.players[seat].masterpieces.pop();},s=>{s.players[seat].curtainGranted=false;},s=>{s.players[seat].hand.find(c=>c.uid==='end').owner='kayo';},s=>{s.players[seat].hand=s.players[seat].hand.filter(c=>c.uid!=='end');},s=>{s.players[seat].team=s.players[seat].team.filter(c=>c!==star);}]){
  const s=setup();invalidate(s);assert(!G.curtainOK(s,seat,'end'));const before=JSON.stringify(s);assert.throws(()=>G.peerAction(s,a,seat));assert.equal(JSON.stringify(s),before);
 }
 {const s=setup(),before=JSON.stringify(s);assert.throws(()=>G.peerAction(s,a,1-seat));assert.equal(JSON.stringify(s),before);}
 // Victory takes priority over tickets, resource spending and recovery events.
 {const s=setup(),p=s.players[seat];p.ready=[false,false,false];p.chips=6;p.hand.push({uid:'ticket',item:'ticket'});p.events=[{id:'hana',used:false},{id:'mizuchi',used:false},{id:'juliet',used:false}];p.memory=Array.from({length:9},(_,n)=>({uid:'pay'+n,owner:'juliet',n:1}));assert.deepEqual(G.ai(s),a);}
 // Completing the ninth representative in FAN leaves all members spent and grants, but never auto-uses, Curtain.
 {const s=setup(),p=s.players[seat],last=p.masterpieces.find(c=>c.n===3);p.masterpieces=p.masterpieces.filter(c=>c.uid!==last.uid);p.hand=p.hand.filter(c=>c.uid!=='end');p.hand.push(last);p.curtainGranted=false;p.vol=100;p.ready=[true,true,true];s.row=Array.from({length:3},(_,j)=>({uid:'dream'+j,type:'dream',lock:null}));s.audience=Array.from({length:30},(_,j)=>({uid:'aud'+j,type:'dream',lock:null}));
  G.dispatch(s,{type:'play',card:last.uid,actors:[0,1,2],mode:'fan'});let n=0;while(s.pending&&n++<100)G.dispatch(s,G.ai(s));assert(n<100);assert.equal(s.winner,null);assert.deepEqual(p.ready,[false,false,false]);assert.deepEqual(G.starCounts(p),[3,3,3]);const end=p.hand.find(c=>c.special==='curtain');assert(end);assert(G.curtainOK(s,seat,end.uid));G.dispatch(s,{type:'curtain',card:end.uid});assert.equal(s.winner,seat);assert.deepEqual(p.ready,[false,false,false]);
 }
}
console.log('Curtain: zero actors, both engines/seats/stars, 8 readiness states, atomic gates, resource preservation, AI victory priority and same-turn FAN completion passed');
