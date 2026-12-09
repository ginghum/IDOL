import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {contexts,setupContext,eventList,interval} from './balance-all.mjs';
const source=fs.readFileSync(new URL('../room-server/idol-engine.mjs',import.meta.url),'utf8').replace(/\nexport \{IDOL\};\s*$/,'');
const baseline=JSON.parse(fs.readFileSync(new URL('./data/balance-20261209.json',import.meta.url)));
const swap=(s,from,to)=>{if(!s.includes(from))throw Error('Patch did not match: '+from);return s.replace(from,to);};
const cap=n=>s=>swap(s,'f.family?fanPoints(opponent,f):0',`f.family?Math.min(${n},fanPoints(opponent,f)):0`);
const bonus=n=>s=>swap(s,'stimulus(p,z.n*0.5);',`stimulus(p,z.n*0.5+${n});`);
const capOne=s=>swap(s,'p.familyUnlimited||marked.length<2','p.familyUnlimited||marked.length<1');
const fields=(...pairs)=>G=>{for(const [id,values] of pairs)Object.assign(G.CHAR[id],values);};
const urumiNeed=s=>swap(s,"-(c.mod==='shortcut'?20:0)),printedNeed", "-(c.mod==='shortcut'?20:0)-(c.owner==='urumi'?10:0)),printedNeed");
const urumiVol=s=>swap(s,"+c.n*10+(c.owner==='hibiki'", "+c.n*10+(c.owner==='urumi'?10:0)+(c.owner==='hibiki'");
const trials=[
 {id:'shion-cap1',focus:'shion',text:'通常の家族上限2→1',patch:capOne},
 {id:'shion-copymax1',focus:'shion',text:'家族1枚の参照得点を最大1点にする',patch:cap(1)},
 {id:'shion-cap1-hand4',focus:'shion',text:'通常家族上限2→1・初期手札5→4',patch:capOne,fields:fields(['shion',{hand:4}])},
 {id:'madoka-vol30',focus:'madoka',text:'初期VOL40→30',fields:fields(['madoka',{vol:30}])},
 {id:'madoka-hand4',focus:'madoka',text:'初期手札5→4',fields:fields(['madoka',{hand:4}])},
 {id:'akina-vol40',focus:'akina',text:'初期VOL30→40',fields:fields(['akina',{vol:40}])},
 {id:'akina-hand6',focus:'akina',text:'初期手札5→6',fields:fields(['akina',{hand:6}])},
 {id:'akina-vol40-hand6',focus:'akina',text:'初期VOL30→40・初期手札5→6',fields:fields(['akina',{vol:40,hand:6}])},
 {id:'hibiki-hand4',focus:'hibiki',text:'初期手札3→4',fields:fields(['hibiki',{hand:4}])},
 {id:'hibiki-hand5',focus:'hibiki',text:'初期手札3→5',fields:fields(['hibiki',{hand:5}])},
 {id:'chie-vol40',focus:'chie',text:'初期VOL30→40',fields:fields(['chie',{vol:40}])},
 {id:'chie-vol50',focus:'chie',text:'初期VOL30→50',fields:fields(['chie',{vol:50}])},
 {id:'urumi-bonus05-hand5',focus:'urumi',text:'楽曲追加刺激+0.5（1／1.5／2）・初期手札6→5',patch:bonus(.5),fields:fields(['urumi',{hand:5}])},
 {id:'urumi-bonus1-vol20',focus:'urumi',text:'楽曲追加刺激+1（1.5／2／2.5）・初期VOL40→20',patch:bonus(1),fields:fields(['urumi',{vol:20}])},
 {id:'urumi-bonus1-vol20-hand5',focus:'urumi',text:'楽曲追加刺激+1（1.5／2／2.5）・初期VOL40→20・初期手札6→5',patch:bonus(1),fields:fields(['urumi',{vol:20,hand:5}])},
 {id:'urumi-need10-hand5',focus:'urumi',text:'必要VOLを全曲10下げる・初期手札6→5',patch:urumiNeed,fields:fields(['urumi',{hand:5}])},
 {id:'urumi-need10-vol30-hand5',focus:'urumi',text:'必要VOLを全曲10下げる・初期VOL40→30・初期手札6→5',patch:urumiNeed,fields:fields(['urumi',{vol:30,hand:5}])},
 {id:'urumi-volbonus10-vol30-hand5',focus:'urumi',text:'VOL楽曲上昇10／20／30→20／30／40・初期VOL40→30・初期手札6→5',patch:urumiVol,fields:fields(['urumi',{vol:30,hand:5}])},
 {id:'urumi-volbonus10-vol20-hand5',focus:'urumi',text:'VOL楽曲上昇10／20／30→20／30／40・初期VOL40→20・初期手札6→5',patch:urumiVol,fields:fields(['urumi',{vol:20,hand:5}])},
 {id:'urumi-volbonus10-vol20',focus:'urumi',text:'VOL楽曲上昇10／20／30→20／30／40・初期VOL40→20',patch:urumiVol,fields:fields(['urumi',{vol:20}])},
 {id:'hakka-vol20',focus:'hakka',text:'初期VOL30→20',fields:fields(['hakka',{vol:20}])},
];
function engine(trial={}){const s=trial.patch?trial.patch(source):source;const G=new Function(s+'\nreturn IDOL;')();trial.fields?.(G);return G;}
const baseG=engine();
function play(G,c){const s=G.create(c.teams[0],c.leaders[0],c.teams[1],c.leaders[1],0,c.seed,c.events[0],c.events[1]);let actions=0;while(s.winner===null&&actions++<2200)G.dispatch(s,G.ai(s));if(s.winner===null)throw Error('Unfinished game '+JSON.stringify(c));return s.winner;}
function config(ctx,id,role,seat){const s=setupContext(ctx,id,role),teams=[s.team,s.enemy],leaders=[s.leader,s.enemyLeader],events=teams.map((t,i)=>eventList(t,leaders[i],ctx.scheme));return {teams:seat?[...teams].reverse():teams,leaders:seat?[...leaders].reverse():leaders,events:seat?[...events].reverse():events,seed:ctx.seed};}
const saved=new URL('./data/balance-proposals-20261209.json',import.meta.url);
const results=process.argv.includes('--resume')?JSON.parse(fs.readFileSync(saved)): {engineRevision:baseline.engineRevision,engineSha256:createHash('sha256').update(fs.readFileSync(new URL('../room-server/idol-engine.mjs',import.meta.url))).digest('hex'),conditions:'In-memory proposals only; shipped source unchanged. Same 256 contexts, CPU, seeds, roles and event schemes as the baseline. Each change affects any matching character on either side. Holdout uses a separate 128-context seed. Rates are simulations, not promises. Per-game win outcomes and cluster paired deltas saved.',trials:[],initiative:[],games:0};
const cache=new Map(),ctxs=contexts(256,baseline.seed);
for(const t of results.trials)for(const [key,list] of [['results',ctxs],['holdout',contexts(128,0x9dec2026)]])for(const r of t[key]||[])for(const [index,seat,old] of r.outcomes)cache.set([t.focus,r.role,list[index].seed,seat,index].join(':'),old);
function compare(trial,contexts,holdout=false){
 const G=engine(trial),out=[];
 for(const role of ['leader','member']){
  let wins=0,oldWins=0;const differences=[],outcomes=[];
  for(const ctx of contexts){let delta=0;
   for(const seat of [0,1]){const key=[trial.focus,role,ctx.seed,seat,ctx.index].join(':'),c=config(ctx,trial.focus,role,seat);let old=cache.get(key);if(old===undefined){old=play(baseG,c);cache.set(key,old);results.games++;}const next=play(G,c);results.games++;wins+=Number(next===seat);oldWins+=Number(old===seat);delta+=Number(next===seat)-Number(old===seat);outcomes.push([ctx.index,seat,old,next]);}
   differences.push(delta/2);
  }
  if(!holdout){const expected=baseline.roleSummaries.find(x=>x.id===trial.focus&&x.role===role).target.wins;if(oldWins!==expected)throw Error('Baseline mismatch');}
  out.push({role,games:contexts.length*2,oldWins,wins,oldRate:100*oldWins/(contexts.length*2),winRate:100*wins/(contexts.length*2),deltaCI:interval(differences),outcomes});
 }
 return out;
}
for(const trial of trials){if(results.trials.some(t=>t.id===trial.id))continue;const entry={id:trial.id,focus:trial.focus,text:trial.text,results:compare(trial,ctxs)};results.trials.push(entry);console.log(JSON.stringify({id:entry.id,rates:entry.results.map(r=>[r.role,r.oldRate,r.winRate])}));}
const selected=['shion-cap1','chie-vol40','madoka-vol30','urumi-need10-hand5','urumi-need10-vol30-hand5','urumi-volbonus10-vol30-hand5','urumi-volbonus10-vol20-hand5','urumi-volbonus10-vol20','shion-copymax1','madoka-hand4','akina-vol40-hand6','hibiki-hand4','chie-vol50','urumi-bonus1-vol20','hakka-vol20'];
const holdout=contexts(128,0x9dec2026);
for(const id of selected){const trial=trials.find(t=>t.id===id),entry=results.trials.find(t=>t.id===id);if(entry.holdout)continue;entry.holdout=compare(trial,holdout,true);console.log(JSON.stringify({holdout:id,rates:entry.holdout.map(r=>[r.role,r.oldRate,r.winRate])}));}
// Global initiative proposals are kept separate from character changes.
const ids=Object.keys(baseG.CHAR),initiativeContexts=contexts(128,0x1f1e2026);
for(const kind of ['second-card','second-vol']){if(results.initiative.some(t=>t.id===kind))continue;
 const patch=s=>swap(s," log(s,(first?'CPU':'あなた')+'の先攻でライブ開始！');",(kind==='second-card'?" draw(s,1-first,1);":" voltage(s.players[1-first],10);")+" log(s,(first?'CPU':'あなた')+'の先攻でライブ開始！');");
 const G=engine({patch});let oldFirst=0,newFirst=0,games=0;
 for(const id of ids)for(const ctx of initiativeContexts)for(const seat of [0,1]){const key=[id,'leader',ctx.seed,seat,ctx.index].join(':'),c=config(ctx,id,'leader',seat);let old=cache.get(key);if(old===undefined){old=play(baseG,c);cache.set(key,old);results.games++;}const next=play(G,c);results.games++;oldFirst+=Number(old===0);newFirst+=Number(next===0);games++;}
 const result={id:kind,games,oldFirst,newFirst,oldFirstWinRate:100*oldFirst/games,newFirstWinRate:100*newFirst/games};results.initiative.push(result);console.log(JSON.stringify(result));
}
fs.writeFileSync(new URL('./data/balance-proposals-20261209.json',import.meta.url),JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify({done:true,simulatedGames:results.games}));
