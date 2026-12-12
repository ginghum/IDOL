// Competitive measurements deliberately exclude all duet events, including archived engine versions.
import {IDOL} from '../../room-server/idol-engine.mjs';
export const BALANCE_EVENT_POLICY='no-duets';
export function assertBalanceEvents(...lists){
 for(const ids of lists)for(const id of ids||[])if(Object.hasOwn(IDOL.DUETS,id))throw Error('勝率測定ではデュエットイベントを使用しません: '+id);
}
export function balanceCreate(engine,...args){
 assertBalanceEvents(args[6]??args[0],args[7]??args[2]);
 return engine.create(...args);
}
