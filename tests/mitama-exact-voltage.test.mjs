import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {IDOL as server} from '../room-server/idol-engine.mjs';
const source=readFileSync(new URL('../index.html',import.meta.url),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1].split('const $=s=>')[0],browser=new Function(source+';return IDOL')();
for(const G of [server,browser])for(const seat of [0,1]){
 const make=leader=>{const own=['mitama',leader==='mitama'?'kayo':leader,'hana'],enemy=['kayo','hana','natsume'];const s=seat?G.create(enemy,'kayo',own,leader,seat,42,enemy,own):G.create(own,leader,enemy,'kayo',seat,42,own,enemy);s.pending=null;s.queue=[];s.winner=null;for(const f of [...s.row,...s.audience])f.type='light';return s;};
 const give=(s,n)=>{const p=s.players[seat];for(const z of ['hand','deck']){const j=p[z].findIndex(c=>c.owner==='mitama'&&c.n===n);if(j>=0){const c=p[z].splice(j,1)[0];p.hand.push(c);return c;}}throw Error('missing card');};
 for(const leader of ['mitama','kayo','miyabi','juliet'])for(const n of [1,2,3])for(const delta of [-1,0,1,20])for(const sealed of [false,true])for(const mode of ['fan','vol'])for(const mod of [undefined,'shortcut']){
  const s=make(leader),p=s.players[seat],c=give(s,n);if(mod)c.mod=mod;p.songSeal=sealed;const need=G.requiredVoltage(p,c);p.vol=need+delta;const before=p.vol,a={type:'play',card:c.uid,actors:G.actors(p,c),mode,mitamaExactVoltage:true};
  assert.match(G.detail(c).fanText,/必要VOL/);
  if(mode==='fan'&&delta<0){const old=JSON.stringify(s);assert.throws(()=>G.dispatch(s,a));assert.equal(JSON.stringify(s),old);continue;}
  G.dispatch(s,a);let guard=0;while(s.pending){assert(guard++<100);G.dispatch(s,G.ai(s));}
  const repetitions=leader==='juliet'&&n===3?2:1;
  const bonus=mode==='fan'&&!sealed&&delta===0?20*repetitions:0;
  const tax=mode==='fan'&&leader==='mitama'?20:0;
  assert.equal(p.vol,before+(mode==='vol'?n*10:bonus-tax),JSON.stringify({leader,n,delta,sealed,mode,mod,seat}));
  assert.equal(p.fans.length,mode==='fan'?G.song(c).fan:0);assert.equal(p.chips,0);
 }
 // The condition uses the voltage at use, before an acquired heavy fan lowers it.
 {const s=make('kayo'),p=s.players[seat],c=give(s,1);p.vol=60;s.row[0].type='heavy';G.dispatch(s,{type:'play',card:c.uid,actors:G.actors(p,c),mode:'fan'});assert.equal(p.vol,70);}
 // DUO leader retains the tax, but matching printed effect compensates once.
 {const s=make('kayo'),p=s.players[seat],c=give(s,2);p.extraLeaders=['mitama'];p.vol=80;G.dispatch(s,{type:'play',card:c.uid,actors:G.actors(p,c),mode:'fan'});assert.equal(p.vol,80);}
}
console.log('Mitama: both engines/seats, all songs and modes, exact/above/below, sealing, reduced requirements/mods, Juliet repetition, heavy fan order and DUO tax passed');
