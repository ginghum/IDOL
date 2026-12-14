import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {IDOL as server} from '../room-server/idol-engine.mjs';
const h=readFileSync(new URL('../index.html',import.meta.url),'utf8'),src=h.match(/const IDOL = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0],browser=new Function(src+';return IDOL')();
for(const G of [server,browser])for(const seat of [0,1])for(const owner of ['urumi','minerva','misa','akina','mimino','ichiru','hotaru','aya'])for(const n of [1,2,3])for(const mode of ['vol','fan'])for(const repeated of [false,true]){
const keys=G.songChoiceKeys({owner,n},mode);if(!keys.length)continue;const own=[owner,'juliet','hana'],enemy=['kayo','hana','natsume'],lead=repeated?'juliet':owner;
function make(){const s=seat?G.create(enemy,'kayo',own,lead,seat,718,enemy,own):G.create(own,lead,enemy,'kayo',seat,718,own,enemy);let z=0;while(s.pending&&z++<40)G.dispatch(s,G.ai(s));const p=s.players[seat],q=s.players[1-seat];p.vol=200;p.chips=8;p.stimulus=3;q.fans=Array.from({length:6},(_,j)=>({uid:'enemy'+j,type:'light',lock:null}));s.row=Array.from({length:3},(_,j)=>({uid:'row'+j,type:'light',lock:null}));s.audience=Array.from({length:30},(_,j)=>({uid:'aud'+j,type:'light',lock:null}));p.hand.push({uid:'test',owner,n});return s;}
const count=repeated&&n===3?2:1;
for(const values of [Array(count).fill(false),Array(count).fill(true),...(count===2?[[true,false],[false,true]]:[])]){
 const planned=make(),manual=make(),a={type:'play',card:'test',actors:G.actors(planned.players[seat],{owner,n}),mode};
 const choices=Object.fromEntries(keys.map(k=>[k,values]));G.dispatch(planned,{...a,choices});G.dispatch(manual,a);
 function settle(s,auto){const counters={};let steps=0;while(s.pending&&s.winner===null){assert(++steps<100);const z=s.pending,k=z.kind==='prism'?z.op:z.kind;let action=G.ai(s);if(!auto&&choices[k]){const use=choices[k][counters[k]||0];counters[k]=(counters[k]||0)+1;action={type:'choose',value:use?(k==='akinaReturn'?'return':k==='ayaReady'?'all':'use'):'skip'};}G.dispatch(s,action);}}
 settle(planned,true);settle(manual,false);assert.deepEqual(planned,manual,owner+' '+n+' '+mode+' '+values+' preserves timing/results including repeats');
}
const s=make(),a={type:'play',card:'test',actors:G.actors(s.players[seat],{owner,n}),mode},snap=JSON.stringify(s);for(const choices of [{forged:[true]},{[keys[0]]:[true,true,true]},{[keys[0]]:['true']}]){assert.throws(()=>G.peerAction(s,{...a,choices},seat));assert.equal(JSON.stringify(s),snap);}
}
for(const G of [server,browser])for(const id of ['hikari','hataori','queen','kana','riri','maimai','dragon','homura','emi'])for(const n of [1,2,3])for(const mode of ['vol','fan'])assert.deepEqual(G.songChoiceKeys({owner:id,n},mode),[],'target/count decisions stay manual');
console.log('Optional checkboxes: both engines/seats/eight owners/modes, OFF/ON and mixed double activations exactly match original queued choices; invalid payloads atomic; target/count groups unchanged');
