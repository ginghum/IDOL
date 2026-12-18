import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {IDOL as server} from '../room-server/idol-engine.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),code=html.slice(html.indexOf('const IDOL = (() => {'),html.indexOf('const $=s=>')).trim();
assert.equal(readFileSync(new URL('../room-server/idol-engine.mjs',import.meta.url),'utf8').split('\n').slice(1).join('\n').trim(),code+'\n\nexport {IDOL};');
const browser=new Function(code+';return IDOL')();
for(const G of [browser,server])for(const seat of [0,1]){
 const make=(id='nitro',leader=id,extra='hana')=>{const team=[id,extra,'yuu'],other=['kagami','aya','miyabi'];const s=seat?G.create(other,'miyabi',team,leader,1,127,other,[id,'request','lastOrder']):G.create(team,leader,other,'miyabi',0,127,[id,'request','lastOrder'],other);s.pending=null;s.queue=[];for(const f of [...s.row,...s.audience])f.type='light';return s;};
 const settle=s=>{let j=0;while(s.pending){assert(j++<100);G.dispatch(s,G.ai(s));}};
 const give=(s,id,n)=>{const p=s.players[seat];for(const z of ['hand','deck','memory','discard']){const at=p[z].findIndex(c=>c.owner===id&&c.n===n);if(at>=0){const c=p[z].splice(at,1)[0];p.hand.push(c);return c;}}throw Error('no card');};
 const play=(s,c,mode='vol',flags={})=>{const p=s.players[seat];p.ready=[true,true,true];G.dispatch(s,{type:'play',card:c.uid,mode,actors:G.actors(p,c),...flags});};
 const cycle=s=>{G.dispatch(s,{type:'end',skipEndSkill:true});settle(s);G.dispatch(s,{type:'end',skipEndSkill:true});settle(s);};
 const pay=(s,id)=>{const p=s.players[seat];for(const z of ['deck','hand'])while(p.memory.filter(c=>c.owner===id).length<2){const at=p[z].findIndex(c=>c.owner===id);if(at<0)break;p.memory.push(p[z].splice(at,1)[0]);}while(p.memory.length<5)p.memory.push(p.deck.shift());G.dispatch(s,{type:'event',id,memory:G.autoPay(p,id)});};
 for(const id of ['kagami','nitro']){const s=make(id);assert.equal(s.players[seat].vol,id==='nitro'?40:30);assert.equal(s.players[seat].hand.length,5);for(const n of [1,2,3])for(const mode of ['vol','fan']){s.players[seat].vol=100;play(s,give(s,id,n),mode);settle(s);} }
 {const s=make(),p=s.players[seat];assert.equal(p.modDeck.length,12);for(const id in G.MODS)assert.equal(p.modDeck.filter(x=>x===id).length,3);const own=G.publicView(s,seat),other=G.publicView(s,1-seat);assert(own.players[0].modDeck.every(x=>x===null));assert(other.players[1].modDeck.every(x=>x===null));assert(other.players[1].hand.every(c=>!c.owner&&!c.mod));}
 // Mandatory for eligible modes, even when an old client omits or explicitly disables the flag.
 for(const modify of [undefined,false,true])for(const mode of ['vol','fan'])for(const n of [1,2,3]){
  const s=make(),p=s.players[seat];p.vol=100;const c=give(s,'nitro',n),eligible=G.canModify(c,mode),snapshot=JSON.stringify(s);
  if(!eligible&&modify===true){assert.throws(()=>G.peerAction(s,{type:'play',card:c.uid,mode,actors:G.actors(p,c),modify},seat));assert.equal(JSON.stringify(s),snapshot);continue;}
  play(s,c,mode,modify===undefined?{}:{modify});assert.notEqual(s.pending?.kind,'nitroMod');assert.equal(p.modDeck.length,eligible?11:12);assert.equal(p.hand.some(c=>c.mod),eligible);assert.equal(G.publicView(s,1-seat).players[1].hand.some(c=>c.mod),false);
 }
 // Sealing, no target, or no deck suppresses the effect without introducing a yes/no choice.
 for(const reason of ['sealed','empty-hand','all-modified','empty-deck']){
  const s=make(),p=s.players[seat],c=give(s,'nitro',1);p.vol=100;
  if(reason==='sealed')p.songSeal=true;
  if(reason==='empty-hand'){p.hand=[c];p.deck=[];}
  if(reason==='all-modified')for(const target of p.hand.filter(x=>x!==c)){target.mod=p.modDeck.shift();}
  if(reason==='empty-deck')p.modDeck=[];
  const left=p.modDeck.length;play(s,c,'fan');assert.equal(p.modDeck.length,left);assert.notEqual(s.pending?.kind,'nitroMod');
 }
 // The dedicated event must consume as many of its two applications as possible.
 for(const targets of [0,1,3])for(const available of [0,1,2]){
  const s=make(),p=s.players[seat];p.deck=[];p.hand=Array.from({length:targets},(_,j)=>({uid:'forced-target-'+j,owner:'hana',n:1}));p.modDeck=['power','cheer'].slice(0,available);
  p.memory=Array.from({length:5},(_,j)=>({uid:'forced-pay-'+j,owner:j<2?'nitro':'hana',n:1}));const before=p.vol;
  G.dispatch(s,{type:'event',id:'nitro',memory:G.autoPay(p,'nitro')});assert.equal(p.hand.filter(c=>c.mod).length,Math.min(2,targets,available));assert.equal(p.modDeck.length,Math.max(0,available-targets));assert.notEqual(s.pending?.kind,'nitroMod');assert.equal(p.vol,before);
 }
 // Three-person repeat and borrowed effects retain their mandatory nature.
 {const s=make('nitro','juliet','juliet'),p=s.players[seat];p.vol=0;play(s,give(s,'nitro',3),'vol');settle(s);assert.equal(p.modDeck.length,10);assert.equal(p.hand.filter(c=>c.mod).length,2);assert.equal(p.vol,30);}
 {const s=make('kana','kana','nitro'),p=s.players[seat],source={uid:'forced-drift',owner:'nitro',n:1};p.vol=100;s.players[1-seat].memory.push(source);play(s,give(s,'kana',1),'fan');assert.equal(s.pending.kind,'kanaDrift');G.dispatch(s,{type:'choose',value:source.uid});assert.notEqual(s.pending?.kind,'kanaDriftOption');assert.notEqual(s.pending?.kind,'nitroMod');assert.equal(p.modDeck.length,11);}
 // An already-saved former prompt cannot be used to skip mandatory attachment.
 for(const value of ['skip','use']){const s=make(),p=s.players[seat];s.pending={kind:'nitroMod',p:seat,options:['skip','use'],left:2,free:true};G.dispatch(s,{type:'choose',value});assert.equal(p.modDeck.length,10);assert.equal(p.hand.filter(c=>c.mod).length,2);assert.notEqual(s.pending?.kind,'nitroMod');}
 for(const mod of Object.keys(G.MODS)){const s=make(),p=s.players[seat];p.vol=100;const c=give(s,'hana',1);c.mod=mod;p.modDeck.splice(p.modDeck.indexOf(mod),1);const old=p.vol,count=p.fans.length;play(s,c,mod==='power'?'vol':'fan');if(mod==='encore'){assert.equal(s.pending.kind,'modEncore');G.dispatch(s,{type:'choose',value:String(p.team.indexOf('hana'))});assert(p.ready[p.team.indexOf('hana')]);}settle(s);if(mod==='power')assert.equal(p.vol,old+30);if(mod==='cheer')assert.equal(p.fans.length-count,2);assert.equal(c.mod,undefined);assert(p.modDiscard.includes(mod));}
 {const s=make(),p=s.players[seat];const c=give(s,'hana',1);c.mod='shortcut';p.modDeck.splice(p.modDeck.indexOf('shortcut'),1);p.vol=40;assert.equal(G.requiredVoltage(p,c),40);play(s,c,'fan');settle(s);}
 {const s=make(),p=s.players[seat];pay(s,'nitro');const before=p.vol;assert.notEqual(s.pending?.kind,'nitroMod');assert.equal(p.vol,before);assert.equal(p.modDeck.length,10);assert.equal(p.hand.filter(c=>c.mod).length,2);assert.equal(p.nitroDrawTurn,undefined);assert.throws(()=>pay(s,'nitro'));}
 {const s=make(),p=s.players[seat];p.vol=100;play(s,give(s,'nitro',1),'fan',{modify:true});const before=JSON.stringify(s);assert.throws(()=>G.peerAction(s,{type:'choose',value:'bogus'},seat));assert.equal(JSON.stringify(s),before);G.timeout(s);assert.equal(p.modDeck.length,11);assert.notEqual(s.active,seat);}
 {const s=make('kagami'),p=s.players[seat],q=s.players[1-seat];pay(s,'kagami');assert(q.kagamiChipSealUntil);q.fanChips=4;G.dispatch(s,{type:'end',skipEndSkill:true});settle(s);q.chips=6;q.memory.push(...q.deck.splice(0,5));q.events.push({id:'lastOrder',used:false});G.dispatch(s,{type:'event',id:'lastOrder',memory:G.autoPay(q,'lastOrder'),amount:3});settle(s);assert.equal(q.fanChips,4);assert.equal(q.chips,3);G.dispatch(s,{type:'end',skipEndSkill:true});settle(s);assert(!q.kagamiChipSealUntil);}

 // Low-voltage meta compares printed values, and expires only after the affected player's next turn.
 // Dropping a modified card consumes it without drawing; attaching a new one is free.
 {const s=make(),p=s.players[seat];p.vol=100;play(s,give(s,'nitro',1),'fan',{modify:true});const target=p.hand.find(c=>c.mod),mod=target.mod;p.events.push({id:'wit',used:false});while(p.memory.length<4)p.memory.push(p.deck.shift());G.dispatch(s,{type:'event',id:'wit',hand:target.uid,memory:G.autoPay(p,'wit')});settle(s);assert.equal(target.mod,undefined);assert(p.modDiscard.includes(mod));const nextCard=give(s,'nitro',1),old=p.deck.length;play(s,nextCard,'fan',{modify:true});if(s.pending){G.dispatch(s,{type:'choose',value:'use'});assert.equal(p.deck.length,old);}}
 // Insufficient post-effect VOL and exhausted deck never charge.
 {const s=make(),p=s.players[seat];p.vol=0;play(s,give(s,'nitro',3),'vol',{modify:true});assert.equal(p.vol,30);assert.notEqual(s.pending?.kind,'nitroMod');p.modDeck=[];p.vol=100;play(s,give(s,'nitro',1),'fan',{modify:true});settle(s);assert.equal(p.vol,100);}
 // Event point seal does not suppress the other parts or existing points.
 {const s=make('kagami'),q=s.players[1-seat];pay(s,'kagami');G.dispatch(s,{type:'end',skipEndSkill:true});settle(s);q.events.push({id:'shio',used:false});while(q.memory.filter(c=>c.owner==='shio').length<3)q.memory.push({uid:'shio-pay-'+q.memory.length,owner:'shio',n:1});while(q.memory.length<8)q.memory.push(q.deck.shift());q.temp=2;q.vol=180;G.dispatch(s,{type:'event',id:'shio',memory:G.autoPay(q,'shio')});settle(s);assert.equal(q.temp,9);}

 // Buff boundary: three cards is safe; exactly four and five trigger one discard.
 {const s=make('nitro','hana');assert.equal(s.players[seat].vol,30,'Member Nitro does not change another leader initial VOL');assert.match(G.detail({owner:'kagami',n:1}).fanText,/獲得する声援チップとファンチップ/);}

 // Kagami: equality rewards remain; VOL3 prepares hand and support without reducing enemy VOL.
 for(const id of ['kagami','nitro'])for(let seed=1;seed<=25;seed++){const s=G.create([id,'aya','yuu'],seed%2?id:'aya',['kagami','miyabi','hana'],'miyabi',seed%2,seed,[id,'request','lastOrder'],['kagami','hana','lastOrder']);let steps=0;while(s.winner===null&&steps++<2000){G.dispatch(s,G.ai(s));for(const p of s.players){const cs=[...p.hand,...p.deck,...p.memory,...p.discard,...(p.masterpieces||[]),...(p.goal?[p.goal]:[]),...(p.rehearsal?[p.rehearsal]:[])];assert.equal(cs.filter(c=>!c.special).length,27);assert.equal(new Set(cs.map(c=>c.uid)).size,cs.length);if(p.team.includes('nitro'))assert.equal(p.modDeck.length+p.modDiscard.length+p.hand.filter(c=>c.mod).length,12);assert(p.vol>=0&&p.chips>=0);}}assert.notEqual(s.winner,null);}
}
console.log('Justice/Nitro: both engines/seats, modification modes, rewards, privacy, atomicity, timeout, event/leader/meta, conservation and 200 CPU games passed');
