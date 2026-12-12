import assert from 'node:assert/strict';
import {IDOL as live} from '../room-server/idol-engine.mjs';
import {proposal,ensemble,encoreDraw,encoreDraw3,decision} from '../scripts/study-mizuchi-routes.mjs';
let serial=0;
for(const G of [live,proposal,ensemble,encoreDraw,encoreDraw3])for(const seat of [0,1])for(const sealed of [false,true]){
 const own=['mizuchi','hana','kayo'],enemy=['hana','kayo','natsume'];const s=seat?G.create(enemy,'hana',own,'mizuchi',1,19,enemy,own):G.create(own,'mizuchi',enemy,'hana',0,19,own,enemy);
 while(s.pending)G.dispatch(s,G.ai(s));const p=s.players[seat];p.vol=100;p.songSeal=sealed;
 function play(n){const c={uid:'route-test'+serial++,owner:'mizuchi',n};p.hand.push(c);G.dispatch(s,{type:'play',card:c.uid,mode:'vol',actors:G.actors(p,c)});while(s.pending)G.dispatch(s,G.ai(s));assert(p.masterpieces.some(x=>x.uid===c.uid));assert(!p.memory.some(x=>x.uid===c.uid));}
 play(3);assert.equal(p.vol,G===live?140:130);assert.deepEqual(p.ready,G===live?[false,false,false]:G===ensemble?[true,true,true]:[true,false,false]);
 if(G!==live){play(1);assert(!p.ready[0],'same-turn second song never repeats encore');G.dispatch(s,{type:'end'});while(s.pending)G.dispatch(s,G.ai(s));G.dispatch(s,{type:'end'});while(s.pending)G.dispatch(s,G.ai(s));play(3);assert(p.ready[0]);if(G===ensemble)assert(p.ready.every(Boolean));}
}
for(const G of [proposal,ensemble,encoreDraw,encoreDraw3]){
 const s=G.create(['mizuchi','hana','kayo'],'mizuchi',['hana','kayo','natsume'],'hana',0,41);while(s.pending)G.dispatch(s,G.ai(s));const p=s.players[0];p.vol=100;const c={uid:'fan-no-encore',owner:'mizuchi',n:3};p.hand.push(c);G.dispatch(s,{type:'play',card:c.uid,mode:'fan',actors:[0,1,2]});while(s.pending)G.dispatch(s,G.ai(s));assert.deepEqual(p.ready,[false,false,false]);assert.equal(p.mizuchiEncoreTurn,undefined);
 const e=G.create(['mizuchi','hana','kayo'],'hana',['hana','kayo','natsume'],'hana',0,42);while(e.pending)G.dispatch(e,G.ai(e));const q=e.players[0];q.star='mizuchi';q.hand.push({uid:'not-leader',owner:'mizuchi',n:3});G.dispatch(e,{type:'play',card:'not-leader',mode:'vol',actors:[0,1,2]});while(e.pending)G.dispatch(e,G.ai(e));assert.deepEqual(q.ready,[false,false,false]);
}
// A study action cannot add fields to a real match or act for the other seat.
for(const policy of ['live','points','special','hybrid']){let s=live.create(['mizuchi','hana','kayo'],'mizuchi',['nitro','iehime','machi'],'nitro',0,71);let steps=0;while(s.winner===null&&steps++<2200){const i=s.pending?.p??s.active,a=decision(s,policy,0);assert.deepEqual(live.validateAction(a).type,a.type);s=live.peerAction(s,a,i);}assert(steps<2200);assert.notEqual(s.winner,null);}
console.log('Mizuchi study: original rules untouched; prototype once-per-turn/leader-only/VOL-only, participants/seal/expiry, archive invariant and legal policy actions passed');
