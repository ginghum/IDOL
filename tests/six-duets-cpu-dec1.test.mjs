import assert from 'node:assert/strict';
import {IDOL as G} from '../room-server/idol-engine.mjs';
const ids=['truth','origin','rakugaki','foxfire','springDuo','dualThunder'],uses={};
for(const id of ids)for(let seed=1;seed<=20;seed++){
 const team=[...G.DUETS[id].members,'hakka'],s=G.create(team,team[seed%3],['kayo','natsume','hana'],'kayo',seed%2,seed+100,[id,team[seed%3],'mc'],['kayo','natsume','hana']);
 let n=0;
 while(s.winner===null&&n++<2500){
  const a=G.ai(s);if(a.type==='event'&&a.id===id)uses[id]=(uses[id]||0)+1;
  const before=JSON.stringify(s),copy=G.peerAction(s,a,s.pending?.p??s.active);assert.equal(JSON.stringify(s),before);G.dispatch(s,a);assert.deepEqual(s,copy);
  for(const p of s.players){assert(p.vol>=0&&p.vol<=G.maxVoltage(p)&&p.chips>=0);const cards=[...p.deck,...p.hand,...p.memory,...p.discard,...(p.goal?[p.goal]:[]),...(p.rehearsal?[p.rehearsal]:[])];assert.equal(cards.filter(c=>!c.special).length,27);assert.equal(new Set(cards.map(c=>c.uid)).size,cards.length);}
  const fs=[...s.row,...s.audience,...s.exiledFans,...s.players.flatMap(p=>p.fans)];assert.equal(new Set(fs.map(f=>f.uid)).size,fs.length);
 }
 assert.notEqual(s.winner,null,id+' CPU match terminates');
}
for(const id of ids)assert(uses[id]>0,id+' is used by CPU');
console.log('120 seeded CPU games with new duet events passed; actions match peer authority; song IDs/resources/fans conserved:',uses);
