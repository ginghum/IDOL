import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function client(store=new Map()){
 const nodes=new Map(),listeners={};
 const document={createElement:()=>({setAttribute(){},remove(){}}),body:{append(){},classList:{toggle(){}}},documentElement:{scrollTop:0,classList:{toggle(){}}},querySelectorAll:()=>[],querySelector(k){if(!nodes.has(k))nodes.set(k,{innerHTML:'',textContent:'',querySelector:()=>null,focus(){},remove(){}});return nodes.get(k);},addEventListener(k,fn){listeners[k]=fn;}};
 const context=vm.createContext({document,localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},setTimeout:()=>0,clearTimeout(){},assert,listeners,URLSearchParams,location:{search:''}});
 vm.runInContext(code,context);
 vm.runInContext(readFileSync(new URL('../rooms.js',import.meta.url),'utf8'),context);
 return {run:s=>vm.runInContext(s,context),store};
}
const c=client();
c.run(`
const click=(action,id)=>listeners.click({target:{closest:()=>({dataset:{action,id},disabled:false})}});
assert.equal(idolMode,'jodol');
// A future Special character must also be removed, not just today's Special events.
CHAR.testSpecial={...CHAR.kayo,name:'Special fixture'};IDS.push('testSpecial');EVENTS.testSpecial={...EVENTS.kayo};
team=['testSpecial','kayo','hikari'];leader='testSpecial';chosenEvents=['testSpecial','kayo',Object.keys(COLLABS)[0]];
unitName='JODOL保存';unitTarget=0;saveUnit();const stored=JSON.stringify(unitSlots);
cpuConfig={team:[...team],leader,events:['testSpecial','kayo','hikari']};
rosterFilter='series-special';eventFilter='duets';
click('idol-mode');assert.equal(idolMode,'dandol');assert.equal(localStorage.getItem(IDOL_MODE_KEY),'dandol');
assert.deepEqual(team,['kayo','hikari']);assert.equal(leader,'kayo');assert.deepEqual(chosenEvents,['kayo']);assert.equal(cpuConfig,null);
assert.equal(rosterFilter,'all');assert.equal(eventFilter,'available');assert(!modeConfigOK(unitConfig()));
assert.equal(JSON.stringify(unitSlots),stored,'Switch does not rewrite stored JODOL units');
assert.equal(rosterIDs().length,54);assert(!rosterIDs().includes('testSpecial'));
eventFilter='all';assert(compactEventIDs().every(id=>cardSeries('event',id)!=='special'));
for(const layout of ['compact','legacy']){setupLayout=layout;setupTab='members';assert.match(setupHTML(),/DANDOL ⇄/);assert(!setupHTML().includes('value="series-special"'));setupTab='events';assert(!setupHTML().includes('value="duets"'));assert(!setupHTML().includes('value="series-special"'));}
click('team','testSpecial');click('setup-event','testSpecial');assert(!team.includes('testSpecial'));assert(!chosenEvents.includes('testSpecial'));
loadUnit(0);assert.deepEqual(team,['kayo','hikari']);assert.deepEqual(chosenEvents,['kayo']);assert.equal(JSON.stringify(unitSlots),stored);
for(let n=0;n<100;n++){const draft=randomCpuConfig();assert(modeConfigOK(draft));assert(cpuConfigOK(draft));}
openCpuSetup();assert(!cpuSetupHTML().includes('data-id="testSpecial"'));click('cpu-member','testSpecial');assert(!modal.draft.team.includes('testSpecial'));click('cpu-event','testSpecial');assert(!modal.draft.events.includes('testSpecial'));modal=null;
// Incomplete lineups stay incomplete until the player chooses replacements.
start();assert.equal(screen,'setup');
team=['kayo','hikari','aya'];leader='aya';chosenEvents=['kayo','hikari','aya'];start();assert.equal(screen,'match');assert(state.players.every(p=>p.team.every(id=>cardSeries('character',id)!=='special')&&p.events.every(e=>cardSeries('event',e.id)!=='special')));
const playing=JSON.stringify(state);click('idol-mode');assert.equal(idolMode,'dandol');assert.equal(JSON.stringify(state),playing,'Mode cannot change during a match');
screen='setup';modal=null;click('idol-mode');assert.equal(idolMode,'jodol');assert(rosterIDs().includes('testSpecial'));eventFilter='all';assert(compactEventIDs().some(id=>cardSeries('event',id)==='special'));
loadUnit(0);assert(team.includes('testSpecial'));assert.equal(leader,'testSpecial');
// Online readiness locks the toggle; unconfirmed selections can still switch.
net={mode:'room',code:'1234',phase:'selecting',joined:true,rematchLocal:true};assert(idolModeLocked());click('idol-mode');assert.equal(idolMode,'jodol');net.rematchLocal=false;click('idol-mode');assert.equal(idolMode,'dandol');assert(!team.includes('testSpecial'));
net.config={team:['testSpecial','kayo','hikari'],leader:'testSpecial',events:['testSpecial','kayo','hikari'],first:0};net.round=1;net.editorKey=null;roomSelection(net);assert.deepEqual(team,['kayo','hikari']);assert.equal(leader,'kayo');assert.deepEqual(chosenEvents,['kayo','hikari']);
`);
const reloaded=client(c.store);assert.equal(reloaded.run('idolMode'),'dandol');assert.equal(reloaded.run('unitSlots.filter(Boolean).length'),0,'Unknown fixture IDs are not valid saved data');
const saved=client();saved.run(`team=['kayo','hikari','aya'];leader='kayo';chosenEvents=['kayo','hikari',Object.keys(COLLABS)[0]];unitTarget=0;saveUnit();toggleIdolMode();`);
const restored=client(saved.store);assert.equal(restored.run('unitSlots.filter(Boolean).length'),1,'DANDOL reload retains real JODOL saved units including Special events');restored.run(`loadUnit(0);assert.equal(chosenEvents.length,2);toggleIdolMode();loadUnit(0);assert.equal(chosenEvents.length,3);`);
console.log('DANDOL scaffold: mode persistence, Special exclusion, leader repair, saved-data preservation, CPU/match guards and online readiness lock passed');
