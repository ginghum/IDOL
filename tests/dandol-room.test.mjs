import assert from 'node:assert/strict';
import {handle,PROTOCOL} from '../room-server/rooms.mjs';
class Bucket{constructor(){this.map=new Map();this.n=0;}async get(k){const x=this.map.get(k);return x?{etag:x.etag,json:async()=>JSON.parse(x.value)}:null;}async put(k,value){const etag=String(++this.n);this.map.set(k,{value,etag});return {etag};}}
const env={BUCKET:new Bucket()},tokens=['a'.repeat(48),'b'.repeat(48)];
const config={team:['mitsuha','miyabi','madoka'],leader:'mitsuha',events:['mitsuha','miyabi','madoka'],first:0};
async function req(path='',body,seat=0){const r=await handle(new Request('https://test/api/rooms'+path,{method:body?'POST':'GET',headers:{authorization:'Bearer '+tokens[seat]},...(body?{body:JSON.stringify(body)}:{})}),env);return {status:r.status,...await r.json()};}
assert.equal((await req('',{protocol:PROTOCOL,ticket:tokens[0],config:{...config,presentationMode:'invalid'}})).status,400);
const made=await req('',{protocol:PROTOCOL,ticket:tokens[0],flow:'selection',config:{...config,presentationMode:'dandol'}}),path='/'+made.code;
const joined=await req(path+'/join',{protocol:PROTOCOL,ticket:tokens[1],config},1);
assert.deepEqual(joined.presentationModes,['jodol','dandol']);assert.equal(joined.state,null);assert(!JSON.stringify(joined).includes(tokens[0]));
await req(path+'/prepare',{round:1,config:{...config,presentationMode:'dandol'}});
const opening=await req(path+'/prepare',{round:1,config},1);
assert.equal(opening.phase,'opening');assert.deepEqual(opening.presentationModes,['jodol','dandol']);
const host=await req(path);assert.deepEqual(host.presentationModes,['dandol','jodol']);assert.equal(host.configLocal.presentationMode,'dandol');
assert(host.state.players[1].hand.every(c=>!c.owner));
// Real actions preserve the spawned fan's source mode for both clients.
await req(path+'/ready',{});await req(path+'/ready',{},1);
const storageKey='rooms/'+made.code+'.json';let fixture=JSON.parse(env.BUCKET.map.get(storageKey).value);fixture.state.active=0;fixture.state.pending=null;fixture.state.queue=[];
const p=fixture.state.players[0];let card=p.hand.find(c=>c.owner==='mitsuha'&&c.n===1);if(!card){const at=p.deck.findIndex(c=>c.owner==='mitsuha'&&c.n===1);card=p.deck.splice(at,1)[0];p.hand.push(card);}p.ready=[true,true,true];fixture.rev++;await env.BUCKET.put(storageKey,JSON.stringify(fixture));
const action=await req(path+'/action',{rev:fixture.rev,requestId:'mixed-local-fan',action:{type:'play',card:card.uid,mode:'vol',actors:[0]}});assert.equal(action.status,200);assert.equal(action.move.p,0);
const rival=await req(path,undefined,1);assert.equal(rival.move.p,1);
fixture=JSON.parse(env.BUCKET.map.get(storageKey).value);const fan=[...fixture.state.row,...fixture.state.audience].find(f=>f.type==='local');assert.equal(fan.presentationMode,'dandol');
// Reveal it without exposing any hidden deck cards, then read both seat views.
fixture.state.audience=fixture.state.audience.filter(f=>f.uid!==fan.uid);if(!fixture.state.row.includes(fan)){fixture.state.audience.push(fixture.state.row.shift());fixture.state.row.unshift(fan);}await env.BUCKET.put(storageKey,JSON.stringify(fixture));
for(const seat of [0,1]){const view=await req(path,undefined,seat);assert.equal(view.state.row.find(f=>f.uid===fan.uid).presentationMode,'dandol');assert(view.state.players[1].hand.every(c=>!c.owner));}
// Legacy stored rooms without metadata remain JODOL.
const key='rooms/'+made.code+'.json',record=JSON.parse(env.BUCKET.map.get(key).value);record.seats.forEach(s=>delete s.config.presentationMode);await env.BUCKET.put(key,JSON.stringify(record));
assert.deepEqual((await req(path)).presentationModes,['jodol','jodol']);
console.log('DANDOL room metadata: validation, mixed seats, prepare/reconnect, hidden hands and legacy fallback passed');
