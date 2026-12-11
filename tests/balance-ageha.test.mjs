import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {IDOL as live} from '../scripts/fixtures/before-four-20261211.mjs';
import {fixtures,experimentEngine,runGame,collect,chooseAction} from '../scripts/balance-ageha.mjs';
const ctx=fixtures({perOpponent:2,seed:73,opponents:['kayo','madoka']});assert.deepEqual(ctx,fixtures({perOpponent:2,seed:73,opponents:['kayo','madoka']}));assert.equal(ctx.length,4);assert.equal(ctx.filter(x=>x.scheme==='team').length,2);
for(const focus of ['ageha','hotaru'])for(const c of fixtures({focus,perOpponent:2,opponents:['kayo','madoka']})){assert(!c.enemy.includes(focus));assert(!c.mates.includes(focus));assert.equal(new Set(c.enemy).size,3);assert.equal(new Set(c.mates).size,2);assert.equal(c.enemyLeader,c.enemy[0]);}
assert.throws(()=>fixtures({perOpponent:3}));assert.throws(()=>experimentEngine('unknown'));
const original=JSON.stringify(live.CHAR),engineFile=fs.readFileSync(new URL('../scripts/fixtures/before-four-20261211.mjs',import.meta.url));
function initial(G){const s=G.create(['ageha','hana','kayo'],'ageha',['machi','natsume','shio'],'machi',0,73);G.dispatch(s,{type:'choose',value:'ageha'});return s;}
for(const [variant,hand,vol,chips,eventVol] of [['baseline',5,40,1,0],['pre-balance',6,40,2,20],['cheer1',6,40,1,20],['cheer1-hand5',5,40,1,20],['cheer1-hand5+event-vol10',5,40,1,10],['cheer1-hand5+no-event-vol',5,40,1,0],['cheer1-vol30-hand5',5,30,1,20]]){
 const G=experimentEngine(variant),s=initial(G),p=s.players[0];assert.equal(p.hand.length,hand);assert.equal(p.vol,vol);const c={uid:'own-single',owner:'ageha',n:1};p.hand.push(c);G.dispatch(s,{type:'play',card:c.uid,mode:'vol',actors:[0]});assert.equal(p.chips,chips);assert.equal(p.masterpieces.length,1);assert.equal(G.song({owner:'ageha',n:0,special:'future'}).fan,20);while(s.pending)G.dispatch(s,G.ai(s));p.memory=Array.from({length:5},(_,j)=>({uid:'pay'+j,owner:'hana',n:1}));const before=p.vol;G.dispatch(s,{type:'event',id:'ageha',memory:G.autoPay(p,'ageha')});G.dispatch(s,{type:'choose',value:'ageha'});assert.equal(p.vol,before+eventVol);
}
assert.equal(JSON.stringify(live.CHAR),original);assert.deepEqual(fs.readFileSync(new URL('../scripts/fixtures/before-four-20261211.mjs',import.meta.url)),engineFile);
for(const role of ['leader','member'])for(const seat of [0,1]){const r=runGame(live,ctx[0],{role,seat});assert.equal(r.status,'finished');assert.deepEqual(runGame(live,ctx[0],{role,seat}),r);assert.equal(r.config.leaders[seat],role==='leader'?'ageha':ctx[0].mates[0]);assert.equal(r.config.leaders[1-seat],ctx[0].enemyLeader);assert.equal(runGame(live,ctx[0],{role,seat,limit:0}).status,'limit');}
// Sensitivity policy corrects only visible dominated choices, symmetrically and without changing rules.
{const s=live.create(['queen','kayo','hana'],'queen',['machi','shio','natsume'],'machi',0,73),p=s.players[0];p.vol=100;p.chips=2;p.hand=[{uid:'queen-one',owner:'queen',n:1}];p.events.forEach(e=>e.used=true);assert.equal(chooseAction(live,s,'live').type,'play');assert.deepEqual(chooseAction(live,s,'aware'),{type:'support',effect:'draw'});assert.throws(()=>chooseAction(live,s,'unknown'));}
{const s=live.create(['dragon','kayo','hana'],'dragon',['machi','shio','natsume'],'machi',0,73),p=s.players[0];p.vol=100;p.hand=[{uid:'dragon-three',owner:'dragon',n:3}];s.row=Array.from({length:3},(_,j)=>({uid:'light'+j,type:'light',lock:null}));live.dispatch(s,{type:'play',card:'dragon-three',mode:'fan',actors:[0,1,2]});assert.equal(s.pending.op,'dragonPick');assert.equal(chooseAction(live,s,'live').value,'use');assert.equal(chooseAction(live,s,'aware').value,'skip');live.dispatch(s,chooseAction(live,s,'aware'));assert.equal(p.fans.length,3);}
assert.throws(()=>fixtures({focus:'unknown'}));assert.throws(()=>fixtures({focus:'ageha',opponents:['ageha']}));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ageha-balance-'));
try{const s=collect({perOpponent:2,seed:73,variants:['baseline','cheer1-hand5+event-vol10'],opponents:['kayo','madoka'],output:path.join(dir,'test')});assert.equal(s.totalGames,32);assert.equal(s.results.length,4);for(const r of s.results){assert.equal(r.games,8);assert.equal(r.firstGames,4);assert.equal(r.secondGames,4);assert.equal(r.errors,0);assert.equal(r.limits,0);assert.equal(r.winClusterCI.clusters,4);}const raw=fs.readFileSync(path.join(dir,s.raw.file));assert.equal(createHash('sha256').update(raw).digest('hex'),s.raw.sha256);assert.equal(gunzipSync(raw).toString().trim().split('\n').length,32);}finally{fs.rmSync(dir,{recursive:true,force:true});}
console.log('Ageha balance: reproducible balanced fixtures, isolated variants, preserved Future, costs/bonuses, unchanged live rules, both seats and hashed raw records passed');
