import assert from 'node:assert/strict';import {readFileSync,readdirSync} from 'node:fs';
import {IDOL as G} from '../room-server/idol-engine.mjs';
import {balanceCreate,assertBalanceEvents,BALANCE_EVENT_POLICY} from '../scripts/lib/balance-events.mjs';
assert.equal(BALANCE_EVENT_POLICY,'no-duets');
for(const id of Object.keys(G.DUETS))for(const seat of [0,1]){const events=[['hana','mc','request'],['kayo','mc','request']];events[seat]=[id,'mc','request'];assert.throws(()=>balanceCreate(G,['hana','kayo','natsume'],'hana',['kayo','hana','natsume'],'kayo',0,17,...events),/デュエット/);}
assert.doesNotThrow(()=>assertBalanceEvents(['hana','request','lastOrder']));
const s=balanceCreate(G,['hana','kayo','natsume'],'hana',['kayo','hana','natsume'],'kayo',0,17);assert(s.players.every(p=>p.events.every(e=>!G.DUETS[e.id])));
for(const f of readdirSync(new URL('../scripts/',import.meta.url)).filter(x=>/^balance.*\.mjs$/.test(x))){const text=readFileSync(new URL('../scripts/'+f,import.meta.url),'utf8');assert(!/\bG\.create\(/.test(text),f+' must use balanceCreate');}
console.log('Balance policy: rejects all 16 duets on either seat, validates defaults, and every balance runner uses guarded engine creation; no win-rate simulation performed');
