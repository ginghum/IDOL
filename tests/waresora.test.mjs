import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {IDOL as server} from '../room-server/idol-engine.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const source=html.match(/const IDOL = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0];
assert(readFileSync(new URL('../room-server/idol-engine.mjs',import.meta.url),'utf8').includes(source));
const browser=new Function(source+';return IDOL')(),unit=['mizuchi','juliet','minerva'],rival=['kayo','hana','natsume'];
for(const G of [server,browser]){
 const settle=(s)=>{let n=0;while(s.pending&&n++<100)G.dispatch(s,G.ai(s));assert(n<100);};
 function setup(leader,seat=0,own=unit){const s=seat?G.create(rival,'kayo',own,leader,seat,73):G.create(own,leader,rival,'kayo',seat,73);settle(s);return s;}
 function give(s,i,id,n){const p=s.players[i],c=[...p.hand,...p.deck].find(c=>c.owner===id&&c.n===n&&!c.special);assert(c);p.deck=p.deck.filter(x=>x.uid!==c.uid);if(!p.hand.includes(c))p.hand.push(c);return c;}
 function play(s,i,id,n,mode,flags={}){const p=s.players[i],c=give(s,i,id,n);G.dispatch(s,{type:'play',card:c.uid,mode,actors:G.actors(p,c),...flags});return c;}
 const lightRow=s=>{s.row=Array.from({length:3},(_,j)=>({uid:'row'+j,type:'light',lock:null}));s.audience=s.audience.map(f=>({...f,type:'light'}));};
 for(const seat of [0,1]){
  for(const [id,vol,hand] of [['mizuchi',30,5],['juliet',30,4],['minerva',30,5]]){
   const s=setup(id,seat),p=s.players[seat];assert.equal(p.vol,vol);assert.equal(p.hand.length,hand);assert.equal(p.hand.length+p.deck.length,27);
   for(const n of [1,2,3]){const d=G.song({owner:id,n});assert.deepEqual([d.need,d.vol,d.fan],[40+n*20,n*10,n]);for(const key of ['idol-'+id,'song-'+id+'-'+n,'event-'+id])assert(existsSync(new URL('../assets/art/'+key+'.webp',import.meta.url)));}
  }
  // Both modes, all new songs, sealed and unsealed, with and without the matching leader.
  for(const id of unit)for(const n of [1,2,3])for(const mode of ['vol','fan'])for(const seal of [false,true]){
   const lead=id==='mizuchi'?'minerva':id,s=setup(lead,seat),p=s.players[seat],q=s.players[1-seat];lightRow(s);p.vol=100;p.songSeal=seal;give(s,seat,id,n);const h=p.hand.length;const c=play(s,seat,id,n,mode);settle(s);
   assert.equal(p.songsPlayed,1);assert.equal(p.memory.filter(x=>x.uid===c.uid).length,1);assert.equal(p.ready.filter(Boolean).length,3-n);
   if(mode==='vol'){assert.equal(p.vol,100+n*10+(!seal&&id==='minerva'?10:0));if(id==='juliet')assert.equal(p.hand.length,h-1+(!seal&&n>1?(n===3?2:1):0));}
   else{assert.equal(p.fans.length,n+(!seal&&id==='minerva'?1:0));if(id==='juliet')assert.equal(p.chips,!seal&&n>1?(n===3?4:1):0);}
   if(id==='minerva'){assert.equal(q.chips,seal?0:1);assert.equal(p.chips,seal?0:1);}
  }
  // Minerva adds to a single simultaneous acquisition when Juliet repeats the chosen extra.
  {const s=setup('juliet',seat),p=s.players[seat],q=s.players[1-seat];lightRow(s);p.vol=100;play(s,seat,'minerva',3,'fan');settle(s);assert.equal(p.fans.length,5);assert.equal(q.chips,2);assert.equal(p.chips,0);}
  // FAN boundaries remain thresholds, never expenditures.
  for(const id of unit)for(const n of [1,2,3]){const s=setup('juliet',seat),p=s.players[seat],c=give(s,seat,id,n);p.vol=G.song(c).need-1;assert(!G.playOK(s,seat,c,G.actors(p,c),'fan'));p.vol++;assert(G.playOK(s,seat,c,G.actors(p,c),'fan'));}
  // Search candidates are private even while the other seat owns the active turn.
  {const s=setup('minerva',seat),p=s.players[seat];p.memory=Array.from({length:7},(_,j)=>({uid:'privacy-pay'+j,owner:'juliet',n:1}));G.dispatch(s,{type:'event',id:'juliet',memory:G.autoPay(p,'juliet')});assert.equal(s.pending.kind,'waresoraSearch');const ids=s.pending.cards.map(c=>c.uid);const other=G.publicView(s,1-seat);for(const id of ids)assert(!JSON.stringify(other).includes('"'+id+'"'));assert.equal(other.pending.cards,undefined);assert.throws(()=>G.peerAction(s,{type:'choose',value:ids[0]},1-seat));const before=JSON.stringify(s);assert.throws(()=>G.peerAction(s,{type:'choose',value:'forged'},seat));assert.equal(JSON.stringify(s),before);settle(s);}
  // Every ordinary used star card is irrevocably a masterpiece, not spendable memory.
  {const s=setup('mizuchi',seat),p=s.players[seat];assert.equal(p.star,'mizuchi');for(const n of [1,2,3])for(let k=0;k<3;k++){p.ready=[true,true,true];const c=play(s,seat,'mizuchi',n,'vol');settle(s);assert(p.masterpieces.some(x=>x.uid===c.uid));assert(!p.memory.some(x=>x.uid===c.uid));assert(!p.hand.some(x=>x.uid===c.uid));}assert.deepEqual(G.starCounts(p),[3,3,3]);const end=p.hand.find(c=>c.special==='curtain');assert(end);assert(!G.memoryable(end));assert(!G.discardable(end));const view=G.publicView(s,seat);assert.deepEqual(G.starCounts(view.players[0]),[3,3,3]);const before=JSON.stringify(s);assert.throws(()=>G.peerAction(s,{type:'curtain',card:'fake'},seat));assert.equal(JSON.stringify(s),before);p.vol=0;p.ready=[false,false,false];const spent=JSON.stringify(s);assert.throws(()=>G.peerAction(s,{type:'curtain',card:end.uid},seat));assert.equal(JSON.stringify(s),spent);p.fanChips=1;G.dispatch(s,{type:'end',skipEndSkill:true});settle(s);G.dispatch(s,{type:'end',skipEndSkill:true});settle(s);p.ready[p.team.indexOf(p.star)]=true;G.dispatch(s,{type:'curtain',card:end.uid});assert.equal(p.ready[p.team.indexOf(p.star)],false);assert.equal(s.winner,seat);assert.equal(s.endReason,'curtain');assert.equal(p.memory.length,0);assert.equal(p.vol,0);}
  // Star never escapes the mandatory archive via Kazuna's goal or Akina's return.
  for(const owner of ['kazuna','akina']){const own=['mizuchi',owner,'juliet'];const s=seat?G.create(rival,'kayo',own,'mizuchi',seat,91):G.create(own,'mizuchi',rival,'kayo',seat,91);G.dispatch(s,{type:'choose',value:owner});const c=play(s,seat,owner,1,'vol');settle(s);const p=s.players[seat];assert.equal(p.masterpieces[0].uid,c.uid);assert.equal(p.goal,null);assert(!p.memory.some(x=>x.uid===c.uid));}
  // Heaven and earth works without Mizuchi, with a real seven/five-memory discount.
  for(const include of [false,true]){const own=include?unit:['juliet','minerva','hana'];const s=seat?G.create(rival,'kayo',own,'juliet',seat,90,rival,['mizuchi','juliet','minerva']):G.create(own,'juliet',rival,'kayo',seat,90,['mizuchi','juliet','minerva'],rival);const p=s.players[seat],need=include?5:7;assert.equal(G.eventData(p,'mizuchi').cost[1],need);p.memory=Array.from({length:need},(_,j)=>({uid:'pay'+j,owner:'hana',n:1}));assert(G.eventOK(s,seat,'mizuchi'));assert(!G.paymentOK(p,'mizuchi',p.memory.slice(1).map(c=>c.uid)));p.ready=[false,false,false];G.dispatch(s,{type:'event',id:'mizuchi',memory:G.autoPay(p,'mizuchi'),target:'juliet'});settle(s);assert(p.ready[p.team.indexOf('juliet')]);assert.equal(p.discard.length,need);assert.equal(p.memory.length,0);assert(!G.eventOK(s,seat,'mizuchi'));}
  // Juliet event readies everyone and searches exactly once, not twice.
  {const s=setup('juliet',seat),p=s.players[seat];p.ready=[false,false,false];p.memory=Array.from({length:7},(_,j)=>({uid:'pay'+j,owner:j<3?'juliet':'hana',n:1}));const h=p.hand.length;G.dispatch(s,{type:'event',id:'juliet',memory:G.autoPay(p,'juliet')});settle(s);assert.deepEqual(p.ready,[true,true,true]);assert.equal(p.hand.length,h+1);}
  // Reaction: six opposing chips stay spent, no recovery, correctly paid counter and skip/timeout.
  for(const accept of [true,false]){const s=setup('minerva',seat),p=s.players[seat],q=s.players[1-seat];p.memory=Array.from({length:5},(_,j)=>({uid:'counter'+j,owner:j<2?'minerva':'juliet',n:1}));assert(!G.eventOK(s,seat,'minerva'));s.active=1-seat;q.ready=[false,false,false];q.chips=6;G.dispatch(s,{type:'support',effect:'refresh'});assert.equal(s.pending.kind,'minervaCounter');assert.equal(s.pending.p,seat);assert.equal(q.chips,0);assert.deepEqual(q.ready,[false,false,false]);assert.throws(()=>G.peerAction(s,{type:'choose',value:'skip'},1-seat));if(accept){settle(s);assert.deepEqual(q.ready,[false,false,false]);assert.equal(p.discard.length,5);assert.equal(p.chips,4);assert(p.events.find(e=>e.id==='minerva').used);}else{G.dispatch(s,{type:'choose',value:'skip'});assert.deepEqual(q.ready,[true,true,true]);assert.equal(p.memory.length,5);assert.equal(p.chips,0);} }
 }
 // Generic three-person additional effects repeat; base values/leader procs/mods never do.
 for(const owner of ['kayo','hana','chris','mio','miyabi','shion','urumi','rai'])for(const mode of ['vol','fan']){
  const s=setup('juliet',0,['juliet',owner,'minerva']),p=s.players[0],q=s.players[1];lightRow(s);p.vol=100;p.chips=2;q.vol=100;give(s,0,owner,3);const h=p.hand.length;play(s,0,owner,3,mode,owner==='miyabi'?{debuff:true}:{});settle(s);
  if(mode==='vol'){if(owner!=='urumi')assert.equal(p.vol,130,owner+' base VOL once');if(owner==='kayo')assert.equal(p.hand.length,h+1);if(owner==='hana')assert.equal(p.chips,4);if(owner==='chris')assert.equal(p.wealth,2);if(owner==='mio')assert.equal(p.experience,4);if(owner==='miyabi'){assert.equal(q.vol,60);assert.equal(p.chips,0);}}
  if(mode==='fan'){assert.equal(p.fans.length,3,owner+' base FAN once');if(owner==='shion')assert.equal(p.chips,6);}
 }

 {const s=setup('juliet',0,['juliet','haru','minerva']),p=s.players[0];p.vol=100;p.fans=[0,1].map(j=>({uid:'dream'+j,type:'dream',lock:null}));s.row=['core','light','light'].map((type,j)=>({uid:'r'+j,type,lock:null}));s.audience=[{uid:'next-light',type:'light',lock:null},{uid:'last-trouble',type:'trouble',lock:null},...s.audience.map(f=>({...f,type:'light'}))];play(s,0,'haru',3,'fan');settle(s);assert.equal(p.fans.length,6,'Haru doubled additive bonus belongs to one simultaneous acquisition; last trouble returns the core');assert(!p.fans.some(f=>f.type==='core'));}
 // Minerva also reacts to another own song that gives the opponent a chip.
 {const s=setup('minerva',0,['minerva','madoka','juliet']),p=s.players[0];p.deck=[{uid:'quiz-one',owner:'juliet',n:1},...p.deck];play(s,0,'madoka',1,'vol');assert.equal(s.pending.kind,'madokaQuiz');G.dispatch(s,{type:'choose',value:'1'});settle(s);assert.equal(p.chips,1);assert.equal(s.players[1].chips,1);}
 // Broad deterministic mixed-team games, card and UID conservation including public masterpieces.
 const ids=Object.keys(G.CHAR);
 for(let seed=1;seed<=180;seed++){const owner=unit[seed%3],other=ids.filter(id=>!unit.includes(id));const own=[owner,'juliet'===owner?'minerva':'juliet',other[seed%other.length]],enemy=[other[(seed+2)%other.length],other[(seed+7)%other.length],other[(seed+13)%other.length]];let s=G.create(own,own[seed%3],enemy,enemy[seed%3],seed%2,seed),n=0;while(s.winner===null&&n++<2000){const action=G.ai(s);s=G.peerAction(s,action,s.pending?.p??s.active);for(const p of s.players){const cards=[...p.hand,...p.deck,...p.memory,...p.discard,...p.masterpieces,...(p.goal?[p.goal]:[]),...(p.rehearsal?[p.rehearsal]:[])];assert.equal(cards.filter(c=>!c.special&&!c.generatedBy).length,27);assert.equal(new Set(cards.map(c=>c.uid)).size,cards.length);assert(p.chips>=0&&p.vol>=0&&p.vol<=G.maxVoltage(p));}}assert(s.winner!==null);}
}
console.log('Waresora: both engines/seats, thresholds, search privacy, mandatory masterpieces, special victory, doubled extras, costs, response authority and 360 CPU games passed');
