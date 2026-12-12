import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {IDOL as after} from '../room-server/idol-engine.mjs';
import {fixtures} from './balance-ageha.mjs';
import {run} from './balance-prism-simple.mjs';
const args=Object.fromEntries(process.argv.slice(2).map(x=>x.replace(/^--/,'').split('=')));
if(!args.before)throw Error('Supply --before=/absolute/path/baseline.mjs extracted from the recorded baseline revision');
const baseline=path.resolve(args.before),{IDOL:before}=await import(pathToFileURL(baseline));
const count=Number(args.contexts||8),seed=Number(args.seed||3121201),output=args.output||'scripts/data/kagami-vol-20261212';
const targets=(args.targets||'kagami').split(','),rows=[];
for(const focus of targets){const cases=fixtures({focus,perOpponent:count,seed});for(const [version,G] of [['before',before],['after',after]])for(const role of ['leader','member'])for(const context of cases)for(const seat of [0,1])rows.push({version,...run(G,context,focus,role,seat)});}
const rate=rs=>100*rs.filter(r=>r.win).length/rs.length;
const results=[];
for(const focus of targets)for(const version of ['before','after'])for(const role of ['leader','member']){const rs=rows.filter(r=>r.focus===focus&&r.version===version&&r.role===role),ok=rs.filter(r=>r.status==='finished');results.push({focus,version,role,games:rs.length,finished:ok.length,win:rate(ok),first:rate(ok.filter(r=>r.seat===0)),second:rate(ok.filter(r=>r.seat===1))});}
const hash=x=>createHash('sha256').update(x).digest('hex'),raw=gzipSync(rows.map(r=>JSON.stringify(r)).join('\n')+'\n',{level:9});
fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output+'.jsonl.gz',raw);
const meta={baselineRevision:args.revision||null,contextsPerOpponent:count,seed,targets,description:'53 enemy leaders, matched team/event/seed contexts, both seats; CPU heuristics change with rules',beforeSha256:hash(fs.readFileSync(baseline)),afterSha256:hash(fs.readFileSync(new URL('../room-server/idol-engine.mjs',import.meta.url))),totalGames:rows.length,status:rows.reduce((m,r)=>(m[r.status]=(m[r.status]||0)+1,m),{}),raw:{file:path.basename(output)+'.jsonl.gz',sha256:hash(raw)},results};
fs.writeFileSync(output+'.json',JSON.stringify(meta,null,2)+'\n');console.log(JSON.stringify(meta,null,2));
if(rows.some(r=>r.status!=='finished'))process.exitCode=1;
