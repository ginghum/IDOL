import fs from 'node:fs';
import path from 'node:path';
const source=path.resolve(process.argv[2]||'scripts/data/balance-20261209.json');
const reportPath=process.argv[3]||'docs/balance-all-20261209.md';
const s=JSON.parse(fs.readFileSync(source,'utf8'));
const entries=s.ids.map(id=>({id,name:s.characterNames[id],leader:s.roleSummaries.find(e=>e.id===id&&e.role==='leader'),member:s.roleSummaries.find(e=>e.id===id&&e.role==='member')}));
const n=x=>x===null?'—':Number(x).toFixed(2),pct=x=>n(x)+'%',signed=x=>(x>0?'+':'')+n(x),ci=c=>`${signed(c.estimate)} [${signed(c.low)}, ${signed(c.high)}]`;
const league=Object.fromEntries(s.ids.map(id=>[id,{games:0,wins:0,firstGames:0,firstWins:0,secondGames:0,secondWins:0}]));
for(const m of s.league){for(const [id,inverse] of [[m.left,false],[m.right,true]]){const t=league[id];t.games+=m.finished;t.wins+=inverse?m.finished-m.wins:m.wins;t.firstGames+=inverse?m.secondGames:m.firstGames;t.firstWins+=inverse?m.secondGames-m.secondWins:m.firstWins;t.secondGames+=inverse?m.firstGames:m.secondGames;t.secondWins+=inverse?m.firstGames-m.firstWins:m.secondWins;}}
for(const m of Object.values(league))m.winRate=m.games?100*m.wins/m.games:null;
const outCsv=source.replace(/\.json$/, '-characters.csv');
const columns=['id','name','leader_games','leader_win_pct','leader_first_win_pct','leader_second_win_pct','leader_delta_pp','leader_delta_ci95_low','leader_delta_ci95_high','leader_event_use_pct','leader_mean_turns','member_games','member_win_pct','member_delta_pp','member_delta_ci95_low','member_delta_ci95_high','member_event_use_pct','league_games','league_win_pct','team_event_leader_win_pct','common_event_leader_win_pct'];
const csv=v=>'"'+String(v??'').replaceAll('"','""')+'"';
fs.writeFileSync(outCsv,columns.join(',')+'\n'+entries.map(e=>{const a=e.leader,b=e.member;return [e.id,e.name,a.target.games,a.target.winRate,a.target.firstWinRate,a.target.secondWinRate,a.pairedDifferenceCI.estimate,a.pairedDifferenceCI.low,a.pairedDifferenceCI.high,a.target.eventUseRate,a.target.meanTurns,b.target.games,b.target.winRate,b.pairedDifferenceCI.estimate,b.pairedDifferenceCI.low,b.pairedDifferenceCI.high,b.target.eventUseRate,league[e.id].games,league[e.id].winRate,a.schemes.team.target.winRate,a.schemes['leader-common'].target.winRate].map(csv).join(',');}).join('\n')+'\n');
const roles=[...s.roleSummaries],targetGames=roles.reduce((v,e)=>v+e.target.finished,0),avg=k=>roles.reduce((v,e)=>v+(e.target[k]||0)*e.target.finished,0)/targetGames;
const sorted=[...entries].sort((a,b)=>b.leader.target.winRate-a.leader.target.winRate);
const relevant=roles.filter(e=>e.pairedDifferenceCI.low>0||e.pairedDifferenceCI.high<0).sort((a,b)=>Math.abs(b.pairedDifferenceCI.estimate)-Math.abs(a.pairedDifferenceCI.estimate));
const eventRows=Object.entries(s.eventUsage).sort((a,b)=>b[1].eligiblePlayerGames-a[1].eligiblePlayerGames);
const pairs=Object.entries(s.coMembers).filter(([,m])=>m.games>=100).sort((a,b)=>b[1].winRate-a[1].winRate);
const synergyRows=[...pairs.slice(0,5),...pairs.slice(-5)];
const schemeDifferences=[...entries].sort((a,b)=>Math.abs(b.leader.schemes.team.target.winRate-b.leader.schemes['leader-common'].target.winRate)-Math.abs(a.leader.schemes.team.target.winRate-a.leader.schemes['leader-common'].target.winRate));
const named=id=>s.characterNames[id]||id;
const formatRole=e=>e.role==='leader'?'リーダー':'メンバー';
const lines=[`# IDOL 全体バランス調整用データ（2026-12-09）`,'',`現行mainの全${s.ids.length}人について、変更前の基準データを収集した。${s.totalGames.toLocaleString('en-US')}試合中、完了${s.status.finished.toLocaleString('en-US')}、例外${s.status.error}、行動上限到達${s.status.limit}。カード性能・ゲーム内CPU・画面・対人戦サーバーは変更していない。`,'',
'## 測定対象と条件','',
`- ルール基準コミット：\`${s.engineRevision}\`。エンジンSHA-256：\`${s.engineSha256}\`。潤美の「実際のVOL低下1回につき刺激1枚」を含む。未マージの別ブランチの調整は含まない。`,
`- 乱数シード：\`0x${s.seed.toString(16)}\`。40人全員を仲間・相手・比較キャラ候補に含める。自分の3人は重複なし。対戦相手とのキャラ重複は許可。全キャラで共有した${s.contexts}条件の乱数順序から、対象を除いて仲間2人・比較キャラ1人を選ぶ。相手3人・相手リーダー・ゲームシードは同じ条件内で固定。`,
`- 対象キャラとランダム比較キャラを1人だけ入れ替え、両方とも先攻・後攻で実行。リーダー時は対象／比較キャラがリーダー。メンバー時は共通の仲間をリーダーに固定。40人×2役割×${s.contexts}条件×2席×2編成＝${s.roleSummaries.reduce((v,e)=>v+e.target.games+e.control.games,0).toLocaleString('en-US')}試合。各キャラ各役割の対象${s.contexts*2}試合・比較${s.contexts*2}試合。`,
`- イベント条件は各${s.contexts/2}条件ずつ。「team」は3人それぞれの専用イベント、「leader-common」はリーダー専用＋リクエスト募集＋ラストオーダー。入替に伴って利用可能な専用イベントも変わる。キャラ単体に加えて、このイベント構成での能力を測定する。メンバー評価の共通イベント条件では、対象がリーダーでなければ対象の専用イベントを入れていない。`,
`- 全780リーダー組合せも、各${s.leagueSeeds}ランダム仲間条件・両席で測定（${s.league.reduce((v,e)=>v+e.games,0).toLocaleString('en-US')}試合）。各組合せ${s.leagueSeeds*2}試合、各リーダー${league[s.ids[0]].games}試合。全ての相手リーダーと同数対戦する。これはランダムな仲間込みの相性であり、1対1の能力比較ではない。`,
`- 公開中のヒューリスティックCPUをそのまま使用。1試合${s.actionLimit}操作で打ち切り。ゲーム内の演出・時間制限はシミュレーションに含めない。ターン数は両者を合わせたエンジンのTURN番号。最適編成・最適操作・人間の対戦ログ・実時間の対戦時間は測定していない。`,
'- 95%区間は同じ条件の両席を1クラスタとして算出した正規近似。入替差の区間は対象と比較の勝敗差を同条件・同席で対応付けて算出した。重複したキャラや相手による条件間の関連と40人×2役割の多重比較までは補正していない。区間だけで調整の要否を確定しない。例外・上限到達は勝率の分母から除外し、別に件数を保存する。',
'- 「入替差」はランダム比較キャラとの勝率差（ポイント）。「リーダー勝率−メンバー勝率」は、リーダー能力だけの純粋な効果を表さない。',
'', '## 全体の集計','',
`- 対象編成だけの${targetGames.toLocaleString('en-US')}試合で、先攻勝率${pct(s.targetFirstWinRate)}。各編成の先攻・後攻を同数収集している。`,
`- 平均終了TURN ${n(avg('meanTurns'))}、平均操作数${n(avg('meanSteps'))}、対象側の平均最終得点${n(avg('meanScore'))}。専用／共通いずれかのイベントを1回以上使った試合は${pct(avg('eventUseRate'))}。`,
'', '## 全40人のリーダー・メンバー成績','',
'勝率の高いリーダーから表示する。入替差の括弧は95%区間。リーダー別総当たりは、独立した仲間条件による別標本。','',
'| キャラ | リーダー勝率 | 先攻／後攻 | リーダー入替差［95%区間］ | メンバー勝率 | メンバー入替差［95%区間］ | リーダー総当たり |',
'| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
...sorted.map(e=>`| ${e.name} | ${pct(e.leader.target.winRate)} | ${n(e.leader.target.firstWinRate)} / ${n(e.leader.target.secondWinRate)} | ${ci(e.leader.pairedDifferenceCI)} | ${pct(e.member.target.winRate)} | ${ci(e.member.pairedDifferenceCI)} | ${pct(league[e.id].winRate)} |`),
'', '## 調整前に追加確認する対象','',
'入替差の95%区間が0をまたがない役割を、差の大きい順に掲載する。これは調査候補の抽出であり、強化・弱体化案の採用ではない。CPUの使いこなし、専用イベント使用率、相方や相手による偏りを生データで確認してから案を作る。','',
'| キャラ | 役割 | 入替差［95%区間］ | 勝率 | イベント使用試合率 | 平均VOL／FAN楽曲使用数 |',
'| --- | --- | ---: | ---: | ---: | ---: |',
...relevant.map(e=>`| ${named(e.id)} | ${formatRole(e)} | ${ci(e.pairedDifferenceCI)} | ${pct(e.target.winRate)} | ${pct(e.target.eventUseRate)} | ${n(e.target.meanVolSongs)} / ${n(e.target.meanFanSongs)} |`),
'', '## イベント構成による振れ','',
`リーダー時の2条件で勝率差が大きい10人。別の${s.contexts/2}条件同士を比べた記述統計なので、イベントだけを入れ替えた因果効果ではない。`,'',
'| キャラ | 専用3枚 | リーダー専用＋共通2枚 | 差 |', '| --- | ---: | ---: | ---: |',
...schemeDifferences.slice(0,10).map(e=>`| ${e.name} | ${pct(e.leader.schemes.team.target.winRate)} | ${pct(e.leader.schemes['leader-common'].target.winRate)} | ${signed(e.leader.schemes.team.target.winRate-e.leader.schemes['leader-common'].target.winRate)} |`),
'', '## イベント使用の内訳','',
'対象標本の両プレイヤーを集計。採用されたプレイヤー試合数に対し、1回以上使った割合を示す。繰り返し使用可能なイベントの使用回数も別に保存している。未使用は「弱い」と同義ではない。今回採用しなかった共通イベント・コンビイベントは未測定。','',
'| イベントID | 採用プレイヤー試合 | 使用プレイヤー試合 | 使用率 | 使用回数 |','| --- | ---: | ---: | ---: | ---: |',
...eventRows.map(([id,m])=>`| ${id} | ${m.eligiblePlayerGames} | ${m.usedPlayerGames} | ${pct(m.useRate)} | ${m.totalUses} |`),
'', '## 同じ編成に入った2人の観測成績','',
'対象標本のうち、100試合以上ある組合せの上位・下位各5組。3人目・リーダー・対戦相手を統制していない。同一編成の共有や条件の再使用もあるため、この値を相乗効果や最適編成の証明として扱わない。','',
'| 同時採用ペア | 対象試合 | 勝率 |','| --- | ---: | ---: |',
...synergyRows.map(([key,m])=>`| ${key.split('+').map(named).join('＋')} | ${m.games} | ${pct(m.winRate)} |`),
'', '## 保存したデータと再現','',
`- [全40人の集計CSV](../scripts/data/${path.basename(outCsv)})：調整用に表計算ソフトへ読み込める。`,
`- [集計JSON](../scripts/data/${path.basename(source)})：役割別・イベント条件別の全カウンター、区間、全リーダー組合せ、イベント使用、同時採用ペア、失敗情報、原データのハッシュ。`,
'- [試合ごとの圧縮CSV一覧](../scripts/data/)：キャラ別40ファイルとリーダー対戦1ファイル。各行に条件・乱数・両編成・リーダー・イベント・席・勝敗・最終得点・ターン・操作数・両者の行動内訳を保存。ファイル名とSHA-256は集計JSONの `rawFiles` を参照。',
'- 行動内訳にはVOL／FAN楽曲の使用回数とID別内訳、イベント使用、選択、ファンサ、声援、初回獲得ターン、最終手札／メモリー／声援、家族点の最高値、刺激の正負の純変化、愛情最高値などを含む。刺激は1操作前後の純変化なので、同じ操作内での消費と再獲得を分離した総量ではない。`mods` は最終改造捨て山枚数で、改造の累計回数ではない。',
'- 生データから任意の1行の `team0` / `team1`、`leader0` / `leader1`、`events0` / `events1`、`seed` を `simulate({teams,leaders,events,seed})` に渡すと再実行できる。`focusSeat` は対象の席、常に席0先攻。未完・例外の再現設定は集計JSONの `failures` にも保存する。',
'', '```sh', 'node tests/balance-all.test.mjs', 'node scripts/balance-all.mjs', 'node scripts/report-balance-all.mjs', 'python scripts/verify-balance-data.py', '```','',
'測定だけを小さく試す場合は `--contexts=2 --league=0 --output=/tmp/idol-balance-smoke`。条件数・リーグシード数はイベント条件を均等にするため偶数とする。出力先を変えることで、調整前の基準ファイルを保存したまま変更後を測定できる。','',
'```python', 'import csv, gzip, json', "with gzip.open('scripts/data/balance-20261209-role-urumi.csv.gz', 'rt') as f:", '    for row in csv.DictReader(f):', "        if row['variant'] == 'target' and row['role'] == 'leader':", "            metrics = json.loads(row['metrics' + row['focusSeat']])", "            # score, songUses, eventUses, choices などを条件別に再集計", '```','',
'## 次の調査','',
'1. 入替差の大きいキャラについて、専用イベント・楽曲・リーダーの使用回数と初回獲得ターンを分け、CPU方針の不利がないか確認する。',
'2. 全リーダー対戦の各セルは少数なので、偏りの大きい相手と仲間を固定して追加試合を集める。',
'3. 強化・弱体化案は変更点ごとに同じ条件で再測定し、勝率・先後差・試合長・未完率を比較する。人間の実戦確認を併用する。',
'4. 今回未測定の共通イベント、コンビイベント、最適編成探索、別CPU方針は別条件として追加する。',''];
fs.writeFileSync(reportPath,lines.join('\n'));
console.log(JSON.stringify({report:reportPath,csv:outCsv,games:s.totalGames,status:s.status,topLeaders:sorted.slice(0,5).map(e=>({name:e.name,win:e.leader.target.winRate,delta:e.leader.pairedDifferenceCI.estimate})),bottomLeaders:sorted.slice(-5).map(e=>({name:e.name,win:e.leader.target.winRate,delta:e.leader.pairedDifferenceCI.estimate}))},null,2));
