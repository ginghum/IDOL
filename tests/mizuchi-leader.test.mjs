import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {IDOL as server} from '../room-server/idol-engine.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),source=html.match(/const IDOL = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0];
const browser=new Function(source+';return IDOL')();
for(const G of [server,browser])for(const seat of [0,1]){
 const own=['mizuchi','juliet','minerva'],enemy=['kayo','hana','natsume'];
 function settle(s){let n=0;while(s.pending&&n++<100)G.dispatch(s,G.ai(s));assert(n<100);}
 function setup(star='mizuchi'){const s=seat?G.create(enemy,'kayo',own,'mizuchi',seat,303):G.create(own,'mizuchi',enemy,'kayo',seat,303);assert.equal(s.players[seat].vol,30);assert.equal(s.players[seat].hand.length,6);G.dispatch(s,{type:'choose',value:star});return s;}
 function give(s,id,n){const p=s.players[seat],c=[...p.hand,...p.deck].find(c=>c.owner===id&&c.n===n);assert(c);p.hand=p.hand.filter(x=>x!==c);p.deck=p.deck.filter(x=>x!==c);p.hand.push(c);return c;}
 function play(s,id,n=1){const p=s.players[seat],c=give(s,id,n);p.ready=[true,true,true];G.dispatch(s,{type:'play',card:c.uid,mode:'vol',actors:G.actors(p,c)});settle(s);return c;}
 for(const star of ['mizuchi','juliet','minerva']){
  const s=setup(star),p=s.players[seat],reward=star==='mizuchi'?0:1;p.songSeal=true;
  const nonstar=star==='mizuchi'?'juliet':'mizuchi';play(s,nonstar);assert.equal(p.chips,0);assert.equal(p.memory.length,1);
  const c=play(s,star);assert.equal(p.chips,reward);assert.equal(p.masterpieces[0].uid,c.uid);assert(!p.memory.some(x=>x.uid===c.uid));
  play(s,star);assert.equal(p.chips,reward,'at most once per own turn, even after recovery');
  G.dispatch(s,{type:'end'});settle(s);G.dispatch(s,{type:'end'});settle(s);assert.equal(s.active,seat);
  play(s,star);assert.equal(p.chips,reward*2,'available again next own turn');
 }
 // Archive persists after switching away; its leader reward does not.
 {const s=setup('juliet'),p=s.players[seat];p.leader='juliet';play(s,'juliet');assert.equal(p.masterpieces.length,1);assert.equal(p.chips,0);p.leader='mizuchi';play(s,'juliet');assert.equal(p.chips,1);p.leader='juliet';p.extraLeaders=['mizuchi'];play(s,'juliet');assert.equal(p.chips,1,'adding/replacing a leader cannot reset the turn limit');}
 // Rehearsal/event performances also qualify, and repeated echoes do not duplicate it.
 {const s=setup('juliet'),p=s.players[seat],c=give(s,'juliet',2);p.hand=p.hand.filter(x=>x!==c);p.rehearsal=c;p.vol=100;p.songSeal=true;s.row=s.row.map(f=>({...f,type:'light'}));s.audience=s.audience.map(f=>({...f,type:'light'}));G.dispatch(s,{type:'end',skipEndSkill:true});G.dispatch(s,{type:'end',skipEndSkill:true});assert.equal(s.pending.kind,'kokoneUse');p.songSeal=true;G.dispatch(s,{type:'choose',value:'1'});settle(s);assert.equal(p.chips,1);assert.equal(p.masterpieces[0].uid,c.uid);}
 {const s=setup('juliet'),p=s.players[seat],c=give(s,'juliet',2);p.hand=p.hand.filter(x=>x!==c);p.rehearsal=c;p.songSeal=true;p.events=[{id:'kokone',used:false}];p.memory=Array.from({length:9},(_,j)=>({uid:'pay'+j,owner:j<3?'kokone':'minerva',n:1}));G.dispatch(s,{type:'event',id:'kokone',memory:G.autoPay(p,'kokone')});settle(s);assert.equal(p.chips,1);assert.equal(p.masterpieces[0].uid,c.uid);assert.equal(p.masterpieces.length,1);}
 // Extra leader's conversion still uses the standard chip queue.
 {const s=setup('juliet'),p=s.players[seat];p.extraLeaders=['shio'];p.songSeal=true;const c=give(s,'juliet',1);G.dispatch(s,{type:'play',card:c.uid,mode:'vol',actors:G.actors(p,c)});assert.equal(s.pending.kind,'shio');G.dispatch(s,{type:'choose',value:s.pending.options.find(x=>x!=='vol')});settle(s);assert.equal(p.chips,1);}
}
console.log('Mizuchi leader: both engines/seats, 30/6 opening, any star, once/turn, next turn, sealed extras, switch persistence, rehearsal/event use and chip conversion passed');
