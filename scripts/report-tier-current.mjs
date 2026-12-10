import fs from 'node:fs';
import assert from 'node:assert/strict';
const s=JSON.parse(fs.readFileSync(new URL('./tier-current.json',import.meta.url),'utf8'));
assert.equal(s.rows.length,s.characterCount*2);assert.equal(s.failures.length,0);
const roles=['leader','member'],tiers=['S','A','B','C','D'],sort=(a,b)=>b.difference.estimate-a.difference.estimate;
const groups=Object.fromEntries(roles.map(role=>[role,Object.fromEntries(tiers.map(tier=>[tier,s.rows.filter(r=>r.role===role&&r.tier===tier).sort(sort)]))]));
for(const role of roles){const ids=tiers.flatMap(t=>groups[role][t].map(r=>r.id));assert.equal(new Set(ids).size,s.characterCount);assert.equal(ids.length,s.characterCount);}
const n=v=>v.toFixed(2),signed=v=>(v>0?'+':'')+n(v),names=(role,tier)=>groups[role][tier].map(r=>r.short+(r.boundary?'†':'')).join('・')||'該当なし';
const lines=[
'# IDOL 現行43人の暫定Tier（2026-12-10）','',
'汎用編成での採用効果を、リーダーと非リーダーに分けたCPU基準のTier。専用構築・最適操作・人間同士の実戦Tierは別であり、蛟のように専用方針で強くなるキャラをこの表だけで評価しない。製品コードや公開版は変更しない。','',
'## 全43人の汎用Tier','',
'| Tier | リーダー | 非リーダー |','|---|---|---|',
...tiers.map(t=>`| ${t} | ${names('leader',t)} | ${names('member',t)} |`),'',
'†はTier境界まで入替差3ポイント未満。標本の揺れで隣接Tierになり得る。印のないキャラでも、将来の再測定や編成・操作で変動する。表内は入替差の推定値順だが、同Tier内の厳密な優劣を保証しない。','',
'## 分類の基準','',
'比較キャラを1人だけ入れ替えたときの勝率差を使う。S：＋15ポイント以上、A：＋5～15未満、B：−5～＋5未満、C：−15～−5未満、D：−15未満。Bは標準帯。これは今回の広い分類の目安であり、閾値に統計的な特別の意味はない。S/Dに無理に人数を割り当てない。','',
'勝率だけでは、同じ相手条件の難易度や仲間の影響を混同しやすいので対応する入替差も併記する。ただし、比較先の共有や有限個の条件に起因する揺れは残る。95％区間・イベント条件別も結果JSONに保存した。','',
'## 専用構築での例外','',
'蛟は終演特化ならS相当の構築軸として別枠。主役1人の行動が必要な現仕様でも、蛟・秋奈・華の専用方針は同じ条件800試合で終演勝利84.75％、成功時平均7.15自分ターン。蛟・佳代・華は68.25％。今回の汎用測定と乱数・イベント・方針が違うため、この84.75％を全キャラの通常勝率へ混ぜて順位を付けない。','',
'秋奈・華はこの終演構築の支援役として高い価値がある。汎用Tierが低くても、専用構築への採用価値が低いという意味ではない。ジュリエットも、技3の追加効果に強い相方を集めた構築は別途評価が必要。全43人の専用構築を同じ水準で最適化した比較は未実施。','',
'過去の時音の高勝率をそのまま転用しない。現仕様のリーダーは、各自分ターン1回・声援3枚で家族を配置／移動し、通常上限1枚、イベント後でも最大2枚。以前の無料配置の仕様とは異なる。','',
'しろのイベントが終演まで消す不具合は未修正。この意図しない挙動を推奨理由に加えない。集計は現行コードそのものであり、その不具合の影響を個別に差し引く実験は行っていない。','',
'参考：[蛟の現仕様の問題点と弱体化後の比較](https://github.com/ginghum/IDOL/blob/research/mizuchi-issues/docs/mizuchi-issues.md)、[弱体化前の専用構築調査](https://github.com/ginghum/IDOL/blob/research/mizuchi-balance/docs/mizuchi-balance.md)。','',
'## 43人の数値一覧','',
'| キャラ | リーダーTier | 勝率 | 入替差［95％区間］ | 非リーダーTier | 勝率 | 入替差［95％区間］ |',
'|---|---|---:|---:|---|---:|---:|',
...s.rows.filter(r=>r.role==='leader').sort(sort).map(a=>{const b=s.rows.find(r=>r.id===a.id&&r.role==='member');const diff=r=>`${signed(r.difference.estimate)}［${signed(r.difference.low)}, ${signed(r.difference.high)}］`;return `| ${a.name} | ${a.tier}${a.boundary?'†':''} | ${n(a.target.winRate)}％ | ${diff(a)} | ${b.tier}${b.boundary?'†':''} | ${n(b.target.winRate)}％ | ${diff(b)} |`;}),'',
'## 測定条件と再現','',
`- 対象main：\`${s.revision}\`。エンジンSHA-256：\`${s.engineSHA256}\`。終演の主役行動要求を含む。未マージの調整案は含めない。`,
`- 全${s.characterCount}人×2役割×${s.contexts}条件×2席×対象／比較2編成＝${s.games.toLocaleString('en-US')}試合。各キャラ各役割は対象${s.contexts*2}試合、比較${s.contexts*2}試合。例外${s.failures.length}件、行動上限到達0。`,
`- 固定シード\`0x${s.seed.toString(16)}\`。全キャラで乱数条件を共有し、相手・初手シードは対象／比較と先後で対応させる。対象以外の仲間2人を固定し、比較キャラ1人と入れ替える。自分のチーム内は重複なし、相手との重複は許可。`,
'- リーダー比較は対象／比較キャラをリーダーにする。非リーダー比較では共通の仲間をリーダーに固定する。リーダー／非リーダーの勝率差は、能力だけの純粋な差とは解釈しない。',
'- 半分はチーム3人の専用イベント、半分はリーダー専用＋リクエスト募集＋ラストオーダー。非リーダーの後者には対象キャラの専用イベントは入らない。専用イベントの利用条件込みの比較。',
'- CPUは製品のまま。相手も同じCPU。最適イベント・相方・対策、専用構築、公開カードの高度なカウンティング、人間対戦は未検証。',
'- 95％区間は同じ条件の両席を1クラスタとする正規近似。43人×2役割の多重比較や、キャラ間の重複条件の関連は補正していない。区間は分類確定や強化・弱体化の判断基準ではない。',
'- 最初の128条件を実行後、同じ乱数列の続き128条件を追加し、計256条件を集計。クラスタ区間は標本数・平均・分散から統合する。全条件を一括再実行する場合は下記コマンドで再生成できる。',
'- 再現：`node scripts/tier-current.mjs`。[集計JSON](../scripts/tier-current.json)。`--quick`は別ファイルの小規模動作確認。`--extend`は128条件の保存データから256へ継続する内部用。',
'- [レポート生成](../scripts/report-tier-current.mjs)：`node scripts/report-tier-current.mjs`。基盤は既存の`balance-all.mjs`を再利用。ゲームのルール・CPU・画像・公開版は変更しない。',''
];
fs.writeFileSync(new URL('../docs/tier-current-20261210.md',import.meta.url),lines.join('\n'));
const rows=s.rows.map(r=>[r.id,r.name,r.role,r.tier,r.target.games,r.target.winRate,r.control.winRate,r.difference.estimate,r.difference.low,r.difference.high,r.boundary]);
fs.writeFileSync(new URL('./tier-current.csv',import.meta.url),'id,name,role,tier,games,win_rate,control_win_rate,delta_pp,delta_ci_low,delta_ci_high,boundary\n'+rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n')+'\n');
console.log(JSON.stringify({characters:s.characterCount,rows:s.rows.length,games:s.games,groups:Object.fromEntries(roles.map(role=>[role,Object.fromEntries(tiers.map(t=>[t,groups[role][t].map(r=>r.short)]))]))}));
