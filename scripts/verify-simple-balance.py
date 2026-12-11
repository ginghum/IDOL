import gzip, hashlib, json, math
from collections import defaultdict, Counter
from pathlib import Path

names=['simple-final-20261211','simple-final-stress-mizuchi-20261211','simple-final-stress-ageha-20261211','simple-emi-controls-20261211']
total=0
for name in names:
 p=Path('scripts/data')/(name+'.json');d=json.loads(p.read_text());raw=(p.parent/d['raw']['file']).read_bytes()
 assert hashlib.sha256(raw).hexdigest()==d['raw']['sha256']
 rows=[json.loads(line) for line in gzip.decompress(raw).decode().splitlines()]
 assert len(rows)==d['totalGames'];assert all(r['status']=='finished' for r in rows)
 total+=len(rows)
 for result in d['results']:
  rs=[r for r in rows if all(r[k]==result[k] for k in ['focus','role','version']) and (result['team'] is None or r['teams'][r['seat']]==result['team'])]
  assert len(rs)==result['games'];assert sum(r['seat']==0 for r in rs)==sum(r['seat']==1 for r in rs)
  assert abs(100*sum(r['win'] for r in rs)/len(rs)-result['win'])<1e-9
  grouped=defaultdict(list)
  for r in rs:grouped[r['context']].append(r)
  values=[]
  for pair in grouped.values():
   assert len(pair)==2 and {r['seat'] for r in pair}=={0,1}
   a,b=pair;assert a['seed']==b['seed'];assert a['teams']==list(reversed(b['teams']));assert a['leaders']==list(reversed(b['leaders']));values.append((int(a['win'])+int(b['win']))/2)
  if 'ci' in result:
   n=len(values);mean=sum(values)/n;se=math.sqrt(sum((x-mean)**2 for x in values)/(n-1)/n)
   for k,v in dict(estimate=mean*100,low=(mean-1.96*se)*100,high=(mean+1.96*se)*100,clusters=n).items():assert abs(v-result['ci'][k])<1e-8
   for scheme in ['team','leader-common']:
    ss=[r for r in rs if r['scheme']==scheme];assert abs(100*sum(r['win'] for r in ss)/len(ss)-result['byScheme'][scheme])<1e-9
 print(f'{name}: {len(rows):,} verified')
print(json.dumps(dict(totalGames=total,errors=0,limits=0,allAggregatesVerified=True)))
