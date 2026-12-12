import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {IDOL as server} from '../room-server/idol-engine.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const source=html.match(/const IDOL = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0];
assert(readFileSync(new URL('../room-server/idol-engine.mjs',import.meta.url),'utf8').includes(source));
const browser=new Function(source+';return IDOL')();
let serial=0;
for(const G of [server,browser]){
 const ids=Object.keys(G.PRISM),rival=['kayo','hana','natsume'];assert.equal(ids.length,11);assert.equal(Object.keys(G.CHAR).length,54);
 function settle(s){let n=0;while(s.pending&&s.winner===null){assert(++n<300,JSON.stringify(s.pending));G.dispatch(s,G.ai(s));}}
 function setup(id,seat=0,own=[id,'hana','kayo'],events=own){const s=seat?G.create(rival,'kayo',own,id,seat,42,rival,events):G.create(own,id,rival,'kayo',seat,42,events,rival);settle(s);return s;}
 function card(owner,n){return {uid:'test'+serial++,owner,n};}
 function row(s,type='light',count=35){s.row=Array.from({length:3},()=>({uid:'f'+serial++,type,lock:null}));s.audience=Array.from({length:count},()=>({uid:'f'+serial++,type,lock:null}));}
 function play(s,i,id,n,mode='fan'){const p=s.players[i],c=card(id,n);p.hand.push(c);p.vol=100;p.ready=[true,true,true];G.dispatch(s,{type:'play',card:c.uid,mode,actors:G.actors(p,c)});return c;}
 function event(s,i,id){G.dispatch(s,{type:'event',id,memory:G.autoPay(s.players[i],id)});settle(s);}
 for(const id of ids){for(const key of ['idol-'+id,'event-'+id,...[1,2,3].map(n=>'song-'+id+'-'+n)])assert(existsSync(new URL('../assets/art/'+key+'.webp',import.meta.url)),key);}
 for(const seat of [0,1]){
  // Every song/mode is legal in either seat, sealed extras stay silent, usage/archive remains singular.
  for(const id of ids)for(const n of [1,2,3])for(const mode of ['vol','fan'])for(const sealed of [false,true]){
   const own=[id,'hana','kayo'];const s=setup('hana',seat,own),p=s.players[seat];row(s);p.songSeal=sealed;p.chips=5;
   const before=p.chips,h=p.hand.length,c=play(s,seat,id,n,mode);settle(s);
   assert.equal(p.memory.filter(x=>x.uid===c.uid).length,1,id);assert.equal(p.ready.filter(Boolean).length,3-n+(p.queenReadyTurn===s.turn?1:0));assert(Number.isFinite(G.score(p)));
   if(mode==='vol')assert.equal(p.vol,100+n*10+(!sealed&&id==='ichiru'?10:0));
   if(sealed&&mode==='fan')assert.equal(p.fans.length,n);
   if(id==='ageha')assert.equal(p.hand.length,h+(!sealed?(mode==='vol'?1:n===3?2:0):0));
   if(!sealed&&id==='queen')assert.equal(p.chips-before,mode==='vol'?1:n===3?2-(p.queenReadyTurn===s.turn?3:0):0);
   if(!sealed&&id==='maimai')assert.equal(G.items(p).filter(x=>x.item==='meat').length,mode==='vol'?1:0);
  }
  // Optional FAN boost now pays one hand song; skipping preserves it.
  for(const use of [true,false]){const s=setup('hataori',seat),p=s.players[seat];row(s);p.hand=[card('hana',1),card('kayo',1)];play(s,seat,'hataori',3);assert.equal(s.pending.op,'boostDiscard');const first=p.hand[0].uid;G.dispatch(s,{type:'choose',value:use?first:'skip'});settle(s);assert.equal(p.hand.some(c=>c.uid===first),!use);assert.equal(p.fans.length,use?5:3);}
  // Mimino's replacement/core-gain reward and removed Luck actions are tested in four-roles.test.mjs.
  // Conversion chooses the amount at each award, conversion remains 10 across 150.
  {const s=setup('ichiru',seat),p=s.players[seat];p.vol=145;G.dispatch(s,{type:'service',actor:0});assert.equal(s.pending.kind,'shio');G.dispatch(s,{type:'choose',value:'vol'});assert.equal(p.vol,155);G.dispatch(s,{type:'service',actor:1});G.dispatch(s,{type:'choose',value:'vol'});assert.equal(p.vol,165);}
  // Sickle checks memory before use, not the card just placed there or a masterpiece.
  for(const previous of [false,true]){const s=setup('sickle',seat),p=s.players[seat];row(s);if(previous)p.memory.push(card('sickle',3));play(s,seat,'sickle',3);settle(s);assert.equal(p.fans.length,previous?6:3);assert.equal(p.chips,0);}
  // Dream scoring is a team property, never doubled by both matching team members.
  {const p={team:['haru','iehime','kayo']};assert.equal(G.fanPoints(p,{type:'dream'}),1);assert.equal(G.fanPoints(p,{type:'dream',muted:true}),0);assert.equal(G.fanPoints({team:rival},{type:'dream'}),0);}
  // All eleven events resolve atomically with exact own-card/total costs.
  for(const id of ids){const s=setup(id,seat,[id,'hana','kayo'],[id,'wit','request']),p=s.players[seat];row(s);if(id==='dragon')s.audience[0].type='core';if(id==='mimino')s.players[1-seat].fans=Array.from({length:6},()=>({uid:'gate'+serial++,type:'light',lock:null}));p.memory=Array.from({length:12},()=>card(id,1));p.vol=100;p.ready=[false,false,false];p.hand.push(card('hana',1));const paid=G.autoPay(p,id);assert.equal(paid.length,G.eventData(p,id).cost[1]);const snapshot=JSON.stringify(s);assert.throws(()=>G.peerAction(s,{type:'event',id,memory:paid.slice(1)},seat));assert.equal(JSON.stringify(s),snapshot);event(s,seat,id);assert(p.events.find(e=>e.id===id).used);assert(!s.pending);}
  // Nonleader Fortuna grants one fan chip per opposing core; Luck support stays unavailable.
  {const s=setup('hana',seat,['mimino','hana','kayo'],['mimino','wit','request']),p=s.players[seat],q=s.players[1-seat];p.memory=Array.from({length:6},()=>card('mimino',1));q.fans=Array.from({length:6},(_,j)=>({uid:'lucky-free'+j,type:'core',lock:null}));event(s,seat,'mimino');assert(!q.fans[0].luck);assert.equal(G.score(p),3);assert(!G.luckOK(s,seat));}
  // Maimai cannot farm repeatable Akina events: exactly one activation this turn.
  {const s=setup('maimai',seat,['maimai','akina','kayo'],['akina','wit','request']),p=s.players[seat];p.memory=Array.from({length:5},()=>card('akina',1));p.ready[0]=false;event(s,seat,'akina');assert(p.ready[0]);p.ready[0]=false;event(s,seat,'akina');assert(!p.ready[0]);assert.equal(G.items(p).filter(x=>x.item==='meat').length,0);}
  // The event grants Future without a star or archive; four sequential gains.
  {const s=setup('ageha',seat),p=s.players[seat];row(s,'dream',30);assert.equal(p.star,null);p.memory=Array.from({length:7},()=>card('hana',1));event(s,seat,'ageha');assert(!p.futureGranted);const c={uid:'earned-future'+serial++,owner:'ageha',n:0,special:'future'};p.futureGranted=true;p.futureCompleted=true;p.hand.push(c);assert(!p.hand.some(c=>c.special==='curtain'));assert(!G.discardable(c));assert(!G.memoryable(c));assert.equal(G.actors(p,c),null);assert(!G.playOK(s,seat,c,[],'fan'));p.ready=[false,false,false];assert(!G.futureOK(s,seat,c.uid));p.ready[0]=true;p.vol=0;const chips=p.chips,before=p.fans.length;G.dispatch(s,{type:'future',card:c.uid});settle(s);assert.equal(p.fans.length-before,0);assert.equal(s.winner,seat);assert.equal(p.vol,0);assert.equal(p.chips,chips);assert(!p.ready[0]);assert(s.exiledCards.some(x=>x.uid===c.uid));}
  // Ageha's VOL song now draws without a search decision or a deck exposure.
  {const s=setup('hana',seat,['ageha','hana','kayo']),p=s.players[seat],h=p.hand.length;play(s,seat,'ageha',1,'vol');settle(s);assert.equal(s.pending,null);assert.equal(p.hand.length,h+1);const view=G.publicView(s,1-seat);assert(view.players[1].hand.every(c=>!c.owner));}

 }
 // Juliet repeats FAN additions before the single acquisition; payments remain optional each time.
 for(const id of ['hataori','iehime','sickle']){const s=setup('juliet',0,[id,'juliet','kayo']),p=s.players[0];row(s);p.hand=Array.from({length:4},()=>card('kayo',1));p.memory.push(card(id,3));if(id==='iehime')p.smallSongTurn=s.turn;const before=p.fans.length;play(s,0,id,3);settle(s);assert.equal(p.fans.length-before,7,id+' repeated FAN bonus');if(id==='hataori')assert.equal(p.discard.length,4);}
 // Juliet repeats the fixed Mimino chip award.
 {const s=setup('juliet',0,['mimino','juliet','kayo']),p=s.players[0];row(s,'anti');play(s,0,'mimino',3);settle(s);assert.equal(p.chips,0);}
 // Each leader plays against legacy and PRISM teams; authority, choices and termination checked.
 for(const id of ids)for(let seed=1;seed<=12;seed++){
  const team=[id,...ids.filter(x=>x!==id).slice(seed%8,seed%8+2)];const opponent=seed%2?rival:ids.slice(7,10);let s=G.create(team,id,opponent,opponent[0],seed%2,seed,team,opponent);let n=0;while(s.winner===null&&n++<2000){const action=G.ai(s),seat=s.pending?.p??s.active;G.validateAction(action);const out=G.peerAction(s,action,seat);s=out;}assert(n<2000,id+' stalled');assert(s.winner===0||s.winner===1);for(const p of s.players)assert(Number.isFinite(G.score(p)));}
}
console.log('PRISM: both engines/seats, 264 song/seal cases, eleven events, core rewards, flat conversion, memory snapshots, action limits, Future victory/privacy and 264 CPU games passed');
