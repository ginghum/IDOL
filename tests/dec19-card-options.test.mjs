import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {IDOL as server} from '../room-server/idol-engine.mjs';
const h=readFileSync(new URL('../index.html',import.meta.url),'utf8'),code=h.slice(h.indexOf('const IDOL = (() => {'),h.indexOf('const $=s=>')),browser=new Function(code+';return IDOL')();
for(const G of [server,browser])for(const seat of [0,1]){
 const make=(id,lead=id)=>{const a=[id,'juliet','kayo'],b=['natsume','hana','rai'];const s=seat?G.create(b,'natsume',a,lead,seat,321,b,a):G.create(a,lead,b,'natsume',seat,321,a,b);s.pending=null;s.queue=[];s.row.forEach(f=>f.type='light');s.audience.forEach(f=>f.type='light');return s;};
 for(const vol of [99,100,119,120,159,160,200])for(const repeated of [false,true])for(const use of [false,true])for(const sealed of [false,true]){
  const s=make('ichiru',repeated?'juliet':'kayo'),p=s.players[seat];p.vol=vol;p.songSeal=sealed;p.hand.push({uid:'test-ichiru',owner:'ichiru',n:3});const action={type:'play',card:'test-ichiru',mode:'fan',actors:[0,1,2],choices:{ichiruFan:repeated?[use&&!sealed,use&&!sealed]:[use&&!sealed]}};
  if(vol<100){const snap=JSON.stringify(s);assert.throws(()=>G.peerAction(s,action,seat));assert.equal(JSON.stringify(s),snap);continue;}
  G.dispatch(s,action);while(s.pending)G.dispatch(s,G.ai(s));const times=use&&!sealed?Math.min(repeated?2:1,Math.floor(vol/60)):0;assert.equal(p.vol,vol-60*times);assert.equal(p.fans.length,3+2*times,'including both repeated effects at 120 VOL');
 }
 for(const lead of ['chitose','kayo'])for(const use of [false,true]){
  const s=make('chitose',lead),p=s.players[seat];if(lead==='kayo')p.extraLeaders=['chitose'];G.dispatch(s,{type:'end',skipEndSkill:true});while(s.pending)G.dispatch(s,G.ai(s));G.dispatch(s,{type:'end',skipEndSkill:true});
  let count=0;while(s.pending&&s.pending.kind!=='chitoseStart'){assert(++count<30);G.dispatch(s,{type:'choose',value:s.pending.kind==='startOrder'?'chitose':s.pending.options[0]});}
  assert.equal(s.pending.kind,'chitoseStart');const target=s.row.find(f=>f.uid===s.pending.target),old=target.plusOne||0,snap=JSON.stringify(s);assert.throws(()=>G.peerAction(s,{type:'choose',value:'use'},1-seat));assert.equal(JSON.stringify(s),snap);G.dispatch(s,{type:'choose',value:use?'use':'skip'});assert.equal(target.plusOne||0,old+Number(use));
 }
 const initial=G.create(['chitose','hana','rai'],'chitose',['kayo','hana','rai'],'kayo',0,123);assert.equal(initial.pending.kind,'chitoseStart');G.timeout(initial);assert(!initial.row[2].plusOne,'timeout skips optional placement');
}
console.log('Dec19 options: browser/server both seats, Ichiru 99/100/120/160 and repeats/unchecked/sealed, Chitose single/DUO/skip/use/wrong seat/timeout passed');
