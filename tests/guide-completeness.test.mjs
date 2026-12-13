import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'),code=html.match(/<script>([\s\S]*?)<\/script>/)[1],nodes=new Map(),listeners={},document={querySelector(k){if(!nodes.has(k))nodes.set(k,{innerHTML:'',querySelector:()=>null});return nodes.get(k);},addEventListener(k,f){listeners[k]=f;}};
new Function('document','localStorage','setTimeout','clearTimeout','assert','listeners','exists',code+String.raw`
const click=(action,id)=>listeners.click({target:{closest:()=>({dataset:{action,id},disabled:false})}}),content=()=>$('#modal').innerHTML;
const before=JSON.stringify({team,leader,chosenEvents,state,unitSlots});
modal={kind:'rules'};renderModal();
for(const id of ['basic','characters','events','fans','specials','items']){click('rules-section',id);assert.equal(modal.section,id);assert(content().includes('aria-pressed="true"'));assert(!/undefined|NaN/.test(content()));}
for(const id of IDS){assert(RULE_CHARACTER_NOTES[id]?.length>=2,id+' needs timing notes');const view=guideCharacterHTML(id);for(const note of RULE_CHARACTER_NOTES[id])assert(view.includes(note));for(const [event,d] of Object.entries(COLLABS))if(d.members.includes(id)){assert(view.includes(EVENTS[event].event));assert(view.includes(COLLAB_RULE_NOTES[event]));}for(const m of view.matchAll(/<img[^>]+src="([^"]+)"/g))assert(exists(m[1]),m[1]);}
assert.equal(IDS.length,54);assert.equal(Object.keys(RULE_CHARACTER_NOTES).length,IDS.length);
assert.equal(GUIDE_SPECIAL_CARDS.length,4);click('rules-section','specials');for(const c of GUIDE_SPECIAL_CARDS){assert(content().includes('data-art="'+c.key+'"'));assert(content().includes(c.title));assert(guideCharacterHTML(c.owner).includes(c.notes[0]));}
for(const [id,d] of Object.entries(IDOL.MODS)){assert(content().includes('data-art="mod-'+id+'"'));assert(content().includes(d.text));assert(guideCharacterHTML('nitro').includes(d.text));}
assert.match(content(),/4回連続/);assert.match(content(),/計9枚/);assert.match(content(),/入手しただけでは勝利しません/);assert.match(content(),/専用捨て札/);
click('rules-section','events');assert.match(content(),/デュエット 19曲/);assert.match(content(),/トリオ 3曲/);assert.match(content(),/全ランダム編成からは除外/);assert.match(content(),/同じ肉で2人分/);
for(const [id,d] of Object.entries({...COMMON,...COLLABS})){assert(content().includes(d.event));assert(content().includes(d.effect));assert(content().includes(costLabel(d)));if(COLLABS[id])assert(COLLAB_RULE_NOTES[id]);}
const oldCost=DUETS.royalFlush.cost;DUETS.royalFlush.cost=[0,11];assert(guideCardsHTML('events').includes(costLabel(DUETS.royalFlush)));DUETS.royalFlush.cost=oldCost;
click('rules-section','items');for(const key of ['item-meat','item-teddy','item-cash','item-ticket',...Object.values(IDOL.DRINKS).map(d=>d.art)])assert(content().includes('data-art="'+key+'"'));for(const d of Object.values(IDOL.SHOP))assert(content().includes(d.name));for(const d of Object.values(IDOL.LOTTERY))assert(content().includes(d.name));assert.match(content(),/scope="col"/);assert.match(content(),/tabindex="0" role="region"/);
click('rules-section','basic');for(const token of ['必要VOLを満たすリハーサル','現金2個以上','詳しい処理','家族による共有得点','特殊カード','相手に見える情報'])assert(content().includes(token));assert(!RULE_CHARACTER_NOTES.kazuna.join('').includes('合計7枚を支払います'));
assert(RULE_CHARACTER_NOTES.haru.join('').includes('イエヒメ'));assert(guideCardsHTML('fans').includes('イエヒメ'));
assert.equal(JSON.stringify({team,leader,chosenEvents,state,unitSlots}),before);
// Reading every section during an opponent-owned pending choice must preserve the match and clock data.
state=IDOL.create(['shion','madoka','urumi'],'madoka',['ageha','mizuchi','nitro'],'ageha',0,123);state.pending={kind:'madokaQuiz',p:1,options:['1','2','3'],text:'quiz',event:true,trio:true};screen='match';const original=JSON.stringify(state);for(const id of ['specials','items','events','characters','basic','fans']){modal={kind:'rules',section:id,character:'ageha'};renderModal();assert.equal(JSON.stringify(state),original);}
`)(document,{getItem:()=>null,setItem(){}},()=>0,()=>{},assert,listeners,p=>existsSync(new URL('../'+p,import.meta.url)));
console.log('Complete guide: 54 timing notes, four specials/mods, all 22 collaborations and live costs, items/resources/lottery, six tabs, private-choice read-only state and accessible tables passed');
