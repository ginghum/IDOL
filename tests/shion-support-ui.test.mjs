import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),code=html.match(/<script>([\s\S]*?)<\/script>/)[1],nodes=new Map(),listeners={};
const document={querySelectorAll:()=>[],querySelector(k){if(!nodes.has(k))nodes.set(k,{innerHTML:'',textContent:'',classList:{toggle(){}},setAttribute(){},querySelector:()=>null});return nodes.get(k);},addEventListener(k,f){listeners[k]=f;}};
new Function('document','localStorage','setTimeout','clearTimeout','assert','listeners',code+String.raw`
const click=(action,id)=>listeners.click({target:{closest:()=>({dataset:{action,id},disabled:false})}});
state=IDOL.create(['shion','madoka','urumi'],'shion',['kayo','hana','natsume'],'kayo',0,81);screen='match';modal=null;state.players[0].chips=3;state.players[1].fans=[{uid:'core',type:'core',lock:null},{uid:'light',type:'light',lock:null}];render();
assert.match($('#app').innerHTML,/✦3 家族を置く／移す/);assert.match($('#app').innerHTML,/家族 0\/1枚/);
let snapshot=JSON.stringify(state);click('family-support');assert.match($('#modal').innerHTML,/確定時に声援3枚/);assert.match($('#modal').innerHTML,/data-action="family-target"/);assert.equal(JSON.stringify(state),snapshot);
click('close');assert.equal(JSON.stringify(state),snapshot,'Cancelling is free');click('family-support');click('family-target','core');assert.equal(state.players[0].chips,0);assert.equal(state.players[0].familyPoints,3);assert.match($('#app').innerHTML,/家族 使用済み/);
state=IDOL.peerAction(state,{type:'end'},0);state=IDOL.peerAction(state,{type:'end'},1);state.players[0].chips=3;render();click('family-support');assert.equal(modal.from,'core');assert.match($('#modal').innerHTML,/コアファン<\/span>から移動/);click('family-target','light');assert.equal(state.players[0].familyPoints,1);assert.equal(state.players[1].fans[0].family,undefined);
state=IDOL.peerAction(state,{type:'end'},0);state=IDOL.peerAction(state,{type:'end'},1);state.players[0].moeFreeSupport=1;state.players[0].chips=0;render();click('free-support');assert.match($('#modal').innerHTML,/無料：家族を置く／移す/);click('free-family');assert.match($('#modal').innerHTML,/無料の声援効果を1回/);click('family-target','core');assert.equal(state.players[0].chips,0);assert.equal(state.players[0].moeFreeSupport,0);
assert.match(CHAR.shion.skill,/自分の各ターンに1回/);assert.deepEqual(EVENTS.shion.cost,[3,6]);
for(const n of [1,2,3]){const d=IDOL.detail({owner:'shion',n});assert(!d.volText);assert.match(d.fanText,/6人以下/);assert(d.fanText.includes('声援チップを'+(n>=2?2:1)+'枚'));}
`)(document,{getItem:()=>null,setItem(){}},()=>0,()=>{},assert,listeners);
console.log('Shion UI: paid/free family action, cancellation, movement, once-per-turn display, capacity and card descriptions passed.');
