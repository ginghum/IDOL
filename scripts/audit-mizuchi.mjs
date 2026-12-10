import fs from 'node:fs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {IDOL as current} from '../room-server/idol-engine.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const currentText=fs.readFileSync(new URL('../room-server/idol-engine.mjs',import.meta.url),'utf8');
const sourceRevision=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const beforeRevision='59153cbea6c56546f07c2935e3ba2d8b3f935de1';
const beforeText=execFileSync('git',['show',beforeRevision+':room-server/idol-engine.mjs'],{cwd:root,encoding:'utf8'});
const before=new Function(beforeText.replace(/export \{IDOL\};\s*$/,'')+';return IDOL')();
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const browser=new Function(html.match(/const IDOL = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0]+';return IDOL')();
const sha=t=>crypto.createHash('sha256').update(t).digest('hex');
const probeResults=[];
function settle(G,s){let n=0;while(s.pending&&n++<100)G.dispatch(s,G.ai(s));assert(n<100);}
function take(p,id,n){for(const zone of ['hand','deck']){const j=p[zone].findIndex(c=>c.owner===id&&(!n||c.n===n));if(j>=0)return p[zone].splice(j,1)[0];}throw Error('fixture card missing');}
function complete(p){p.masterpieces=[...p.hand,...p.deck].filter(c=>c.owner===p.star&&!c.special);p.hand=p.hand.filter(c=>c.owner!==p.star);p.deck=p.deck.filter(c=>c.owner!==p.star);p.curtainGranted=true;p.hand.push({uid:'audit-curtain',owner:p.star,n:0,special:'curtain'});assert.deepEqual(current.starCounts(p),[3,3,3]);}
for(const [label,G] of [['server',current],['browser',browser]])for(const seat of [0,1]){
 const own=['mizuchi','juliet','hana'],enemy=['shiro','kayo','machi'];
 function make(){const s=seat?G.create(enemy,'kayo',own,'mizuchi',seat,923, ['shiro','request','lastOrder'],own):G.create(own,'mizuchi',enemy,'kayo',seat,923,own,['shiro','request','lastOrder']);G.dispatch(s,{type:'choose',value:'mizuchi'});return s;}
 for(const painted of [false,true]){
  let s=make();const p=s.players[seat],q=s.players[1-seat];complete(p);p.ready=[false,false,false];if(painted)p.hand.push({uid:'audit-painted',owner:'shiro',n:3,special:'painted'});
  q.memory=[take(q,'shiro'),take(q,'shiro'),take(q,'kayo'),take(q,'machi')];
  G.dispatch(s,{type:'end',skipEndSkill:true});assert.equal(s.active,1-seat);assert(G.eventOK(s,1-seat,'shiro'));
  s=G.peerAction(s,{type:'event',id:'shiro',memory:G.autoPay(s.players[1-seat],'shiro')},1-seat);
  const retained=s.players[seat].hand.some(c=>c.special==='curtain');assert.equal(retained,false,'reproduces unintended curtain removal');
  assert(!s.players.some(p=>[...p.hand,...p.deck,...p.memory,...p.discard,...p.masterpieces].some(c=>c.uid==='audit-curtain')));assert(!(s.exiledCards||[]).some(c=>c.uid==='audit-curtain'));
  G.dispatch(s,{type:'end',skipEndSkill:true});assert(s.players[seat].curtainGranted);assert(!s.players[seat].hand.some(c=>c.special==='curtain'));assert(!G.curtainOK(s,seat,'audit-curtain'));
  probeResults.push({probe:'shiro-deletes-curtain',engine:label,seat,painted,retained,grantedRemains:true,reissued:false});
 }
 {const s=make(),p=s.players[seat];complete(p);p.ready=[false,true,true];p.chips=6;p.events=[];const recovery=G.ai(s);assert.deepEqual(recovery,{type:'support',effect:'refresh'});G.dispatch(s,recovery);const victory=G.ai(s);assert.equal(victory.type,'curtain');G.dispatch(s,victory);assert.equal(s.winner,seat);probeResults.push({probe:'refresh-then-curtain-same-turn',engine:label,seat,verified:true});}
 {const s=make(),p=s.players[seat];const one=take(p,'mizuchi',1),three=take(p,'mizuchi',3);p.deck.push(...p.hand);p.hand=[one,three];p.events=[];p.vol=100;s.row=s.row.map(f=>({...f,type:'light'}));s.audience=s.audience.map(f=>({...f,type:'light'}));const a=G.ai(s);assert.equal(a.type,'play');const n=p.hand.find(c=>c.uid===a.card).n;assert.equal(n,1);G.dispatch(s,a);settle(G,s);assert(!G.actors(p,three));probeResults.push({probe:'cpu-chooses-one-before-needed-three',engine:label,seat,chosen:n});}
 {const unit=['mizuchi','juliet','kokone'];const s=seat?G.create(enemy,'kayo',unit,'mizuchi',seat,112,enemy,unit):G.create(unit,'mizuchi',enemy,'kayo',seat,112,unit,enemy);G.dispatch(s,{type:'choose',value:'juliet'});const p=s.players[seat],c=take(p,'juliet',2);p.rehearsal=c;p.memory=[take(p,'kokone'),take(p,'kokone'),take(p,'kokone')];while(p.memory.length<9)p.memory.push(p.deck.shift()||p.hand.shift());G.dispatch(s,{type:'event',id:'kokone',memory:G.autoPay(p,'kokone')});settle(G,s);assert(p.masterpieces.some(x=>x.uid===c.uid));assert(!p.memory.some(x=>x.uid===c.uid));assert(s.log.some(t=>t==='リハーサル：'+G.song(c).name+'をメモリーへ'));probeResults.push({probe:'rehearsal-log-says-memory-for-archive',engine:label,seat,verified:true});}
}
// Strategy is copied unchanged from the previous study except that an exhausted star
// now delegates to the shipped recovery-aware CPU after obtaining Curtain.
function policyFor(G){
function shortage(p,c){return !c.special&&c.owner===p.star&&G.starCounts(p)[c.n-1]<3;}
function actorChoices(p,c){const n=G.songPeople(p,c),ready=p.ready.flatMap((v,j)=>v?[j]:[]),own=p.team.indexOf(c.owner);const out=[];for(let mask=1;mask<8;mask++){const a=ready.filter(j=>mask&(1<<j));if(a.length===n&&a.includes(own)&&!out.some(x=>x.join()===a.join()))out.push(a);}return out;}
function archivePolicy(s,seat,config,policy){
 const p=s.players[seat],z=s.pending;
 // Only the focused player's choices are overridden. Opponents always use shipped CPU.
 if(z){
  if(z.p!==seat)return G.ai(s);
  if(z.kind==='starSelect')return {type:'choose',value:config.star};
  if(['waresoraSearch','request','akinaDraw','kokoneEventSet','kokoneSet','recover'].includes(z.kind)){
   const cards=z.kind==='waresoraSearch'||z.kind==='request'?z.cards||[]:z.kind==='akinaDraw'?p.deck.slice(0,3):z.kind==='recover'?p.discard:p.hand;
   const available=cards.filter(c=>z.options.includes(c.uid));
   const value=c=>shortage(p,c)?100+c.n*10-p.hand.filter(h=>h.owner===p.star&&h.n===c.n&&h.uid!==c.uid).length*15:c.owner==='mizuchi'?10+c.n:c.owner==='kayo'?8:c.owner==='hana'?7:1;
   available.sort((a,b)=>value(b)-value(a));
   if(available.length)return {type:'choose',value:available[0].uid};
  }
  if(z.kind==='mizuchiBottom'){
   const available=p.hand.filter(c=>z.options.includes(c.uid));
   available.sort((a,b)=>Number(shortage(p,a))-Number(shortage(p,b))||Number(a.owner==='mizuchi')-Number(b.owner==='mizuchi')||b.n-a.n);
   return {type:'choose',value:available[0].uid};
  }
  if(z.kind==='kokoneUse')return {type:'choose',value:shortage(p,p.rehearsal||{})?z.options.find(x=>x!=='skip')||'skip':'skip'};
  return G.ai(s);
 }
 const end=p.hand.find(c=>c.special==='curtain');if(end){if(!G.curtainOK||G.curtainOK(s,seat,end.uid))return {type:'curtain',card:end.uid};return G.ai(s);}
 const starIndex=p.team.indexOf(p.star),needHand=p.hand.filter(c=>shortage(p,c));
 const ev=(id,extra={})=>({type:'event',id,memory:G.autoPay(p,id),...extra});
 const can=id=>G.eventOK(s,seat,id),ready=p.ready.filter(Boolean).length;
 if(can('mizuchi')&&(!p.ready[starIndex]||needHand.length===0))return ev('mizuchi',{target:p.star});
 if(can('hana')&&!p.ready[starIndex]&&needHand.length)return ev('hana',{actor:starIndex});
 if(can('juliet')&&!p.ready[starIndex]&&needHand.length)return ev('juliet');
 if(can('solo')&&!p.soloSpot&&p.ready[starIndex]&&ready<3&&needHand.some(c=>c.n===3))return ev('solo');
 const plays=[];
 for(const c of p.hand){if(c.special)continue;for(const actors of actorChoices(p,c)){
  if(!G.playOK(s,seat,c,actors,'vol'))continue;
  const star=shortage(p,c),usingStar=actors.includes(starIndex),support=c.owner==='mizuchi'?18:c.owner==='kayo'?14:c.owner==='hana'?12:c.owner==='hakka'?10:c.owner==='juliet'&&c.n>1?8:0;
  let value=star?150+c.n*15:20+support-c.n*4-(usingStar&&p.ready[starIndex]?35:0);
  if(c.owner===p.star&&!star)value=-10;
  if(value<0)continue;
  const fan=policy==='hybrid'&&p.vol>=G.requiredVoltage(p,c)&&(star?c.owner==='mizuchi'&&G.starCounts(p)[c.n-1]>=2:true);
  plays.push({value,action:{type:'play',card:c.uid,actors,mode:fan?'fan':'vol'}});
 }}
 plays.sort((a,b)=>b.value-a.value);
 if(plays.length)return plays[0].action;
 const reserve=can('mizuchi')?0:p.events.some(e=>e.id==='mizuchi'&&!e.used)?5:0;
 if(can('request')&&p.deck.length&&G.paymentCards(p).length>=reserve+2)return ev('request');
 if(can('overcome')&&p.deck.length&&G.paymentCards(p).length>=reserve+3)return ev('overcome');
 if(can('akina')){const fodder=p.hand.filter(c=>!c.special&&c.owner!==p.star);if(fodder.length>=2)return ev('akina',{targets:fodder.map(c=>c.uid)});}
 if(can('duo')&&p.team.includes('kokone')&&!G.hasLeader(p,'kokone')&&needHand.some(c=>c.n>=2))return ev('duo',{target:'kokone'});
 if(!G.supportSealed(s,seat)){
  if(p.chips>=6&&!p.ready[starIndex]&&needHand.length)return {type:'support',effect:'refresh'};
  if(p.chips>=2&&p.deck.length&&(!needHand.length||p.ready[starIndex]||p.chips>=8))return {type:'support',effect:'draw'};
 }
 if(p.service<2&&ready){const actor=p.ready.findIndex((v,j)=>v&&j!==starIndex);return {type:'service',actor:actor>=0?actor:starIndex};}
 // Hybrid may still finish by points; strict never deliberately uses a FAN song.
 return policy==='hybrid'?G.ai(s):{type:'end',skipEndSkill:true};
}

 return archivePolicy;
}
function contexts(count,seed){let state=seed;const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/2**32),ids=Object.keys(current.CHAR).filter(id=>id!=='mizuchi');const pick=(pool,n)=>{const a=[...pool],out=[];while(out.length<n)out.push(a.splice(Math.floor(rnd()*a.length),1)[0]);return out;};return Array.from({length:count},()=>{const mates=pick(ids,2),enemy=pick(ids,3);return {mates,enemy,replacement:pick(ids.filter(id=>!mates.includes(id)),1)[0],seed:Math.floor(rnd()*2**32)};});}
const configs=[{id:'akina-hana',team:['mizuchi','akina','hana'],star:'mizuchi',events:['mizuchi','akina','hana']},{id:'kayo-hana',team:['mizuchi','kayo','hana'],star:'mizuchi',events:['mizuchi','hana','solo']}],results=[];
const count=process.argv.includes('--quick')?20:400;
for(const config of configs)for(const [version,G] of [['before',before],['current',current]]){
 const policy=policyFor(G),m={id:config.id,version,games:0,wins:0,specialWins:0,unfinished:0,completion:0,completionDelayed:0,sameTurnFinish:0,turns:[],firstWins:0,secondWins:0};
 for(const c of contexts(count,0x90de2026))for(const seat of [0,1]){
  const enemyEvents=[c.enemy[0],'request','lastOrder'];const s=seat?G.create(c.enemy,c.enemy[0],config.team,'mizuchi',0,c.seed,enemyEvents,config.events):G.create(config.team,'mizuchi',c.enemy,c.enemy[0],0,c.seed,config.events,enemyEvents);
  let steps=0,completionTurn=null;const ownTurns=new Set();
  while(s.winner===null&&steps++<2200){if(s.active===seat)ownTurns.add(s.turn);const who=s.pending?.p??s.active,a=who===seat?policy(s,seat,config,'strict'):G.ai(s);G.dispatch(s,G.validateAction(a));if(s.players[seat].curtainGranted&&completionTurn===null)completionTurn=s.turn;}
  m.games++;m.unfinished+=+(s.winner===null);m.wins+=+(s.winner===seat);m.specialWins+=+(s.winner===seat&&s.endReason==='curtain');m.firstWins+=+(seat===0&&s.winner===seat);m.secondWins+=+(seat===1&&s.winner===seat);m.completion+=+(completionTurn!==null);
  if(s.winner===seat&&s.endReason==='curtain'){m.turns.push(ownTurns.size);m.sameTurnFinish+=+(s.turn===completionTurn);m.completionDelayed+=+(s.turn!==completionTurn);}
 }
 m.winRate=+(m.wins/m.games*100).toFixed(2);m.specialRate=+(m.specialWins/m.games*100).toFixed(2);m.meanSuccessOwnTurns=m.turns.length?+(m.turns.reduce((a,b)=>a+b,0)/m.turns.length).toFixed(2):null;delete m.turns;results.push(m);console.log(JSON.stringify(m));
}
const result={revision:sourceRevision,beforeRevision,engineHash:sha(currentText),beforeHash:sha(beforeText),probeResults,results,totalGames:results.reduce((n,r)=>n+r.games,0),conditions:'Same two builds, events, own/opponent random seeds and strict archive policy as previous independent 400-context holdout; both seats; shipped enemy CPU. Current policy only adapts legal Curtain readiness/recovery. No card/CPU changes. This is not human win rate.'};
const output=new URL(process.argv.includes('--quick')?'./mizuchi-issues-smoke.json':'./mizuchi-issues.json',import.meta.url);fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({probes:probeResults.length,totalGames:result.totalGames,unfinished:results.reduce((n,r)=>n+r.unfinished,0)}));
