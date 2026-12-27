import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {IDOL as server} from '../room-server/idol-engine.mjs';
import {handle,PROTOCOL} from '../room-server/rooms.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),code=html.match(/<script>([\s\S]*?)<\/script>/)[1],browser=new Function(code.split('const $=s=>')[0]+';return IDOL')();
const a=['chitose','hikari','madoka','urumi','mimizuku'],b=['kayo','hana','rai','hakka','kokone'];
const settle=(G,s)=>{let n=0;while(s.pending){assert(n++<100);G.dispatch(s,G.ai(s));}};
for(const G of [browser,server]){
 assert.deepEqual(G.CHAR.madoka.cost,[2,3]);assert.deepEqual(G.CHAR.urumi.cost,[2,3]);assert.deepEqual(G.CHAR.hikari.cost,[3,5]);assert.deepEqual(G.CHAR.mimizuku.cost,[2,5]);assert.deepEqual(G.CHAR.kokone.cost,[3,7]);
 assert.throws(()=>G.create(a,a[0],b.slice(0,3),b[0]));assert.throws(()=>G.create(a,a[0],b,b[0],0,1,a.slice(0,3)));
 const make=()=>G.create(a,'hikari',b,'hana',0,84,a,b);
 let s=make(),p=s.players[0],q=s.players[1];
 assert.equal(G.winTarget(s),30);assert.equal(s.row.length,5);
 assert.equal(s.audience.length+s.row.length,79+Number([...s.row,...s.audience].some(f=>f.type==='influencer')));
 for(const x of s.players){assert.equal(x.hand.length,G.CHAR[x.leader].hand+2);assert.equal(x.hand.length+x.deck.length,45);assert.equal(x.events.length,5);assert.equal(x.ready.length,5);}
 for(const j of [4,2,3])s=G.peerAction(s,{type:'service',actor:j},0);
 p=s.players[0];assert.equal(p.service,3);assert.throws(()=>G.peerAction(s,{type:'service',actor:1},0));
 p.chips=9;assert.throws(()=>G.peerAction(s,{type:'support',effect:'refresh'},0));p.chips=10;s=G.peerAction(s,{type:'support',effect:'refresh'},0);assert(s.players[0].ready.every(Boolean));assert.equal(s.players[0].chips,0);
 p=s.players[0];const c=[...p.hand,...p.deck].find(c=>c.owner==='mimizuku'&&c.n===1);p.deck=p.deck.filter(x=>x!==c);if(!p.hand.includes(c))p.hand.push(c);
 s=G.peerAction(s,{type:'play',card:c.uid,actors:[4],mode:'vol'},0);assert.equal(s.players[0].ready[4],false);
 q=s.players[1];const h=q.hand.length;s=G.peerAction(s,{type:'end',skipEndSkill:true},0);settle(G,s);assert.equal(s.players[1].hand.length,h+2);
 s=make();p=s.players[0];q=s.players[1];p.items=Array.from({length:10},(_,j)=>({uid:'m'+j,item:'meat'}));q.fanChips=19;const ev={type:'event',id:'chitose',memory:G.autoPay(p,'chitose'),target:q.team[4]};
 assert(!G.eventOK(s,0,'chitose'));assert.throws(()=>G.peerAction(s,ev,0));q.fanChips=20;assert(G.eventOK(s,0,'chitose'));assert.throws(()=>G.peerAction(s,{...ev,target:q.leader},0));s=G.peerAction(s,ev,0);assert.deepEqual(s.players[0].startLocked||[],[]);assert.deepEqual(s.players[1].startLocked,[q.team[4]]);
 s.players[1].ready.fill(false);G.dispatch(s,{type:'end',skipEndSkill:true});settle(G,s);assert.deepEqual(s.players[1].ready,[true,true,true,true,false]);
 // Paid songs count; paid meat does not. Whiteout is capped.
 for(const [count,meat] of [[0,0],[2,5],[17,0]]){s=make();p=s.players[0];p.discard=Array.from({length:count},(_,j)=>({uid:'d'+j,owner:'hikari',n:1}));p.memory=Array.from({length:5-meat},(_,j)=>({uid:'pay'+j,owner:'hikari',n:1}));p.items=Array.from({length:meat},(_,j)=>({uid:'meat'+j,item:'meat'}));G.dispatch(s,{type:'event',id:'hikari',memory:G.autoPay(p,'hikari')});assert.equal(p.temp,Math.min(6,Math.floor((count+5-meat)/3)));}
 // 29 points is not a win; 30 is.
 s=make();s.players[0].fanChips=29;G.dispatch(s,{type:'service',actor:0});assert.equal(s.winner,null);s.players[0].fanChips=30;G.dispatch(s,{type:'service',actor:1});assert.equal(s.winner,0);
 // Confirm 5vs5 supports varied original teams; don't include unbalanced collaboration events.
 const ids=Object.keys(G.CHAR);for(let seed=1;seed<=50;seed++){const t=Array.from({length:5},(_,j)=>ids[(seed+j*7)%ids.length]),r=Array.from({length:5},(_,j)=>ids[(seed+17+j*5)%ids.length]);s=G.create(t,t[seed%5],r,r[(seed+1)%5],seed%2,seed);let n=0;while(s.winner===null&&n++<4000){G.dispatch(s,G.ai(s));assert(s.row.length<=5);for(const x of s.players){assert.equal(x.ready.length,5);assert(x.chips>=0);}}
 assert.notEqual(s.winner,null,'CPU seed '+seed+' completed');}
}
const nodes=new Map(),listeners={},document={querySelectorAll:()=>[],querySelector(k){if(!nodes.has(k))nodes.set(k,{innerHTML:'',querySelector:()=>null});return nodes.get(k);},addEventListener(k,fn){listeners[k]=fn;}};
new Function('document','localStorage','setTimeout','clearTimeout','assert','listeners','innerWidth','innerHeight','matchMedia',code+String.raw`
const click=(action,id)=>listeners.click({target:{closest:()=>({dataset:{action,id},disabled:false})}});
setupLayout='compact';click('lineup-size');assert.equal(lineupSize,5);
for(const id of ['chitose','hikari','madoka','urumi','mimizuku']){click('team',id);click('setup-event',id);}
assert(modeConfigOK(unitConfig()));assert.match(setupHTML(),/5vs5/);assert.match(setupHTML(),/選択中 5\/5/);assert(cpuConfigOK(randomCpuConfig()));
setupTab='events';assert.match(setupHTML(),/イベントのページ/);
modal={kind:'compact-detail',id:'chitose',page:0};renderModal();const first=$('#modal').innerHTML;click('cs-detail-next');assert.notEqual($('#modal').innerHTML,first);assert.equal(modal.page,1);
assert.match(setupEvent('chitose').effect,/20ポイント/);modal=null;
state=IDOL.create(team,leader,['kayo','hana','rai','hakka','kokone'],'hana',0,84,chosenEvents);screen='match';assert.match(matchHTML(),/\/30/);assert.match(matchHTML(),/✦10 全員回復/);
idolMode='dandol';state.pending={kind:'mutePick',p:0,options:['skip'],text:'焔：効果を失わせる観客を選択'};renderModal();assert.match($('#modal').innerHTML,/雨竜/);assert(!$('#modal').innerHTML.includes('笑琉'));
`)(document,{getItem:()=>null,setItem(){}},()=>0,()=>{},assert,listeners,360,640,()=>({matches:true,addEventListener(){}}));
class Bucket{constructor(){this.map=new Map();this.serial=0;}async get(k){const x=this.map.get(k);return x?{etag:x.etag,json:async()=>JSON.parse(x.value)}:null;}async put(k,value,o={}){const old=this.map.get(k);if(o.onlyIf instanceof Headers&&old||o.onlyIf?.etagMatches&&o.onlyIf.etagMatches!==old?.etag)return null;const etag=String(++this.serial);this.map.set(k,{etag,value});return {etag};}}
const env={BUCKET:new Bucket()},host='h'.repeat(48),guest='g'.repeat(48);
const config={team:a,leader:'hikari',events:a,first:'0'},other={team:b,leader:'hana',events:b};
async function req(path,body,token=host){const r=await handle(new Request('https://test/api/rooms'+path,{method:body?'POST':'GET',headers:{'content-type':'application/json',authorization:'Bearer '+token},...(body?{body:JSON.stringify(body)}:{})}),env);return {status:r.status,data:await r.json()};}
const room=(await req('',{ticket:host,protocol:PROTOCOL,config,flow:'selection'})).data.code,path='/'+room;
assert.equal((await req(path+'/join',{ticket:guest,protocol:PROTOCOL,config:{...other,team:b.slice(0,3),leader:b[0],events:b.slice(0,3)}},guest)).status,409);
assert.equal((await req(path+'/join',{ticket:guest,protocol:PROTOCOL,config:other},guest)).status,200);
assert.equal((await req(path+'/prepare',{config:{...config,team:a.slice(0,3),events:a.slice(0,3)}})).status,409);
await req(path+'/prepare',{config});await req(path+'/prepare',{config:other},guest);await req(path+'/ready',{});let live=await req(path+'/ready',{},guest);assert.equal(live.data.phase,'playing');assert.equal(live.data.deadline-live.data.now,150000);assert.equal(live.data.state.row.length,5);
live=await req(path+'/action',{rev:live.data.rev,requestId:'service-member-five',action:{type:'service',actor:4}});assert.equal(live.status,200);assert.equal(live.data.state.players[0].ready[4],false);
console.log('5vs5: both engines, adjusted costs and Whiteout cap/meat, 100 CPU matches, 5th slot, 30pt, 150s room, room size mismatch, compact and DANDOL UI passed');
