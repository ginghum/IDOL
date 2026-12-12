import {balanceCreate} from './lib/balance-events.mjs';
import fs from 'node:fs';
import {IDOL as G} from '../room-server/idol-engine.mjs';

// Reproduce with: node scripts/balance-forbidoom.mjs
const seed = 0xf0b1d008;
let randomSeed = seed;
const rnd = () => ((randomSeed = (Math.imul(randomSeed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
const trio = ['shion', 'madoka', 'urumi'];
const sensitivity = process.argv.includes('--urumi-sensitivity');
const ids = Object.keys(G.CHAR).filter(id => !trio.includes(id));
const pick = (pool, count) => {
  const available = [...pool], chosen = [];
  while (chosen.length < count) chosen.push(available.splice(Math.floor(rnd() * available.length), 1)[0]);
  return chosen;
};
const contexts = Array.from({length: 400}, () => {
  const mates = pick(ids, 2), enemy = pick(ids, 3);
  return {mates, enemy, replacement: pick(ids.filter(id => !mates.includes(id)), 1)[0], seed: Math.floor(rnd() * 2 ** 32)};
});
const metric = () => ({games: 0, wins: 0, unfinished: 0, turns: 0, firstWins: 0, secondWins: 0, ownSongPlays: 0, ownEventUses: 0, quizzes: 0, correctAnswers: 0, stimulusBuilds: 0, stimulusSpends: 0, familyPointPeakSum: 0, finalStimulusSum: 0});
function run(team, leader, enemy, firstSeed, seat, focus, policy = 'default') {
  const ownEvents = [focus, 'request', 'lastOrder'], otherEvents = [enemy[0], 'request', 'lastOrder'];
  const s = seat === 0
    ? balanceCreate(G,team, leader, enemy, enemy[0], 0, firstSeed, ownEvents, otherEvents)
    : balanceCreate(G,enemy, enemy[0], team, leader, 0, firstSeed, otherEvents, ownEvents);
  const m = metric();
  let steps = 0, familyPeak = 0;
  while (s.winner === null && steps++ < 2200) {
    let a = G.ai(s);
    const z = s.pending, p = s.players[seat];
    // Sensitivity only: use the player's own hand and public VOL/board, never hidden opponent data.
    if (policy !== 'default' && z?.p === seat && z.kind === 'urumiVol') {
      a = {type: 'choose', value: p.stimulus < 8 && p.vol - 10 >= 60 ? 'use' : 'skip'};
    }
    if (policy === 'bank' && !z && s.active === seat && p.stimulus < 1 && p.vol >= 60 && G.score(p) < 17) {
      const c = p.hand.filter(c => c.owner === 'urumi' && c.n >= 2 && G.actors(p, c)).sort((a, b) => b.n - a.n)[0];
      if (c) a = {type: 'play', card: c.uid, actors: G.actors(p, c), mode: 'vol'};
    }
    if (!z && s.active === seat) {
      if (a.type === 'event' && a.id === focus) m.ownEventUses++;
      if (a.type === 'play' && s.players[seat].hand.find(c => c.uid === a.card)?.owner === focus) m.ownSongPlays++;
    }
    if (z?.kind === 'madokaQuiz' && z.p === 1 - seat) {
      m.quizzes++;
      if (s.players[seat].deck.slice(0, z.event ? 3 : 1).some(c => c.n === Number(a.value))) m.correctAnswers++;
    }
    if (z?.p === seat && a.value === 'use') {
      if (z.kind === 'urumiVol') m.stimulusBuilds++;
      if (z.kind === 'urumiFan') m.stimulusSpends++;
    }
    try { G.dispatch(s, a); }
    catch (error) { throw new Error(JSON.stringify({team, leader, enemy, firstSeed, seat, steps, action: a, pending: z}) + ': ' + error.message); }
    familyPeak = Math.max(familyPeak, s.players[seat].familyPoints || 0);
  }
  m.games = 1;
  m.unfinished = Number(s.winner === null);
  m.wins = Number(s.winner === seat);
  m.firstWins = seat === 0 ? m.wins : 0;
  m.secondWins = seat === 1 ? m.wins : 0;
  m.turns = s.turn;
  m.familyPointPeakSum = familyPeak;
  m.finalStimulusSum = s.players[seat].stimulus || 0;
  return m;
}
function add(total, game) { for (const key of Object.keys(total)) total[key] += game[key]; }
function summarize(m) {
  return {...m, winRate: +(m.wins / m.games * 100).toFixed(2), firstWinRate: +(m.firstWins / (m.games / 2) * 100).toFixed(2), secondWinRate: +(m.secondWins / (m.games / 2) * 100).toFixed(2), meanTurns: +(m.turns / m.games).toFixed(2), ownEventRate: +(m.ownEventUses / m.games * 100).toFixed(2), meanOwnSongs: +(m.ownSongPlays / m.games).toFixed(2), meanFamilyPeak: +(m.familyPointPeakSum / m.games).toFixed(2), meanStimulusBuilds: +(m.stimulusBuilds / m.games).toFixed(2), meanStimulusSpends: +(m.stimulusSpends / m.games).toFixed(2)};
}
const summaries = [];
for (const id of sensitivity ? ['urumi'] : trio) for (const role of ['leader', 'member']) {
 if (sensitivity) {
  for (const policy of ['floor60', 'bank']) {
    const total = metric();
    for (const ctx of contexts) for (const seat of [0, 1]) add(total, run([id, ...ctx.mates], role === 'leader' ? id : ctx.mates[0], ctx.enemy, ctx.seed, seat, id, policy));
    const result = {id, role, policy, target: summarize(total)};
    summaries.push(result); console.log(JSON.stringify(result));
  }
  continue;
 }
  const target = metric(), control = metric();
  let pairedWins = 0, pairedLosses = 0;
  for (const ctx of contexts) for (const seat of [0, 1]) {
    const t = run([id, ...ctx.mates], role === 'leader' ? id : ctx.mates[0], ctx.enemy, ctx.seed, seat, id);
    const c = run([ctx.replacement, ...ctx.mates], role === 'leader' ? ctx.replacement : ctx.mates[0], ctx.enemy, ctx.seed, seat, ctx.replacement);
    add(target, t); add(control, c);
    if (t.wins && !c.wins) pairedWins++;
    if (!t.wins && c.wins) pairedLosses++;
  }
  const result = {id, role, target: summarize(target), control: summarize(control), difference: +((target.wins - control.wins) / target.games * 100).toFixed(2), pairedWins, pairedLosses};
  summaries.push(result);
  console.log(JSON.stringify(result));
}
const result = {seed, engineRevision: process.argv.find(a => a.startsWith('--revision='))?.slice(11) || 'forbidoom-dec8-adjustment', conditions: sensitivity ? 'Same 400 contexts and both seats; 3200 Urumi games. floor60: accept own VOL sacrifice if remaining VOL >= 60. bank: same plus prefer 2/3-person Urumi VOL when stimulus < 1, VOL >= 60 and score < 17. Other decisions unchanged; policy experiments only, shipped CPU unchanged.' : '400 shared seeded random contexts per character/role, both seats, existing 37-character partners/opponents/replacement; own dedicated event + request + lastOrder, heuristic CPU unchanged, 2200-action limit; 9600 total games; no human win-rate claim', summaries};
fs.writeFileSync(new URL(process.argv.find(a => a.startsWith('--output='))?.slice(9) || (sensitivity ? './forbidoom-urumi-sensitivity.json' : './forbidoom-balance.json'), import.meta.url), JSON.stringify(result, null, 2) + '\n');
