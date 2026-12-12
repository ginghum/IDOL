import {balanceCreate} from './lib/balance-events.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {IDOL as before} from './fixtures/before-simple-20261211.mjs';
import {IDOL as after} from '../room-server/idol-engine.mjs';
import {fixtures} from './balance-ageha.mjs';
import {eventList,interval} from './balance-all.mjs';
export const TARGETS=['mizuchi',...Object.keys(after.PRISM)];
export function run(G,ctx,focus,role,seat,team=null){
 const own=team||[focus,...ctx.mates],leader=role==='leader'?focus:own[1],teams=seat?[ctx.enemy,own]:[own,ctx.enemy],leaders=seat?[ctx.enemyLeader,leader]:[leader,ctx.enemyLeader],events=teams.map((t,i)=>eventList(t,leaders[i],ctx.scheme));
 const s=balanceCreate(G,teams[0],leaders[0],teams[1],leaders[1],0,ctx.seed,...events);
 let steps=0,error=null,futures=0,curtains=0,choices=0;const uses={};
 try{while(s.winner===null&&steps<2200){const a=G.ai(s),i=s.pending?.p??s.active;if(i===seat){futures+=+(a.type==='future');curtains+=+(a.type==='curtain');choices+=+(a.type==='choose');if(a.type==='event')uses[a.id]=(uses[a.id]||0)+1;}G.dispatch(s,a);steps++;}}catch(e){error={message:e.message,pending:s.pending};}
 return {context:ctx.index,seed:ctx.seed,scheme:ctx.scheme,focus,role,seat,teams,leaders,events,status:error?'error':s.winner===null?'limit':'finished',win:s.winner===seat,score:G.score(s.players[seat]),enemyScore:G.score(s.players[1-seat]),turns:s.turn,steps,futures,curtains,choices,uses,error};
}
function summarize(rows){const ok=rows.filter(r=>r.status==='finished'),rate=rs=>rs.length?100*rs.filter(r=>r.win).length/rs.length:null,pairs=[];for(let j=0;j<rows.length;j+=2)if(rows.slice(j,j+2).every(r=>r.status==='finished'))pairs.push((+rows[j].win + +rows[j+1].win)/2);return {games:rows.length,finished:ok.length,errors:rows.filter(r=>r.status==='error').length,limits:rows.filter(r=>r.status==='limit').length,win:rate(ok),first:rate(ok.filter(r=>r.seat===0)),second:rate(ok.filter(r=>r.seat===1)),ci:interval(pairs),meanTurns:ok.reduce((a,r)=>a+r.turns,0)/ok.length,futures:ok.reduce((a,r)=>a+r.futures,0),curtains:ok.reduce((a,r)=>a+r.curtains,0),meanChoices:ok.reduce((a,r)=>a+r.choices,0)/ok.length,byScheme:Object.fromEntries(['team','leader-common'].map(s=>[s,rate(ok.filter(r=>r.scheme===s))]))};}
export function collect({count=4,seed=312901,targets=TARGETS,roles=['leader','member'],versions=['after'],teams=null,output='scripts/data/simple-pilot-20261211'}={}){
 const rows=[],results=[];
 for(const focus of targets){const cases=fixtures({focus,perOpponent:count,seed});for(const version of versions)for(const role of roles)for(const team of teams||[null]){const G=version==='before'?before:after,rs=cases.flatMap(ctx=>[0,1].map(seat=>run(G,ctx,focus,role,seat,team))),result={focus,version,role,team,...summarize(rs)};rows.push(...rs.map(r=>({version,...r})));results.push(result);console.log(JSON.stringify(result));}}
 fs.mkdirSync(path.dirname(output),{recursive:true});const raw=gzipSync(rows.map(r=>JSON.stringify(r)).join('\n')+'\n',{level:9}),hash=x=>createHash('sha256').update(x).digest('hex'),meta={revision:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),options:{count,seed,targets,roles,versions,teams},engineSha256:hash(fs.readFileSync(new URL('../room-server/idol-engine.mjs',import.meta.url))),totalGames:rows.length,status:rows.reduce((m,r)=>(m[r.status]=(m[r.status]||0)+1,m),{}),raw:{file:path.basename(output)+'.jsonl.gz',sha256:hash(raw)},results};fs.writeFileSync(output+'.jsonl.gz',raw);fs.writeFileSync(output+'.json',JSON.stringify(meta,null,2)+'\n');return meta;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const a=Object.fromEntries(process.argv.slice(2).map(s=>s.replace(/^--/,'').split('=')));collect({count:Number(a.contexts||4),seed:Number(a.seed||312901),targets:a.targets?a.targets.split(','):TARGETS,roles:(a.roles||'leader,member').split(','),versions:(a.versions||'after').split(','),teams:a.teams?a.teams.split(';').map(s=>s.split(',')):null,output:a.output||'scripts/data/simple-pilot-20261211'});}
