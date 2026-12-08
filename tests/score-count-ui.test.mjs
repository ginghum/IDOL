import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const rooms=readFileSync(new URL('../rooms.js',import.meta.url),'utf8');
function client(){
 let now=0,serial=0;
 const timers=new Map(),nodes=new Map(),scores=[0,1].map(()=>({textContent:'0',classList:{toggle(){}}}));
 const document={hidden:false,querySelectorAll(selector){const match=selector.match(/^\[data-score-player="([01])"\]$/);return match?[scores[Number(match[1])]]:[];},querySelector(selector){if(!nodes.has(selector))nodes.set(selector,{innerHTML:'',textContent:'',classList:{toggle(){}},setAttribute(){},querySelector:()=>null});return nodes.get(selector);},addEventListener(){}};
 const storage={getItem:()=>null,setItem(){},removeItem(){}};
 const c=vm.createContext({document,localStorage:storage,sessionStorage:storage,crypto:webcrypto,URLSearchParams,AbortController,location:{search:'',pathname:'/IDOL/',hash:''},history:{replaceState(){}},console,
  setTimeout(fn,ms){const id=++serial;timers.set(id,{fn,at:now+ms});return id;},clearTimeout(id){timers.delete(id);}});
 vm.runInContext(code+'\n'+rooms,c);
 const run=s=>vm.runInContext(s,c);
 function advance(ms){const end=now+ms;let count=0;while(true){const next=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;assert(++count<1000);now=next[1].at;timers.delete(next[0]);next[1].fn();}now=end;}
 run(`function fixture(){resetScoreDisplay();net=null;state=IDOL.create(['kayo','hana','natsume'],'kayo',['machi','hana','haru'],'machi',0,81);screen='match';modal=null;resultShown=false;state.players.forEach(p=>p.fans=[]);render();}
 function fanPlay(type){const p=state.players[state.active];p.vol=100;const c=p.deck.find(c=>c.n===1&&c.owner===p.team[0]);p.deck=p.deck.filter(x=>x!==c);p.hand.push(c);p.ready.fill(true);state.row[0]={uid:'score-fan',type,lock:null};send({type:'play',card:c.uid,actors:[0],mode:'fan'});}`);
 return {run,advance,nodes,scores,timers,context:c,document};
}

// A real core-fan acquisition counts 0 -> 1 -> 2 -> 3 without mutating game state.
{
 const x=client();x.run("fixture();fanPlay('core')");
 assert.equal(x.run('IDOL.score(state.players[0])'),3);
 assert.equal(x.run('displayedScore(state.players[0],0)'),0);
 const snapshot=x.run('JSON.stringify(state)');
 for(const n of [1,2,3]){x.advance(250);assert.equal(x.scores[0].textContent,String(n));assert.equal(x.run('displayedScore(state.players[0],0)'),n);if(n===1)x.run('render()');}
 x.advance(300);assert.equal(x.run('scoreCountsBusy()'),false);assert.equal(x.run('JSON.stringify(state)'),snapshot);
 // Removing that spectator counts down in unit steps, too.
 x.run("state.pending={kind:'trouble',p:0,options:['score-fan'],text:'戻す観客'};send({type:'choose',value:'score-fan'})");
 for(const n of [2,1,0]){x.advance(250);assert.equal(x.scores[0].textContent,String(n));}
 x.advance(300);assert.equal(x.run('IDOL.score(state.players[0])'),0);
}

// A real board slide must finish before counting; finishing a count preserves board nodes.
{
 const x=client();x.run('fixture();state.players[0].fanChips=3;render()');
 let finish;
 const animated={dataset:{id:'survivor'},getBoundingClientRect:()=>({left:120,top:20,width:80,height:100}),animate(){return {finished:new Promise(resolve=>{finish=resolve;})};}};
 const select=x.document.querySelectorAll.bind(x.document);
 x.document.querySelectorAll=s=>s==='.audience-line > .audience-card'?[animated]:select(s);
 x.nodes.set('.audience-deck > span',{getBoundingClientRect:()=>({left:0,top:20,width:30,height:100})});
 x.context.requestAnimationFrame=fn=>x.context.setTimeout(fn,16);
 x.run("animateMotion({row:[{id:'survivor',rect:{left:0,top:20,width:80,height:100}}],handIds:[]})");
 x.advance(1016);assert.equal(typeof finish,'function');assert.equal(x.run('displayedScore(state.players[0],0)'),0);
 finish();await new Promise(setImmediate);
 x.advance(249);assert.equal(x.run('displayedScore(state.players[0],0)'),0);
 x.advance(1);assert.equal(x.scores[0].textContent,'1');
 x.advance(500);assert.equal(x.scores[0].textContent,'3');
 x.nodes.get('#app').innerHTML='preserved board';
 x.advance(300);assert.equal(x.run('scoreCountsBusy()'),false);assert.equal(x.nodes.get('#app').innerHTML,'preserved board');
}

// The real engine has already decided 21, but the result waits for 19 -> 20 -> 21.
{
 const x=client();x.run("fixture();state.players[0].fanChips=19;resetScoreDisplay();render();fanPlay('heavy')");
 assert.equal(x.run('state.winner'),0);assert.equal(x.run('IDOL.score(state.players[0])'),21);
 assert.equal(x.run('displayedScore(state.players[0],0)'),19);
 assert(!x.nodes.get('#modal').innerHTML.includes('あなたの勝利'));
 x.advance(250);assert.equal(x.scores[0].textContent,'20');assert(!x.nodes.get('#modal').innerHTML.includes('あなたの勝利'));
 x.advance(250);assert.equal(x.scores[0].textContent,'21');assert(!x.nodes.get('#modal').innerHTML.includes('あなたの勝利'));
 x.advance(299);assert(!x.nodes.get('#modal').innerHTML.includes('あなたの勝利'));
 x.advance(1);assert.match(x.nodes.get('#modal').innerHTML,/あなたの勝利/);assert.equal(x.run('resultShown'),true);
}

// New snapshots during counting preserve each change instead of jumping or restarting.
{
 const x=client();x.run('fixture();state.players[0].fanChips=3;render()');x.advance(250);
 x.run('state.players[0].fanChips=1;render()');
 for(const n of [2,3,2,1]){x.advance(250);assert.equal(x.scores[0].textContent,String(n));}
 x.advance(300);assert.equal(x.run('scoreCountsBusy()'),false);
 x.run('state.players[0].fanChips=-2;render()');
 for(const n of [0,-1,-2]){x.advance(250);assert.equal(x.scores[0].textContent,String(n));}
}

// Both online seat views delay the result, including the loser, through repeated polls.
for(const seat of [0,1]){
 const x=client();
 x.run(`fixture();const serverMatch=JSON.parse(JSON.stringify(state));serverMatch.players[0].fanChips=19;
 net=roomNet({team:['kayo','hana','natsume'],leader:'kayo',events:['kayo','hana','natsume'],first:'0'});
 function accept(rev,phase,round=1){roomAccept(net,{protocol:ROOM_PROTOCOL,code:'test',rev,phase,round,now:Date.now(),deadline:0,joined:true,readyLocal:true,state:IDOL.publicView(serverMatch,${seat})});}
 accept(1,'playing');serverMatch.players[0].fanChips=22;serverMatch.winner=0;accept(2,'ended');`);
 assert.equal(x.run('modal.kind'),'result');assert.equal(x.nodes.get('#modal').innerHTML,'');
 x.advance(250);assert.equal(x.scores[seat].textContent,'20');x.run("accept(2,'ended')");
 x.advance(250);assert.equal(x.scores[seat].textContent,'21');assert.equal(x.nodes.get('#modal').innerHTML,'');
 x.advance(250);assert.equal(x.scores[seat].textContent,'22');assert.equal(x.nodes.get('#modal').innerHTML,'');
 x.advance(300);assert.match(x.nodes.get('#modal').innerHTML,seat?/あなたの敗北/:/あなたの勝利/);
 assert(!x.nodes.get('#modal').innerHTML.includes('data-action="close"'));
}

// Leaving, resuming or starting a new round invalidates even already queued callbacks.
{
 const x=client();x.run('fixture();state.players[0].fanChips=5;render()');
 const stale=[...x.timers.values()][0].fn;
 x.run("screen='setup';render()");stale();assert.equal(x.run('scoreCountsBusy()'),false);
 x.run("screen='match';state.players[0].fanChips=8;render()");assert.equal(x.run('displayedScore(state.players[0],0)'),8);
 x.run("state.players[0].fanChips=12;render()");
 x.run("net={mode:'room',code:'test',round:2};state.players[0].fanChips=0;state.winner=null;modal={kind:'opening'};render()");
 x.advance(1000);assert.equal(x.run('displayedScore(state.players[0],0)'),0);assert.equal(x.run('modal.kind'),'opening');
}
console.log('Score display: unit increases/decreases, negative points, 19/20/21 before victory, online winner/loser and repeated polls, queued updates, reset/resume/rematch and unchanged game state passed');
