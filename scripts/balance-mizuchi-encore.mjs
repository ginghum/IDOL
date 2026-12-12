import {balanceCreate} from './lib/balance-events.mjs';
import fs from 'node:fs';import path from 'node:path';import {gzipSync} from 'node:zlib';import {createHash} from 'node:crypto';
import {IDOL as after} from '../room-server/idol-engine.mjs';import {fixtures} from './balance-ageha.mjs';import {eventList} from './balance-all.mjs';
const args=Object.fromEntries(process.argv.slice(2).map(x=>x.replace(/^--/,'').split('=')));
if(!args.before)throw Error('Supply --before=/absolute/path/baseline.mjs extracted from revision 40255ef');
const source=fs.readFileSync(path.resolve(args.before),'utf8'),afterSource=fs.readFileSync(new URL('../room-server/idol-engine.mjs',import.meta.url),'utf8'),extract=x=>x.match(/const IDOL = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0],factory=x=>new Function(x+';return IDOL')(),engine=extract(source),marker="const ending=p.hand.find(c=>c.special==='curtain');";
const before=factory(engine),G=after,pointsCPU=factory(engine.replace(marker,'const ending=null;')),afterPoints=factory(extract(afterSource).replace(marker,'const ending=null;'));
export function decision(s,policy,seat,game=G,pointPolicy=pointsCPU){
 const G=game;
 const i=s.pending?.p??s.active;if(i!==seat||policy==='live')return G.ai(s);
 const p=s.players[i],base=(policy==='points'?pointPolicy:G).ai(s);
 if(s.pending)return base;
 if(policy==='points')return base;
 if(base.type==='curtain'||base.type==='future')return base;
 if(['event','buy','ticket'].includes(base.type))return base;
 const count=G.starCounts(p),sum=count.reduce((a,b)=>a+b,0),starSongs=p.hand.filter(c=>!c.special&&c.owner===p.star&&count[c.n-1]<3).map(c=>({c,actors:G.actors(p,c)})).filter(x=>x.actors&&G.playOK(s,i,x.c,x.actors,'vol'));
 starSongs.sort((a,b)=>b.c.n-a.c.n);
 const rush=policy==='special'||policy==='hybrid'&&sum>=6&&G.score(p)<14;
 if(rush&&starSongs.length){const x=starSongs[0];return {type:'play',card:x.c.uid,actors:x.actors,mode:'vol'};}
 if(policy==='special'&&base.type==='play'&&base.mode==='fan')return {...base,mode:'vol',boost:false,pick:false,debuff:false,modify:false};
 if(policy==='hybrid'&&base.type==='play'&&base.mode==='fan'){
  const c=p.hand.find(c=>c.uid===base.card),aa=c&&G.actors(p,c);if(c&&G.score(p)+G.estimate(s,i,G.fanCount(p,c))>=20)return base;
  const candidate=starSongs.filter(x=>G.playOK(s,i,x.c,x.actors,'fan')).sort((a,b)=>G.estimate(s,i,G.fanCount(p,b.c))/b.c.n-G.estimate(s,i,G.fanCount(p,a.c))/a.c.n)[0];
  if(candidate&&c&&aa&&G.estimate(s,i,G.fanCount(p,c))/c.n<=G.estimate(s,i,G.fanCount(p,candidate.c))/candidate.c.n+.5)return {type:'play',card:candidate.c.uid,actors:candidate.actors,mode:'fan'};
 }
 return base;
}
export function run(ctx,seat,role,policy,variant='after'){
 const G=variant==='after'?after:before;
 const own=['mizuchi',...ctx.mates],lead=role==='leader'?'mizuchi':own[1],teams=seat?[ctx.enemy,own]:[own,ctx.enemy],leaders=seat?[ctx.enemyLeader,lead]:[lead,ctx.enemyLeader],events=teams.map((t,i)=>eventList(t,leaders[i],ctx.scheme));
 const s=balanceCreate(G,teams[0],leaders[0],teams[1],leaders[1],0,ctx.seed,...events);let steps=0,error=null,curtainUse=0,firstCompleted=null,starVol=0,starFan=0;const actions={};
 try{while(s.winner===null&&steps<2200){const i=s.pending?.p??s.active,p=s.players[i],a=decision(s,policy,seat,G,variant==='after'?afterPoints:pointsCPU);if(i===seat){actions[a.type]=(actions[a.type]||0)+1;const c=a.type==='play'?p.hand.find(c=>c.uid===a.card):null;if(c?.owner===p.star){if(a.mode==='vol')starVol++;else starFan++;}if(a.type==='curtain')curtainUse++;}G.dispatch(s,a);steps++;if(firstCompleted===null&&s.players[seat].curtainGranted)firstCompleted=s.turn;}}catch(e){error={message:e.message,pending:s.pending};}
 const p=s.players[seat],win=s.winner===seat;
 return {variant,context:ctx.index,seed:ctx.seed,scheme:ctx.scheme,seat,role,policy,teams,leaders,events,status:error?'error':s.winner===null?'limit':'finished',error,win,winType:win?s.endReason==='curtain'?'curtain':G.score(p)>=20?'points':'other':null,curtainUse,completed:!!p.curtainGranted,firstCompleted,star:p.star,starCounts:G.starCounts(p),ownPoints:G.score(p),enemyPoints:G.score(s.players[1-seat]),turn:s.turn,steps,starVol,starFan,actions};
}

const rows=[],results=[],count=Number(args.contexts||16),seed=Number(args.seed||3121271),fixedSeed=Number(args.fixedSeed||3121272),output=args.output||'scripts/data/mizuchi-encore-20261212';
const cases=fixtures({focus:'mizuchi',perOpponent:count,seed}),fixed=fixtures({focus:'mizuchi',perOpponent:8,seed:fixedSeed});
const suites=[{name:'random',cases,roles:['leader','member'],policies:['live','points','special','hybrid']},...[['hana','kayo'],['emi','kazuna'],['juliet','minerva']].map(mates=>({name:mates.join('+'),cases:fixed.map(x=>({...x,mates})),roles:['leader'],policies:['points','special']}))];
const rate=(xs,fn)=>100*xs.filter(fn).length/xs.length;
for(const suite of suites)for(const variant of ['before','after'])for(const role of suite.roles)for(const policy of role==='member'?['live']:suite.policies){const rs=suite.cases.flatMap(ctx=>[0,1].map(seat=>({suite:suite.name,...run(ctx,seat,role,policy,variant)})));rows.push(...rs);const ok=rs.filter(r=>r.status==='finished'),wins=ok.filter(r=>r.win),r={suite:suite.name,variant,role,policy,games:rs.length,finished:ok.length,firstGames:ok.filter(x=>x.seat===0).length,secondGames:ok.filter(x=>x.seat===1).length,win:rate(ok,x=>x.win),first:rate(ok.filter(x=>x.seat===0),x=>x.win),second:rate(ok.filter(x=>x.seat===1),x=>x.win),specialSuccess:rate(ok,x=>x.winType==='curtain'),specialShareOfWins:rate(wins,x=>x.winType==='curtain'),completion:rate(ok,x=>x.completed),curtainWins:ok.filter(x=>x.winType==='curtain').length,pointWins:ok.filter(x=>x.winType==='points').length,errors:rs.filter(x=>x.status==='error').length,limits:rs.filter(x=>x.status==='limit').length};results.push(r);console.log(JSON.stringify(r));}
const hash=x=>createHash('sha256').update(x).digest('hex'),raw=gzipSync(rows.map(r=>JSON.stringify(r)).join('\n')+'\n',{level:9});fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output+'.jsonl.gz',raw);fs.writeFileSync(output+'.json',JSON.stringify({baselineRevision:'40255efbde23f5e68401b23490aff8d519d99750',beforeSha256:hash(source),afterSha256:hash(afterSource),seed,fixedSeed,contextsPerOpponent:count,totalGames:rows.length,status:rows.reduce((m,r)=>(m[r.status]=(m[r.status]||0)+1,m),{}),raw:{file:path.basename(output)+'.jsonl.gz',sha256:hash(raw)},results},null,2)+'\n');if(rows.some(r=>r.status!=='finished'))process.exitCode=1;
