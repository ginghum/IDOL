import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const h=readFileSync(new URL('../index.html',import.meta.url),'utf8'),code=h.match(/<script>([\s\S]*?)<\/script>/)[1],nodes=new Map(),listeners={},document={querySelectorAll:()=>[],querySelector(k){if(!nodes.has(k))nodes.set(k,{innerHTML:'',querySelector:()=>null});return nodes.get(k);},addEventListener(k,fn){listeners[k]=fn;}};
new Function('document','localStorage','setTimeout','clearTimeout','assert','listeners',code+String.raw`
const click=(action,id)=>listeners.click({target:{closest:()=>({dataset:{action,id},disabled:false})}});
for(const mode of ['jodol','dandol'])for(const repeat of [false,true]){
 idolMode=mode;net=null;state=IDOL.create(['ichiru','juliet','kayo'],repeat?'juliet':'kayo',['kayo','hana','rai'],'kayo',0,123);screen='match';state.pending=null;state.queue=[];const p=state.players[0];p.hand=[{uid:'ichiru-ui',owner:'ichiru',n:3}];p.vol=repeat?120:100;p.ready=[true,true,true];state.row.forEach(f=>f.type='light');state.audience.forEach(f=>f.type='light');click('song','ichiru-ui');assert(!optionalUnavailable(p.hand[0],p,'ichiruFan',0));
 for(let j=0;j<(repeat?2:1);j++)listeners.change({target:{dataset:{field:'optional',key:'shared',index:String(j)},checked:true}});
 assert.equal(optionalChoices(p.hand[0],p,'fan').ichiruFan.every(Boolean),true);click('play-fan');assert.equal(state.players[0].vol,repeat?0:40);assert.equal(state.players[0].fans.length,repeat?7:5);
 state=IDOL.create(['chitose','hana','rai'],'chitose',['kayo','hana','rai'],'kayo',0,123);modal=null;renderModalContent();let view=$('#modal').innerHTML;assert(view.includes('data-id="use"'));assert(view.includes('data-id="skip"'));click('choose','skip');assert(!state.row[2].plusOne);
}
net=null;team=['kayo','machi','natsume'];leader='kayo';chosenEvents=['kayo','machi','natsume'];const draft=JSON.stringify({team,leader,chosenEvents});state=IDOL.create(team,leader,['kayo','hana','rai'],'kayo',0,32);screen='match';modal={kind:'opening'};renderModalContent();assert(!$('#modal').innerHTML.includes('data-action="opening-cancel"'));const opening=state;click('opening-cancel');assert.equal(screen,'match');assert.equal(state,opening);assert.equal(JSON.stringify({team,leader,chosenEvents}),draft);
state=IDOL.create(team,leader,['kayo','hana','rai'],'kayo',0,32);screen='match';net={mode:'room',code:'test',phase:'opening',presentationModes:['dandol','jodol']};
for(const kind of ['opening','online-ready','lineup-wait']){modal={kind};renderModalContent();assert.equal($('#modal').innerHTML.includes('data-action="online-unprepare"'),kind==='lineup-wait',kind+' cancellation boundary');}
`)(document,{getItem:()=>null,setItem(){},removeItem(){}},()=>0,()=>{},assert,listeners);
console.log('Dec19 UI: actual Ichiru 100-VOL/repeat120 checkbox clicks in both modes, optional Chitose, CPU draft-preserving cancellation and all room prebattle cancel buttons passed');
