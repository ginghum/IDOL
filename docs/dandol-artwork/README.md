# DANDOL画像素材

ゲーム本体への登録前の素材セット。効果・数値・JODOL表示は変更していません。

- 立ち絵：54枚（実装済みの既存素材を参照）。
- 楽曲・イベント：150枚を800×800 WebPへ書き出し。切り抜き・引き伸ばしなし。
- チャットで制作したが現環境にも保存済み画像検索にも元ファイルがないもの：15枚。未作成と区別。
- 未作成：51枚。

## 実装時

1. manifest.jsonのstatus=readyのみ使用。未回収・未作成のplanned_pathは実在しないため参照しない。
2. artwork-map.jsonは既存のsong-owner-1〜3 / event-ownerキーをそのまま使用するDANDOL専用マップ。
3. 各所有者のpresentationModeがdandolの時だけこのマップを解決し、欠けているキーは既存JODOL画像へフォールバックする。今回は未接続。
4. 題字と名称はcatalog.csvに記録。キャラ表記は李櫻・茜・玲苑が最新。既存ゲームの名前定義は今回は書き換えない。
5. 千早=mimizuku、偃月=fukurou。立ち絵のファイル名は入替前のままなのでmanifestのpathを使う。
6. 同時対戦では相手の表示モードを混同しない。エンジン・カードID・保存編成を変更しない。

## 参照

- gallery.html：チーム別の全54人と216枠を確認。
- catalog.csv：Excelでも読めるUTF-8 BOM付き一覧。
- manifest.json：採用元、ハッシュ、寸法、書出し先、状態。
- superseded.json：18枚の旧版。採用元と分離し、削除はしていません。

## 元画像・修正

原寸PNGはoutput/dandol-albumsに維持。今回のWebPは配信用の派生素材。
仮説Aはreview-v3、かける・ぬいはreview-v2、一はあんこちゃん修正版v3を使用。
匿名オーバーレイは題字修正版を使用。ユーザーによる最終採否はこのセットの確認後も変更できます。

## 元ファイル未回収（制作済み）

- 西園寺彩花／Le Beau Idéal（song-shion-3）
- 西園寺彩花／美術館（event-shion）
- 柿日翡翠／WARNING（song-madoka-1）
- 柿日翡翠／UNCHAIN（song-madoka-2）
- 柿日翡翠／BAD BOY’S ORDER（song-madoka-3）
- 柿日翡翠／監獄番長ROCK'N'ROLL（event-madoka）
- 二階堂玖音／蒐集室（song-urumi-1）
- 二階堂玖音／極秘保護対象（song-urumi-2）
- 二階堂玖音／硝子越しのユートピア（song-urumi-3）
- 二階堂玖音／理性陥落キュリオケース（event-urumi）
- 月音渉／トルマリン（song-juliet-1）
- 月音渉／淡青の約束（song-juliet-2）
- 月音渉／蒼明RESONANCE（song-juliet-3）
- 月音渉／勇気のカケラ（event-juliet）
- 茜／ダイヤモンド（song-mizuchi-1）
