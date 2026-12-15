import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {IDOL as server} from '../room-server/idol-engine.mjs';
const code=readFileSync(new URL('../index.html',import.meta.url),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
for(const included of [true,false])for(const meat of [false,true])for(const online of [false,true]){
 const nodes=new Map(),listeners={},document={querySelectorAll:()=>[],querySelector(k){if(!nodes.has(k))nodes.set(k,{innerHTML:'',querySelector:()=>null});return nodes.get(k);},addEventListener(k,fn){listeners[k]=fn;}};
 new Function('document','localStorage','setTimeout','clearTimeout','assert','listeners','included','meat','online','server',code+String.raw`
 const click=(action,id)=>listeners.click({target:{closest:()=>({dataset:{action,id},disabled:false})}});
 state=IDOL.create([included?'mizuchi':'hakka','hana','kayo'],'hana',['rai','haru','shio'],'rai',0,123,['mizuchi','mc','overcome']);screen='match';state.pending=null;state.queue=[];
 const p=state.players[0],cost=included?5:7,all=[...p.hand,...p.deck],cards=all.slice(0,cost-Number(meat)),uids=new Set(cards.map(c=>c.uid));
 p.hand=p.hand.filter(c=>!uids.has(c.uid));p.deck=p.deck.filter(c=>!uids.has(c.uid));p.memory=cards;p.ready=[false,false,false];if(meat)p.items.push({uid:'event-meat',item:'meat'});
 let sent=null;if(online){net={connected:true,phase:'playing',waiting:false};onlineSend=a=>{sent=structuredClone(a);};}
 assert(IDOL.eventOK(state,0,'mizuchi'));click('event','mizuchi');assert.equal(selection.memory.length,cost);assert(IDOL.paymentOK(p,'mizuchi',selection.memory));
 assert.match($('#modal').innerHTML,/data-action="event-confirm" disabled/);
 click('event-target','hana');assert.equal(selection.target,'hana');assert.deepEqual(selection.targets,[]);assert(!$('#modal').innerHTML.includes('data-action="event-confirm" disabled'));
 click('event-target','kayo');assert.equal(selection.target,'kayo');assert.deepEqual(selection.targets,[]);assert.match($('#modal').innerHTML,/class="primary" data-action="event-target" data-id="kayo"/);
 const removed=selection.memory[0];click('pay',removed);assert.match($('#modal').innerHTML,/data-action="event-confirm" disabled/);click('pay',removed);assert(!$('#modal').innerHTML.includes('data-action="event-confirm" disabled'));
 const beforeHand=p.hand.length;click('event-confirm');
 if(online){assert.equal(sent.target,'kayo');assert.deepEqual(sent.targets,[]);assert.equal(sent.memory.length,cost);state=server.peerAction(state,sent,0);}else assert.equal(modal,null);
 const result=state.players[0];assert.deepEqual(result.ready,[false,false,true]);assert.equal(result.hand.length,beforeHand+2);assert.equal(result.memory.length,0);assert.equal(result.discard.length,cost-Number(meat));assert.equal(IDOL.items(result).filter(c=>c.item==='meat').length,0);assert(result.events.find(e=>e.id==='mizuchi').used);
 `)(document,{getItem:()=>null,setItem(){}},()=>0,()=>{},assert,listeners,included,meat,online,server);
}
console.log('Mizuchi event UI: target selection/replacement, payment gating, 5/7 cost, meat, local execution and online payload/server execution passed');
