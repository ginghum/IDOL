import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {IDOL as after} from '../room-server/idol-engine.mjs';
import {fixtures} from './balance-ageha.mjs';
import {run} from './balance-prism-simple.mjs';
const a=Object.fromEntries(process.argv.slice(2).map(x=>x.replace(/^--/,'').split('=')));
const baseline=path.resolve(a.before),{IDOL:before}=await import(pathToFileURL(baseline));
const pairs={mimino:'shion',hotaru:'machi',hataori:'kayo',nanaho:'homura',maimai:'hakka',queen:'hana',dragon:'rai',ichiru:'shio',iehime:'haru',sickle:'natsume',ageha:'mizuchi'};
const hash=x=>createHash('sha256').update(x).digest('hex'),engineHash=hash(fs.readFileSync(new URL('../room-server/idol-engine.mjs',import.meta.url)));
const contexts=Number(a.contexts||8),seed=Number(a.seed||3121224),output=a.output||'scripts/data/prism-counterparts-20261212',rows=[],results=[];
const targets=(a.targets||Object.keys(pairs).join(',')).split(',');
const rate=rs=>100*rs.filter(x=>x.win).length/rs.length;
for(const focus of targets){const original=pairs[focus],cases=fixtures({focus,perOpponent:contexts,seed}).map(c=>({...c,mates:c.mates.map((id,j)=>id!==original?id:Object.keys(after.CHAR).find(x=>![focus,original,...c.mates].includes(x)))}));
 for(const variant of ['before','after','original'])for(const role of ['leader','member']){
  const G=variant==='before'?before:after,rs=cases.flatMap(ctx=>[0,1].map(seat=>({variant,original,...run(G,ctx,variant==='original'?original:focus,role,seat,variant==='original'?[original,...ctx.mates]:null),focus})));
  rows.push(...rs);const ok=rs.filter(r=>r.status==='finished'),r={focus,original,variant,role,games:rs.length,finished:ok.length,firstGames:ok.filter(x=>x.seat===0).length,secondGames:ok.filter(x=>x.seat===1).length,win:rate(ok),first:rate(ok.filter(x=>x.seat===0)),second:rate(ok.filter(x=>x.seat===1)),futureWins:ok.filter(x=>x.futures&&x.win).length,errors:rs.filter(x=>x.status==='error').length,limits:rs.filter(x=>x.status==='limit').length};results.push(r);console.log(JSON.stringify(r));
 }
}
const raw=gzipSync(rows.map(r=>JSON.stringify(r)).join('\n')+'\n',{level:9});fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output+'.jsonl.gz',raw);
const meta={baselineRevision:a.revision||'bb86f6aea3e6332b3ced6dd5c13fb7a61df109b6',beforeSha256:hash(fs.readFileSync(baseline)),afterSha256:engineHash,contextsPerOpponent:contexts,seed,pairs,targets,totalGames:rows.length,status:rows.reduce((m,r)=>(m[r.status]=(m[r.status]||0)+1,m),{}),raw:{file:path.basename(output)+'.jsonl.gz',sha256:hash(raw)},results};fs.writeFileSync(output+'.json',JSON.stringify(meta,null,2)+'\n');if(rows.some(r=>r.status!=='finished'))process.exitCode=1;
