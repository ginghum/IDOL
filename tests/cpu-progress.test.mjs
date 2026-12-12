import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {IDOL as server} from '../room-server/idol-engine.mjs';
const code=readFileSync(new URL('../index.html',import.meta.url),'utf8').match(/const IDOL = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0],browser=new Function(code+';return IDOL')();
for(const G of [server,browser]){const s=G.create(['nanaho','hotaru','emi'],'nanaho',['ichiru','maimai','mitsuha'],'ichiru',0,2821481040,['nanaho','hotaru','emi'],['ichiru','maimai','mitsuha']);let steps=0;while(s.winner===null&&steps++<2200)G.dispatch(s,G.ai(s));assert(steps<2200);assert([0,1].includes(s.winner));}
console.log('CPU progress: previously stalled end-of-deck fan choices now finish in both engines');
