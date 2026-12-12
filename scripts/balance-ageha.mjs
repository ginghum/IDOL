import {balanceCreate} from './lib/balance-events.mjs';
// Historical PRISM study frozen at the engine before the four-role redesign.
// Reproducible offline balance experiments. Does not edit the live rules or CPU.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {IDOL as live} from './fixtures/before-four-20261211.mjs';
import {random,eventList,interval} from './balance-all.mjs';
const source=fs.readFileSync(new URL('./fixtures/before-four-20261211.mjs',import.meta.url),'utf8');
const ids=Object.keys(live.CHAR);
function sample(pool,n,rnd){const xs=[...pool],out=[];while(out.length<n)out.push(xs.splice(Math.floor(rnd()*xs.length),1)[0]);return out;}
export function fixtures({perOpponent=16,seed=312112,focus='ageha',opponents=ids.filter(id=>id!==focus)}={}){
 if(!ids.includes(focus)||new Set(opponents).size!==opponents.length||opponents.some(id=>!ids.includes(id)||id===focus))throw Error('Use distinct known opponent leaders excluding the focus');
 if(!Number.isInteger(perOpponent)||perOpponent<2||perOpponent%2)throw Error('Use an even per-opponent context count >=2');
 const pool=ids.filter(id=>id!==focus),rnd=random(seed),out=[];
 for(const enemyLeader of opponents)for(let k=0;k<perOpponent;k++)out.push({index:out.length,mates:sample(pool,2,rnd),enemy:[enemyLeader,...sample(pool.filter(id=>id!==enemyLeader),2,rnd)],enemyLeader,scheme:k%2?'leader-common':'team',seed:Math.floor(rnd()*2**32)});
 return out;
}
export function experimentEngine(variant='baseline'){
 if(variant==='baseline')return live;
 let code=source.match(/const IDOL = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0],hand=null,vol=null;
 // Historical variants always start from the original PRISM rules. Baseline uses
 // the current public rules, so old experiments remain reproducible after tuning.
 code=code.replace(/("ageha": \{[^\n]*?"hand": )5/, (_,prefix)=>prefix+'6')
  .replace('各自分ターン初めて代表作を置くと声援1枚','各自分ターン初めて代表作を置くと声援2枚')
  .replace(/そのメンバーを未行動に(?:し、VOL＋10％|する)。/,'そのメンバーを未行動にし、VOL＋20％。')
  .replace('自分のメモリーと捨て札の通常楽曲が合計12枚以上なら','自分のメモリーと捨て札の通常楽曲が合計8枚以上なら')
  .replace('p.agehaCheerTurn=s.turn;awardChips(s,i,1)','p.agehaCheerTurn=s.turn;awardChips(s,i,2)')
  .replace("if(id==='hotaru'&&[...p.memory,...p.discard].filter(c=>!c.special).length>=12)","if(id==='hotaru'&&[...p.memory,...p.discard].filter(c=>!c.special).length>=8)")
  .replace('三時間あれば、永遠に届く：声援＋1','三時間あれば、永遠に届く：声援＋2')
  .replace(/case 'eventAgeha':cardReady\(s,i,\[p.team.indexOf\(value\)\]\);(?:voltage\(p,10\);)?/,"case 'eventAgeha':cardReady(s,i,[p.team.indexOf(value)]);voltage(p,20);");
 if(variant==='pre-balance')return new Function(code+';return IDOL')();
 const replace=(a,b)=>{if(!code.includes(a))throw Error('Experiment anchor missing');code=code.replace(a,b);};
 for(const part of variant.split('+')){
  if(['cheer1','cheer1-hand5','cheer1-vol30-hand5'].includes(part))replace("p.agehaCheerTurn=s.turn;awardChips(s,i,2)","p.agehaCheerTurn=s.turn;awardChips(s,i,1)");
  if(part==='fan3-draw2')replace("if(c.owner==='ageha')draw(s,i,c.n===3?3:1)","if(c.owner==='ageha')draw(s,i,c.n===3?2:1)");
  if(part==='same-size-search')replace("if(c.owner==='ageha')s.queue.unshift({kind:'waresoraSearch',p:i,n:0})","if(c.owner==='ageha')s.queue.unshift({kind:'waresoraSearch',p:i,n:c.n})");
  if(/^hotaru(10|12|14)$/.test(part))replace("if(id==='hotaru'&&[...p.memory,...p.discard].filter(c=>!c.special).length>=8)","if(id==='hotaru'&&[...p.memory,...p.discard].filter(c=>!c.special).length>="+part.slice(6)+")");
  if(['no-event-vol','event-vol10'].includes(part))replace("case 'eventAgeha':cardReady(s,i,[p.team.indexOf(value)]);voltage(p,20);","case 'eventAgeha':cardReady(s,i,[p.team.indexOf(value)]);"+(part==='event-vol10'?'voltage(p,10);':''));
  if(!['cheer1','hand5','vol30','vol30-hand5','cheer1-hand5','cheer1-vol30-hand5','fan3-draw2','same-size-search','no-event-vol','event-vol10','hotaru10','hotaru12','hotaru14'].includes(part))throw Error('Unknown experiment '+part);
  if(part.includes('hand5'))hand=5;if(part.includes('vol30'))vol=30;
 }
 const G=new Function(code+';return IDOL')();if(hand!==null)G.CHAR.ageha.hand=hand;if(vol!==null)G.CHAR.ageha.vol=vol;return G;
}
// Sensitivity policy: improve only visible Queen/Dragon/Hotaru choices, for both seats.
export function chooseAction(G,s,policy='live'){
 if(policy==='live')return G.ai(s);if(policy!=='aware')throw Error('Unknown policy');
 const z=s.pending,i=z?.p??s.active,p=s.players[i];
 if(z?.kind==='prism'){
  if(z.op==='dragonPick'){
   const fs=s.row.filter(f=>f.lock===null||f.lock===i),base=s.queue.find(e=>e.kind==='normal'&&e.p===i)?.n||0;let best=0;
   for(let j=0;j<fs.length;j++){if(z.count===1)best=Math.max(best,G.estimate({...s,row:[fs[j]],audience:[]},i,1));else for(let k=j+1;k<fs.length;k++)best=Math.max(best,G.estimate({...s,row:[fs[j],fs[k]],audience:[]},i,2));}
   return {type:'choose',value:best>G.estimate(s,i,base)+(z.cost||0)*.25?'use':'skip'};
  }
  if(z.op==='remove'){const fs=p.fans.filter(f=>z.options.includes(f.uid)).sort((a,b)=>G.fanPoints(p,a)-G.fanPoints(p,b));if(fs[0])return {type:'choose',value:fs[0].uid};}
  if(z.op==='eventHotaru'){const fs=s.row.filter(f=>z.options.includes(f.uid)).sort((a,b)=>G.fanPoints(p,a)-G.fanPoints(p,b));return {type:'choose',value:fs.find(f=>f.type==='trouble'||f.type==='heavy'&&p.vol<100||G.fanPoints(p,f)<0)?.uid||'done'};}
 }
 if(!z&&G.hasLeader(p,'queen')&&!G.supportSealed(s,i)&&p.chips>=2&&p.deck.length&&p.hand.some(c=>{const aa=G.actors(p,c);return aa&&G.playOK(s,i,c,aa,'fan');}))return {type:'support',effect:'draw'};
 return G.ai(s);
}
export function runGame(G,ctx,{role='leader',seat=0,team=null,focus='ageha',policy='live',limit=2200}={}){
 const own=team||[focus,...ctx.mates],lead=role==='leader'?own[0]:own[1],ownEvents=eventList(own,lead,ctx.scheme),foeEvents=eventList(ctx.enemy,ctx.enemyLeader,ctx.scheme);
 const config={teams:seat?[ctx.enemy,own]:[own,ctx.enemy],leaders:seat?[ctx.enemyLeader,lead]:[lead,ctx.enemyLeader],events:seat?[foeEvents,ownEvents]:[ownEvents,foeEvents],seed:ctx.seed};
 const s=balanceCreate(G,config.teams[0],config.leaders[0],config.teams[1],config.leaders[1],0,ctx.seed,config.events[0],config.events[1]);
 let steps=0,futureUses=0,agehaSongs=0,agehaFan3=0,archiveTriggers=0,eventUses=0,eventAgeha=0,firstFanTurn=null,error=null;
 const selectedStars=[];
 while(s.winner===null&&steps<limit){
  const i=s.pending?.p??s.active,p=s.players[i];let a;
  try{
   a=chooseAction(G,s,policy);const c=a.type==='play'?p.hand.find(c=>c.uid===a.card):null,tag=p.agehaCheerTurn;
   if(i===seat){if(a.type==='future')futureUses++;if(c?.owner==='ageha'){agehaSongs++;agehaFan3+=Number(c.n===3&&a.mode==='fan');}if(a.type==='event'){eventUses++;eventAgeha+=Number(a.id==='ageha');}if(s.pending?.kind==='starSelect')selectedStars.push(a.value);}
   G.dispatch(s,a);steps++;if(i===seat&&p.agehaCheerTurn!==tag)archiveTriggers++;if(s.players[seat].fans.length)firstFanTurn??=s.turn;
  }catch(e){error={message:e.message,action:a,pending:s.pending,step:steps};break;}
 }
 const p=s.players[seat];return {config,context:ctx.index,scheme:ctx.scheme,enemyLeader:ctx.enemyLeader,seat,role,status:error?'error':s.winner===null?'limit':'finished',win:s.winner===seat,winner:s.winner,turns:s.turn,steps,score:G.score(p),opponentScore:G.score(s.players[1-seat]),futureGenerated:!!p.futureGranted,futureUses,agehaSongs,agehaFan3,archiveTriggers,eventUses,eventAgeha,firstFanTurn,star:p.star,selectedStars,starCounts:G.starCounts(p),error};
}
function metrics(){return {games:0,finished:0,wins:0,firstGames:0,firstWins:0,secondGames:0,secondWins:0,futureGenerated:0,futureUsed:0,futureWins:0,agehaSongs:0,agehaFan3:0,archiveTriggers:0,eventGames:0,eventAgehaGames:0,turns:0,errors:0,limits:0};}
function add(m,r){m.games++;if(r.status!=='finished'){m[r.status==='error'?'errors':'limits']++;return;}m.finished++;m.wins+=Number(r.win);const pos=r.seat===0?'first':'second';m[pos+'Games']++;m[pos+'Wins']+=Number(r.win);m.futureGenerated+=Number(r.futureGenerated);m.futureUsed+=Number(r.futureUses>0);m.futureWins+=Number(r.futureUses>0&&r.win);m.eventGames+=Number(r.eventUses>0);m.eventAgehaGames+=Number(r.eventAgeha>0);for(const key of ['agehaSongs','agehaFan3','archiveTriggers','turns'])m[key]+=r[key];}
function summary(m,clusters){const rate=(n,d=m.finished)=>d?+(100*n/d).toFixed(3):null;return {...m,winRate:rate(m.wins),firstWinRate:rate(m.firstWins,m.firstGames),secondWinRate:rate(m.secondWins,m.secondGames),winClusterCI:interval(clusters),futureGeneratedRate:rate(m.futureGenerated),futureUseRate:rate(m.futureUsed),futureWinShare:rate(m.futureWins,m.wins),eventAgehaRate:rate(m.eventAgehaGames),meanAgehaSongs:m.agehaSongs/m.finished,meanArchiveTriggers:m.archiveTriggers/m.finished,meanTurns:m.turns/m.finished};}
export function collect({perOpponent=16,seed=312112,variants=['baseline'],roles=['leader','member'],teams=[null],focus='ageha',policy='live',opponents,output='scripts/data/ageha-balance-20261211'}={}){
 const cases=fixtures({perOpponent,seed,focus,...(opponents?{opponents}:{})}),rows=[],results=[],started=Date.now();
 for(const variant of variants){const G=experimentEngine(variant);
 for(const role of roles)for(const team of teams){const total=metrics(),byScheme={},byOpponent={},clusters=[];
 for(const ctx of cases){const pair=[];for(const seat of [0,1]){const r=runGame(G,ctx,{role,seat,team,focus,policy});rows.push({variant,team,...r});add(total,r);add(byScheme[ctx.scheme]??=metrics(),r);add(byOpponent[ctx.enemyLeader]??=metrics(),r);if(r.status==='finished')pair.push(Number(r.win));}if(pair.length===2)clusters.push((pair[0]+pair[1])/2);}
 const result={focus,policy,variant,role,team,...summary(total,clusters),byScheme:Object.fromEntries(Object.entries(byScheme).map(([k,m])=>[k,summary(m,[])])),byOpponent:Object.fromEntries(Object.entries(byOpponent).map(([k,m])=>[k,summary(m,[])]))};results.push(result);console.log(JSON.stringify({focus,policy,variant,role,team,games:result.games,win:result.winRate,ci:result.winClusterCI,futureUse:result.futureUseRate,seconds:(Date.now()-started)/1000}));
 }}
 const raw=gzipSync(rows.map(r=>JSON.stringify(r)).join('\n')+'\n',{level:9});fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output+'.jsonl.gz',raw);
 const meta={engineRevision:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),engineSha256:createHash('sha256').update(source).digest('hex'),policy,conditions:'Live policy is unchanged public CPU; aware is an experimental visible-information Queen/Dragon/Hotaru choice policy applied equally to both seats. Equal opponent-leader exposure, opposing team excludes Ageha. Fixed seeds, balanced seats and event schemes. Variant engines exist only in this experiment. Not human match data.',seed,perOpponent,focus,opponents:opponents||ids.filter(id=>id!==focus),contexts:cases.length,totalGames:rows.length,raw:{file:path.basename(output)+'.jsonl.gz',games:rows.length,sha256:createHash('sha256').update(raw).digest('hex')},seconds:(Date.now()-started)/1000,results};
 fs.writeFileSync(output+'.json',JSON.stringify(meta,null,2)+'\n');return meta;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const args=Object.fromEntries(process.argv.slice(2).map(s=>s.replace(/^--/,'').split('=')));
 collect({perOpponent:Number(args.contexts||16),seed:Number(args.seed||312112),variants:(args.variants||'baseline').split(','),roles:(args.roles||'leader,member').split(','),focus:args.focus||'ageha',policy:args.policy||'live',teams:args.teams?args.teams.split(';').map(t=>t.split(',')):[null],output:args.output||'scripts/data/ageha-balance-20261211'});
}
