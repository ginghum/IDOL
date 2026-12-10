import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {ALL_IDS,contexts,setupContext,eventList,simulate,interval} from './balance-all.mjs';
import {IDOL as G} from '../room-server/idol-engine.mjs';
const extend=process.argv.includes('--extend');
const previous=extend?JSON.parse(fs.readFileSync(new URL('./tier-current.json',import.meta.url),'utf8')):null;
const count=process.argv.includes('--quick')?4:256,seed=0x71e22026;
if(previous&&(previous.contexts!==128||previous.seed!==seed))throw Error('Extension requires the original 128-context run');
const tier=delta=>delta>=15?'S':delta>=5?'A':delta>=-5?'B':delta>=-15?'C':'D';
const round=n=>+n.toFixed(3),rows=[],failures=[],ctxs=contexts(count,seed),revision=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();let games=previous?.games||0;
for(const id of ALL_IDS)for(const role of ['leader','member']){
 const m=()=>({games:0,wins:0,firstWins:0,secondWins:0,errors:0,limits:0}),target=m(),control=m(),clusters=[],winClusters=[];
 const schemes={'team':{wins:0,games:0},'leader-common':{wins:0,games:0}};
 for(const ctx of ctxs.slice(previous?.contexts||0)){const cfg=setupContext(ctx,id,role),w={target:[],control:[]};for(const variant of ['target','control'])for(const seat of [0,1]){
  const own=variant==='target'?cfg.team:cfg.control,leader=variant==='target'?cfg.leader:cfg.controlLeader,ownEvents=eventList(own,leader,ctx.scheme),enemyEvents=eventList(cfg.enemy,cfg.enemyLeader,ctx.scheme);
  const config={teams:seat?[cfg.enemy,own]:[own,cfg.enemy],leaders:seat?[cfg.enemyLeader,leader]:[leader,cfg.enemyLeader],events:seat?[enemyEvents,ownEvents]:[ownEvents,enemyEvents],seed:ctx.seed};
  const r=simulate(config),stats=variant==='target'?target:control;games++;stats.games++;
  if(r.status!=='finished'){stats.errors+=+(r.status==='error');stats.limits+=+(r.status==='limit');w[variant].push(null);failures.push({id,role,variant,seat,context:ctx.index,config,status:r.status,error:r.error});continue;}
  const win=+(r.winner===seat);stats.wins+=win;stats[seat===0?'firstWins':'secondWins']+=win;w[variant].push(win);
  if(variant==='target'){schemes[ctx.scheme].games++;schemes[ctx.scheme].wins+=win;}
 }
 if([...w.target,...w.control].every(x=>x!==null))clusters.push((w.target[0]+w.target[1]-w.control[0]-w.control[1])/2);
 if(w.target.every(x=>x!==null))winClusters.push((w.target[0]+w.target[1])/2);
 }
 const old=previous?.rows.find(r=>r.id===id&&r.role===role);
 const combine=(a,b)=>{if(!a)return b;const n=a.clusters,m=b.clusters,mean=(a.estimate*n+b.estimate*m)/(n+m),va=((a.high-a.low)/3.92)**2*n,vb=((b.high-b.low)/3.92)**2*m,variance=((n-1)*va+(m-1)*vb+(a.estimate-b.estimate)**2*n*m/(n+m))/(n+m-1),margin=1.96*Math.sqrt(variance/(n+m));return {estimate:mean,low:mean-margin,high:mean+margin,clusters:n+m};};
 const delta=combine(old?.difference,interval(clusters)),winCI=combine(old?.winCI,interval(winClusters));
 if(old){for(const key of Object.keys(target)){target[key]+=old.target[key];control[key]+=old.control[key];}for(const scheme of Object.keys(schemes))for(const key of ['wins','games'])schemes[scheme][key]+=old.schemes[scheme][key];}
 const summary=x=>({...x,winRate:round(x.wins/(x.games-x.errors-x.limits)*100),firstWinRate:round(x.firstWins/(x.games/2)*100),secondWinRate:round(x.secondWins/(x.games/2)*100)});
 const row={id,name:G.CHAR[id].name,short:G.CHAR[id].short,role,tier:tier(delta.estimate),target:summary(target),control:summary(control),difference:delta,winCI,boundary:Math.min(...[-15,-5,5,15].map(n=>Math.abs(delta.estimate-n)))<3,schemes:Object.fromEntries(Object.entries(schemes).map(([k,v])=>[k,{...v,winRate:round(v.wins/v.games*100)}]))};rows.push(row);
 console.log(JSON.stringify({id,role,tier:row.tier,win:row.target.winRate,delta:round(delta.estimate),games}));
}
const result={revision,engineSHA256:createHash('sha256').update(fs.readFileSync(new URL('../room-server/idol-engine.mjs',import.meta.url))).digest('hex'),seed,contexts:count,games,characterCount:ALL_IDS.length,failures,thresholds:{S:'delta >= +15pp',A:'+5pp <= delta < +15pp',B:'-5pp <= delta < +5pp',C:'-15pp <= delta < -5pp',D:'delta < -15pp'},conditions:'Unchanged shipped CPU. Same seeded contexts and paired seats. Focus vs one random replacement, leaders changed only in leader role. Half contexts use all 3 team dedicated events; half use leader dedicated + request + lastOrder. Dedicated-event package is included when available. Tiers from paired difference point estimate only; boundary uncertainty is material. Not human win rates, not optimized decks.',rows};
const filename=process.argv.includes('--quick')?'./tier-current-smoke.json':'./tier-current.json';fs.writeFileSync(new URL(filename,import.meta.url),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({complete:true,games,failures:failures.length}));
