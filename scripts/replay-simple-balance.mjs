import fs from 'node:fs';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {IDOL as before} from './fixtures/before-simple-20261211.mjs';
import {IDOL as after} from '../room-server/idol-engine.mjs';
import {run} from './balance-prism-simple.mjs';
let replayed=0;
for(const name of ['simple-final-20261211','simple-final-stress-mizuchi-20261211','simple-final-stress-ageha-20261211','simple-emi-controls-20261211']){
 const d=JSON.parse(fs.readFileSync('scripts/data/'+name+'.json')),rows=gunzipSync(fs.readFileSync('scripts/data/'+d.raw.file)).toString().trim().split('\n').map(JSON.parse);
 for(const group of d.results){const rs=rows.filter(r=>r.focus===group.focus&&r.role===group.role&&r.version===group.version&&(!group.team||r.teams[r.seat].join()===group.team.join()));
  for(const n of [0,1,rs.length-2,rs.length-1]){const {version,...r}=rs[n],ctx={index:r.context,seed:r.seed,scheme:r.scheme,mates:r.teams[r.seat].slice(1),enemy:r.teams[1-r.seat],enemyLeader:r.leaders[1-r.seat]};assert.deepEqual(run(version==='before'?before:after,ctx,r.focus,r.role,r.seat,r.teams[r.seat]),r);replayed++;}
 }
}
console.log(JSON.stringify({replayed,allRecordsIdentical:true}));
