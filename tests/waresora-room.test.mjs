import assert from 'node:assert/strict';
import {handle,PROTOCOL} from '../room-server/rooms.mjs';
class Bucket{
 map=new Map(); serial=0;
 async get(k){const x=this.map.get(k);return x?{etag:x.etag,json:async()=>JSON.parse(x.value)}:null;}
 async put(k,value,{onlyIf}={}){const old=this.map.get(k);if(onlyIf instanceof Headers){if(old&&onlyIf.get('if-none-match')==='*')return null;}else if(onlyIf?.etagMatches&&onlyIf.etagMatches!==old?.etag)return null;const etag=String(++this.serial);this.map.set(k,{value,etag});return {etag};}
}
for(const seat of [0,1]){
 const env={BUCKET:new Bucket()},tokens=['h'.repeat(48),'g'.repeat(48)],unit=['mizuchi','juliet','minerva'];let serial=0,code;
 const config=leader=>({team:unit,leader,events:unit,first:'0',timeLimit:true});
 async function req(path='',data,who=0){const res=await handle(new Request('https://test/api/rooms'+path,{method:data?'POST':'GET',headers:{authorization:'Bearer '+tokens[who],'content-type':'application/json'},...(data?{body:JSON.stringify(data)}:{})}),env);return {status:res.status,data:await res.json()};}
 let a=await req('',{ticket:tokens[0],config:config(seat===0?'minerva':'juliet'),protocol:PROTOCOL,flow:'selection'});assert.equal(a.status,200);code=a.data.code;
 a=await req('/'+code+'/join',{ticket:tokens[1],config:config(seat===1?'minerva':'juliet'),protocol:PROTOCOL},1);assert.equal(a.data.phase,'selecting');assert.equal(a.data.state,null);
 await req('/'+code+'/prepare',{config:config(seat===0?'minerva':'juliet'),round:1});await req('/'+code+'/prepare',{config:config(seat===1?'minerva':'juliet'),round:1},1);await req('/'+code+'/ready',{});await req('/'+code+'/ready',{},1);
 function read(){return JSON.parse(env.BUCKET.map.get('rooms/'+code+'.json').value);}
 async function save(r){await env.BUCKET.put('rooms/'+code+'.json',JSON.stringify(r));}
 async function action(action,who){const v=await req('/'+code,undefined,who);return req('/'+code+'/action',{rev:v.data.rev,requestId:'waresora-action-'+(++serial),action},who);}
 let r=read();r.state.active=1-seat;r.state.players[1-seat].chips=6;r.state.players[1-seat].ready=[false,false,false];r.state.players[seat].memory=Array.from({length:5},(_,j)=>({uid:'counter'+j,owner:j<2?'minerva':'juliet',n:1}));await save(r);
 a=await action({type:'support',effect:'refresh'},1-seat);assert.equal(a.status,200);assert.equal(a.data.clockMode,'choice');assert.equal(a.data.state.pending.p,1);assert.equal(a.data.state.pending.options.length,0);assert.equal(a.data.state.players[0].chips,0);
 a=await req('/'+code,undefined,seat);assert.equal(a.data.state.pending.p,0);assert(a.data.state.pending.options.length>1);const remaining=a.data.turnRemaining;
 assert.equal((await action({type:'choose',value:'skip'},1-seat)).status,400);
 for(let j=0;j<5;j++){a=await action({type:'choose',value:'counter'+j},seat);assert.equal(a.status,200);}
 assert.equal(a.data.clockMode,'turn');assert.equal(a.data.state.players[0].chips,4);assert.deepEqual(a.data.state.players[1].ready,[false,false,false]);assert(a.data.turnRemaining<=remaining);
 r=read();r.state.active=seat;r.state.pending=null;r.state.queue=[];r.state.players[seat].star='juliet';r.state.players[seat].masterpieces=Array.from({length:9},(_,j)=>({uid:'master'+j,owner:'juliet',n:Math.floor(j/3)+1}));r.state.players[seat].curtainGranted=true;r.state.players[seat].curtainCompletedTurn=0;r.state.players[seat].fanChips=1;r.state.players[seat].ready=[true,false,true];r.state.players[seat].hand.push({uid:'final-curtain',owner:'juliet',n:0,special:'curtain'});await save(r);
 a=await action({type:'curtain',card:'final-curtain'},seat);assert.equal(a.status,400);assert.equal(read().state.winner,null);assert(read().state.players[seat].hand.some(c=>c.uid==='final-curtain'));r=read();r.state.players[seat].ready=[false,true,false];await save(r);
 a=await action({type:'curtain',card:'final-curtain'},seat);assert.equal(a.status,200);assert.deepEqual(a.data.state.players[0].ready,[false,false,false]);assert.equal(a.data.phase,'ended');assert.equal(a.data.state.winner,0);assert.equal(a.data.state.endReason,'curtain');assert.equal((await req('/'+code,undefined,1-seat)).data.state.winner,1);
 await req('/'+code+'/leave',{},seat);await req('/'+code+'/leave',{},1-seat);
}
console.log('Waresora rooms: selection flow, both seats, reaction authority/payment/privacy, paused clock and special-victory remapping passed');
