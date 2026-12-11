import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {IDOL as server} from '../room-server/idol-engine.mjs';
const source=readFileSync(new URL('../index.html',import.meta.url),'utf8').match(/const IDOL = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0];
const browser=new Function(source+';return IDOL')();
let serial=0;
for(const G of [server,browser])for(const seat of [0,1]){
 const enemy=['kayo','hana','natsume'];
 const card=(owner,n=1)=>({uid:'tune'+serial++,owner,n});
 function settle(s){let count=0;while(s.pending&&s.winner===null){assert(++count<100);G.dispatch(s,G.ai(s));}}
 function setup(id,star=id){const own=[id,'hana','kayo'];const s=seat?G.create(enemy,'kayo',own,id,seat,73,enemy,own):G.create(own,id,enemy,'kayo',seat,73,own,enemy);if(s.pending?.kind==='starSelect')G.dispatch(s,{type:'choose',value:star});settle(s);return s;}
 function play(s,owner){const p=s.players[seat],c=card(owner);p.hand.push(c);p.ready=[true,true,true];G.dispatch(s,{type:'play',card:c.uid,mode:'vol',actors:G.actors(p,c)});settle(s);return c;}
 for(const star of ['ageha','hana','kayo']){
  const s=setup('ageha',star),p=s.players[seat];assert.equal(p.hand.length,5);assert.equal(p.vol,40);p.songSeal=true;
  play(s,star);assert.equal(p.chips,1);assert.equal(p.masterpieces.length,1);assert.equal(p.memory.length,0);
  play(s,star);assert.equal(p.chips,1,'recovery cannot repeat the reward');
  p.leader='hana';play(s,star);assert.equal(p.chips,1);
  p.leader='ageha';play(s,star);assert.equal(p.chips,1,'switching back cannot reset the reward');
  G.dispatch(s,{type:'end'});settle(s);G.dispatch(s,{type:'end'});settle(s);
  p.songSeal=true;const before=p.chips;play(s,star);assert.equal(p.chips,before+1,'one chip on the next own turn');
 }
 {const s=setup('ageha'),p=s.players[seat];p.memory=Array.from({length:5},()=>card('hana'));p.vol=40;p.ready=[false,false,false];p.deck=[1,2,3].map(n=>card('hana',n));p.hand=[];
  const paid=G.autoPay(p,'ageha');assert.equal(paid.length,5);G.dispatch(s,{type:'event',id:'ageha',memory:paid});G.dispatch(s,{type:'choose',value:'hana'});settle(s);
  assert.equal(p.vol,40);assert.equal(p.ready[1],true);assert.deepEqual(p.hand.map(c=>c.n).sort(),[1,2,3]);assert.equal(p.memory.length,0);
  assert.equal(G.song({owner:'ageha',n:0,special:'future'}).fan,20);
 }
 // Turn-start boundary counts memory + discard, excluding generated specials.
 for(const count of [8,11,12]){const s=setup('hotaru'),p=s.players[seat];p.memory=Array.from({length:count-2},()=>card('kayo'));p.discard=[card('hana'),card('hana'),{...card('ageha',0),special:'future'}];s.row=s.row.map(f=>({...f,type:'light'}));s.audience=s.audience.map(f=>({...f,type:'light'}));
  const before=p.fans.length;G.dispatch(s,{type:'end'});settle(s);G.dispatch(s,{type:'end'});settle(s);assert.equal(p.fans.length-before,count>=12?1:0,'Hotaru threshold '+count);
 }
 assert(G.CHAR.ageha.skill.includes('声援1枚'));assert(!G.CHAR.ageha.effect.includes('VOL＋'));assert(G.CHAR.hotaru.skill.includes('12枚以上'));
}
console.log('PRISM tuning: both engines/seats, Ageha 40/5, one reward/turn across recovery and leader changes, event search/payment/no added VOL, preserved Future and Hotaru 8/11/12 boundary passed');
