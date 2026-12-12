"""Independent validation of matched PRISM/baseline/original-seat experiments."""
import gzip,hashlib,json,collections,math,subprocess
from pathlib import Path
root=Path(__file__).resolve().parent.parent
path=root/'scripts/data/prism-counterparts-20261212.json'
m=json.loads(path.read_text());raw=(path.parent/m['raw']['file']).read_bytes()
assert hashlib.sha256(raw).hexdigest()==m['raw']['sha256']
assert hashlib.sha256((root/'room-server/idol-engine.mjs').read_bytes()).hexdigest()==m['afterSha256']
baseline=subprocess.check_output(['git','show',m['baselineRevision']+':room-server/idol-engine.mjs'],cwd=root)
assert hashlib.sha256(baseline).hexdigest()==m['beforeSha256']
rows=[json.loads(x) for x in gzip.decompress(raw).splitlines()]
assert len(rows)==m['totalGames']==len(m['targets'])*3*2*53*m['contextsPerOpponent']*2
assert all(x['status']=='finished' and not x['error'] for x in rows)
groups=collections.defaultdict(list);lookup={}
for x in rows:
 key=(x['focus'],x['variant'],x['role']);groups[key].append(x)
 k=(x['focus'],x['role'],x['context'],x['seat'],x['variant']);assert k not in lookup;lookup[k]=x
for r in m['results']:
 rs=groups[r['focus'],r['variant'],r['role']]
 assert len(rs)==r['games']==r['finished']==53*m['contextsPerOpponent']*2
 for seat,key in [(0,'first'),(1,'second')]:
  sub=[x for x in rs if x['seat']==seat];assert len(sub)==r[key+'Games']==53*m['contextsPerOpponent'];assert abs(100*sum(x['win'] for x in sub)/len(sub)-r[key])<1e-9
 assert abs(100*sum(x['win'] for x in rs)/len(rs)-r['win'])<1e-9
comparisons=[]
for focus in m['targets']:
 for role in ['leader','member']:
  a=groups[focus,'after',role];pwin=owin=0;paird=[]
  for x in a:
   key=(focus,role,x['context'],x['seat']);b=lookup[*key,'before'];o=lookup[*key,'original'];i=x['seat'];original=m['pairs'][focus]
   assert all(x[k]==b[k] for k in ['teams','leaders','events','seed','scheme'])
   assert x['seed']==o['seed'] and x['scheme']==o['scheme']
   assert x['teams'][1-i]==o['teams'][1-i]
   assert [original if y==focus else y for y in x['teams'][i]]==o['teams'][i]
   assert [original if y==focus else y for y in x['events'][i]]==o['events'][i]
   assert [original if y==focus and role=='leader' else y for y in x['leaders']]==o['leaders']
   pwin+=x['win'] and not o['win'];owin+=o['win'] and not x['win']
  for j in range(0,len(a),2):
   pair=a[j:j+2];assert pair[0]['context']==pair[1]['context'];paird.append(sum(int(x['win'])-int(lookup[focus,role,x['context'],x['seat'],'original']['win']) for x in pair)/2)
  mean=sum(paird)/len(paird);se=math.sqrt(sum((x-mean)**2 for x in paird)/(len(paird)-1)/len(paird))
  comparisons.append({'focus':focus,'role':role,'prismOnlyWins':pwin,'originalOnlyWins':owin,'pairedDifference':100*mean,'approx95Low':100*(mean-1.96*se),'approx95High':100*(mean+1.96*se)})
print(json.dumps({'verified':len(rows),'status':dict(collections.Counter(x['status'] for x in rows)),'comparisons':comparisons},ensure_ascii=False,indent=2))
