import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {IDOL as server} from '../room-server/idol-engine.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),code=html.slice(html.indexOf('const IDOL = (() => {'),html.indexOf('const $=s=>')).trim();
const browser=new Function(code.replace('return {ORIGINAL_CARDS,','return {changeLeader,ORIGINAL_CARDS,')+';return IDOL;')();
const source=readFileSync(new URL('../room-server/idol-engine.mjs',import.meta.url),'utf8').split('\n').slice(1).join('\n').replace(/export \{IDOL\};\s*$/,'').trim();assert.equal(source,code);
let serial=0;
for(const G of [browser,server])for(const seat of [0,1]){
 const make=(id,leader=id)=>{const own=[id,'hana','kayo'],other=['kana','misa','akina'];const s=seat?G.create(other,'kana',own,leader,1,3121211,other,[id,'request','lastOrder']):G.create(own,leader,other,'kana',0,3121211,[id,'request','lastOrder'],other);s.pending=null;s.queue=[];for(const f of [...s.row,...s.audience])f.type='light';return s;};
 const give=(p,id,n)=>{for(const z of ['hand','deck','memory','discard']){const at=p[z].findIndex(c=>c.owner===id&&c.n===n);if(at>=0){const c=p[z].splice(at,1)[0];p.hand.push(c);return c;}}throw Error('missing card');};
 const settle=s=>{let k=0;while(s.pending){assert(k++<100);G.dispatch(s,G.ai(s));}};
 const play=(s,id,n,mode='vol')=>{const p=s.players[seat],c=give(p,id,n);p.vol=100;p.ready=[true,true,true];G.dispatch(s,{type:'play',card:c.uid,mode,actors:G.actors(p,c)});};
 for(const id of ['akina','kana']){const s=make(id),p=s.players[seat];assert.equal(p.vol,40);assert.equal(p.hand.length,id==='kana'?6:5);const member=make(id,'hana');assert.equal(member.players[seat].vol,30);assert.equal(member.players[seat].hand.length,5);}
 for(const count of [3,5,6,7])for(const n of [1,2,3])for(const sealed of [false,true]){const s=make('shion'),p=s.players[seat],q=s.players[1-seat];q.fans=Array.from({length:count},()=>({uid:'qfan'+serial++,type:'light',lock:null}));p.chips=0;p.songSeal=sealed;play(s,'shion',n,'fan');settle(s);assert.equal(p.chips,!sealed&&count<=6?(n===3?2:1):0);assert.equal(p.fans.length,n);assert.equal(q.fans.length,count);assert.match(G.detail({owner:'shion',n}).fanText,/6人以下/);}
 const quiz=(s,correct=true)=>{const p=s.players[seat];play(s,'madoka',1);assert.equal(s.pending.kind,'madokaQuiz');const answer=correct?String(p.deck[0].n):String(p.deck[0].n%3+1),h=p.hand.length,chips=p.chips,other=s.players[1-seat].chips;G.dispatch(s,{type:'choose',value:answer});settle(s);return {hand:p.hand.length-h,chips:p.chips-chips,other:s.players[1-seat].chips-other};};
 {const s=make('madoka');assert.deepEqual(quiz(s),{hand:1,chips:1,other:1});assert.deepEqual(quiz(s),{hand:0,chips:0,other:1});const used=s.players[seat].madokaRewardTurn;s.players[seat].extraTurns=1;G.dispatch(s,{type:'end',skipEndSkill:true});settle(s);assert.equal(s.active,seat);assert.notEqual(s.turn,used);assert.deepEqual(quiz(s),{hand:1,chips:1,other:1});}
 {const s=make('madoka');assert.deepEqual(quiz(s,false),{hand:0,chips:0,other:0});assert.deepEqual(quiz(s),{hand:1,chips:1,other:1});}
 {const s=make('madoka','hana');assert.deepEqual(quiz(s),{hand:0,chips:0,other:1});}
 // An event never awards or consumes the leader reward; private guesses still use the opposing seat.
 {const s=make('madoka'),p=s.players[seat];while(p.memory.filter(c=>c.owner==='madoka').length<2){const c=give(p,'madoka',1);p.hand=p.hand.filter(x=>x.uid!==c.uid);p.memory.push(c);}while(p.memory.length<5)p.memory.push(p.deck.shift());G.dispatch(s,{type:'event',id:'madoka',memory:G.autoPay(p,'madoka')});assert.equal(s.pending.p,1-seat);G.dispatch(s,{type:'choose',value:'1'});settle(s);assert.equal(p.madokaRewardTurn,undefined);assert.deepEqual(quiz(s),{hand:1,chips:1,other:1});}
 if(G.changeLeader){const s=make('madoka');quiz(s);G.changeLeader(s,seat,'hana');G.changeLeader(s,seat,'madoka');assert.deepEqual(quiz(s),{hand:0,chips:0,other:1});}
 for(const n of [1,2,3])for(const chips of [0,1,2,3])for(const use of [false,true]){const s=make('misa'),p=s.players[seat];p.chips=chips;play(s,'misa',n);if(chips<2){assert.equal(s.pending,null);assert.equal(G.drinkItems(p).length,0);assert.equal(p.chips,chips);}else{assert.equal(s.pending.cost,2);G.dispatch(s,{type:'choose',value:use?'use':'skip'});settle(s);assert.equal(G.drinkItems(p).length,use?1:0);assert.equal(p.chips,chips-(use?2:0));}assert.match(G.detail({owner:'misa',n}).volText,/声援チップを2枚/);assert.equal(G.driftExtraCost({owner:'misa',n},'vol'),2);}
}
console.log('Five-seat tuning: both engines/seats, leader/member openings, Shion 3/5/6/7 and seals, Madoka once/extra-turn/wrong/event/member/switch, all drink costs/skip/shortage and copy passed');
