import fs from 'node:fs';
import path from 'node:path';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {IDOL as G} from '../room-server/idol-engine.mjs';
import {fixtures} from './balance-ageha.mjs';
import {eventList} from './balance-all.mjs';
const globalGame=G;
const source=fs.readFileSync(new URL('../room-server/idol-engine.mjs',import.meta.url),'utf8');
const engine=source.match(/const IDOL = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0];
const marker="const ending=p.hand.find(c=>c.special==='curtain');";
if(engine.split(marker).length!==2)throw Error('Expected one Curtain AI branch');
const currentEngine=engine;
const encoreEngine=engine.replace("if(c.owner===p.star&&hasLeader(p,'mizuchi')&&a.mode==='vol')s.roleSong.vol=10;",'')
 .replace("if(!extraOnly&&role.draw)s.queue.push({kind:'draw',p:i});","if(!extraOnly&&role.draw)s.queue.push({kind:'draw',p:i});if(!extraOnly&&!c.special&&c.owner===p.star&&hasLeader(p,'mizuchi')&&a.mode==='vol'&&p.mizuchiEncoreTurn!==s.turn){p.mizuchiEncoreTurn=s.turn;s.queue.push({kind:'mizuchiEncore',p:i});}")
 .replace("if(e.kind==='prism'){prismEffect(s,e);continue;}","if(e.kind==='mizuchiEncore'){cardReady(s,e.p,[p.team.indexOf(p.star)]);continue;}if(e.kind==='prism'){prismEffect(s,e);continue;}");
if(encoreEngine===engine||!encoreEngine.includes("kind:'mizuchiEncore'"))throw Error('Missing experiment anchors');
const ensembleEngine=encoreEngine.replace("s.queue.push({kind:'mizuchiEncore',p:i});","s.queue.push({kind:'mizuchiEncore',p:i,actors:actorsUsed});").replace("cardReady(s,e.p,[p.team.indexOf(p.star)]);continue;","cardReady(s,e.p,e.actors);continue;");
export const ensemble=new Function(ensembleEngine+';return IDOL')();
const ensemblePoints=new Function(ensembleEngine.replace(marker,'const ending=null;')+';return IDOL')();
const drawEngine=encoreEngine.replace("cardReady(s,e.p,[p.team.indexOf(p.star)]);continue;","cardReady(s,e.p,[p.team.indexOf(p.star)]);draw(s,e.p);continue;");
const draw3Engine=encoreEngine.replace("s.queue.push({kind:'mizuchiEncore',p:i});","s.queue.push({kind:'mizuchiEncore',p:i,n:c.n});").replace("cardReady(s,e.p,[p.team.indexOf(p.star)]);continue;","cardReady(s,e.p,[p.team.indexOf(p.star)]);if(e.n===3)draw(s,e.p);continue;");
export const encoreDraw3=new Function(draw3Engine+';return IDOL')();
const draw3Points=new Function(draw3Engine.replace(marker,'const ending=null;')+';return IDOL')();
export const encoreDraw=new Function(drawEngine+';return IDOL')();
const drawPoints=new Function(drawEngine.replace(marker,'const ending=null;')+';return IDOL')();
export const proposal=new Function(encoreEngine+';return IDOL')();
const proposalPoints=new Function(encoreEngine.replace(marker,'const ending=null;')+';return IDOL')();
// Only the study player's choice policy changes. Dispatch and the opponent always use current live rules/CPU.
const pointsCPU=new Function(engine.replace(marker,'const ending=null;')+';return IDOL')();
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
export function run(ctx,seat,role,policy,variant='live'){
 const G=variant==='encoreDraw3'?encoreDraw3:variant==='encoreDraw'?encoreDraw:variant==='ensemble'?ensemble:variant==='encore'?proposal:globalGame;
 const own=['mizuchi',...ctx.mates],lead=role==='leader'?'mizuchi':own[1],teams=seat?[ctx.enemy,own]:[own,ctx.enemy],leaders=seat?[ctx.enemyLeader,lead]:[lead,ctx.enemyLeader],events=teams.map((t,i)=>eventList(t,leaders[i],ctx.scheme));
 const s=G.create(teams[0],leaders[0],teams[1],leaders[1],0,ctx.seed,...events);let steps=0,error=null,curtainUse=0,firstCompleted=null,starVol=0,starFan=0;const actions={};
 try{while(s.winner===null&&steps<2200){const i=s.pending?.p??s.active,p=s.players[i],a=decision(s,policy,seat,G,variant==='encoreDraw3'?draw3Points:variant==='encoreDraw'?drawPoints:variant==='ensemble'?ensemblePoints:variant==='encore'?proposalPoints:pointsCPU);if(i===seat){actions[a.type]=(actions[a.type]||0)+1;const c=a.type==='play'?p.hand.find(c=>c.uid===a.card):null;if(c?.owner===p.star){if(a.mode==='vol')starVol++;else starFan++;}if(a.type==='curtain')curtainUse++;}G.dispatch(s,a);steps++;if(firstCompleted===null&&s.players[seat].curtainGranted)firstCompleted=s.turn;}}catch(e){error={message:e.message,pending:s.pending};}
 const p=s.players[seat],win=s.winner===seat;
 return {variant,context:ctx.index,seed:ctx.seed,scheme:ctx.scheme,seat,role,policy,teams,leaders,events,status:error?'error':s.winner===null?'limit':'finished',error,win,winType:win?s.endReason==='curtain'?'curtain':G.score(p)>=20?'points':'other':null,curtainUse,completed:!!p.curtainGranted,firstCompleted,star:p.star,starCounts:G.starCounts(p),ownPoints:G.score(p),enemyPoints:G.score(s.players[1-seat]),turn:s.turn,steps,starVol,starFan,actions};
}
if(process.argv[1]&&import.meta.url===new URL('file://'+path.resolve(process.argv[1])).href){
 const args=Object.fromEntries(process.argv.slice(2).map(x=>x.replace(/^--/,'').split('='))),count=Number(args.contexts||16),seed=Number(args.seed||3121261),out=args.output||'scripts/data/mizuchi-routes-20261212';
 const cs=fixtures({focus:'mizuchi',perOpponent:count,seed}),rows=[],results=[];
 for(const variant of (args.variants||'live,encore,ensemble,encoreDraw,encoreDraw3').split(','))for(const role of ['leader','member'])for(const policy of role==='leader'?['live','points','special','hybrid']:['live']){const rs=cs.flatMap(ctx=>[0,1].map(seat=>run(ctx,seat,role,policy,variant)));rows.push(...rs);const rate=(xs,fn)=>100*xs.filter(fn).length/xs.length,ok=rs.filter(r=>r.status==='finished'),wins=ok.filter(r=>r.win),r={variant,role,policy,games:rs.length,finished:ok.length,win:rate(ok,r=>r.win),first:rate(ok.filter(r=>r.seat===0),r=>r.win),second:rate(ok.filter(r=>r.seat===1),r=>r.win),specialSuccess:rate(ok,r=>r.winType==='curtain'),specialShareOfWins:rate(wins,r=>r.winType==='curtain'),pointSuccess:rate(ok,r=>r.winType==='points'),otherSuccess:rate(ok,r=>r.winType==='other'),completion:rate(ok,r=>r.completed),completedGames:ok.filter(r=>r.completed).length,curtainWins:ok.filter(r=>r.winType==='curtain').length,pointWins:ok.filter(r=>r.winType==='points').length,errors:rs.filter(r=>r.status==='error').length,limits:rs.filter(r=>r.status==='limit').length,meanStarVol:ok.reduce((n,r)=>n+r.starVol,0)/ok.length,meanStarFan:ok.reduce((n,r)=>n+r.starFan,0)/ok.length,meanStarCounts:[0,1,2].map(j=>ok.reduce((n,r)=>n+r.starCounts[j],0)/ok.length)};results.push(r);console.log(JSON.stringify(r));}
 const hash=b=>createHash('sha256').update(b).digest('hex'),raw=gzipSync(rows.map(r=>JSON.stringify(r)).join('\n')+'\n',{level:9});fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out+'.jsonl.gz',raw);fs.writeFileSync(out+'.json',JSON.stringify({revision:'40255efbde23f5e68401b23490aff8d519d99750',engineSha256:hash(Buffer.from(source)),policySha256:hash(fs.readFileSync(new URL(import.meta.url))),contextsPerOpponent:count,seed,totalGames:rows.length,status:rows.reduce((m,r)=>(m[r.status]=(m[r.status]||0)+1,m),{}),raw:{file:path.basename(out)+'.jsonl.gz',sha256:hash(raw)},results},null,2)+'\n');if(rows.some(r=>r.status!=='finished'))process.exitCode=1;
}
