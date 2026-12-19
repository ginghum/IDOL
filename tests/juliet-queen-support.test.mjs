import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {IDOL as server} from '../room-server/idol-engine.mjs';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const source=html.match(/const IDOL = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0];
const browser=new Function(source+';return IDOL')();
let serial=0;
for(const G of [server,browser])for(const seat of [0,1]){
 const enemy=['kayo','hana','natsume'],own=['queen','juliet','machi'];
 function setup(leader,chips=0,sealed=false){
  const s=seat?G.create(enemy,'kayo',own,leader,seat,923,enemy,own):G.create(own,leader,enemy,'kayo',seat,923,own,enemy);
  const p=s.players[seat];assert.equal(s.pending,null);p.vol=100;p.chips=chips;p.songSeal=sealed;
  for(const f of [...s.row,...s.audience])f.type='light';
  return s;
 }
 function play(s,owner,n=3,mode='fan'){
  const p=s.players[seat],c={uid:'support-test-'+serial++,owner,n};p.hand.push(c);
  G.dispatch(s,{type:'play',card:c.uid,actors:G.actors(p,c),mode});
 }
 function settle(s,use=false){let guard=0;while(s.pending){assert(++guard<20);const z=s.pending;
  assert.equal(z.op,'queenReady');assert.equal(z.p,seat);
  G.dispatch(s,{type:'choose',value:use?z.options.find(x=>x!=='skip'):'skip'});
 }}
 for(const leader of ['queen','juliet'])for(const owner of ['queen','juliet'])for(const sealed of [false,true]){
  const s=setup(leader,0,sealed),p=s.players[seat];play(s,owner);settle(s);
  assert.equal(p.chips,sealed?0:leader==='juliet'?2:1);
  assert.equal(p.fans.length,3,'the basic acquisition is not repeated');
  assert.deepEqual(p.ready,[false,false,false]);
  assert.equal(p.memory.filter(c=>c.owner===owner).length,1);
  assert.match(G.detail({owner,n:3}).fanText,/声援チップを1枚得る。/);
 }
 // Queen needs two saved chips; her single award cannot fund reactivation by itself.
 for(const saved of [0,1,2])for(const use of [false,true]){
  const s=setup('queen',saved),p=s.players[seat];play(s,'queen');
  assert.equal(!!s.pending,saved===2);
  if(s.pending){assert(!s.pending.options.includes('0'),'Queen cannot reactivate herself');
   const snapshot=JSON.stringify(s);assert.throws(()=>G.peerAction(s,{type:'choose',value:'0'},seat));assert.equal(JSON.stringify(s),snapshot);
  }
  settle(s,use);assert.equal(p.chips,saved+1-(saved===2&&use?3:0));
  assert.equal(p.ready.filter(Boolean).length,saved===2&&use?1:0);
 }
 // Repeated awards remain separate, but reactivation is still once per own turn.
 for(const saved of [0,1,2]){
  const s=setup('juliet',saved),p=s.players[seat];play(s,'queen');settle(s,true);
  assert.equal(p.chips,saved+2-(saved>0?3:0));
  assert.equal(p.ready.filter(Boolean).length,saved>0?1:0);
  p.ready=[true,true,true];play(s,'queen');settle(s,true);
  assert.equal(p.chips,saved===0?1:saved+1);
  assert.equal(p.ready.filter(Boolean).length,saved===0?1:0);
 }
 // The old two-chip start -> triple song -> all-refresh chain is no longer funded.
 {const s=setup('juliet',2),p=s.players[seat];play(s,'juliet');assert.equal(p.chips,4);
  const snapshot=JSON.stringify(s);assert.throws(()=>G.peerAction(s,{type:'support',effect:'refresh'},seat));assert.equal(JSON.stringify(s),snapshot);
 }
 // Enough saved chips still permit normal refresh; it remains a shared six-chip action.
 {const s=setup('juliet',4),p=s.players[seat];play(s,'juliet');assert.equal(p.chips,6);
  G.dispatch(s,{type:'support',effect:'refresh'});assert.equal(p.chips,0);assert.deepEqual(p.ready,[true,true,true]);
 }
 // VOL effects, smaller songs and the original draw/repeat leader identities stay intact.
 for(const owner of ['queen','juliet'])for(const n of [1,2,3]){
  const s=setup('juliet'),p=s.players[seat],before=p.hand.length;play(s,owner,n,'vol');settle(s);
  assert.equal(p.vol,100+n*10);assert.equal(p.chips,owner==='queen'?(n===3?2:1):0);
  assert.equal(p.hand.length,before+(owner==='juliet'&&n>1?(n===3?2:1):0));
 }
 {const s=setup('queen',2),p=s.players[seat],before=p.hand.length;
  G.dispatch(s,{type:'support',effect:'draw'});assert.equal(p.hand.length,before+2,'Queen first support still adds one draw');
 }
}
console.log('Juliet/Queen support tuning: both engines/seats, repeated/sealed rewards, reserve thresholds, single reactivation, refresh funding, unchanged VOL and leader rewards passed');
