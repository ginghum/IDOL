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
 {const s=setup('ageha'),p=s.players[seat];assert.equal(p.hand.length,G.CHAR.ageha.hand);assert.equal(p.vol,G.CHAR.ageha.vol);assert.equal(p.star,null);p.memory=Array.from({length:7},()=>card('hana'));p.ready=[false,false,false];p.deck=[1,2,3].map(n=>card('hana',n));p.hand=[];const paid=G.autoPay(p,'ageha');assert.equal(paid.length,7);G.dispatch(s,{type:'event',id:'ageha',memory:paid});settle(s);assert.equal(p.vol,G.CHAR.ageha.vol);assert.deepEqual(p.ready,[false,false,false]);assert.equal(p.hand.length,0);assert(!p.futureGranted);assert.equal(p.memory.length,0);assert.equal(G.song({owner:'ageha',n:0,special:'future'}).fan,0);}
 // Turn-start boundary counts only ordinary discard songs; memory and specials do not count.
 for(const count of [5,6,7]){const s=setup('hotaru'),p=s.players[seat];p.memory=Array.from({length:20},()=>card('kayo'));p.discard=[...Array.from({length:count},()=>card('hana')),{...card('ageha',0),special:'future'}];s.row=s.row.map(f=>({...f,type:'light'}));s.audience=s.audience.map(f=>({...f,type:'light'}));
  const before=p.fans.length;G.dispatch(s,{type:'end'});settle(s);G.dispatch(s,{type:'end'});settle(s);assert.equal(p.fans.length-before,count>=6?1:0,'Hotaru threshold '+count);
 }
 assert(G.CHAR.ageha.skill.includes('予告'));assert(!G.CHAR.ageha.effect.includes('VOL＋'));assert(G.CHAR.hotaru.skill.includes('6枚以上'));
}
console.log('PRISM tuning: both engines/seats, Ageha current initial values, ordinary-song event search/no direct Future and Hotaru discard 5/6/7 boundary passed');
