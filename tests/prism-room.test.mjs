import assert from 'node:assert/strict';
import {handle,PROTOCOL} from '../room-server/rooms.mjs';
class Bucket{
 map=new Map(); serial=0;
 async get(k){const x=this.map.get(k);return x?{etag:x.etag,json:async()=>JSON.parse(x.value)}:null;}
 async put(k,value,{onlyIf}={}){const old=this.map.get(k);if(onlyIf instanceof Headers){if(old&&onlyIf.get('if-none-match')==='*')return null;}else if(onlyIf?.etagMatches&&onlyIf.etagMatches!==old?.etag)return null;const etag=String(++this.serial);this.map.set(k,{value,etag});return {etag};}
}
for(const seat of [0,1]){
 const env={BUCKET:new Bucket()},tokens=['h'.repeat(48),'g'.repeat(48)],unit=['ageha','mimino','dragon'];let serial=0,code;
 const config={team:unit,leader:'ageha',events:unit,first:'0',timeLimit:true};
 async function req(path='',data,who=0){const res=await handle(new Request('https://test/api/rooms'+path,{method:data?'POST':'GET',headers:{authorization:'Bearer '+tokens[who],'content-type':'application/json'},...(data?{body:JSON.stringify(data)}:{})}),env);return {status:res.status,data:await res.json()};}
 let a=await req('',{ticket:tokens[0],config,protocol:PROTOCOL,flow:'selection'});assert.equal(a.status,200);code=a.data.code;
 await req('/'+code+'/join',{ticket:tokens[1],config,protocol:PROTOCOL},1);await req('/'+code+'/prepare',{config,round:1});await req('/'+code+'/prepare',{config,round:1},1);await req('/'+code+'/ready',{});await req('/'+code+'/ready',{},1);
 function read(){return JSON.parse(env.BUCKET.map.get('rooms/'+code+'.json').value);}
 async function save(r){await env.BUCKET.put('rooms/'+code+'.json',JSON.stringify(r));}
 async function action(action,who){const v=await req('/'+code,undefined,who);return req('/'+code+'/action',{rev:v.data.rev,requestId:'prism-room-action-'+(++serial),action},who);}
 let r=read();r.state.active=seat;r.state.pending=null;r.state.queue=[];const p=r.state.players[seat];p.star='ageha';p.futureEligible=true;p.masterpieces=[1,2,3].flatMap(n=>Array.from({length:3},(_,j)=>({uid:'master'+n+j,owner:'ageha',n})));r.state.players[1-seat].star='dragon';p.futureGranted=true;p.futureCompleted=true;p.ready=[false,false,false];p.hand.push({uid:'future-api',owner:'ageha',n:0,special:'future'});await save(r);
 a=await action({type:'future',card:'future-api'},seat);assert.equal(a.status,400);assert(read().state.players[seat].hand.some(c=>c.uid==='future-api'));
 r=read();r.state.winner=null;r.phase='playing';r.state.players[seat].ready=[true,false,false];r.state.row=Array.from({length:3},(_,j)=>({uid:'row'+j,type:'dream',lock:null}));r.state.audience=Array.from({length:25},(_,j)=>({uid:'aud'+j,type:'dream',lock:null}));await save(r);
 a=await action({type:'future',card:'future-api'},1-seat);assert.equal(a.status,400);
 // Ageha's VOL action draws without search candidates; hidden decks remain hidden.
 r=read();r.state.winner=null;r.phase='playing';r.state.players[seat].ready=[true,true,true];r.state.players[seat].hand.push({uid:'draw-api',owner:'ageha',n:1});await save(r);
 a=await action({type:'play',card:'draw-api',mode:'vol',actors:[0]},seat);assert.equal(a.status,200);assert.equal(a.data.state.pending,null);
 const other=await req('/'+code,undefined,1-seat);assert(other.data.state.players[1].deck.every(c=>!c.owner));assert(other.data.state.players[1].hand.every(c=>!c.owner));
 r=read();r.state.players[seat].ready[0]=true;r.state.players[1-seat].fanChips=1;await save(r);
 const behind=JSON.stringify(read().state);a=await action({type:'future',card:'future-api'},seat);assert.equal(a.status,400);assert.equal(JSON.stringify(read().state),behind,'Behind-score Future is rejected without changing state');
 r=read();r.state.players[1-seat].fanChips=0;await save(r);
 a=await action({type:'future',card:'future-api'},seat);assert.equal(a.status,200,JSON.stringify(a.data));assert.equal(a.data.state.players[0].fans.length,0);assert(!a.data.state.players[0].ready[0]);assert.equal(a.data.state.players[0].hand.some(c=>c.special==='future'),false);assert.equal(a.data.state.winner,0);assert.equal(a.data.phase,'ended');
 await req('/'+code+'/leave',{},seat);await req('/'+code+'/leave',{},1-seat);
}
console.log('PRISM rooms: both seats, roster acceptance, Future special-victory authority/ready/seat result, ordinary draws and hidden decks passed');
