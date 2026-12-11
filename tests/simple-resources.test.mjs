import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {IDOL as server} from '../room-server/idol-engine.mjs';
const browser=new Function(readFileSync(new URL('../index.html',import.meta.url),'utf8').match(/const IDOL = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0]+';return IDOL')();
let serial=0;
for(const G of [server,browser])for(const seat of [0,1]){
 const card=(owner,n=1)=>({uid:'resource'+serial++,owner,n}),enemy=['kayo','hana','natsume'];
 const setup=id=>seat?G.create(enemy,'kayo',[id,'hana','kayo'],id,seat,83):G.create([id,'hana','kayo'],id,enemy,'kayo',seat,83);
 const settle=s=>{let n=0;while(s.pending&&s.winner===null){assert(++n<100);G.dispatch(s,G.ai(s));}};
 {const s=setup('queen'),p=s.players[seat];assert.equal(p.vol,40);assert.equal(p.hand.length,5);p.chips=4;const h=p.hand.length;G.dispatch(s,{type:'support',effect:'draw'});settle(s);assert.equal(p.hand.length,h+2);assert.equal(p.buff,0);p.leader='hana';p.leader='queen';G.dispatch(s,{type:'support',effect:'draw'});settle(s);assert.equal(p.hand.length,h+3);assert.equal(p.buff,0);assert.equal(p.chips,0);}
 {const s=setup('nanaho'),p=s.players[seat];p.memory=Array.from({length:6},()=>card('nanaho'));p.vol=120;s.row=Array.from({length:3},()=>({uid:'heavy'+serial++,type:'heavy',lock:null}));s.audience=Array.from({length:40},()=>({uid:'heavy'+serial++,type:'heavy',lock:null}));G.dispatch(s,{type:'event',id:'nanaho',memory:G.autoPay(p,'nanaho')});settle(s);const c=card('hana');p.hand.push(c);G.dispatch(s,{type:'play',card:c.uid,mode:'fan',actors:[1]});settle(s);assert.equal(p.fans.length,2);assert.equal(p.vol,120);assert(p.fans.every(f=>f.muted));const f={uid:'future'+serial++,owner:'kayo',special:'future',n:0};p.hand.push(f);p.futureGranted=true;G.dispatch(s,{type:'future',card:f.uid});settle(s);assert.equal(p.fans.length,6);assert.equal(p.vol,120);G.dispatch(s,{type:'end',skipEndSkill:true});settle(s);assert.equal(p.nanahoCardBuff,0);assert(p.fans.every(f=>!f.muted));}
 {const s=setup('ichiru'),p=s.players[seat];p.memory=Array.from({length:8},()=>card('ichiru'));p.vol=29;assert(!G.eventOK(s,seat,'ichiru'));const snap=JSON.stringify(s);assert.throws(()=>G.peerAction(s,{type:'event',id:'ichiru',memory:G.autoPay(p,'ichiru')},seat));assert.equal(JSON.stringify(s),snap);p.vol=30;assert(G.eventOK(s,seat,'ichiru'));G.dispatch(s,{type:'event',id:'ichiru',memory:G.autoPay(p,'ichiru')});settle(s);assert.equal(p.vol,0);assert.equal(p.temp,5);G.dispatch(s,{type:'end',skipEndSkill:true});settle(s);assert.equal(p.temp,0);}
}
console.log('Simple resources: Queen first-support draw/no buff, Nanaho normal-only count and suppression through Future/refills, turn reset and atomic event-VOL costs passed');
