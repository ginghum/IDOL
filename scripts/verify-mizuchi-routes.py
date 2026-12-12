import collections,gzip,hashlib,json
from pathlib import Path
root=Path(__file__).resolve().parent.parent
p=root/'scripts/data/mizuchi-routes-20261212.json';m=json.loads(p.read_text());raw=(p.parent/m['raw']['file']).read_bytes()
assert hashlib.sha256(raw).hexdigest()==m['raw']['sha256']
assert hashlib.sha256((root/'room-server/idol-engine.mjs').read_bytes()).hexdigest()==m['engineSha256']
assert hashlib.sha256((root/'scripts/study-mizuchi-routes.mjs').read_bytes()).hexdigest()==m['policySha256']
rows=[json.loads(x) for x in gzip.decompress(raw).splitlines()];assert len(rows)==m['totalGames'];assert all(x['status']=='finished' and not x['error'] for x in rows)
rs=collections.defaultdict(list);seen={}
for x in rows:
 k=(x['variant'],x['role'],x['policy']);rs[k].append(x);key=(*k,x['context'],x['seat']);assert key not in seen;seen[key]=x
 assert not x['curtainUse'] or x['winType']=='curtain'
 assert not x['completed'] or all(n>=3 for n in x['starCounts'])
 assert x['winType']!='curtain' or x['completed'] and x['curtainUse']==1
for r in m['results']:
 xs=rs[r['variant'],r['role'],r['policy']];assert len(xs)==r['games']==r['finished']==53*m['contextsPerOpponent']*2
 f=lambda ys,fn:100*sum(fn(y) for y in ys)/len(ys)
 assert abs(f(xs,lambda x:x['win'])-r['win'])<1e-9
 for seat,key in [(0,'first'),(1,'second')]:assert abs(f([x for x in xs if x['seat']==seat],lambda x:x['win'])-r[key])<1e-9
 assert abs(f(xs,lambda x:x['winType']=='curtain')-r['specialSuccess'])<1e-9
 assert abs(f(xs,lambda x:x['completed'])-r['completion'])<1e-9
 assert abs(f(xs,lambda x:x['winType']=='points')-r['pointSuccess'])<1e-9
 assert sum(x['winType']=='curtain' for x in xs)==r['curtainWins']
 for x in xs:
  b=seen['live',x['role'],'live',x['context'],x['seat']]
  assert all(x[k]==b[k] for k in ['teams','leaders','events','seed','scheme'])
  if x['role']=='member':assert all(x[k]==b[k] for k in ['win','winType','ownPoints','enemyPoints','steps','turn'])
print(json.dumps({'verified':len(rows),'status':dict(collections.Counter(x['status'] for x in rows)),'groups':len(rs),'memberVariantsIdentical':True},ensure_ascii=False))
for stem in ['mizuchi-stars-20261212','mizuchi-fixed-20261212','mizuchi-fixed-encore-20261212']:
 p=root/'scripts/data'/f'{stem}.json';t=json.loads(p.read_text());b=(p.parent/t['raw']['file']).read_bytes();assert hashlib.sha256(b).hexdigest()==t['raw']['sha256'];xs=[json.loads(x) for x in gzip.decompress(b).splitlines()];assert len(xs)==t['totalGames'];assert all(x['status']=='finished' and not x['error'] for x in xs)
 assert t['engineSha256']==m['engineSha256']
 for r in t['results']:
  group=[x for x in xs if x['policy']==r['policy'] and (x.get('slot')==r['slot'] if 'slot' in r else x['variant']==r['variant'] and x['mates']==r['mates'])]
  assert len(group)==r['games']==r['finished']==848
  for key,sub in [('win',group),('first',[x for x in group if x['seat']==0]),('second',[x for x in group if x['seat']==1])]:assert abs(100*sum(x['win'] for x in sub)/len(sub)-r[key])<1e-9
  assert abs(100*sum(x.get('special',x.get('winType')=='curtain') for x in group)/len(group)-r['specialSuccess'])<1e-9
 print(json.dumps({'dataset':stem,'verified':len(xs)},ensure_ascii=False))
