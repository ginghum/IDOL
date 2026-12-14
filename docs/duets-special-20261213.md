# デュエット・スペシャル更新（2026-12-13）

2026-12-14追記：ぬくもり、まえがり。の返済は単体10％、釉の楽曲の前借りと重なった場合は最大値20％。詳細は[前借り再設計](yuu-borrow-20261214.md)。以下の表は12月13日時点の記録。

採用済み新規6種を両エンジン・選択UI・CPU・対人戦へ実装。既存10種を含む全16種をスペシャルへ移行。保存済みIDは保持。共通イベント「DUO」とは別扱い。

|ID|タイトル|メンバー|メモリー合計（各2枚以上）|効果|
|---|---|---|---|---|
|lastCall|LAST CALL, LOUDER!|響＆美沙|8|VOL＋60％、紫ドリンク2枚。行動消費なし|
|sleeplessCity|ネオンは眠らない|狐々音＆千登勢|7|獲得可能な観客1人へ＋1チップ2枚を置いて獲得。その後空のリハーサルへ手札の通常技2/3を任意セット|
|wovenBond|金糸銀糸、縁ひとつ|湖乃＆千詠|6|お金4枚、捨て札の通常楽曲を2枚までメモリーへ。支払い札も対象|
|ovation|ONE MORE OVATION|華＆一凪|7|設置中の目標を達成。通常の達成報酬を得る。華・一凪のみ未行動へ|
|borrowedWarmth|ぬくもり、まえがり。|クリス＆釉|6|愛情2枚・2ドロー。次の自分ターンに前借りVOL−10％。既存前借りと合算10％|
|commandApplause|喝采の主導権|友里恵＆ミネル|8|相手に声援2枚、全員未行動・2ドロー|

- 全イベントはメモリーのみ支払い。ペア両名を編成し、各2枚以上を含む合計ちょうどの支払い。行動数コストなし。従来のイベント使用済み規則を適用。
- 獲得観客がない「ネオン」、目標がない「OVATION」は使用不可。空の回収・セット候補は選択を出さずに継続。手札候補は相手へ非公開。
- 目標の通常達成条件は従来通り。一凪イベントの予約報酬・リーダー報酬も適用。
- 「喝采」はミネルの声援付与リーダー報酬あり。友里恵の楽曲再発動はイベントに適用しない。
- 全ランダムイベント候補からデュエットを除外。手動・保存編成・明示CPU編成は使用可。
- 今後の勝率/Tier/先後比較は全デュエットを除外。測定用エンジン作成を balanceCreate で検査し、指定されたら実行前に拒否。今回勝率測定は行っていない。

## 採用素材

新規6枚と既存TEMPEST・デタトコ勝負!!・春の名残とふたり日和を置換。既存3枚の効果・コストは変更しない。喝采は逆デフォルメを弱めた最終稿。全て採用画像を1024平方WebPへ変換。旧素材は保持。

|ID|パス|SHA-256|
|---|---|---|
|lastCall|assets/art/event-lastCall-20261213.webp|`ac275743f7e2a2d4b1db1c83b7f1fae26ddc8a5aed0c3718215327aef8bccbdc`|
|sleeplessCity|assets/art/event-sleeplessCity-20261213.webp|`f52da97ab2376338b573f15c7bff71453d1333a3f3a665ca086d40ec75715ee3`|
|wovenBond|assets/art/event-wovenBond-20261213.webp|`d5cb035d5adea77f4d4c148a0ed1161e12c83372061064a6f6112d8e5518e048`|
|ovation|assets/art/event-ovation-20261213.webp|`8371a81f9e90e6fca4ea326dad6c231072293640f949193150d3af61a67707d9`|
|borrowedWarmth|assets/art/event-borrowedWarmth-20261213.webp|`e90bdb37a0203be336bc297f3b12d8c6e4daeff2f625d9ff8a43505c26bfaad3`|
|commandApplause|assets/art/event-commandApplause-20261213.webp|`abd263671fb06014cf3dc6e3ba3650512d1c6145245e3955b41fa1e628d32933`|
|springDuo|assets/art/event-springDuo-20261213.webp|`807832705531c8c57e8235fecfcc890a9457bc64df0aa6b7babf981b83386357`|
|tempest|assets/art/event-tempest-20261213.webp|`bfa163775bbe496bb97be0e67c959d074939a8d52076e7ad4f44cf6238e55568`|
|detatoko|assets/art/event-detatoko-20261213.webp|`a92cf7b1f64823a4bcb1ab7c6e2ad6cac7cbc30f5b4695e878da0db4d33a65aa`|

## 検証・公開

- 両エンジン一致、新6種の両席・支払い・リーダー相互作用・JSON中断・無効選択・タイムアウト・秘匿を検証。ルームAPIは両席・編成準備・再送・相手席拒否・後続選択を検証。
- 全16種のスペシャル分類・素材・ガイド・ギャラリー・手動候補・ランダム除外、測定への混入拒否を検証。
- 全体テスト・公開結果は docs/handoff.md の最新項目へ記録。公開2席の実操作・スマホ実機は未確認。
