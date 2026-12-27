import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {IDOL as server} from '../room-server/idol-engine.mjs';
const h=readFileSync(new URL('../index.html',import.meta.url),'utf8'),code=h.slice(h.indexOf('const IDOL = (() => {'),h.indexOf('const $=s=>')),browser=new Function(code+';return IDOL')();let checked=0;
for(const G of [server,browser])for(const seat of [0,1])for(const id of Object.keys(G.EVENTS)){
 const d=G.EVENTS[id],members=d.members||[G.CHAR[id]?id:'kayo'];const team=[...new Set([...members,'kayo','hana','natsume'])].slice(0,3),enemy=['kayo','hana','rai'];const s=seat?G.create(enemy,'kayo',team,team[0],seat,92,enemy,[...new Set([id,'request','mc','overcome'])].slice(0,3)):G.create(team,team[0],enemy,'kayo',seat,92,[...new Set([id,'request','mc','overcome'])].slice(0,3),enemy);s.pending=null;s.queue=[];const p=s.players[seat],q=s.players[1-seat];p.vol=200;p.ready=[false,false,false];p.chips=12;p.fans=[];p.fanChips=0;p.memory=[];p.events=[{id,used:false}];q.fans=Array.from({length:6},(_,j)=>({uid:'enemy-'+j,type:'light',lock:null}));p.goal={uid:'goal-fixture',owner:team[0],n:1};p.rehearsal={uid:'rehearsal-fixture',owner:team[0],n:2};s.audience.push({uid:'influencer-fixture',type:'influencer',lock:null});
 if(id==='chitose')q.fanChips=13;const cost=G.eventData(p,id).cost[1];p.items=Array.from({length:cost+3},(_,j)=>({uid:'meat-'+j,item:'meat'}));const paid=p.items.slice(0,cost).map(c=>c.uid);assert(G.paymentOK(p,id,paid),id+' all-meat payment');assert(G.paymentOK(p,id,G.autoPay(p,id)),id+' automatic meat payment');if(cost){assert(!G.paymentOK(p,id,paid.slice(1)));assert(!G.paymentOK(p,id,[...paid,paid[0]]));const fake=[...paid];fake[0]='opponents-meat';assert(!G.paymentOK(p,id,fake));}
 // Replace a required meat with a real member memory; deficits still use each meat only once.
 if(cost&&G.CHAR[id]){p.memory.push({uid:'own-memory',owner:id,n:1});assert(G.paymentOK(p,id,['own-memory',...paid.slice(1)]),id+' mixed memory/meat');p.memory=[];}
 if(id==='minerva'){s.pending={kind:'minervaCounter',p:seat,options:['skip',...G.counterOptions(p)],selected:[]};for(const uid of paid)G.dispatch(s,{type:'choose',value:uid});}
 else{
  assert(G.eventOK(s,seat,id),id+' event offered with meat when non-payment conditions are satisfied');
  const a={type:'event',id,memory:paid,discard:[p.hand[0].uid],targets:[],target:id==='chitose'?q.team[1]:id==='emi'?q.fans[0].uid:id==='rai'?s.row[0].uid:id==='duo'?team[1]:team[0],actor:id==='chitose'?1:0,hand:p.hand[0].uid,leader:team[1],amount:3};
  G.dispatch(s,a);
 }
 for(const uid of paid)assert(!G.items(p).some(c=>c.uid===uid),id+' paid meat consumed');assert(!p.discard.some(c=>c.item),'meat never becomes song memory/discard');checked++;
}
console.log('All '+Object.keys(server.EVENTS).length+' events: '+checked+' browser/server-seat all-meat dispatches including member minima, DUO/trios, exact-cost, mixed memory, reactive counter and non-payment conditions passed');
