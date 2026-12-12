import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {IDOL as server} from '../room-server/idol-engine.mjs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const browserSource = html.match(/const IDOL = \(\(\) => \{[\s\S]*?\n\}\)\(\);/)[0];
const serverSource = readFileSync(new URL('../room-server/idol-engine.mjs', import.meta.url), 'utf8');
assert(serverSource.includes(browserSource), 'Browser and room-server rules must match byte for byte');
const browser = new Function(browserSource + '\nreturn IDOL;')();
const unit = ['shion', 'madoka', 'urumi'];
const rival = ['kayo', 'hana', 'natsume'];
const card = (owner, n, uid) => ({owner, n, uid});
const fan = (type, uid, extra = {}) => ({type, uid, lock: null, ...extra});
const choose = (value) => ({type: 'choose', value});

for (const G of [browser, server]) {
  function setup(leader, seat = 0, soloLeader = leader) {
    const own = [...unit];
    return seat ? G.create(rival, 'kayo', own, soloLeader, seat, 1317)
      : G.create(own, soloLeader, rival, 'kayo', seat, 1317);
  }
  function play(s, owner, n, mode) {
    const p = s.players[s.active];
    const at = p.deck.findIndex(c => c.owner === owner && c.n === n);
    const c = at >= 0 ? p.deck.splice(at, 1)[0] : p.hand.find(c => c.owner === owner && c.n === n);
    if (at >= 0) p.hand.push(c);
    G.dispatch(s, {type: 'play', card: c.uid, mode, actors: G.actors(p, c)});
  }
  function event(s, id) {
    const p = s.players[s.active];
    const [self, total] = G.EVENTS[id].cost;
    p.memory = Array.from({length: total}, (_, j) => card(j < self ? id : 'hana', 1, 'mem' + j));
    assert.equal(G.eventOK(s, s.active, id), true);
    G.dispatch(s, {type: 'event', id, memory: p.memory.map(c => c.uid)});
    assert.equal(G.eventOK(s, s.active, id), false);
  }

  for (const seat of [0, 1]) {
    for (const [id, vol, hand] of [['shion', 30, 5], ['madoka', 40, 5], ['urumi', 40, 6]]) {
      const {players} = setup(id, seat);
      assert.equal(players[seat].vol, vol);
      assert.equal(players[seat].hand.length, hand);
      assert.equal(players[seat].deck.length + hand, 27);
      for (const n of [1, 2, 3]) {
        const song = G.song({owner: id, n});
        assert.deepEqual([song.need, song.vol, song.fan], [40 + n * 20, n * 10, n]);
        for (const key of [G.songArt({owner: id, n}), 'idol-' + id, 'event-' + id]) {
          const version = key === 'idol-' + id ? '?v=20261208-dark' : '';
          assert(html.includes('"' + key + '": "assets/art/' + key + '.webp' + version + '"'));
          assert(existsSync(new URL('../assets/art/' + key + '.webp', import.meta.url)));
        }
      }
    }
    {
      const s = setup('shion', seat), p = s.players[seat], q = s.players[1-seat];
      q.fans = [fan('anti','negative'), fan('light','bonus',{plusOne:2}), fan('core','core'),fan('light','last')];q.fans.push(...Array.from({length:3},(_,j)=>fan('light','over-gate'+j)));
      p.vol=100;p.chips=12;s.row=[fan('light','r0'),fan('light','r1'),fan('light','r2')];
      play(s,'shion',2,'fan');assert.equal(s.pending,null,'Songs no longer place family chips');assert.equal(p.chips,12);
      assert.equal(G.familyLimit(p),1);
      const action={type:'support',effect:'family',target:'negative'};
      assert.throws(()=>G.peerAction(s,action,1-seat),/手番/);
      G.dispatch(s,action);assert(q.fans[0].family);assert.equal(p.chips,9);assert.equal(p.familyPoints,G.fanPoints(q,q.fans[0]));
      const snapshot=JSON.stringify(s);assert.throws(()=>G.dispatch(s,{...action,target:'core'}));assert.equal(JSON.stringify(s),snapshot,'Repeated use cannot spend chips');
      G.dispatch(s,{type:'end'});assert.equal(s.pending,null,'No opposing turn-end family choice');
      G.dispatch(s,{type:'end'});assert.equal(s.active,seat);
      assert.throws(()=>G.dispatch(s,{...action,target:'core'}),'Cannot place a second chip at initial capacity');
      G.dispatch(s,{...action,target:'bonus',from:'negative'});assert.equal(q.fans[0].family,undefined);assert(q.fans[1].family);assert.equal(p.familyPoints,3);
      q.fans[1].plusOne++;G.dispatch(s,{type:'service',actor:0});assert.equal(p.familyPoints,4,'Family copies the live modified points');
      const previous=p.hand.length,beforeEventChips=p.chips;event(s,'shion');assert.equal(G.familyLimit(p),2);assert.equal(p.hand.length,previous,'Event neither draws nor generates songs');
      assert.equal(s.pending.kind,'familyTarget');G.dispatch(s,choose('last'));assert.equal(q.fans.filter(f=>f.family).length,2);
      assert.equal(p.familyPoints,5);assert.equal(p.chips,beforeEventChips,'Event placement is free and separate from paid support');
      p.events.find(e=>e.id==='shion').used=false;event(s,'shion');assert.equal(s.pending,null,'Event reuse cannot increase capacity or place again');assert.equal(G.familyLimit(p),2);
      s.pending={p:1-seat,kind:'trouble',options:['bonus']};G.dispatch(s,choose('bonus'));assert.equal(s.audience.at(-1).family,undefined);assert.equal(p.familyPoints,1);assert.equal(G.familyLimit(p),2,'Departing spectators return the chip to reserve');
    }
    {
      const s=setup('shion',seat),p=s.players[seat],q=s.players[1-seat];q.fans=[fan('core','winning')];p.fanChips=17;p.chips=3;
      G.dispatch(s,{type:'support',effect:'family',target:'winning'});assert.equal(s.winner,seat,'Paid family scoring can win');
    }
    for(const n of [1,2,3])for(const mode of ['vol','fan'])for(const spectators of [0,3,4,6,7])for(const sealed of [false,true]){
      const s=setup('shion',seat),p=s.players[seat],q=s.players[1-seat];p.vol=100;p.songSeal=sealed;p.chips=0;
      q.fans=Array.from({length:spectators},(_,j)=>fan('light','enemy-'+j));s.row=[0,1,2].map(j=>fan('light','row-'+j));
      play(s,'shion',n,mode);assert.equal(s.pending,null);
      assert.equal(p.chips,mode==='fan'&&!sealed&&spectators<=6?(n===3?2:1):0,'Only FAN rewards one/one/two after the <=6 spectator condition');
      assert.equal(G.familyLimit(p),1);
    }
    {
      const s=setup('shion',seat,'madoka'),p=s.players[seat],q=s.players[1-seat];q.fans=[fan('core','event-target')];
      event(s,'shion');G.dispatch(s,choose('event-target'));assert.equal(p.familyPoints,3,'Non-leader event can place its added chip');
      p.chips=10;assert.throws(()=>G.dispatch(s,{type:'support',effect:'family',target:'event-target'}));assert.equal(p.chips,10);
    }
    {
      const s=setup('shion',seat),p=s.players[seat],q=s.players[1-seat];q.fans=[fan('core','target')];p.chips=2;
      assert.throws(()=>G.dispatch(s,{type:'support',effect:'family',target:'target'}));assert.equal(p.chips,2);
      p.chips=3;p.supportSealTurn=s.turn;assert.throws(()=>G.dispatch(s,{type:'support',effect:'family',target:'target'}));delete p.supportSealTurn;
      q.fanShield=true;assert.throws(()=>G.dispatch(s,{type:'support',effect:'family',target:'target'}));q.fanShield=false;
      p.chips=0;p.moeFreeSupport=2;G.dispatch(s,{type:'support',effect:'family',target:'target',free:true});assert.equal(p.moeFreeSupport,1);assert.equal(p.chips,0);
      assert.throws(()=>G.dispatch(s,{type:'support',effect:'family',target:'target',free:true}));assert.equal(p.moeFreeSupport,1);
    }
    for (const mode of ['vol', 'fan']) {
      const s = setup('madoka', seat), p = s.players[seat], q = s.players[1-seat];
      p.vol = 100;
      s.row = [fan('light', 'a'), fan('light', 'b'), fan('light', 'c')];
      const own = p.deck.find(c => c.owner === 'madoka' && c.n === 1) || p.hand.find(c => c.owner === 'madoka' && c.n === 1);
      p.deck = [card('urumi', 2, 'secret-top'), card('shion', 3, 'leader-draw')];
      if (!p.hand.includes(own)) p.hand.push(own);
      play(s, 'madoka', 1, mode);
      assert.equal(s.pending.kind, 'madokaQuiz');
      assert.equal(s.pending.p, 1-seat);
      for (const viewer of [seat, 1-seat]) {
        const view = G.publicView(s, viewer);
        assert(!JSON.stringify(view).includes('secret-top'));
        assert(!JSON.stringify(view).includes('冷笑カタルシス'));
        assert.deepEqual(view.pending.options, viewer === seat ? [] : ['1', '2', '3']);
      }
      assert.throws(() => G.peerAction(s, choose('2'), seat), /手番/);
      assert.throws(() => G.peerAction(s, choose('4'), 1-seat), /選択対象/);
      const revised = G.peerAction(s, choose('2'), 1-seat);
      assert.equal(revised.players[seat].chips, p.chips+1);
      assert.equal(revised.players[1-seat].chips, q.chips+1);
      assert.equal(revised.players[seat].hand.at(-1).uid, 'leader-draw');
      assert.equal(revised.players[seat].deck.at(-1).uid, 'secret-top');
      assert.equal(G.publicView(revised, seat).quizLast.cards[0].name, '冷笑カタルシス');
      assert(!JSON.stringify(G.publicView(revised, seat)).includes('secret-top'));
      assert.throws(() => G.peerAction(revised, choose('2'), 1-seat));
      assert(G.ai(s).value.match(/^[123]$/));
    }
    for (const count of [0, 1, 2, 3, 4]) {
      const s = setup('madoka', seat), p = s.players[seat], q = s.players[1-seat];
      p.deck = [1, 2, 3, 1].slice(0, count).map((n, j) => card('madoka', n, 'quiz' + j));
      const before = p.hand.length, chips = p.chips;
      event(s, 'madoka');
      if (count) {
        assert.equal(s.pending.event, true);
        G.dispatch(s, choose('1'));
        const shown = Math.min(count, 3);
        assert.equal(s.quizLast.cards.length, shown);
        assert.equal(p.fanChips, shown-1);
        assert.equal(q.fanChips, 1);
        assert.equal(p.chips, chips);
        assert.equal(p.hand.length, before);
        assert.deepEqual(p.deck.map(c => c.uid), Array.from({length:count}, (_, j) => 'quiz' + ((j+shown)%count)));
      } else assert.equal(s.pending, null);
    }
    {
      const s = setup('urumi', seat), p = s.players[seat];
      p.vol = 100;
      play(s, 'urumi', 3, 'vol');
      assert.equal(p.vol, 130);
      G.dispatch(s, choose('use'));
      assert.equal(p.vol, 120);
      assert.equal(p.stimulus, 2.5);
      p.ready.fill(true);
      p.stimulus = 3.5;
      s.row = [fan('trouble', 'trouble'), fan('light', 'lightA'), fan('light', 'lightB')];
      s.audience.unshift(fan('light', 'lightC'));
      play(s, 'urumi', 1, 'fan');
      assert.equal(s.pending.kind, 'urumiFan');
      G.dispatch(s, choose('use'));
      assert.equal(p.stimulus, 0);
      if (s.pending?.kind === "trouble") G.dispatch(s, choose(s.pending.options[0]));
      assert(p.fans.some(f => f.uid === 'trouble'), 'All four are acquired together');
      assert.equal(p.fans.filter(f => /^light[A-C]$/.test(f.uid)).length, 2, 'Trouble returns a card from the same batch');
      p.vol = 25;
      p.stimulus = 7.5;
      event(s, 'urumi');
      assert.equal(p.temp, 7);
      assert.equal(p.vol, 0);
      assert.equal(p.stimulus, 1, 'One actual VOL reduction grants one chip regardless of its amount');
    }
    for (const vol of [0, 1, 5, 10, 25, 100]) {
      const s = setup('urumi', seat), p = s.players[seat];
      p.vol = vol;
      event(s, 'urumi');
      assert.equal(p.vol, Math.max(0, vol - 40));
      assert.equal(p.stimulus, vol > 0 ? 1 : 0, 'One chip for any actual reduction, none at zero');
    }
    {
      const s = setup('urumi', seat), p = s.players[seat];
      p.vol = 100;
      s.row = [fan('heavy', 'heavy-a'), fan('heavy', 'heavy-b'), fan('heavy', 'heavy-c')];
      play(s, 'urumi', 3, 'fan');
      assert.equal(p.vol, 70);
      assert.equal(p.stimulus, 3, 'Each separate heavy-fan decrease grants one chip');
    }
    for (const n of [1, 2, 3]) {
      const s = setup('urumi', seat, 'madoka'), p = s.players[seat];
      p.stimulus = 7.5;
      p.vol = 100;
      play(s, 'urumi', n, 'vol');
      G.dispatch(s, choose('use'));
      assert.equal(p.vol, 100 + n*10 - 10);
      assert.equal(p.stimulus, 8);
    }
  }
  for (const seat of [0, 1]) {
    for (const leader of ['urumi', 'madoka']) for (const n of [1, 2, 3]) for (const start of [0, 100, 200]) for (const use of [false, true]) {
      const s = setup('urumi', seat, leader), p = s.players[seat];
      p.vol = start;
      play(s, 'urumi', n, 'vol');
      const raised = Math.min(200, start + n*10);
      assert.equal(p.vol, raised);
      assert.equal(s.pending.text, 'VOLを10％下げて刺激を得ますか？');
      G.dispatch(s, choose(use ? 'use' : 'skip'));
      assert.equal(p.vol, raised - (use ? 10 : 0), 'All three VOL skills pay exactly ten');
      assert.equal(p.stimulus, use ? n*0.5 + (leader === 'urumi' ? 1 : 0) : 0);
      assert(G.detail({owner:'urumi', n}).volText.includes('VOLを10％下げ'));
    }
    const s = setup('madoka', seat), p = s.players[seat], q = s.players[1-seat];
    p.deck = [1, 2, 3].map((n, j) => card('madoka', n, 'all-wrong-' + j));
    event(s, 'madoka');
    G.dispatch(s, choose('3'));
    assert.equal(p.fanChips, 2, 'Two incorrect cards give two points, not four');
    assert.equal(q.fanChips, 1);
  }
  for (let seed = 1; seed <= 80; seed++) {
    const s = G.create(unit, unit[seed%3], unit, unit[(seed+1)%3], seed%2, seed);
    let turns = 0;
    while (s.winner === null && turns++ < 1500) G.dispatch(s, G.ai(s));
    assert.notEqual(s.winner, null, 'CPU simulation did not finish for seed ' + seed);
  }
}
console.log('forbidoom!: both engine copies and seats, asset keys, choices, score, events, privacy, and 160 seeded CPU matches passed.');
