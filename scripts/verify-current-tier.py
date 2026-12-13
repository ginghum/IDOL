"""Independently recompute current Tier statistics from the compact game records."""
from pathlib import Path
import json,gzip,hashlib,statistics,math,sys
prefix=Path(sys.argv[1] if len(sys.argv)>1 else 'scripts/data/tier-current-20261213')
m=json.loads(prefix.with_suffix('.json').read_text());raw=prefix.with_suffix('.jsonl.gz').read_bytes()
assert hashlib.sha256(raw).hexdigest()==m['raw']['sha256']
assert hashlib.sha256(Path('room-server/idol-engine.mjs').read_bytes()).hexdigest()==m['engineSha256']
assert hashlib.sha256(Path('scripts/tier-current.mjs').read_bytes()).hexdigest()==m['runnerSha256']
rows=[json.loads(s) for s in gzip.decompress(raw).decode().splitlines()]
assert len(rows)==m['totalGames']==len(m['ids'])*2*m['contextsPerRole']*4
assert len(set(tuple(r[:5]) for r in rows))==len(rows)
assert sum(r[5]==0 for r in rows)==m['finished'];assert sum(r[5]==1 for r in rows)==m['errors'];assert sum(r[5]==2 for r in rows)==m['limits']
for leader in m['ids']:
 cs=[c for c in m['contexts'] if c['enemy'][0]==leader];assert len(cs)==m['perOpponentLeader']
 assert sum(c['scheme']=='team' for c in cs)==sum(c['scheme']=='leader-common' for c in cs)
for e in m['results']:
 index=m['ids'].index(e['id']);role=0 if e['role']=='leader' else 1
 rs=[r for r in rows if r[0]==index and r[1]==role];vs=[[r for r in rs if r[3]==v] for v in [0,1]]
 for key,xs in zip(['target','control'],vs):
  ok=[r for r in xs if r[5]==0];x=e[key];assert x['games']==len(xs) and x['finished']==len(ok)
  wins=sum(r[6]==r[4] for r in ok);assert x['wins']==wins and abs(x['rate']-100*wins/len(ok))<1e-10
  for seat in [0,1]:
   side=[r for r in ok if r[4]==seat];w=sum(r[6]==seat for r in side);n=len(side);s=x['sides'][seat]
   assert s['games']==n and s['wins']==w and abs(s['rate']-100*w/n)<1e-10
   p=w/n;z=1.96;a=1+z*z/n;c=(p+z*z/(2*n))/a;d=z*math.sqrt(p*(1-p)/n+z*z/(4*n*n))/a
   assert all(abs(got-want)<1e-10 for got,want in zip(s['ci'],[100*(c-d),100*(c+d)]))
  for special in ['curtain','future']:assert x['specialWins'][special]==sum(r[6]==r[4] and r[11]==special for r in ok)
 d={tuple(r[2:5]):r for r in rs};clusters=[];deltas=[]
 for context in range(m['contextsPerRole']):
  vals=[[d[(context,v,s)] for s in [0,1]] for v in [0,1]]
  if all(r[5]==0 for r in vals[0]):clusters.append(sum(r[6]==r[4] for r in vals[0])/2)
  if all(r[5]==0 for x in vals for r in x):deltas.append((sum(r[6]==r[4] for r in vals[0])-sum(r[6]==r[4] for r in vals[1]))/2)
 for key,values in [('ci',clusters),('delta',deltas)]:
  mean=statistics.mean(values)*100;se=statistics.stdev(values)/math.sqrt(len(values))*100
  for k,w in [('estimate',mean),('low',mean-1.96*se),('high',mean+1.96*se)]:assert abs(e[key][k]-w)<1e-9
 rate=e['target']['rate'];tier='S' if rate>60 else 'A' if rate>55 else 'B' if rate>=45 else 'C' if rate>=40 else 'D';assert e['tier']==tier
print(json.dumps({'verifiedGames':len(rows),'roles':len(m['results']),'finished':m['finished'],'errors':m['errors'],'limits':m['limits'],'checks':'hashes/counts/roles/seats/CI/Tiers/special wins/opponent balance'},ensure_ascii=False))
