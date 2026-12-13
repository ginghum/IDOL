import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {IDOL as server} from '../room-server/idol-engine.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),source=html.match(/const IDOL = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0];
assert(readFileSync(new URL('../room-server/idol-engine.mjs',import.meta.url),'utf8').includes(source));
const browser=new Function(source+';return IDOL')();
const costs={kono:[3,7],kazuna:[0,6],mio:[2,6],mimizuku:[3,6],nina:[2,3]};
for(const G of [server,browser])for(const seat of [0,1]){
 const make=(id,lead=id)=>{const t=[id,'hana','natsume'],r=['rai','machi','shio'];const s=seat?G.create(r,'rai',t,lead,seat,73,r,t):G.create(t,lead,r,'rai',seat,73,t,r);s.pending=null;s.queue=[];for(const f of [...s.row,...s.audience])f.type='light';return s;};
 const give=(p,id,n)=>{for(const z of ['hand','deck']){const j=p[z].findIndex(c=>c.owner===id&&c.n===n);if(j>=0){const c=p[z].splice(j,1)[0];p.hand.push(c);return c;}}throw Error('missing song');};
 const settle=s=>{let k=0;while(s.pending){assert(k++<30);G.dispatch(s,G.ai(s));}};
 const invalid=(s,a)=>{const before=JSON.stringify(s);assert.throws(()=>G.peerAction(s,a,seat));assert.equal(JSON.stringify(s),before);};
 // Only the three-person VOL extra changes; draw respects sealing, deck exhaustion and actor cost.
 for(const n of [1,2,3])for(const mode of ['vol','fan'])for(const seal of [false,true]){
  const s=make('kayo','hana'),p=s.players[seat],c=give(p,'kayo',n);p.vol=100;p.songSeal=seal;const before=p.hand.length;G.dispatch(s,{type:'play',card:c.uid,actors:G.actors(p,c),mode});settle(s);
  assert.equal(p.hand.length,before-1+(mode==='vol'&&!seal?(n===3?2:1):0));assert.equal(p.vol,100+(mode==='vol'?n*10:0));assert.equal(p.ready.filter(Boolean).length,3-n);assert(p.memory.some(x=>x.uid===c.uid));
  if(!seal&&mode==='vol')assert.equal(G.detail(c).volText,'カードを'+(n===3?2:1)+'枚引く。');
 }
 for(const left of [0,1]){const s=make('kayo'),p=s.players[seat],c=give(p,'kayo',3);p.discard.push(...p.deck.splice(left));const h=p.hand.length;G.dispatch(s,{type:'play',card:c.uid,actors:[0,1,2],mode:'vol'});assert.equal(p.hand.length,h-1+left);assert.equal(p.deck.length,0);}
 // Public-source Drift inherits two draws once and preserves the borrowed source.
 {const s=make('kana'),p=s.players[seat],q=s.players[1-seat],c=give(p,'kana',3),origin={uid:'borrow-kayo-three',owner:'kayo',n:3};q.discard.push(origin);const h=p.hand.length;G.dispatch(s,{type:'play',card:c.uid,actors:[0,1,2],mode:'vol'});assert.equal(s.pending.kind,'kanaDrift');G.dispatch(s,{type:'choose',value:origin.uid});settle(s);assert.equal(p.hand.length,h+1);assert(q.discard.includes(origin));}
 for(const [id,[own,total]] of Object.entries(costs)){
  const s=make(id),p=s.players[seat];assert.deepEqual(G.CHAR[id].cost,[own,total]);p.memory=Array.from({length:total},(_,j)=>({uid:'pay-'+j,owner:j<own?id:'hana',n:1}));
  if(id==='nina')p.items.push({uid:'bear-a',item:'teddy'},{uid:'bear-b',item:'teddy'});
  const paid=G.autoPay(p,id);assert.equal(paid.length,total);assert(G.eventOK(s,seat,id));invalid(s,{type:'event',id,memory:paid.slice(1)});invalid(s,{type:'event',id,memory:[...paid.slice(1),paid[1]]});
  if(own){p.memory[0].owner='hana';assert(!G.paymentOK(p,id,paid));p.memory[0].owner=id;}
  G.dispatch(s,{type:'event',id,memory:paid});settle(s);assert.equal(p.memory.length,0);assert.equal(p.discard.length,total);assert(p.events.find(e=>e.id===id).used);assert(!G.eventOK(s,seat,id));
  if(id==='kono')assert.equal(G.cashCount(p),9); // leader starts with three; event still grants six.
  if(id==='kazuna')assert(p.goalEvent);
  if(id==='mio'){assert.equal(p.experience,4);assert.equal(G.fanCount(p,{owner:'mio',n:1}),2);assert.equal(G.fanCount(p,{owner:'hana',n:1}),1);}
  if(id==='nina')assert.equal(p.fanChips,2);
 }
 for(const initial of [3,4,7,8]){const s=make('mio'),p=s.players[seat];p.experience=initial;p.memory=Array.from({length:6},(_,j)=>({uid:'exp-pay-'+j,owner:'mio',n:1}));G.dispatch(s,{type:'event',id:'mio',memory:G.autoPay(p,'mio')});assert.equal(p.experience,Math.min(8,initial+4));}
}
console.log('Kayo and five events: both engines/seats, draw modes/seal/exhaustion/Drift, new exact and owner payment boundaries, effects, experience 4/8 cap and one-use rules passed');

const nodes=new Map(),document={querySelector(k){if(!nodes.has(k))nodes.set(k,{innerHTML:'',querySelector:()=>null});return nodes.get(k);},addEventListener(){}};
new Function('document','localStorage','setTimeout','clearTimeout','assert',html.match(/<script>([\s\S]*?)<\/script>/)[1]+String.raw`
assert(guideCharacterHTML('kayo').includes('カードを2枚引く。'));
for(const [id,pattern] of [['kono',/合計ちょうど7メモリー/],['kazuna',/合計ちょうど6メモリー/],['nina',/合計ちょうど3メモリー/],['mimizuku',/ミミズク 3枚.*合計ちょうど6メモリー/]])assert.match(costLabel(CHAR[id]),pattern);
assert(guideCharacterHTML('mio').includes('経験チップを4枚得る'));
`)(document,{getItem:()=>null,setItem(){}},()=>0,()=>{},assert);
