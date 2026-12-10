import fs from 'node:fs';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {IDOL as G} from '../room-server/idol-engine.mjs';

// Reproduce the full study: node scripts/balance-mizuchi.mjs
// --quick runs a smaller smoke study and writes a separate JSON file.
const quick=process.argv.includes('--quick'),extend=process.argv.includes('--extend');
const existing=extend?JSON.parse(fs.readFileSync(new URL('./mizuchi-balance.json',import.meta.url),'utf8')):null;
if(existing?.ablation)throw Error('The saved full study already includes the follow-up');
const root=new URL('../',import.meta.url),engineText=fs.readFileSync(new URL('../room-server/idol-engine.mjs',import.meta.url),'utf8');
const revision=execFileSync('git',['rev-parse','HEAD'],{cwd:fileURLToPath(root),encoding:'utf8'}).trim();
const hash=t=>crypto.createHash('sha256').update(t).digest('hex');
// Undo only the accepted leader buff, leaving all opponents, cards and CPU identical.
const reward="if(s.active===i&&hasLeader(p,'mizuchi')&&p.starCheerTurn!==s.turn){p.starCheerTurn=s.turn;awardChips(s,i,1);log(s,'君を傑作にしてあげる：声援＋1');}";
if(!engineText.includes(reward)||G.CHAR.mizuchi.vol!==30||G.CHAR.mizuchi.hand!==6)throw Error('Study requires the Dec 10 Mizuchi buff');
const beforeText=engineText.replace("color:'#477bb5',vol:30,hand:6","color:'#477bb5',vol:20,hand:5").replace('自分の各ターン、初めて主役の楽曲を代表作に置いたとき、声援チップ1枚を得る。','').replace(reward,'');
const beforeHash=hash(beforeText);
if(beforeHash!=='28905affa4312f5ddd691f01c4fabca027212806689124cd2cafbb28580e98ed')throw Error('Unbuffed engine is not the verified PR49 engine');
const oldG=new Function(beforeText.replace(/export \{IDOL\};\s*$/,'')+';return IDOL;')();
const counts={benchmark:quick?12:400,screen:quick?10:100,holdout:quick?20:400};
const ids=Object.keys(G.CHAR).filter(id=>id!=='mizuchi');
function contexts(count,seed){let state=seed;const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/2**32);const pick=(pool,n)=>{const a=[...pool],out=[];while(out.length<n)out.push(a.splice(Math.floor(rnd()*a.length),1)[0]);return out;};return Array.from({length:count},()=>{const mates=pick(ids,2),enemy=pick(ids,3);return {mates,enemy,replacement:pick(ids.filter(id=>!mates.includes(id)),1)[0],seed:Math.floor(rnd()*2**32)};});}
const metric=()=>({games:0,wins:0,normalWins:0,specialWins:0,completed:0,granted:0,unfinished:0,firstWins:0,secondWins:0,ownTurns:0,steps:0,stars:[0,0,0],starUsed:0,leaderCheers:0,heavenUses:0,refreshUses:0,supportDraws:0,archiveLostToDiscard:0,successTurns:[],completionTurns:[]});
function add(m,x){for(const k of Object.keys(m)){if(k==='stars')m.stars=m.stars.map((n,j)=>n+x.stars[j]);else if(Array.isArray(m[k]))m[k].push(...x[k]);else m[k]+=x[k];}}
function percentile(a,p){if(!a.length)return null;const b=[...a].sort((a,b)=>a-b);return b[Math.min(b.length-1,Math.floor((b.length-1)*p))];}
function summarize(m){const pct=n=>+(n/m.games*100).toFixed(2),mean=n=>+(n/m.games).toFixed(3);return {...m,successTurns:undefined,completionTurns:undefined,winRate:pct(m.wins),specialRate:pct(m.specialWins),completionRate:pct(m.completed),grantRate:pct(m.granted),firstWinRate:+(m.firstWins/(m.games/2)*100).toFixed(2),secondWinRate:+(m.secondWins/(m.games/2)*100).toFixed(2),meanOwnTurns:mean(m.ownTurns),meanStars:m.stars.map(mean),meanLeaderCheers:mean(m.leaderCheers),heavenUseRate:pct(m.heavenUses),meanRefresh:mean(m.refreshUses),successOwnTurns:{mean:m.successTurns.length?+(m.successTurns.reduce((a,b)=>a+b,0)/m.successTurns.length).toFixed(2):null,median:percentile(m.successTurns,.5),p10:percentile(m.successTurns,.1),p90:percentile(m.successTurns,.9)},completedOwnTurnsMedian:percentile(m.completionTurns,.5)};}
function shortage(p,c){return !c.special&&c.owner===p.star&&G.starCounts(p)[c.n-1]<3;}
function actorChoices(p,c){const n=G.songPeople(p,c),ready=p.ready.flatMap((v,j)=>v?[j]:[]),own=p.team.indexOf(c.owner);const out=[];for(let mask=1;mask<8;mask++){const a=ready.filter(j=>mask&(1<<j));if(a.length===n&&a.includes(own)&&!out.some(x=>x.join()===a.join()))out.push(a);}return out;}
function archivePolicy(s,seat,config,policy){
 const p=s.players[seat],z=s.pending;
 // Only the focused player's choices are overridden. Opponents always use shipped CPU.
 if(z){
  if(z.p!==seat)return G.ai(s);
  if(z.kind==='starSelect')return {type:'choose',value:config.star};
  if(['waresoraSearch','request','akinaDraw','kokoneEventSet','kokoneSet','recover'].includes(z.kind)){
   const cards=z.kind==='waresoraSearch'||z.kind==='request'?z.cards||[]:z.kind==='akinaDraw'?p.deck.slice(0,3):z.kind==='recover'?p.discard:p.hand;
   const available=cards.filter(c=>z.options.includes(c.uid));
   const value=c=>shortage(p,c)?100+c.n*10-p.hand.filter(h=>h.owner===p.star&&h.n===c.n&&h.uid!==c.uid).length*15:c.owner==='mizuchi'?10+c.n:c.owner==='kayo'?8:c.owner==='hana'?7:1;
   available.sort((a,b)=>value(b)-value(a));
   if(available.length)return {type:'choose',value:available[0].uid};
  }
  if(z.kind==='mizuchiBottom'){
   const available=p.hand.filter(c=>z.options.includes(c.uid));
   available.sort((a,b)=>Number(shortage(p,a))-Number(shortage(p,b))||Number(a.owner==='mizuchi')-Number(b.owner==='mizuchi')||b.n-a.n);
   return {type:'choose',value:available[0].uid};
  }
  if(z.kind==='kokoneUse')return {type:'choose',value:shortage(p,p.rehearsal||{})?z.options.find(x=>x!=='skip')||'skip':'skip'};
  return G.ai(s);
 }
 const end=p.hand.find(c=>c.special==='curtain');if(end)return {type:'curtain',card:end.uid};
 const starIndex=p.team.indexOf(p.star),needHand=p.hand.filter(c=>shortage(p,c));
 const ev=(id,extra={})=>({type:'event',id,memory:G.autoPay(p,id),...extra});
 const can=id=>G.eventOK(s,seat,id),ready=p.ready.filter(Boolean).length;
 if(can('mizuchi')&&(!p.ready[starIndex]||needHand.length===0))return ev('mizuchi',{target:p.star});
 if(can('hana')&&!p.ready[starIndex]&&needHand.length)return ev('hana',{actor:starIndex});
 if(can('juliet')&&!p.ready[starIndex]&&needHand.length)return ev('juliet');
 if(can('solo')&&!p.soloSpot&&p.ready[starIndex]&&ready<3&&needHand.some(c=>c.n===3))return ev('solo');
 const plays=[];
 for(const c of p.hand){if(c.special)continue;for(const actors of actorChoices(p,c)){
  if(!G.playOK(s,seat,c,actors,'vol'))continue;
  const star=shortage(p,c),usingStar=actors.includes(starIndex),support=c.owner==='mizuchi'?18:c.owner==='kayo'?14:c.owner==='hana'?12:c.owner==='hakka'?10:c.owner==='juliet'&&c.n>1?8:0;
  let value=star?150+c.n*15:20+support-c.n*4-(usingStar&&p.ready[starIndex]?35:0);
  if(c.owner===p.star&&!star)value=-10;
  if(value<0)continue;
  const fan=policy==='hybrid'&&p.vol>=G.requiredVoltage(p,c)&&(star?c.owner==='mizuchi'&&G.starCounts(p)[c.n-1]>=2:true);
  plays.push({value,action:{type:'play',card:c.uid,actors,mode:fan?'fan':'vol'}});
 }}
 plays.sort((a,b)=>b.value-a.value);
 if(plays.length)return plays[0].action;
 const reserve=can('mizuchi')?0:p.events.some(e=>e.id==='mizuchi'&&!e.used)?5:0;
 if(can('request')&&p.deck.length&&G.paymentCards(p).length>=reserve+2)return ev('request');
 if(can('overcome')&&p.deck.length&&G.paymentCards(p).length>=reserve+3)return ev('overcome');
 if(can('akina')){const fodder=p.hand.filter(c=>!c.special&&c.owner!==p.star);if(fodder.length>=2)return ev('akina',{targets:fodder.map(c=>c.uid)});}
 if(can('duo')&&p.team.includes('kokone')&&!G.hasLeader(p,'kokone')&&needHand.some(c=>c.n>=2))return ev('duo',{target:'kokone'});
 if(!G.supportSealed(s,seat)){
  if(p.chips>=6&&!p.ready[starIndex]&&needHand.length)return {type:'support',effect:'refresh'};
  if(p.chips>=2&&p.deck.length&&(!needHand.length||p.ready[starIndex]||p.chips>=8))return {type:'support',effect:'draw'};
 }
 if(p.service<2&&ready){const actor=p.ready.findIndex((v,j)=>v&&j!==starIndex);return {type:'service',actor:actor>=0?actor:starIndex};}
 // Hybrid may still finish by points; strict never deliberately uses a FAN song.
 return policy==='hybrid'?G.ai(s):{type:'end',skipEndSkill:true};
}
let totalGames=existing?.totalGames||0;
function run({engine=G,team,leader,events,enemy,seed,seat,policy='stock',star='mizuchi',enemyEvents}){
 const opposingEvents=enemyEvents||[enemy[0],'request','lastOrder'];
 const s=seat?engine.create(enemy,enemy[0],team,leader,0,seed,opposingEvents,events):engine.create(team,leader,enemy,enemy[0],0,seed,events,opposingEvents);
 const m=metric(),ownTurns=new Set();let steps=0,completedAt=null;
 while(s.winner===null&&steps++<2200){
  if(s.active===seat)ownTurns.add(s.turn);
  const owner=s.pending?.p??s.active;
  const a=owner===seat&&policy!=='stock'?archivePolicy(s,seat,{star},policy):engine.ai(s);
  const p=s.players[seat],beforeLog=s.log.length;
  if(!s.pending&&owner===seat){if(a.type==='event'&&a.id==='mizuchi')m.heavenUses++;if(a.type==='support'&&a.effect==='refresh')m.refreshUses++;if(a.type==='support'&&a.effect==='draw')m.supportDraws++;if(a.type==='play'&&p.hand.some(c=>c.uid===a.card&&c.owner===p.star))m.starUsed++;}
  try{engine.dispatch(s,engine.validateAction(a));}catch(e){throw Error(JSON.stringify({team,leader,events,enemy,seed,seat,policy,star,step:steps,action:a,pending:s.pending})+' '+e.message);}
  m.leaderCheers+=s.log.slice(beforeLog).filter(t=>t==='君を傑作にしてあげる：声援＋1').length;
  if(engine.starCounts(p).every(n=>n>=3)&&completedAt===null)completedAt=ownTurns.size;
 }
 const p=s.players[seat];m.games=1;m.wins=+(s.winner===seat);m.specialWins=+(s.winner===seat&&s.endReason==='curtain');m.normalWins=m.wins-m.specialWins;m.completed=+(completedAt!==null);m.granted=+p.curtainGranted;m.unfinished=+(s.winner===null);m.firstWins=seat===0?m.wins:0;m.secondWins=seat===1?m.wins:0;m.ownTurns=ownTurns.size;m.steps=steps;m.stars=engine.starCounts(p);m.archiveLostToDiscard=p.discard.filter(c=>c.owner===p.star&&!c.special).length;
 if(m.specialWins)m.successTurns.push(ownTurns.size);if(completedAt!==null)m.completionTurns.push(completedAt);
 if(++totalGames%1000===0)console.error('Completed '+totalGames+' games');
 return m;
}
const baseContexts=contexts(counts.benchmark,0xf0b1d008),benchmark=existing?.benchmark||[];
for(const role of extend?[]:['leader','member']){
 const current=metric(),control=metric(),before=metric();let changedToWin=0,changedToLoss=0;
 for(const c of baseContexts)for(const seat of [0,1]){
  const opts={team:['mizuchi',...c.mates],leader:role==='leader'?'mizuchi':c.mates[0],events:['mizuchi','request','lastOrder'],enemy:c.enemy,seed:c.seed,seat};
  const a=run(opts),b=run({...opts,team:[c.replacement,...c.mates],leader:role==='leader'?c.replacement:c.mates[0],events:[c.replacement,'request','lastOrder']});add(current,a);add(control,b);
  if(role==='leader'){const old=run({...opts,engine:oldG});add(before,old);changedToWin+=+(a.wins&&!old.wins);changedToLoss+=+(!a.wins&&old.wins);}
 }
 const out={role,current:summarize(current),control:summarize(control),difference:+((current.wins-control.wins)/current.games*100).toFixed(2),...(role==='leader'?{before:summarize(before),buffDifference:+((current.wins-before.wins)/current.games*100).toFixed(2),changedToWin,changedToLoss}:{})};benchmark.push(out);console.log(JSON.stringify({benchmark:out}));
}
// Prespecified candidates, not an exhaustive search. All selected events belong to a member or COMMON.
const configs=[
 {id:'waresora',team:['mizuchi','juliet','minerva'],star:'mizuchi',events:['mizuchi','juliet','solo']},
 {id:'kayo-hana',team:['mizuchi','kayo','hana'],star:'mizuchi',events:['mizuchi','hana','solo']},
 {id:'hakka-hana',team:['mizuchi','hakka','hana'],star:'mizuchi',events:['mizuchi','hana','solo']},
 {id:'aya-kayo',team:['mizuchi','aya','kayo'],star:'mizuchi',events:['mizuchi','request','solo']},
 {id:'akina-hana',team:['mizuchi','akina','hana'],star:'mizuchi',events:['mizuchi','akina','hana']},
 {id:'kokone-hana',team:['mizuchi','kokone','hana'],star:'mizuchi',events:['mizuchi','hana','duo']},
 {id:'hana-star',team:['mizuchi','hana','kayo'],star:'hana',events:['mizuchi','solo','request']},
 {id:'kayo-star',team:['mizuchi','kayo','hana'],star:'kayo',events:['mizuchi','hana','solo']}
];
const policies=['stock','hybrid','strict'];
function specialStudy(configList,ctx){const rows=[];for(const config of configList)for(const policy of policies){const m=metric();for(const c of ctx)for(const seat of [0,1])add(m,run({...config,leader:'mizuchi',enemy:c.enemy,seed:c.seed,seat,policy}));const out={id:config.id,policy,...summarize(m)};rows.push(out);console.log(JSON.stringify({special:out}));}return rows;}
const screening=existing?.screening||specialStudy(configs,contexts(counts.screen,0x51a72026));
const top=screening.filter(r=>r.policy==='strict').sort((a,b)=>b.specialWins-a.specialWins||a.id.localeCompare(b.id)).slice(0,2).map(r=>configs.find(c=>c.id===r.id));
const holdout=existing?.holdout||specialStudy(top,contexts(counts.holdout,0x90de2026));
// Follow-up motivated by the strong holdout result: same strict policy before the buff,
// plus four explicitly named opponent builds. These are sensitivity checks, not a meta ranking.
const ablation=[];
for(const config of top){const m=metric();for(const c of contexts(counts.holdout,0x90de2026))for(const seat of [0,1])add(m,run({...config,engine:oldG,leader:'mizuchi',enemy:c.enemy,seed:c.seed,seat,policy:'strict'}));const row={id:config.id,policy:'strict-prebuff',...summarize(m)};ablation.push(row);console.log(JSON.stringify({ablation:row}));}
const opponents=[
 {id:'family-quiz',team:['shion','madoka','hana']},
 {id:'quiz-fan',team:['madoka','natsume','hana']},
 {id:'disruption',team:['fukurou','mimizuku','miyabi']},
 {id:'juliet-counter',team:['juliet','minerva','aya']}
];
const best=top[0],targeted=[];
for(const enemy of opponents){const m=metric();for(const c of contexts(quick?20:200,0x6adc2026))for(const seat of [0,1])add(m,run({...best,leader:'mizuchi',enemy:enemy.team,enemyEvents:enemy.team,seed:c.seed,seat,policy:'strict'}));const row={id:best.id,opponent:enemy.id,opponentTeam:enemy.team,opponentEvents:enemy.team,...summarize(m)};targeted.push(row);console.log(JSON.stringify({targeted:row}));}

const result={engineRevision:revision,engineSHA256:hash(engineText),beforeEngineSHA256:beforeHash,counts,totalGames,benchmark,configs,screening,selectedHoldout:top.map(c=>c.id),holdout,ablation,targeted,conditions:{benchmark:'400 shared random contexts, 2 seats, current vs random replacement, plus exact pre-buff engine for leader; opponents and nonfocused decisions shipped CPU; dedicated event/request/lastOrder',followup:'Same 800 paired strict-policy games per selected build in exact pre-buff engine, plus 400 games per each of 4 fixed opponent builds with their three dedicated events; opponent CPU unchanged',special:'8 prespecified teams x 3 policies x 100 contexts x 2 seats for screening; top 2 strict-special rates retested on 400 NEW contexts x 2 seats x 3 policies',policies:{stock:'Unmodified shipped CPU, including automatic Mizuchi star; intentionally does not follow alternative-star setting.',hybrid:'Configured star, prioritize missing masterpieces, preserve them in choices; allow FAN/normal win fallback.',strict:'Configured star, prioritize missing masterpieces and support VOL plays; own hand-song plays always VOL, no normal point win goal.'},privacy:'Custom policy uses own hand, public state, deck SIZE, and explicitly revealed search/request/akinaDraw candidates only. It never inspects opposing hidden hand/events or unseen deck order.',turns:'Own-turn counts, special-win turns conditioned on special wins only.',limitations:'Heuristic CPU study, not human win rates or optimal decks. Screening rankings may overfit; holdout is independent. Paired seeds are correlated; no binomial significance claim. Strict strategy ignores possible optimal FAN tempo and cannot represent every combo.'}};
const output=new URL(quick?'./mizuchi-balance-smoke.json':'./mizuchi-balance.json',import.meta.url);fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({totalGames,unfinished:[...benchmark.flatMap(r=>[r.current,r.control,...(r.before?[r.before]:[])]),...screening,...holdout,...ablation,...targeted].reduce((n,r)=>n+r.unfinished,0),output:fileURLToPath(output)}));
