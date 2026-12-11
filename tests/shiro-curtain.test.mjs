import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {IDOL as server} from '../room-server/idol-engine.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),source=html.match(/const IDOL = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0],browser=new Function(source+';return IDOL')();
for(const G of [server,browser])for(const seat of [0,1])for(const painted of [0,1,2]){
 const own=['mizuchi','juliet','hana'],enemy=['shiro','kayo','machi'];let s=seat?G.create(enemy,'kayo',own,'mizuchi',seat,923,['shiro','request','lastOrder'],own):G.create(own,'mizuchi',enemy,'kayo',seat,923,own,['shiro','request','lastOrder']);G.dispatch(s,{type:'choose',value:'juliet'});
 const p=s.players[seat],q=s.players[1-seat];p.masterpieces=[...p.hand,...p.deck].filter(c=>c.owner==='juliet');p.hand=p.hand.filter(c=>c.owner!=='juliet');p.deck=p.deck.filter(c=>c.owner!=='juliet');p.curtainGranted=true;p.curtainCompletedTurn=0;p.fanChips=1;p.hand.push({uid:'safe-curtain',owner:'juliet',n:0,special:'curtain'});p.ready=[false,false,false];
 for(let n=0;n<painted;n++)p.hand.push({uid:'painted-'+n,owner:'shiro',n:3,special:'painted'});
 const ordinary=p.hand.filter(c=>!c.special).map(c=>c.uid),take=id=>{for(const zone of ['hand','deck']){const j=q[zone].findIndex(c=>c.owner===id);if(j>=0)return q[zone].splice(j,1)[0];}throw Error('fixture');};q.memory=[take('shiro'),take('shiro'),take('kayo'),take('machi')];
 G.dispatch(s,{type:'end',skipEndSkill:true});s=G.peerAction(s,{type:'event',id:'shiro',memory:G.autoPay(s.players[1-seat],'shiro')},1-seat);
 assert(s.players[seat].hand.some(c=>c.uid==='safe-curtain'));assert(s.players[seat].curtainGranted);assert.equal(s.players[seat].masterpieces.length,9);for(const uid of ordinary)assert(s.players[seat].hand.some(c=>c.uid===uid));
 assert.equal(s.players[seat].hand.filter(c=>c.special==='painted').length,0);assert.equal(s.players[1-seat].hand.filter(c=>c.special==='world').length,painted);
 const all=s.players.flatMap(p=>[...p.hand,...p.deck,...p.memory,...p.discard,...p.masterpieces]);assert.equal(new Set(all.map(c=>c.uid)).size,all.length);assert.equal(all.filter(c=>c.uid==='safe-curtain').length,1);
 G.dispatch(s,{type:'end',skipEndSkill:true});assert(G.curtainOK(s,seat,'safe-curtain'));s=G.peerAction(s,{type:'curtain',card:'safe-curtain'},seat);assert.equal(s.winner,seat);
}
console.log('Shiro/Curtain regression: both engines/seats, 0/1/2 painted cards, preserved Curtain/ordinary/archive cards, transformed painted cards, unique IDs and next-turn victory passed');
