import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const nodes=new Map(),listeners={},document={querySelector(k){if(!nodes.has(k))nodes.set(k,{innerHTML:'',querySelector:()=>null});return nodes.get(k);},addEventListener(k,fn){listeners[k]=fn;}};
new Function('document','localStorage','setTimeout','clearTimeout','assert','listeners',code+String.raw`
const click=(action,id,seat)=>listeners.click({target:{closest:()=>({dataset:{action,id,p:seat},disabled:false})}});
state=IDOL.create(['ageha','mimino','ichiru'],'ageha',['kayo','hana','natsume'],'kayo',0,5);screen='match';modal=null;
state.pending={kind:'forecast',p:0,text:'予告',options:['skip','1','2','3']};renderModal();for(const n of ['1','2','3'])assert($('#modal').innerHTML.includes('data-id="'+n+'"'));assert.match($('#modal').innerHTML,/VOL30％/);
state.pending={kind:'ichiruBurst',p:0,text:'放出',options:['skip','use']};renderModal();assert.match($('#modal').innerHTML,/VOL30％/);assert.match($('#modal').innerHTML,/data-id="use"/);assert.match($('#modal').innerHTML,/data-id="skip"/);
state.pending={kind:'forecastPay',p:0,options:['skip','use']};renderModal();assert.match($('#modal').innerHTML,/VOL30％でFAN＋2/);
state.pending=null;state.players[0].forecast={n:2,turn:0,used:false};state.players[0].forecastSuccesses=2;assert.match(tableHUD(state.players[0],0),/公開予告 2人用FAN/);assert(!tableHUD(state.players[0],0).includes('成功'));assert.equal((tableHUD(state.players[0],0).match(/公開予告/g)||[]).length,1);
`)(document,{getItem:()=>null,setItem(){}},()=>0,()=>{},assert,listeners);
console.log('Four-role UI: forecast buttons/payment explanation, optional burst/skip and both public forecast/progress labels passed');
