import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {ALL_IDS,contexts,setupContext,eventList,interval,simulate,collect,CSV_HEADER} from '../scripts/balance-all.mjs';
const ids=['shion','madoka','urumi','kayo'];
assert.equal(ALL_IDS.length,43);
const ctx=contexts(4,123,ids);assert.deepEqual(ctx,contexts(4,123,ids));
for(const c of ctx)for(const id of ids)for(const role of ['leader','member']){
 const s=setupContext(c,id,role);
 assert.equal(s.team[0],id);assert(!s.control.includes(id));assert.equal(new Set(s.team).size,3);assert.equal(new Set(s.control).size,3);assert.deepEqual(s.team.slice(1),s.control.slice(1));assert.deepEqual(s.enemy,c.enemy);
 if(role==='member')assert.equal(s.leader,s.controlLeader);else assert.equal(s.leader,id);
}
assert.deepEqual(interval([0,1]),{estimate:50,low:-48,high:148,clusters:2});
assert.deepEqual(interval([.5,.5]),{estimate:50,low:50,high:50,clusters:2});
const teams=[['shion','madoka','urumi'],['kayo','hana','natsume']],leaders=['urumi','kayo'];
const config={teams,leaders,events:teams.map((t,i)=>eventList(t,leaders[i],'team')),seed:81};
const r=simulate(config);assert.equal(r.status,'finished');assert.deepEqual(simulate(config),r);assert.equal(simulate(config,0).status,'limit');assert(r.players.every(p=>p.volSongs+p.fanSongs>0));
const directory=fs.mkdtempSync(path.join(os.tmpdir(),'idol-balance-'));
try{
 const summary=await collect({count:2,leagueSeeds:2,ids,output:path.join(directory,'smoke'),seed:17});
 assert.equal(summary.totalGames,88);assert.equal(summary.status.finished,88);assert.equal(summary.roleSummaries.length,8);assert.equal(summary.league.length,6);assert.equal(summary.targetFinished,32);
 for(const e of summary.roleSummaries){assert.equal(e.target.games,4);assert.equal(e.control.games,4);assert.equal(e.target.firstGames,2);assert.equal(e.target.secondGames,2);assert.equal(e.winClusterCI.clusters,2);assert.equal(e.pairedDifferenceCI.clusters,2);assert.equal(e.schemes.team.target.games,2);assert.equal(e.schemes['leader-common'].target.games,2);assert(Math.abs(e.pairedDifferenceCI.estimate-(e.target.winRate-e.control.winRate))<.001);}
 let rows=0;for(const f of summary.rawFiles){const bytes=fs.readFileSync(path.join(directory,f.file));assert.equal(createHash('sha256').update(bytes).digest('hex'),f.sha256);const text=gunzipSync(bytes).toString();assert.equal(text.split('\n')[0],CSV_HEADER.join(','));assert.equal(text.trimEnd().split('\n').length-1,f.games);rows+=f.games;}
 assert.equal(rows,88);assert.equal(fs.existsSync(path.join(directory,'smoke.progress.json')),false);
}catch(error){throw error;}finally{fs.rmSync(directory,{recursive:true,force:true});}
console.log('Balance collector: deterministic contexts, replacement controls, paired seats, clustered intervals, status accounting and gzip raw-data integrity passed.');
