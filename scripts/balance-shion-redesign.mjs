import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {contexts,setupContext,eventList,simulate,interval} from './balance-all.mjs';
const baseline=JSON.parse(fs.readFileSync(new URL('./data/balance-20261209.json',import.meta.url),'utf8'));
const result={schemaVersion:1,engineSha256:createHash('sha256').update(fs.readFileSync(new URL('../room-server/idol-engine.mjs',import.meta.url))).digest('hex'),conditions:'Approved Shion redesign; unchanged non-Shion rules, new paid family AI. Same 256 baseline contexts plus independent 128-context seed 0x9dec2026; both seats and replacement controls; half team dedicated events, half leader dedicated + request + lastOrder. CPU simulations, not human win rates. Old published rates are reference values under the previous rules, not paired outcomes of this run.',games:0,unfinished:0,summaries:[]};
for(const [phase,count,seed] of [['baseline-contexts',256,baseline.seed],['holdout',128,0x9dec2026]])for(const role of ['leader','member']){
 const totals=Object.fromEntries(['target','control'].map(k=>[k,{games:0,wins:0,turns:0,firstWins:0,secondWins:0,events:0,supports:0,familyPeak:0}]));const diffs=[],outcomes=[];
 for(const ctx of contexts(count,seed)){
  const cfg=setupContext(ctx,'shion',role),wins={target:[],control:[]};
  for(const variant of ['target','control'])for(const seat of [0,1]){
   const team=variant==='target'?cfg.team:cfg.control,leader=variant==='target'?cfg.leader:cfg.controlLeader,teams=[team,cfg.enemy],leaders=[leader,cfg.enemyLeader],events=teams.map((t,i)=>eventList(t,leaders[i],ctx.scheme));
   const c={teams:seat?[...teams].reverse():teams,leaders:seat?[...leaders].reverse():leaders,events:seat?[...events].reverse():events,seed:ctx.seed};
   const r=simulate(c);result.games++;if(r.status!=='finished'){result.unfinished++;throw Error(JSON.stringify({phase,role,ctx,variant,seat,result:r}));}
   const win=Number(r.winner===seat),p=r.players[seat],m=totals[variant];m.games++;m.wins+=win;m.turns+=r.turns;m[seat?'secondWins':'firstWins']+=win;m.events+=p.eventUses.shion||0;m.supports+=p.supports;m.familyPeak+=p.familyPeak;wins[variant].push(win);outcomes.push([ctx.index,variant,seat,r.winner,r.turns,p.score,p.supports,p.familyPeak]);
  }
  diffs.push((wins.target[0]+wins.target[1]-wins.control[0]-wins.control[1])/2);
 }
 for(const m of Object.values(totals)){m.winRate=100*m.wins/m.games;m.firstWinRate=100*m.firstWins/(m.games/2);m.secondWinRate=100*m.secondWins/(m.games/2);m.meanTurns=m.turns/m.games;m.meanSupports=m.supports/m.games;m.meanFamilyPeak=m.familyPeak/m.games;m.eventRate=100*m.events/m.games;}
 const entry={phase,role,count,seed,...totals,pairedDifferenceCI:interval(diffs),outcomes};if(phase==='baseline-contexts')entry.oldTargetReference=baseline.roleSummaries.find(e=>e.id==='shion'&&e.role===role).target.winRate;result.summaries.push(entry);console.log(JSON.stringify({phase,role,target:totals.target.winRate,control:totals.control.winRate,turns:totals.target.meanTurns}));
}
fs.writeFileSync(new URL('./data/shion-redesign-balance-20261209.json',import.meta.url),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({games:result.games,unfinished:result.unfinished}));
