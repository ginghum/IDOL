import collections,gzip,hashlib,json,subprocess
from pathlib import Path
root=Path(__file__).resolve().parent.parent;p=root/'scripts/data/mizuchi-encore-20261212.json';m=json.loads(p.read_text());raw=(p.parent/m['raw']['file']).read_bytes()
assert hashlib.sha256(raw).hexdigest()==m['raw']['sha256']
assert hashlib.sha256((root/'room-server/idol-engine.mjs').read_bytes()).hexdigest()==m['afterSha256']
assert hashlib.sha256(subprocess.check_output(['git','show',m['baselineRevision']+':room-server/idol-engine.mjs'],cwd=root)).hexdigest()==m['beforeSha256']
rows=[json.loads(x) for x in gzip.decompress(raw).splitlines()];assert len(rows)==m['totalGames']==27136
assert all(x['status']=='finished' and not x['error'] for x in rows)
groups=collections.defaultdict(list);seen={}
for x in rows:
 k=(x['suite'],x['variant'],x['role'],x['policy']);groups[k].append(x);key=(*k,x['context'],x['seat']);assert key not in seen;seen[key]=x
 assert x['winType']!='curtain' or x['completed'] and x['curtainUse']==1 and all(n>=3 for n in x['starCounts'])
for r in m['results']:
 rs=groups[r['suite'],r['variant'],r['role'],r['policy']];assert len(rs)==r['games']==r['finished']==(1696 if r['suite']=='random' else 848)
 rate=lambda xs,fn:100*sum(fn(x) for x in xs)/len(xs)
 assert abs(rate(rs,lambda x:x['win'])-r['win'])<1e-9
 for seat,key in [(0,'first'),(1,'second')]:
  sub=[x for x in rs if x['seat']==seat];assert len(sub)==r[key+'Games'];assert abs(rate(sub,lambda x:x['win'])-r[key])<1e-9
 assert abs(rate(rs,lambda x:x['winType']=='curtain')-r['specialSuccess'])<1e-9
 assert abs(rate(rs,lambda x:x['completed'])-r['completion'])<1e-9
 if r['variant']=='after':
  for x in rs:
   b=seen[x['suite'],'before',x['role'],x['policy'],x['context'],x['seat']];assert all(x[k]==b[k] for k in ['teams','leaders','events','seed','scheme'])
   if x['role']=='member':assert all(x[k]==b[k] for k in ['win','winType','ownPoints','enemyPoints','steps','turn'])
print(json.dumps({'verified':len(rows),'status':dict(collections.Counter(x['status'] for x in rows)),'matchedGroups':len(groups),'memberBeforeAfterIdentical':True}))
