import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {IDOL as G} from '../room-server/idol-engine.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),code=html.match(/<script>([\s\S]*?)<\/script>/)[1],nodes=new Map();
const document={createElement:()=>({setAttribute(){},remove(){}}),body:{append(){},classList:{toggle(){}}},documentElement:{scrollTop:0,classList:{toggle(){}}},querySelector(k){if(!nodes.has(k))nodes.set(k,{innerHTML:'',querySelector:()=>null,remove(){}});return nodes.get(k);},querySelectorAll:()=>[],addEventListener(){}};
const context=vm.createContext({document,localStorage:{getItem:()=>null,setItem(){}},setTimeout:()=>0,clearTimeout(){},assert});
vm.runInContext(code,context);
vm.runInContext(`
state=IDOL.create(['moe','chitose','miyabi'],'moe',['miyabi','madoka','mitsuha'],'madoka',0,54,['chitose','request','mc'],['miyabi','request','mc']);screen='match';
for(const modes of [['jodol','dandol'],['dandol','jodol']]){
 state.quizLast=null;state.pending=null;net={mode:'room',presentationModes:modes};idolMode=modes[0];const enemy=modes[1]==='dandol'?'妃究':'不破雅',other=modes[1]==='dandol'?'不破雅':'妃究';
 state.players[1].ready=[false,false,false];state.players[0].chips=10;
 modal={kind:'moe-hold'};renderModalContent();let view=$('#modal').innerHTML;assert(view.includes(enemy));assert(!view.includes(other));
 modal={kind:'event',id:'chitose'};selection={memory:[],targets:[],discard:[],target:null};renderModalContent();view=$('#modal').innerHTML;assert(view.includes(enemy));assert(!view.split('同じ制限を受ける')[0].includes(other));
 lastMove={p:1,who:'相手',title:IDOL.CHAR.miyabi.event,art:'event-miyabi',detail:''};const banner=presentationHTML(moveNotice());assert(banner.includes(modes[1]==='dandol'?DANDOL.miyabi.event:IDOL.CHAR.miyabi.event));assert.equal(banner.includes('assets/art/dandol/event-miyabi-v2.webp'),modes[1]==='dandol');
 // A shared generated spectator keeps its source mode in the row, inspect, selection, and archive, even after return.
 for(const mode of ['jodol','dandol'])for(const type of ['local','dream','believer','anti']){
  const f={uid:'provenance-'+type,type,lock:null,presentationMode:mode};state.row=[f];const snapshot=JSON.stringify(state),name=mode==='dandol'?DANDOL_TERMS[IDOL.FAN[type].name]:IDOL.FAN[type].name;
  for(const markup of [tableFan(f,0),fanHTML(f,null,state.players[0]),choiceFan(f,'choose')]){const shown=presentationHTML(markup);assert(shown.includes(name));assert.equal(shown.includes('assets/art/dandol/fan-'+type+'.webp'),mode==='dandol');}
  modal={kind:'fan-info',id:f.uid};renderModalContent();assert($('#modal').innerHTML.includes(name));assert.equal(JSON.stringify(state),snapshot);
 }
 // Opponent choice must not change the local guide / gallery mode.
 state.pending={kind:'madokaQuiz',p:1,options:['1','2','3']};modal={kind:'rules',section:'characters',character:'miyabi'};renderModalContent();assert($('#modal').innerHTML.includes(modes[0]==='dandol'?'妃究':'不破雅'));
 state.pending=null;state.quizLast={id:'quiz-'+modes[0],p:1,guess:2,event:false,cards:[{name:IDOL.CHAR.miyabi.songs[0],art:'song-miyabi-1',n:1}]};lastMove={p:0,who:'YOU',title:'回答',detail:''};lastQuizShown=null;
 const quiz=presentationHTML(moveNotice());assert(quiz.includes(modes[1]==='dandol'?DANDOL.miyabi.songs[0]:IDOL.CHAR.miyabi.songs[0]));assert.equal(quiz.includes('assets/art/dandol/song-miyabi-1-v2.webp'),modes[1]==='dandol');
 state.log=['あなた：地元ファンを獲得'];state.logSeats=[0];state.logRefs=[[{type:'local',mode:'dandol'}]];modal={kind:'table-log'};renderModalContent();assert($('#modal').innerHTML.includes('従属者を獲得'));
}
`,context);
const settle=s=>{let k=0;while(s.pending){assert(k++<100);G.dispatch(s,G.ai(s));}};
for(const seat of [0,1]){
 const s=G.create(['mitsuha','madoka','shion'],'mitsuha',['mitsuha','madoka','shion'],'mitsuha',seat,1234);s.players.forEach((p,i)=>p.presentationMode=i===seat?'dandol':'jodol');settle(s);
 const p=s.players[seat];function stage(id,n){for(const zone of ['hand','deck','memory']){const at=p[zone].findIndex(c=>c.owner===id&&c.n===n);if(at>=0){const c=p[zone].splice(at,1)[0];p.hand.push(c);p.ready=[true,true,true];p.vol=150;return c;}}throw Error('no card');}
 let c=stage('mitsuha',1);G.dispatch(s,{type:'play',card:c.uid,mode:'vol',actors:G.actors(p,c)});settle(s);
 const generated=[...s.row,...s.audience,...s.players.flatMap(p=>p.fans)].find(f=>f.type==='local');assert(generated);assert.equal(generated.presentationMode,'dandol');s.audience=s.audience.filter(f=>f.uid!==generated.uid);if(!s.row.includes(generated)){s.audience.push(s.row.shift());s.row.unshift(generated);}
 for(const perspective of [0,1]){const v=G.publicView(s,perspective);assert.equal([...v.row,...v.audience,...v.players.flatMap(p=>p.fans)].find(f=>f.uid===generated.uid)?.presentationMode,'dandol');}
 // Returning to deck and JSON persistence retain printed identity.
 p.fans.push(generated);s.row=s.row.filter(f=>f.uid!==generated.uid);s.audience=s.audience.filter(f=>f.uid!==generated.uid);const restored=JSON.parse(JSON.stringify(s));assert.equal(restored.players[seat].fans.find(f=>f.uid===generated.uid).presentationMode,'dandol');
 c=stage('madoka',1);G.dispatch(s,{type:'play',card:c.uid,mode:'vol',actors:G.actors(p,c)});assert.equal(s.pending.p,1-seat);G.dispatch(s,{type:'choose',value:'1'});settle(s);assert.equal(s.quizLast.p,seat);assert.equal(G.publicView(s,seat).quizLast.p,0);assert.equal(G.publicView(s,1-seat).quizLast.p,1);assert.equal(s.logSeats.length,s.log.length);assert.equal(s.logRefs.length,s.log.length);assert(s.logSeats.every(i=>i===0||i===1));
}
console.log('Mixed presentation: enemy targets, action/quiz art, source-fixed special spectators across both viewers, choices/inspect, history provenance, local guide during enemy choice, room seat remapping and persistence passed');
