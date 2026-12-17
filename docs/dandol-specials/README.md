# DANDOL 特殊カード素材

名称確定済み23枚を制作し、DANDOL表示層へ登録。公開状況は `../dandol-presentation-20261218.md` を参照。
JODOL元画像の正方形構図、描写、文字の有無、透過の有無を参照。配信用画像は800×800 WebP、原寸PNGは `output/dandol-specials`。各生成プロンプトに参照元を記録。

[画像一覧](gallery.html) / [素材台帳](manifest.json) / [実装用対応表](artwork-map.json)

| JODOL | DANDOL | 共通キー |
|---|---|---|
| ぬいぐるみ | あんこちゃん人形 | `item-teddy` |
| 赤のカクテル | バニラクッキー | `item-drink-red` |
| 青のカクテル | ココアクッキー | `item-drink-blue` |
| 紫のカクテル | クッキー詰め合わせ | `item-drink-purple` |
| 現金 | ファンレター | `item-cash` |
| くじ引き券 | CRITICALCHANCE | `item-ticket` |
| 大当たり | Excellent | `lottery-grand` |
| 中当たり | Great | `lottery-medium` |
| 小当たり | Nice | `lottery-small` |
| はずれ | Boo... | `lottery-miss` |
| 大はずれ | Panic!? | `lottery-bomb` |
| 塗りつぶされたカード | 汚れたカード | `special-painted` |
| 鳴り響く世界 | 今日と言う日を生きる者 | `special-world` |
| 終演 | 完遂 | `special-curtain` |
| 未来 | 夢時代 | `special-future` |
| ゆめかわファン | 奥様ファン | `fan-dream` |
| アンチ | 嫉妬民 | `fan-anti` |
| 信者 | ガチ勢 | `fan-believer` |
| 地元ファン | 従属者 | `fan-local` |

## 実装時の扱い

- 効果・数値は変更せず、所有者のpresentationModeに応じて画像・名称を解決する。JODOL側の元画像を上書きしない。
- くじ結果の人物は東堂哲（JODOL対応は三澄彩女）。くじ券は `CRITICALCHANCE`、結果は `Excellent` / `Great` / `Nice` / `Boo...` / `Panic!?`。
- 「完遂」はゲームの主役立ち絵を重ねるため中央を空ける。「今日と言う日を生きる者」は如月優里、「夢時代」は西園寺巳凪（眼鏡なし）。
- あんこちゃん人形は指定の青緑色・半眼・黄色い嘴・黒い二本の頭羽を維持。クッキー3種は透過を維持。
- 肉は元カードのまま。初期デッキのファン・インフルエンサーは共用し新規生成しない。
- チップはUI描画のため新規画像不要。家族→認定、刺激→反撃、経験→勇気、愛情→積立。独占・+1は変更なし。
- 調理デッキ4枚は2026-12-18に以前の名称案を採用し、制作完了。
- 卯月の正式立ち絵は `docs/dandol-artwork/portrait-overrides.json` を参照し、新版を使う。

## 検証

23枚をPillowで全デコード、800角、SHA256整合を確認。クッキー3種は透過範囲0〜255を確認。生成時に構図・題字・手を目視確認。画像のみの変更のため対戦テストは対象外。

保存先ブランチ: `assets/dandol-album-preparation-20261217`。

## 特殊ファン再制作

利用者の修正依頼により3枚を差し替え。嫉妬民は会場ロビーでスマホを握る黒ボブ女性、ガチ勢は赤い応援グッズを身につけ全力コールする女性、従属者はジャージ・スカジャン姿のヤンキーの舎弟3人。元JODOLの人物・ポーズ・構図を踏襲せず描き直した。内部キーと名称は維持。

## 調理デッキ4枚（確定・画像作成済み）

ユーザーが以前の提案4種を採用。元カードと同じ正方形・題名入り、効果変更なし。

| 共通キー | JODOL | DANDOL | 元効果 |
|---|---|---|---|
| mod-power | 過剰出力 | 強火仕上げ | VOL＋20％ |
| mod-cheer | 歪んだ喝采 | 絶品味付け | FAN＋1 |
| mod-shortcut | 禁じられた近道 | 時短仕込み | 必要VOL－20％ |
| mod-encore | 終われない舞台 | まかない | 使用後、参加者1人を未行動に戻す |
