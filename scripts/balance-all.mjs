import {balanceCreate} from './lib/balance-events.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {IDOL as G} from '../room-server/idol-engine.mjs';

export const ALL_IDS=Object.keys(G.CHAR);
export function random(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);}
function sample(pool,n,rnd){const remaining=[...pool],chosen=[];while(chosen.length<n)chosen.push(remaining.splice(Math.floor(rnd()*remaining.length),1)[0]);return chosen;}
export function interval(values,scale=100){
 const n=values.length,mean=n?values.reduce((a,b)=>a+b,0)/n:0;
 const se=n>1?Math.sqrt(values.reduce((a,b)=>a+(b-mean)**2,0)/(n-1)/n):0;
 return {estimate:mean*scale,low:(mean-1.96*se)*scale,high:(mean+1.96*se)*scale,clusters:n};
}
export function eventList(team,leader,scheme){return scheme==='team'?[...team]:[leader,'request','lastOrder'];}
export function contexts(count,seed,ids=ALL_IDS){
 const rnd=random(seed);
 return Array.from({length:count},(_,index)=>({index,order:sample(ids,ids.length,rnd),enemy:sample(ids,3,rnd),seed:Math.floor(rnd()*2**32),scheme:index%2?'leader-common':'team'}));
}
export function setupContext(ctx,id,role){
 const [a,b,replacement]=ctx.order.filter(x=>x!==id);
 return {team:[id,a,b],leader:role==='leader'?id:a,control:[replacement,a,b],controlLeader:role==='leader'?replacement:a,enemy:ctx.enemy,enemyLeader:ctx.enemy[0]};
}
function counters(){return {volSongs:0,fanSongs:0,services:0,supports:0,events:0,firstFanTurn:null,firstEventTurn:null,volDecrease:0,familyPeak:0,stimulusGainNet:0,stimulusSpendNet:0,wealthPeak:0,eventUses:{},songUses:{},choices:{}};}
const inc=(o,k,n=1)=>o[k]=(o[k]||0)+n;
export function simulate(config,limit=2200){
 const {teams,leaders,events,seed}=config;
 const s=balanceCreate(G,teams[0],leaders[0],teams[1],leaders[1],0,seed,events[0],events[1]);
 const stats=[counters(),counters()];let steps=0,error=null;
 while(s.winner===null&&steps<limit){
  let a,z=s.pending,i=z?.p??s.active;
  try{
   a=G.ai(s);const p=s.players[i],before=s.players.map(p=>({vol:p.vol,stimulus:p.stimulus||0})),song=a.type==='play'?p.hand.find(c=>c.uid===a.card):null;
   G.dispatch(s,a);steps++;
   const m=stats[i];
   if(a.type==='play'){inc(m,a.mode==='fan'?'fanSongs':'volSongs');if(song)inc(m.songUses,`${song.owner}:${song.n}:${a.mode}`);}
   if(a.type==='event'){m.events++;inc(m.eventUses,a.id);m.firstEventTurn??=s.turn;}
   if(a.type==='service')m.services++;if(a.type==='support')m.supports++;
   if(a.type==='choose')inc(m.choices,`${z?.kind}:${a.value==='use'||a.value==='skip'?a.value:'select'}`);
   for(let j=0;j<2;j++){
    const p=s.players[j],t=stats[j];
    t.volDecrease+=Math.max(0,before[j].vol-p.vol);
    t.stimulusGainNet+=Math.max(0,(p.stimulus||0)-before[j].stimulus);
    t.stimulusSpendNet+=Math.max(0,before[j].stimulus-(p.stimulus||0));
    t.familyPeak=Math.max(t.familyPeak,p.familyPoints||0);t.wealthPeak=Math.max(t.wealthPeak,p.wealth||0);
    if(p.fans.length)t.firstFanTurn??=s.turn;
   }
  }catch(e){error={message:e.message,action:a??null,pending:z??null,step:steps};break;}
 }
 return {status:error?'error':s.winner===null?'limit':'finished',winner:s.winner,turns:s.turn,steps,error,players:s.players.map((p,i)=>({
  score:G.score(p),vol:p.vol,hand:p.hand.length,memory:p.memory.length,fans:p.fans.length,chips:p.chips,fanChips:p.fanChips||0,temp:p.temp||0,familyPoints:p.familyPoints||0,stimulus:p.stimulus||0,mods:p.modDiscard?.length||0,...stats[i]
 }))};
}
function metric(){return {games:0,finished:0,wins:0,firstGames:0,firstWins:0,secondGames:0,secondWins:0,errors:0,limits:0,turnSum:0,stepSum:0,scoreSum:0,opponentScoreSum:0,eventGames:0,eventUses:0,volSongs:0,fanSongs:0,services:0,supports:0,firstFanTurns:[],familyPeaks:0,stimulusGainNet:0,stimulusSpendNet:0,wealthPeaks:0,turns:[],eventCounts:{},songCounts:{},choiceCounts:{}};}
function add(m,r,seat){
 m.games++;if(r.status==='error')m.errors++;if(r.status==='limit')m.limits++;
 if(r.status!=='finished')return;
 const p=r.players[seat];m.finished++;const win=Number(r.winner===seat);m.wins+=win;
 const order=seat===0?'first':'second';m[order+'Games']++;m[order+'Wins']+=win;
 m.turnSum+=r.turns;m.turns.push(r.turns);m.stepSum+=r.steps;m.scoreSum+=p.score;m.opponentScoreSum+=r.players[1-seat].score;
 m.eventGames+=Number(p.events>0);m.eventUses+=p.events;
 for(const k of ['volSongs','fanSongs','services','supports','stimulusGainNet','stimulusSpendNet'])m[k]+=p[k];
 m.familyPeaks+=p.familyPeak;m.wealthPeaks+=p.wealthPeak;if(p.firstFanTurn!==null)m.firstFanTurns.push(p.firstFanTurn);
 for(const [from,to] of [['eventUses','eventCounts'],['songUses','songCounts'],['choices','choiceCounts']])for(const [k,v] of Object.entries(p[from]))inc(m[to],k,v);
}
const round=x=>Number(x.toFixed(3));
function summarize(m){
 const n=m.finished,rate=(a,b=n)=>b?round(a/b*100):null,mean=a=>n?round(a/n):null,sorted=[...m.turns].sort((a,b)=>a-b),q=p=>sorted.length?sorted[Math.floor((sorted.length-1)*p)]:null;
 const {turns,firstFanTurns,...counts}=m;
 return {...counts,winRate:rate(m.wins),firstWinRate:rate(m.firstWins,m.firstGames),secondWinRate:rate(m.secondWins,m.secondGames),meanTurns:mean(m.turnSum),medianTurns:q(.5),p90Turns:q(.9),p99Turns:q(.99),meanSteps:mean(m.stepSum),meanScore:mean(m.scoreSum),meanOpponentScore:mean(m.opponentScoreSum),eventUseRate:rate(m.eventGames),meanEventUses:mean(m.eventUses),meanVolSongs:mean(m.volSongs),meanFanSongs:mean(m.fanSongs),meanFamilyPeak:mean(m.familyPeaks),meanStimulusGainNet:mean(m.stimulusGainNet),meanStimulusSpendNet:mean(m.stimulusSpendNet),meanWealthPeak:mean(m.wealthPeaks),meanFirstFanTurn:firstFanTurns.length?round(firstFanTurns.reduce((a,b)=>a+b,0)/firstFanTurns.length):null,firstFanGames:firstFanTurns.length};
}
export const CSV_HEADER=['sample','focus','role','context','variant','seed','scheme','team0','leader0','events0','team1','leader1','events1','focusSeat','status','winner','turns','steps','score0','score1','metrics0','metrics1','error'];
const csv=v=>'"'+String(typeof v==='object'?JSON.stringify(v):v??'').replaceAll('"','""')+'"';
export function csvRow(tags,c,r){return [tags.sample,tags.focus,tags.role,tags.context,tags.variant,c.seed,tags.scheme,c.teams[0],c.leaders[0],c.events[0],c.teams[1],c.leaders[1],c.events[1],tags.seat,r.status,r.winner,r.turns,r.steps,...r.players.map(p=>p.score),...r.players,r.error].map(csv).join(',')+'\n';}
export async function collect({count=256,leagueSeeds=8,seed=0xba1a1209,output='scripts/data/balance-20261209',ids=ALL_IDS,limit=2200}={}){
 if(!Number.isInteger(count)||count<2||count%2||!Number.isInteger(leagueSeeds)||leagueSeeds<0||leagueSeeds%2)throw Error('Use an even context count >=2 and an even league seed count >=0');
 const root=path.resolve(output);fs.mkdirSync(path.dirname(root),{recursive:true});
 const rawFiles=new Map();
 const writeRaw=(tags,c,r)=>{const key=tags.sample==='role'?'role-'+tags.focus:'league';let f=rawFiles.get(key);if(!f){const filename=root+'-'+key+'.csv';f={filename,fd:fs.openSync(filename,'w'),games:0};fs.writeSync(f.fd,CSV_HEADER.join(',')+'\n');rawFiles.set(key,f);}fs.writeSync(f.fd,csvRow(tags,c,r));f.games++;};
 const summary={schemaVersion:1,engineRevision:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),engineSha256:createHash('sha256').update(fs.readFileSync(new URL('../room-server/idol-engine.mjs',import.meta.url))).digest('hex'),seed,contexts:count,leagueSeeds,actionLimit:limit,ids,characterNames:Object.fromEntries(ids.map(id=>[id,G.CHAR[id].name])),conditions:'Offline unchanged heuristic CPU. Paired seat reversal, first=0, both event schemes equally represented. Character + its available dedicated event package; controls replace one member. Opposing teams may overlap. Cluster CIs use context means across both seats, no multiplicity correction. Leader matchup cells have few random partner contexts. Not human win rates, not telemetry.',totalGames:0,status:{finished:0,error:0,limit:0},roleSummaries:[],league:[],eventUsage:{},failures:[],targetFirstWins:0,targetFinished:0,coMembers:{}};
 const ctxs=contexts(count,seed,ids),started=Date.now();
 const record=(tags,c)=>{
  const r=simulate(c,limit);writeRaw(tags,c,r);summary.totalGames++;summary.status[r.status]++;
  if(r.status!=='finished')summary.failures.push({tags,config:c,error:r.error,status:r.status});
  if(tags.variant==='target'&&r.status==='finished'){
   summary.targetFinished++;summary.targetFirstWins+=Number(r.winner===0);
   for(let i=0;i<2;i++)for(const event of c.events[i]){const m=summary.eventUsage[event]??={eligiblePlayerGames:0,usedPlayerGames:0,totalUses:0};m.eligiblePlayerGames++;const n=r.players[i].eventUses[event]||0;m.usedPlayerGames+=Number(n>0);m.totalUses+=n;}
   const team=c.teams[tags.seat];for(let a=0;a<3;a++)for(let b=a+1;b<3;b++){const key=[team[a],team[b]].sort().join('+'),m=summary.coMembers[key]??={games:0,wins:0};m.games++;m.wins+=Number(r.winner===tags.seat);}
  }
  return r;
 };
 try{
  for(const id of ids)for(const role of ['leader','member']){
   const target=metric(),control=metric(),schemes={team:{target:metric(),control:metric()},'leader-common':{target:metric(),control:metric()}},winClusters=[],deltaClusters=[];
   for(const ctx of ctxs){
    const cfg=setupContext(ctx,id,role),tw=[],cw=[];
    for(const variant of ['target','control'])for(const seat of [0,1]){
     const own=variant==='target'?cfg.team:cfg.control,leader=variant==='target'?cfg.leader:cfg.controlLeader;
     const ownEvents=eventList(own,leader,ctx.scheme),enemyEvents=eventList(cfg.enemy,cfg.enemyLeader,ctx.scheme);
     const c={teams:seat?[cfg.enemy,own]:[own,cfg.enemy],leaders:seat?[cfg.enemyLeader,leader]:[leader,cfg.enemyLeader],events:seat?[enemyEvents,ownEvents]:[ownEvents,enemyEvents],seed:ctx.seed};
     const r=record({sample:'role',focus:id,role,context:ctx.index,variant,scheme:ctx.scheme,seat},c);
     add(variant==='target'?target:control,r,seat);add(schemes[ctx.scheme][variant],r,seat);
     (variant==='target'?tw:cw).push(r.status==='finished'?Number(r.winner===seat):null);
    }
    if(tw.every(x=>x!==null))winClusters.push((tw[0]+tw[1])/2);
    if([...tw,...cw].every(x=>x!==null))deltaClusters.push((tw[0]+tw[1]-cw[0]-cw[1])/2);
   }
   const entry={id,role,target:summarize(target),control:summarize(control),winClusterCI:interval(winClusters),pairedDifferenceCI:interval(deltaClusters),schemes:Object.fromEntries(Object.entries(schemes).map(([k,v])=>[k,{target:summarize(v.target),control:summarize(v.control)}]))};
   summary.roleSummaries.push(entry);fs.writeFileSync(root+'.progress.json',JSON.stringify({games:summary.totalGames,completedRoles:summary.roleSummaries.length,status:summary.status,elapsedSeconds:(Date.now()-started)/1000})+'\n');
   console.log(JSON.stringify({id,role,games:summary.totalGames,win:entry.target.winRate,delta:round(entry.pairedDifferenceCI.estimate),seconds:Math.round((Date.now()-started)/1000)}));
  }
  for(let a=0;a<ids.length;a++)for(let b=a+1;b<ids.length;b++){
   const left=ids[a],right=ids[b],m=metric();
   for(let k=0;k<leagueSeeds;k++){
    const rnd=random((seed+Math.imul(a+1,73856093)+Math.imul(b+1,19349663)+Math.imul(k+1,83492791))>>>0),teams=[[left,...sample(ids.filter(x=>x!==left),2,rnd)],[right,...sample(ids.filter(x=>x!==right),2,rnd)]],leaders=[left,right],scheme=k%2?'leader-common':'team',events=teams.map((t,i)=>eventList(t,leaders[i],scheme)),gameSeed=Math.floor(rnd()*2**32);
    for(const seat of [0,1]){
     const c={teams:seat?[...teams].reverse():teams,leaders:seat?[...leaders].reverse():leaders,events:seat?[...events].reverse():events,seed:gameSeed};
     add(m,record({sample:'league',focus:left,role:'leader',context:`${a}:${b}:${k}`,variant:'league',scheme,seat},c),seat);
    }
   }
   summary.league.push({left,right,...summarize(m)});
  }
 }finally{for(const f of rawFiles.values())fs.closeSync(f.fd);}
 for(const m of Object.values(summary.eventUsage))m.useRate=round(100*m.usedPlayerGames/m.eligiblePlayerGames);
 for(const m of Object.values(summary.coMembers))m.winRate=round(100*m.wins/m.games);
 summary.targetFirstWinRate=summary.targetFinished?round(100*summary.targetFirstWins/summary.targetFinished):null;
 summary.elapsedSeconds=round((Date.now()-started)/1000);
 summary.rawFiles=[];for(const f of rawFiles.values()){const bytes=gzipSync(fs.readFileSync(f.filename),{level:9});fs.writeFileSync(f.filename+'.gz',bytes);fs.unlinkSync(f.filename);summary.rawFiles.push({file:path.basename(f.filename)+'.gz',games:f.games,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});}
 fs.writeFileSync(root+'.json',JSON.stringify(summary,null,2)+'\n');fs.rmSync(root+'.progress.json',{force:true});
 console.log(JSON.stringify({complete:true,games:summary.totalGames,status:summary.status,seconds:summary.elapsedSeconds,output:root}));return summary;
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===path.resolve(process.argv[1])){
 const args=Object.fromEntries(process.argv.slice(2).map(s=>s.replace(/^--/,'').split('=')));
 await collect({count:args.contexts===undefined?256:Number(args.contexts),leagueSeeds:args.league===undefined?8:Number(args.league),seed:args.seed===undefined?0xba1a1209:Number(args.seed),output:args.output||'scripts/data/balance-20261209'});
}
