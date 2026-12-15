import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {IDOL as server} from '../room-server/idol-engine.mjs';
const source=readFileSync(new URL('../index.html',import.meta.url),'utf8').match(/const IDOL = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0];
const browser=new Function(source+';return IDOL')();let uid=0;
for(const G of [server,browser])for(const seat of [0,1]){
 const own=['ageha','hana','kayo'],rival=['natsume','moe','rai'];
 const card=(owner,n=1)=>({uid:'own-forecast-'+uid++,owner,n});
 function make(){const s=seat?G.create(rival,'natsume',own,'ageha',seat,76,rival,own):G.create(own,'ageha',rival,'natsume',seat,76,own,rival);s.pending=null;s.queue=[];s.row=Array.from({length:3},()=>({uid:'row-'+uid++,type:'dream',lock:null}));s.audience=Array.from({length:40},()=>({uid:'deck-'+uid++,type:'dream',lock:null}));return s;}
 function play(s,owner,n=1,mode='fan'){const p=s.players[seat],c=card(owner,n);p.hand.push(c);p.ready=[true,true,true];p.vol=200;G.dispatch(s,{type:'play',card:c.uid,mode,actors:G.actors(p,c)});while(s.pending)G.dispatch(s,G.ai(s));return c;}
 // The first normal song is still decisive, including when its additional effects are sealed.
 for(const owner of ['ageha','hana'])for(const n of [1,2,3])for(const mode of ['fan','vol'])for(const sealed of [false,true]){
  const s=make(),p=s.players[seat];p.songSeal=sealed;p.forecastStreak=3;p.forecast={n,turn:s.turn-1,used:false};play(s,owner,n,mode);
  const success=owner==='ageha'&&mode==='fan';assert.equal(p.forecastStreak,success?4:0);assert.equal(!!p.futureGranted,success);assert.equal(p.hand.filter(c=>c.special==='future').length,success?1:0);
 }
 {const s=make(),p=s.players[seat];p.forecastStreak=3;p.forecast={n:1,turn:s.turn-1,used:false};play(s,'hana');play(s,'ageha');assert.equal(p.forecastStreak,0);assert(!p.futureGranted,'Later own song cannot repair the first-song failure');}
 // CPU predictions ignore ally songs and skip when there is no eligible own card.
 {const s=make(),p=s.players[seat];p.vol=200;p.hand=[card('hana',1),card('ageha',2)];s.pending={kind:'forecast',p:seat,options:['skip','1','2','3']};assert.equal(G.ai(s).value,'2');p.hand=[card('hana',1)];assert.equal(G.ai(s).value,'skip');}
 function future(s){const p=s.players[seat],c={...card('ageha',0),special:'future'};p.futureGranted=true;p.futureCompleted=true;p.ready=[true,true,true];p.hand.push(c);return c;}
 for(const [ownPoints,otherPoints] of [[0,0],[0,1],[4,5],[5,5],[6,5]]){
  const s=make(),p=s.players[seat],q=s.players[1-seat],c=future(s);p.fanChips=ownPoints;q.fanChips=otherPoints;
  assert.equal(G.futureOK(s,seat,c.uid),ownPoints>=otherPoints);
  if(ownPoints<otherPoints){const before=JSON.stringify(s);assert.throws(()=>G.peerAction(s,{type:'future',card:c.uid},seat));assert.equal(JSON.stringify(s),before);assert.notEqual(G.ai(s)?.type,'future');}
  else {G.dispatch(s,{type:'future',card:c.uid});assert.equal(s.winner,seat);assert(!p.ready[0]);assert(!p.hand.includes(c));}
 }
 // Compare actual totals, including temporary/shared points, not audience counts.
 {const s=make(),p=s.players[seat],q=s.players[1-seat],c=future(s);p.temp=2;p.familyPoints=3;q.fanChips=5;assert(G.futureOK(s,seat,c.uid));q.fanChips=6;assert(!G.futureOK(s,seat,c.uid));p.luckPoints=1;assert(G.futureOK(s,seat,c.uid));}
 // An earned card stays in hand while behind and becomes usable again at equality.
 {let s=make();const c=future(s);s.players[1-seat].fanChips=1;assert(!G.futureOK(s,seat,c.uid));s=JSON.parse(JSON.stringify(s));assert(s.players[seat].hand.some(x=>x.uid===c.uid));s.players[seat].fanChips=1;assert(G.futureOK(s,seat,c.uid));assert.equal(G.ai(s).type,'future');}
}
console.log('Ageha nerf: both engines/seats, own FAN only, first-song failure, sealed/4th success, CPU predictions, score boundaries/shared totals, invalid action atomicity and saved Future passed');
