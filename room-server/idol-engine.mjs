/* IDOL shared rules engine. */
const IDOL = (() => {
const ROLE_TUNING={forecastCost:30,forecastBonus:2,futureFan:4,ichiruCost:30,ichiruBonus:1};
const PRISM = {"mimino": {"name": "雲居巳実", "reading": "くもいみみの", "short": "ミミノ", "color": "#b9bdc6", "vol": 10, "hand": 4, "skillName": "残りものには、私がいる", "skill": "自分のターン開始時、相手の獲得済み観客が6人以上なら、ファンチップを1枚得る。", "songs": ["棚ぼた", "厄除け大失敗", "ケセラセラ・ジャックポット"], "event": "Fortuna∞", "cost": [3, 6], "effect": "相手の獲得済み観客が6人以上の場合に使用できる。相手の獲得済み観客1人を選び、その現在の得点と同じ枚数のファンチップを得る（最低0枚、最大3枚）。カードを1枚引く。"}, "hotaru": {"name": "火垂瑠流", "reading": "ほたるるる", "short": "ホタル", "color": "#e0bf39", "vol": 30, "hand": 5, "skillName": "異議はございますか？", "skill": "自分のターン開始時、自分の捨て札に通常楽曲が6枚以上あれば、観客席から好きな1人を獲得する。", "songs": ["第三条", "水面下の握手", "VOTE FOR ME"], "event": "Law And Wisdom", "cost": [1, 2], "effect": "観客席から2人まで選び、ランダムな順番で観客山札の下へ戻す。その後、捨て札のホタルの通常楽曲1枚を手札に戻してもよい。"}, "hataori": {"name": "東堂織香", "reading": "とうどうおりか", "short": "ハタオリ", "color": "#e98e38", "vol": 40, "hand": 5, "skillName": "逃げ足まで見惚れちゃう", "skill": "自分のターン開始時、ドロー前の手札が1枚以下なら、通常の1枚の代わりにカードを3枚引く。", "songs": ["絡新婦", "笑止千万", "OUTCLASS"], "event": "オーバーウェルム・アンバージェム", "cost": [3, 5], "effect": "手札の通常楽曲を1〜2枚捨て、その枚数の観客をまとめて獲得する。人数補正は適用しない。その後カードを1枚引く。"}, "nanaho": {"name": "霊堂七帆", "reading": "れいどうななほ", "short": "ナナホ", "color": "#bd4358", "vol": 30, "hand": 5, "skillName": "君が悪いことにしようか", "skill": "自分のターン開始時、声援チップを1枚得る。", "songs": ["無垢", "白々しいほど、赤", "JUSTICE IS MINE"], "event": "ジャスティス・Z・フルフレイム", "cost": [3, 6], "effect": "現在観客席にいる全員の効果をターン終了時まで無効にする。このターン、自分の通常楽曲で獲得する観客を1人増やす。"}, "maimai": {"name": "嵐山真唯", "reading": "あらしやままい", "short": "マイマイ", "color": "#a5b83f", "vol": 30, "hand": 5, "skillName": "止まったら、お腹すく！", "skill": "自分の各ターン、初めてイベントを使った後、行動済みのマイマイを未行動にする。", "songs": ["いっせーの！", "爆走☆商店街", "満腹ハレルヤ！"], "event": "天真爛漫赤提灯", "cost": [4, 4], "effect": "ファンチップを3枚得る。その後、アイテム「肉」を2個まで消費してもよい。消費した肉1個につき、さらにファンチップを1枚得る。"}, "queen": {"name": "針生王女", "reading": "はりうおうじょ", "short": "クイーン", "color": "#448c5a", "vol": 40, "hand": 5, "skillName": "玉座より、その隣を", "skill": "自分の各ターン、初めて声援効果を使ったとき、カードを1枚引く。", "songs": ["拝謁", "誇り高き下僕", "REGINA REGALIA"], "event": "プレイズ²・クラウンパレス", "cost": [1, 3], "effect": "行動済みのクイーンを未行動にする。声援チップを1枚得る。"}, "dragon": {"name": "飛野龍子", "reading": "ひのたつこ", "short": "ドラゴン", "color": "#55b4c1", "vol": 30, "hand": 5, "skillName": "首輪なら噛み砕いた", "skill": "独占チップを1枚持つ。声援効果として、声援チップ2枚で観客席の観客1人に配置できる。", "songs": ["逆鱗", "夜露死苦、世界", "仁義なきレッドカーペット"], "event": "アイアム・レベリオン", "cost": [2, 4], "effect": "自分の独占チップを観客席の観客1人に配置または移動してもよい。その後、観客1人を獲得する。人数補正は適用しない。カードを1枚引く。"}, "ichiru": {"name": "糸金一縷", "reading": "いとかねいちる", "short": "イチル", "color": "#496eae", "vol": 10, "hand": 5, "skillName": "この縁、ほどけませんように", "skill": "声援チップを得るとき、1枚ごとに、代わりにVOLを10％上げてもよい。", "songs": ["草々", "返礼は花束で", "千結びのグラティア"], "event": "恩誼ノ夜宴", "cost": [3, 8], "effect": "VOLを30〜180％、30％単位で支払う。支払ったVOL30％につき、このターン1ポイントを得る。"}, "iehime": {"name": "亜里園葦江", "reading": "ありそのいえ", "short": "イエヒメ", "color": "#a166c1", "vol": 40, "hand": 4, "skillName": "大器晩成、お待ちあそばせ", "skill": "自分のターン開始時、捨て札の1人用通常楽曲を1枚選び、手札に戻してもよい。", "songs": ["つぼみ未満", "姫様修業中！", "プロローグは終わらない"], "event": "ひめいろ★ぷろろーぐ", "cost": [2, 5], "effect": "観客席のゆめかわファンを全て獲得する。相手の独占付きは除く。その後ファンチップ2枚を得る。"}, "sickle": {"name": "シックル", "reading": "しっくる", "short": "シックル", "color": "#45444f", "vol": 40, "hand": 5, "skillName": "名前より先に、旋律が", "skill": "自分の通常楽曲をFANモードで使うとき、メモリーに同名の楽曲があれば、獲得する観客を1人増やす。", "songs": ["針音", "六月の忘れもの", "MEMENTO ME"], "event": "記憶メモ起動", "cost": [1, 3], "effect": "このターン、自分の通常楽曲で獲得する観客を1人増やす。使用前のメモリーに同名楽曲があれば、代わりに2人増やす。"}, "ageha": {"name": "寐羅莉乃愛夏羽", "reading": "ぬらりのあげは", "short": "アゲハ", "color": "#dc8eaf", "vol": 0, "hand": 4, "skillName": "三時間あれば、永遠に届く", "skill": "自分のターン終了時、次の自分ターン最初の通常楽曲の人数を予告する。その楽曲がアゲハ本人の楽曲で、予告どおりの人数をFANモードで使うと成功。4回連続成功で「未来」を1枚手札に加える（ゲーム中1回）。失敗・未使用・予告見送りで連続成功を0に戻す。「未来」は自分のポイントが相手以上のときに使用できる。", "songs": ["午前三時", "羽化前夜", "BUTTERFLY EFFECT"], "event": "未来永劫", "cost": [0, 7], "effect": "自分の山札からアゲハの通常楽曲を2枚まで選び、手札に加える。その後、山札をシャッフルする。", "searchAliases": ["ぬらりあげは", "塗離愛夏羽"]}};
const PRISM_SONG_TEXTS={"mimino":[["","使用時、相手の獲得済み観客が6人以上なら、声援チップを1枚支払って、獲得する観客を1人増やしてもよい。"],["","使用時、相手の獲得済み観客が6人以上なら、声援チップを1枚支払って、獲得する観客を1人増やしてもよい。"],["","使用時、相手の獲得済み観客が6人以上なら、声援チップを2枚支払って、獲得する観客を2人増やしてもよい。"]],"hotaru":[["観客席から1人を選び、観客山札の下に戻してもよい。","声援チップを2枚支払ってもよい。そうした場合、観客獲得前に、相手は自分の獲得済み観客1人を選び、観客山札の下に戻す。"],["観客席から1人を選び、観客山札の下に戻してもよい。","声援チップを2枚支払ってもよい。そうした場合、観客獲得前に、相手は自分の獲得済み観客1人を選び、観客山札の下に戻す。"],["観客席から1人を選び、観客山札の下に戻してもよい。","観客獲得前に、相手は自分の獲得済み観客のうち最も得点が高い1人を観客山札の下に戻す。同点の場合は相手が選ぶ。"]],"hataori":[["カードを1枚引く。",""],["カードを1枚引く。",""],["カードを1枚引く。","手札の通常楽曲を2枚捨ててもよい。そうした場合、獲得する観客を2人増やす。"]],"nanaho":[["観客席から1人を選び、ターン終了時までその効果を無効にしてもよい。","観客獲得前に、観客席の1人の効果をターン終了時まで無効にしてもよい。"],["観客席から1人を選び、ターン終了時までその効果を無効にしてもよい。","観客獲得前に、観客席の1人の効果をターン終了時まで無効にしてもよい。"],["観客席から1人を選び、ターン終了時までその効果を無効にしてもよい。","観客獲得前に、現在観客席にいる全員の効果をターン終了時まで無効にする。"]],"maimai":[["アイテム「肉」を1個得る。",""],["アイテム「肉」を1個得る。",""],["アイテム「肉」を1個得る。","アイテム「肉」を3個まで消費してもよい。消費した肉1個につき、獲得する観客を1人増やす。"]],"queen":[["声援チップを1枚得る。",""],["声援チップを1枚得る。",""],["声援チップを1枚得る。","声援チップを1枚得る。その後、声援チップ3枚を支払って、行動済みのクイーン以外の仲間1人を未行動にしてもよい。この再行動効果は各自分ターン1回。"]],"dragon":[["自分の得点が相手より低い場合、声援チップを1枚得る。","声援チップを1枚支払ってもよい。そうした場合、通常の獲得の代わりに、観客席から好きな1人を獲得する。獲得人数の増減は適用しない。"],["自分の得点が相手より低い場合、声援チップを1枚得る。","通常の獲得の代わりに、観客席から好きな1人を獲得してもよい。獲得人数の増減は適用しない。"],["自分の得点が相手より低い場合、声援チップを1枚得る。","通常の獲得の代わりに、観客席から好きな2人を獲得してもよい。獲得人数の増減は適用しない。"]],"ichiru":[["",""],["",""],["","VOLを60％追加で支払ってもよい。そうした場合、獲得する観客を2人増やす。支払い後に必要VOLを下回ってもよい。"]],"iehime":[["ゆめかわファンを1人、観客山札の一番上に置く。",""],["ゆめかわファンを1人、観客山札の一番上に置く。",""],["ゆめかわファンを1人、観客山札の一番上に置く。","このターン既に1人用通常楽曲を使っていたら、獲得する観客を2人増やす。"]],"sickle":[["捨て札の通常楽曲を1枚選び、メモリーに戻してもよい。","使用前のメモリーに同名楽曲があれば、声援チップを1枚得る。"],["捨て札の通常楽曲を1枚選び、メモリーに戻してもよい。","使用前のメモリーに同名楽曲があれば、声援チップを1枚得る。"],["捨て札の通常楽曲を1枚選び、メモリーに戻してもよい。","メモリーに同名の楽曲があれば、獲得する観客を2人増やす。"]],"ageha":[["カードを1枚引く。","カードを1枚引く。その後、手札1枚を山札の下に戻す。"],["カードを1枚引く。","カードを1枚引く。その後、手札1枚を山札の下に戻す。"],["カードを1枚引く。","カードを3枚引く。その後、手札1枚を山札の下に戻す。"]]};
const CHAR = {
kayo:{skillName:'檻の向こうを見つめて',name:'小鳥遊佳代',short:'佳代',color:'#6179ed',vol:30,hand:5,skill:'自分のターン開始時、ドロー前の手札が4枚以下なら、通常の1枚の代わりにカードを2枚引く。',songs:['欲望の檻','鎖に囲まれて','革命は始まる'],event:'レヴォリューション・ラピスラズリ',cost:[3,5],effect:'手札を1〜3枚捨て、その枚数の観客を先頭からまとめて獲得。追加強化を含め獲得は最大3枚。'},
machi:{skillName:'世界は私の観客席',name:'芥川麻智',short:'麻智',color:'#b47fe3',vol:30,hand:5,skill:'自分のターン開始時、互いのメモリー合計が10枚以上なら、観客ゾーンから好きな1枚を獲得。',songs:['我信','摩天楼','支配者の景色'],event:'God.Of.Dominant',cost:[1,2],effect:'観客ゾーンから好きな枚数を選び、ランダムな順番で観客デッキの下へ戻す。'},
natsume:{skillName:'感動に定員なし！',name:'険崎夏芽',short:'夏芽',color:'#d8993d',vol:40,hand:5,skill:'自分の3人用楽曲のファン獲得枚数＋1。',songs:['ウェイヨ！','ノってけピーポー！','感動はもうすぐソコに！'],event:'求道エモ駆動',cost:[1,3],effect:'このターン中、自分の楽曲のファン獲得枚数＋1。'},
shio:{skillName:'興が乗っちゃって',name:'雲居時尾',short:'時尾',color:'#4faaa0',vol:30,hand:5,skill:'声援チップを得る時、1枚ごとに、代わりにボルテージ＋10％を選べる。',songs:['旅人','謳歌賛歌','遊楽道中'],event:'常盤戯ノ宴',cost:[3,8],effect:'自分のボルテージが180％以上ならこのターン7ポイント、そうでなければこのターン3ポイントを得る。'},
rai:{skillName:'欲しけりゃ、奪ってみろ',name:'赤兎雷',short:'雷',color:'#d97382',vol:30,hand:5,skill:'独占チップ1枚を持つ。追加声援効果：声援チップ2枚で観客1枚に独占チップを置く。相手はそれを飛ばして獲得し、相手の効果では移動できない。',songs:['雷鳴','暴れハート','運命命運破壊音'],event:'アイアム・デストロイヤー',cost:[2,3],effect:'観客デッキのコアファン1枚と観客ゾーンの1枚を交換し、観客デッキをシャッフル。'},
hana:{skillName:'君の拍手で、今日をつなぐ',name:'入間華',short:'華',color:'#e07aa6',vol:30,hand:5,skill:'声援チップ効果を使うたび、このターンの次のファン獲得枚数＋1。累積し、ファン獲得時にまとめて消費。',songs:['招待状','紅いカーテン','君と私の平和条約'],event:'ピース・ピース・サーカスドーム',cost:[1,3],effect:'自分の行動済みアイドル1人を未行動にする。'},
haru:{skillName:'夢のつづきを、もう一度',name:'福園春',short:'春',color:'#b488db',vol:30,hand:5,skill:'自分のターン開始時、声援チップ1枚を支払ってもよい。そうしたら、捨て札の楽曲1枚を選び、手札に加える。',songs:['虹空','夢見るだけじゃ足りないの','ふわふわ理想郷へようこそ！'],event:'ゆめかわ★ゆーとぴあ',cost:[2,5],effect:'観客席と相手の獲得済みエリアにある「ゆめかわファン」を全てまとめて獲得する。相手の独占付き観客は除く。'},
hakka:{skillName:'冒険はこれからだ！',name:'一条白花',short:'白花',color:'#ca9944',vol:30,hand:5,skill:'イベント発動時、行動済みの自分のアイドル1人を未行動にしてもよい。',songs:['八戒','天下御免','黄金冒険譚'],event:'地獄極楽感謝祭',cost:[4,4],effect:'ファンチップを3つ得る。その後、残りの自分のメモリーを全て捨て、こうして捨てた楽曲3枚につきファンチップを1つ得る。'},
homura:{skillName:'皆の願いが希望だにょ',name:'紅松焔',short:'焔',color:'#df5a4f',vol:30,hand:5,skill:'自分のターン開始時、声援チップを1つ得る。',songs:['駆け抜ける炎','ヒーロー登場だにょ！','希望の翼をブレイブオン'],event:'ジャスティス・Z・ハリケーン',cost:[3,6],effect:'このターン、観客山札のカードは効果を失い、自分のカードの獲得ファン数＋1。既に観客席にあるカードには無効化しない。'},
hikari:{skillName:'怖いからこそ、全速力！',name:'轍光',short:'光',color:'#dfb638',vol:30,hand:6,skill:'ゲーム中に1度、自分のターン中、VOL100％以上のときに手札を3枚選んで捨てると、声援チップを6枚得る。VOLは消費しない。',songs:['とびこめ、未体験！','衝動アクセラレーター','未知数ジャックポット'],event:'WHITEOUT',cost:[3,5],effect:'このイベントの支払い後、自分の捨て札3枚につき、このターン1ポイントを得る（最大6ポイント）。'},
aya:{skillName:'私にできること、全部',name:'宝槻彩',reading:'ほうつきあや',short:'彩',color:'#a83d4e',vol:30,hand:5,skill:'自分のターン終了時、このターンに手札から楽曲カードを3枚以上使用していたら、ファンチップを2枚得る。',songs:['SAI','彩から、あなたへ。','誰かのための天才'],event:'名もなき才に、喝采を。',cost:[3,5],effect:'使用前の自分のメモリーと捨て札にある1人用楽曲の合計枚数だけ、観客を1人ずつ獲得する（最大6回）。毎回、観客効果と補充を処理する。獲得枚数の増加は適用しない。'},
emi:{skillName:'あなたも、救われる。',name:'黒曜恵美',reading:'こくようえみ',short:'恵美',color:'#786b88',vol:30,hand:5,skill:'自分のターン開始時、声援チップ2枚を支払ってもよい。そうした場合、自分の獲得済みの厄介なファン1枚を信者（3ポイント）と入れ替える。',songs:['唯一神','使命至上主義','愛憎奉納IDOLSTAGE'],event:'BLACK×MISSIONS',cost:[3,5],effect:'相手の獲得済みの1ポイントの観客1枚を選び、アンチ（－3ポイント）と入れ替える。交換元はゲーム外に置く。ファンチップは対象外。'} ,
akina:{skillName:'私なりの最適解',name:'弓城秋奈',reading:'ゆみしろあきな',short:'秋奈',color:'#e99747',vol:40,hand:5,skill:'ターン開始時のドローは、山札の上から最大3枚を見て1枚選ぶ。残りを山札に戻し、山札全体をシャッフルする。初期手札や他のドローには適用しない。',songs:['白chu夢','可愛いの論証','幸福追求エクスキューズ'],event:'真実は嘘より奇なり',cost:[0,1],repeat:true,unlimited:true,effect:'手札の楽曲カードを好きな枚数（0枚も可）、メモリーに置く。使用するたびに任意の1メモリーを支払い、同じターンでも何度でも使える。'},
moe:{skillName:'どうぞ、ごゆっくり。',name:'西藤萌',reading:'にしふじもえ',short:'萌',color:'#8052ab',vol:30,hand:5,skill:'声援効果を追加：声援チップ3枚で、相手の行動済みアイドル1人を選ぶ。次の相手ターン開始時、そのアイドルは未行動に戻らない。自分のターン中、回数制限なし。同じアイドルへの重複指定はできず、カード効果による未行動化は可能。',songs:['Dear Friends','In My Care','Between Us'],event:'信じてくれるなら',cost:[2,5],effect:'このターン、必要な声援チップが3枚以下の声援効果を、コストを支払わずに合計3回まで使ってもよい。'},
nina:{skillName:'大げさじゃない、この幸せ',name:'街角仁奈',reading:'まちかどにな',short:'仁奈',color:'#c12e73',vol:30,hand:5,skill:'自分がライトファンを1枚獲得するたび、声援チップを1つ得る。',songs:['等身大リアル','今イズマイ頂点','世界は私のお気に入り'],event:'枕の横のテディベア',cost:[2,3],effect:'手札のアイテム「くまのぬいぐるみ」1つにつき、ファンチップを1つ得る（最大2つ）。ぬいぐるみは消費しない。'},
fukurou:{skillName:'お静かに、患者様',name:'月田フクロウ',reading:'つきたふくろう',short:'フクロウ',color:'#92b6ce',vol:30,hand:5,skill:'相手が観客カードを獲得したとき、そのターン終了時まで、相手の声援効果を封印する。',songs:['執刀開始','魔神改造','人間卒業記念日'],event:'摘出カーテンコール',cost:[2,6],effect:'相手の声援チップを最大6枚奪う。'},
ayame:{skillName:'退屈以外は大歓迎！',name:'美澄あやめ',reading:'みすみあやめ',short:'あやめ',color:'#70a787',vol:30,hand:5,skill:'自分のターン終了時、声援チップ2枚を捨ててもよい。そうしたら、くじ引き券を1枚得る。',songs:["C'mon！",'王冠だって遊び道具','筋書きどおりはつまんない！'],event:'Freeeeeedom!!',cost:[4,7],effect:'アイテム「くじ引き券」を5枚得る。'},
mimizuku:{skillName:'任務を遂行します！',name:'月田ミミズク',reading:'つきたみみずく',short:'ミミズク',color:'#a58ac5',vol:20,hand:5,skill:'自分のターン終了時、声援チップ1枚を捨ててもよい。そうしたら、相手は自身の手札の楽曲を1枚選んで捨てる。相手の楽曲手札がない場合は使用できない。',songs:['霧影','SHADOW CHASER','未踏前夜'],event:'ざこどもちゃれんじ！',cost:[2,5],effect:'観客山札の上から最大5枚を見て、その中にある自分にとって1ポイントの観客を全てまとめて獲得する。この獲得では観客効果は発動しない。残りを観客山札に戻し、山札全体をシャッフルする。'},
shiro:{skillName:'色が音になる時',name:'五百瀬しろ',reading:'いもせしろ',short:'しろ',color:'#e9a069',vol:30,hand:5,skill:'自分のターン開始時、相手の手札を確認する。「塗りつぶされたカード」が2枚以上あれば、ファンチップを1枚得る。',songs:['ひとしずくの音色','シナスタジア','画布の裏の月'],event:'Chroma & Crescent',cost:[2,4],effect:'相手の手札の「塗りつぶされたカード」を全て自分の手札に移し、「鳴り響く世界」に変化させる。'},
hibiki:{skillName:'鼓膜を揺らせ、夜を燃やせ',name:'足立響',reading:'あだちひびき',short:'響',color:'#d84c58',vol:30,hand:3,skill:'自分のターン開始時、自分のVOLを10％上げる。響がリーダーの間、自分のVOL上限は400％になる。',songs:['爆響アンセム','フロアごと跳べ！','限界突破の大合唱'],event:'MAXIMUM!!!',cost:[4,6],effect:'自分のVOLが300％以上ならこのターン15ポイントを得る。そうでなければ声援チップを10枚得る。VOLは消費しない。'},
misa:{skillName:'貴方に相応しい一杯',name:'大谷美沙',reading:'おおやみさ',short:'美沙',color:'#9c6bbe',vol:10,hand:4,skill:'自分のターン開始時、声援チップ1枚を支払ってもよい。そうしたら「青のドリンク」「赤のドリンク」から1つ選び、得る。',songs:['お好みは、甘め？','Twilight Blend','―完璧なる夜の過ごし方―'],event:'ヴェルベット＆ヴァイオレット',cost:[2,7],effect:'「紫のドリンク」を2本得る。ドリンクは自分のターン終了時に使用できる。'},
miyabi:{skillName:'無双の風となる',name:'不破雅',reading:'ふわみやび',short:'雅',color:'#526ba1',vol:30,hand:4,skill:'自分が楽曲をFANモードで使う際、必要VOLが20％下がる（最低0％）。',songs:['一閃','蒼龍の薙','花嵐、刃は舞う'],event:'春雷の誓い',cost:[1,3],effect:'残りのゲーム中、相手や観客の効果で自分のVOLは下がらない。自分の支払いとVOL上限の変更には適用しない。'},
kono:{skillName:'ほれ、これが商いの黄金律よ',name:'橘湖乃',reading:'たちばなこの',short:'湖乃',color:'#58a4aa',vol:30,hand:5,skill:'アイテム「現金」を3個持って始める。',songs:['千両箱','銭と縁','千客万来、夢舞台'],event:'踊子えるどらど',cost:[3,7],effect:'アイテム「現金」を6個得る。'},
chie:{skillName:'こんな私でも、変えられるなら',name:'弥生千詠',reading:'やよいちえ',short:'千詠',color:'#85828b',vol:30,hand:6,skill:'自分がイベントを使ったとき、ゲーム中に1度だけ、声援チップ2枚を支払って、そのイベントを再使用可能に戻してもよい。再使用には再びメモリーの支払いが必要。',songs:['ひとすじの勇気','名もなき織姫','呪いの経糸、祈りの緯糸'],event:'終わりをほどく',cost:[3,3],effect:'相手の獲得済み観客とファンチップを全てゲーム外へ置き、相手にファンチップ19枚を与え、現在のターンを終了する。相手が20点以上になったとき、または終演・未来によるEX勝利時、敗北確定前に自動発動。自動でも支払いが必要。MCタイム・くまのぬいぐるみは有効。'},
kana:{skillName:'透明なまま流されて',name:'佐護河奈',reading:'さごかな',short:'河奈',color:'#c64d4d',vol:40,hand:6,skill:'自分の各ターン、最初に使用する河奈の楽曲は、声援チップを支払わずに漂流を使える。',songs:['ゼロ','無色透明','漂流FESTA'],event:'水にまかせてまた明日',cost:[1,3],effect:'支払い後に残った自分のメモリーの河奈の楽曲を好きな枚数捨てる。このターン、捨てた枚数分のポイントを得る。'},
tenko:{skillName:'頁をめくる仲間たち',name:'尊国天子',reading:'みくにてんこ',short:'天子',color:'#b78c5a',vol:30,hand:5,skill:'自分が2人用楽曲を使用するたび、声援チップを1枚得る。',songs:['天界追放','放課後経典探索','凸凹道中天を仰ぐ'],event:'天竺行脚録―友とめくる神話―',cost:[3,8],effect:'このターンの後、もう一度自分のターンを行う。'},
mitsuha:{skillName:'この街を愛する理由',name:'法師三葉',reading:'ほうしみつは',short:'三葉',color:'#c8a441',vol:30,hand:5,skill:'自分のターン開始時、観客席の先頭と観客山札の一番上を入れ替えてもよい。相手の独占付き観客は入れ替えられない。',songs:['風吹く交差点','夕暮れオレンジ','試練の鐘が鳴る街'],event:'この街はやさしさでできている',cost:[3,5],effect:'相手の独占付き観客を除く観客席のカードを山札の下へ置き、移動した枚数分の地元ファンを観客席に配置する。その後、fan＋1をその場で発動する。'},
mitama:{skillName:'迷いの影を振り払って',name:'十影美珠',reading:'とかげみたま',short:'美珠',color:'#9aa9c5',vol:30,hand:3,skill:'観客カードの追加効果を受けない。自分がFANモードで楽曲を使用するたび、使用後に自分のVOLを20％下げる。',songs:['積灰','袖を振る風になる','The Borrowed Light'],event:'捧ぐこの身に花束を',cost:[3,5],effect:'観客を2人獲得する。'},
riri:{skillName:'負け分までいただきます',name:'来栖梨里',reading:'くるすりり',short:'梨里',color:'#45935a',vol:30,hand:5,skill:'相手が厄介なファンを獲得したとき、声援チップを2枚得る。各ターン1回。観客の追加効果より先に判定する。',songs:['JOKER','罪と切り札','POISON PARADE'],event:'最後に笑うのは',cost:[2,6],effect:'自分の合計ポイントが相手より少ない場合のみ使用できる（同点は不可。一時ポイントも含め、再使用のたびに判定）。相手の獲得済み観客の枚数から3を引いた数だけ、このターンのポイントを得る（最低0、最大6ポイント）。獲得量の計算にファンチップは数えない。'},
chitose:{skillName:'勝ちどきは昼寝のあとで',name:'早乙女千登勢',reading:'さおとめちとせ',short:'千登勢',color:'#c8a646',vol:30,hand:5,skill:'自分のターン開始時、観客席の3番目に＋1チップを1枚置いてもよい。1枚につき1ポイント加算し、累積する。獲得後も残り、観客山札に戻ると取り除く。',songs:['The Gentle Fang','GOLDEN STRIDE','咆哮デッドヒート'],event:'SMILING LIONESS',cost:[3,10],effect:'相手が13ポイント以上の場合のみ使用できる。相手の非リーダー1人を選ぶ。残りのゲーム中、そのアイドルはターン開始時に未行動に戻らない。カードや声援効果で未行動に戻すことはできる。'},
kokone:{skillName:'憧れは鳴りやまない',name:'皇狐々音',reading:'すめらぎここね',short:'狐々音',color:'#bb4689',vol:20,hand:4,skill:'自分のターン終了時、空のリハーサルに手札の2人用・3人用楽曲1枚を表向きで置いてもよい。',songs:['呼吸する都市','ネオンの脈拍','100万トンのスポットライト'],event:'レインボー・スパーク・シティ',cost:[3,7],effect:'リハーサルに楽曲があれば、そのFANをコストなしで2回発動する。なければ手札の楽曲1枚を置き、1回発動する。必要人数・指定メンバー・必要VOLを無視し、楽曲固有の追加効果は発動しない。使用後はメモリーに置く。'},
kazuna:{"name": "大地一凪", "reading": "だいちかずな", "short": "一凪", "color": "#9981dc", "vol": 30, "hand": 5, "skillName": "世界の片隅で、もう1度", "skill": "自分が目標を達成したとき、声援チップを追加で1枚得る。目標は一凪の使用した楽曲を置く場所。次の自分のターン以降、同じ人数用の楽曲を使うと達成し、目標を手札に戻して声援1枚を得る。", "songs": ["水底のハミング", "群青の余白", "それでも、Blue Melody"], "event": "雨上がり、街はコードを奏でる", "cost": [0, 6], "effect": "次に自分が目標を達成したとき、ファンチップを追加で3枚得る。"},
mio:{"name": "青瀧澪", "reading": "あおたきみお", "short": "澪", "color": "#3987ae", "vol": 20, "hand": 5, "skillName": "舞台の光をじっと見つめて", "skill": "自分のターン終了時、経験チップを1枚得る（最大8枚）。", "songs": ["うすめた絵の具で、わたしを描く", "飛べない白鳥のワルツ", "澪 -MIO-"], "event": "ゼンマイ仕掛けのプリマドンナ", "cost": [2, 6], "effect": "経験チップを4枚得る（最大8枚）。その後、澪を未行動にする。"},
yuu:{"name": "宝槻釉", "reading": "ほうつきゆう", "short": "釉", "color": "#d74e56", "vol": 20, "hand": 6, "skillName": "計画なんていらない", "skill": "自分のターン開始時、予約した効果で自分のVOLが下がったら、カードを1枚引き、声援チップを2枚得る。", "songs": ["センス・オブ・なんとかなる", "丸投げスウィング", "おもしろ貯金、ただいま赤字"], "event": "フライング・ハッピー！", "cost": [2, 4], "effect": "次の自分のターン開始時、VOL＋30％、カードを2枚引く。予約したVOL低下とリーダースキルの後に処理する。"},
chris:{"name": "クリスティアーナ・ジョンソン", "reading": "くりすてぃあーなじょんそん くりす", "short": "クリス", "color": "#bbc4db", "vol": 30, "hand": 5, "skillName": "積もる雪、白い夜", "skill": "自分のターン終了時、声援チップを2枚支払ってもよい。支払ったら愛情チップを1枚得て、カードを1枚引く。", "songs": ["てのひらの灯", "足跡のぶんだけ、ぬくもりを", "エン・ティスト・ヴァルメ"], "event": "Hiljainen turva", "cost": [2, 6], "effect": "愛情チップをすべて声援チップに戻す。戻した枚数2枚につき、ファンチップを1枚得る（端数切り捨て）。"},
kagami:{"name": "蒼社鑑", "reading": "あおやしかがみ", "short": "鑑", "color": "#3874bb", "vol": 30, "hand": 5, "skillName": "裁くヤツと裁かれるヤツ", "skill": "相手が声援チップまたはファンチップを獲得したとき、相手のVOLを10％下げる。", "songs": ["掟", "凍る鉄柵", "牢獄サンクチュアリ"], "event": "第二独房", "cost": [2, 5], "effect": "次の相手ターン終了時まで、相手は声援チップとファンチップを獲得できない。"},
nitro:{"name": "橙木にとろ", "reading": "とうのきにとろ", "short": "にとろ", "color": "#e5b63e", "vol": 40, "hand": 5, "skillName": "過去を償い、現在を進める", "skill": "改造した楽曲を使用するたび、カードを1枚引く。", "songs": ["逆説機関", "魔改造タイム", "絶望希望プロトコル"], "event": "廃墟ニ灯ル人造ノ太陽", "cost": [2, 5], "effect": "カードを2枚引く。その後、手札の未改造楽曲をランダムに2枚改造する（対象または改造デッキが不足する場合は可能な枚数）。"},
shion:{name:'雲居時音',reading:'くもいしおん',short:'時音',color:'#849b55',vol:30,hand:5,skillName:'あなたも家族でいいよね？',skill:'声援効果を追加：自分の各ターンに1回、声援チップを3枚支払って家族チップを1枚配置または移動する。通常1枚、観客1人につき1枚。対象観客の実得点を自分にも加算し、相手の獲得済みエリアを離れたら未配置に戻る。',songs:['Hello, Familia!','無血縁主義','全人類家族計画'],event:'Familia∞',cost:[3,6],effect:'使用可能な家族チップを1枚増やす（合計最大2枚）。増やした1枚を相手の獲得済み観客に無料で置いてもよい。リーダーでなくても配置できる。'},
madoka:{name:'不破円',reading:'ふわまどか',short:'円',color:'#3677c4',vol:40,hand:5,skillName:'ムキになったら、こっちのもの',skill:'自分の各ターン1回、自分の楽曲クイズで相手が正解したら、カードを1枚引き、声援チップを1枚得る。',songs:['WWW','煽情エンターテインメント','GRAND SLAM!!'],event:'RES: BATTLE',cost:[2,3],effect:'相手が人数を回答し、自分の山札の上から最大3枚を公開。一致ごとに相手ファンチップ1枚、不一致ごとに自分ファンチップ1枚。公開カードを山札の下へ。'},
urumi:{name:'橘潤美',reading:'たちばなうるみ',short:'潤美',color:'#34343e',vol:40,hand:6,skillName:'その程度で、やめるんですか？',skill:'自分のVOLが下げられると刺激チップを1枚得る（最大8枚）。',songs:['アイロニー','冷笑カタルシス','痛覚エクスタシー'],event:'TRAGIC♡HEROINE',cost:[2,3],effect:'全刺激チップを消費し、端数切り捨て分の一時ポイントを得る。その後VOL－40％。'},
mizuchi:{name:'青瀧蛟',reading:'あおたきみずち',short:'蛟',color:'#477bb5',vol:30,hand:5,skillName:'君を傑作にしてあげる',skill:'主役を1人指定。主役の通常楽曲は使用後、必ず代表作へ置く。自分の各ターン、初めて主役の通常楽曲をVOLモードで使った後、主役を未行動にする。代表作が技1・2・3各3枚そろったら「終演」を得る。必要人数0人・行動を消費せずに使用して特殊勝利。',songs:['天賦','超克','極星独尊'],event:'天上天下',cost:[0,7],effect:'任意メモリー7枚（蛟採用時5枚）。選んだ自分のメンバーを未行動にし、カードを2枚引く。'},
juliet:{name:'在部友里恵',reading:'あるべゆりえじゅりえっと',short:'ジュリエット',color:'#b39a57',vol:30,hand:4,skillName:'この舞台に脇役はいない！',skill:'自分の3人用楽曲の、選んだモードの追加効果を2回発動する。基本のVOL上昇・FAN獲得は1回。追加の支払いは各回必要。',songs:['CROWN','UNISONOVA','群星戴冠'],event:'カーテンコールは三人で',cost:[3,7],effect:'山札から3人用楽曲を1枚手札に加える。自分のメンバー全員を未行動にする。'},
minerva:{name:'ミネルヴァーナ・ジョンソン',reading:'みねるゔぁーなじょんそんみねる',short:'ミネル',color:'#ab4d55',vol:30,hand:5,skillName:'餌付けのつもりですけど？',skill:'自分の効果で相手に声援チップを与えたとき、自分も同数を得る。受け取った声援では再発動しない。',songs:['Patte','Noblesse','夜宴支配'],event:'幕切れの勅命',cost:[2,5],effect:'相手が声援チップを6枚支払って全員回復を使ったとき、本人2枚を含むメモリー5枚を支払って発動できる。その回復を無効にし、自分は声援チップを4枚得る。相手の支払いは戻らない。'}
};
Object.assign(CHAR,PRISM);
const COMMON = {
request:{event:'リクエスト募集',short:'共通',color:'#5b9cb0',cost:[0,2],effect:'自分の山札の上から4枚を見る（4枚未満なら残り全部）。その中から1枚まで手札に加え、残りを戻して山札全体をシャッフルする。'},
solo:{event:'ソロスポット',short:'共通',color:'#cd8b46',cost:[0,4],effect:'このターン、次に自分が手札から使用する3人用楽曲は、指定メンバー本人1人だけで使用する。必要VOLと追加の支払いは通常どおり。3人用楽曲として扱う。指定メンバーのない特殊楽曲は対象外。'},
lastOrder:{event:'ラストオーダー',short:'共通',color:'#986da3',cost:[0,3],effect:'声援チップを3・6・9枚のいずれか支払う。3枚支払うごとにファンチップを1枚得る。声援効果ではない。'},
finale:{event:'静かなフィナーレ',short:'共通',color:'#597c8b',cost:[0,5],effect:'自分の行動済みアイドル1人につき、ファンチップを1枚得る。勝敗を判定し、決着しなければ自分のターンを終了する。通常のターン終了時効果も処理する。'},
duo:{event:'DUO',short:'共通',color:'#b76f88',cost:[0,4],effect:'リーダーではない自分のアイドル1人を選ぶ。残りのゲーム中、そのアイドルもリーダー扱いとなり、リーダースキルを使える。リーダーは最大2人。初期VOL・初期手札は再適用しない。同時に発動する能力は自分が順番を選ぶ。'},
scene:{event:'場面転換',short:'共通',color:'#5878a1',cost:[0,6],effect:'相手の非リーダーからランダムに1人を選び、そのアイドルに相手のリーダーを変更する。相手のリーダーが2人以上なら失敗する。失敗してもメモリーを支払い、使用済みになる。'},

collection:{event:'プライベートコレクション',short:'共通',color:'#a96a83',cost:[0,3],effect:'アイテム「くまのぬいぐるみ」を2つ得る。'},
rampage:{event:'暴走舞台',short:'共通',color:'#b95e9b',cost:[0,2],effect:'相手はファンチップを5つ得る。その後、自分のVOLを100％上げる（通常上限200％、響リーダー中400％）。'},
scandal:{event:'炎上商法',short:'共通',color:'#c06649',cost:[0,5],effect:'自分の獲得済みファンを全て観客山札の下に戻し、実際に戻した枚数＋3枚の観客を先頭からまとめて獲得する。観客効果も全て発動する。ファンチップは戻さない。'},
buzz:{event:'唐突バズ',short:'共通',color:'#a96cb3',cost:[0,3],effect:'観客山札のインフルエンサー1枚と、観客席の先頭を入れ替える。山札に対象がある場合のみ使用可能。相手の独占チップ付きの先頭は交換できない。'},
redo:{event:'やり直し',short:'共通',color:'#73878b',cost:[0,3],effect:'観客ゾーンの観客をすべて観客デッキに戻してシャッフルし、空きを補充する。相手の独占チップ付き観客は移動しない。'},
switch:{event:'センタースイッチ',short:'共通',color:'#73878b',cost:[0,3],effect:'別のメンバーをリーダーにする。前のリーダー能力で得た独占チップなどは取り除く。初期vol・手札は変更しない。自分のリーダーが2人以上なら失敗する。失敗してもメモリーを支払い、使用済みになる。'},
trouble:{event:'会場トラブル',short:'共通',color:'#73878b',cost:[0,4],effect:'自分の獲得観客をランダムに1枚戻し、その後、相手の獲得観客をランダムに2枚観客デッキの下に戻す。'},
wit:{event:'機転',short:'共通',color:'#73878b',cost:[0,4],repeat:true,effect:'手札1枚を選んでメモリーに置き、カードを1枚引く。再使用可能。自分の各ターン1回まで。'},
overcome:{event:'乗り越える力',short:'共通',color:'#73878b',cost:[0,3],effect:'自分のボルテージが100％以上なら、カードを2枚引く。'},
viewing:{event:'ライブビューイング',short:'共通',color:'#73878b',cost:[0,5],effect:'残りのゲーム中、自分のファンサービスでは声援チップの代わりにファンチップ1つを得る。'},
mc:{event:'MCタイム',short:'共通',color:'#73878b',cost:[0,1],effect:'次の自分のターン開始時まで、自分の獲得ファンエリアは相手のカードの影響を受けない。'}
};
const DUETS={
tempest:{event:'TEMPEST',short:'佳代＆麻智',color:'#8f7eb2',members:['kayo','machi'],cost:[0,7],costMembers:{kayo:2,machi:2},effect:'観客席から好きな観客を2人同時に獲得し、カードを3枚引く。相手の独占付き観客は選べない。獲得枚数の増加は適用しない。'},
nightmare:{event:'からふる☆まじかる☆ないとめあ',short:'春＆仁奈',color:'#cf7bae',members:['haru','nina'],cost:[0,6],costMembers:{haru:2,nina:2},effect:'ファンチップを3枚、くまのぬいぐるみを3つ得る。'},
detatoko:{event:'デタトコ勝負!!',short:'光＆あやめ',color:'#b89241',members:['hikari','ayame'],cost:[0,8],costMembers:{hikari:2,ayame:2},effect:'カードを3枚引き、くじ引き券を5枚得る。'},
vengeance:{event:'Crystalline Vengeance',short:'恵美＆彩',color:'#9d4168',members:['emi','aya'],cost:[0,8],costMembers:{emi:2,aya:2},effect:'恵美と彩を未行動にし、ファンチップを4枚得る。'},
truth:{"event":"貴方の嘘/私の本音","short":"秋奈＆萌","color":"#ad7054","members":["akina","moe"],"cost":[0,6],"costMembers":{"akina":2,"moe":2},"effect":"カードを3枚引く。その後、手札の楽曲を2枚までメモリーに置き、ファンチップを2枚得る。"},
origin:{"event":"I Am Your Origin","short":"フクロウ＆ミミズク","color":"#9199b7","members":["fukurou","mimizuku"],"cost":[0,6],"costMembers":{"fukurou":2,"mimizuku":2},"effect":"相手は自身の手札の楽曲を2枚選んで捨てる（足りなければ残り全て）。その後、相手の声援チップを最大3枚奪う。"},
rakugaki:{"event":"ラクガキ","short":"夏芽＆しろ","color":"#b38b54","members":["natsume","shiro"],"cost":[0,8],"costMembers":{"natsume":2,"shiro":2},"effect":"手札の楽曲を1枚、必要人数・指定メンバー・必要VOLを無視してFANモードで使用する。アイドルは行動済みにならない。楽曲の追加効果と獲得枚数の補正は通常どおり適用し、追加の支払いは必要。その後、カードを2枚引く。"},
foxfire:{"event":"狐火の揺らめく只中","short":"時尾＆雅","color":"#426e82","members":["shio","miyabi"],"cost":[0,5],"costMembers":{"shio":2,"miyabi":2},"effect":"自分のVOLを40％上げ、相手のVOLを20％下げる。さらに声援チップを3枚得る。"},
springDuo:{"event":"春の名残とふたり日和","short":"三葉＆美珠","color":"#a3a16b","members":["mitsuha","mitama"],"cost":[0,6],"costMembers":{"mitsuha":2,"mitama":2},"effect":"ファンチップを3枚、声援チップを3枚得る。次の相手ターン終了時まで、自分のVOLは相手の効果で下がらない。"},
dualThunder:{"event":"双雷惡華","short":"雷＆梨里","color":"#ac4750","members":["rai","riri"],"cost":[0,8],"costMembers":{"rai":2,"riri":2},"effect":"相手の獲得済み観客から現在3ポイント以下の観客1人を選び、自分の獲得済みエリアへ移す。その後、ファンチップを2枚得る。この移動は獲得として扱わず、獲得時効果・獲得枚数の増加は適用しない。観客を守る効果は通常どおり適用する。"},
lastCall:{"event":"LAST CALL, LOUDER!","short":"響＆美沙","color":"#9e4b70","members":["hibiki","misa"],"cost":[0,8],"costMembers":{"hibiki":2,"misa":2},"effect":"自分のVOLを60％上げる。「紫のドリンク」を2本得る。"},
sleeplessCity:{"event":"ネオンは眠らない","short":"狐々音＆千登勢","color":"#aa8b42","members":["kokone","chitose"],"cost":[0,7],"costMembers":{"kokone":2,"chitose":2},"effect":"観客席の好きな1人に＋1チップを2枚置き、その観客を獲得する。相手の独占付きは選べず、獲得人数の増減は適用しない。その後、リハーサルが空なら、手札の2人用・3人用通常楽曲1枚をリハーサルに置いてもよい。"},
wovenBond:{"event":"金糸銀糸、縁ひとつ","short":"湖乃＆千詠","color":"#6d9691","members":["kono","chie"],"cost":[0,6],"costMembers":{"kono":2,"chie":2},"effect":"アイテム「現金」を4個得る。その後、自分の捨て札から通常楽曲を2枚まで選び、メモリーに戻す。このイベントの支払いで捨てた楽曲も選べる。"},
ovation:{"event":"ONE MORE OVATION","short":"華＆一凪","color":"#9873ac","members":["hana","kazuna"],"cost":[0,7],"costMembers":{"hana":2,"kazuna":2},"effect":"自分に目標がある場合に使用できる。その目標を達成する。その後、華と一凪を未行動にする。目標の楽曲を手札に戻し、通常の達成報酬・達成時の追加効果も適用する。"},
borrowedWarmth:{"event":"ぬくもり、まえがり。","short":"クリス＆釉","color":"#a87b61","members":["chris","yuu"],"cost":[0,6],"costMembers":{"chris":2,"yuu":2},"effect":"愛情チップを2枚得て、カードを2枚引く。次の自分のターン開始時、自分のVOLを10％下げる。他に予約したVOL低下と重なった場合は、大きい方だけを適用する。"},
commandApplause:{"event":"喝采の主導権","short":"友里恵＆ミネル","color":"#626294","members":["juliet","minerva"],"cost":[0,8],"costMembers":{"juliet":2,"minerva":2},"effect":"相手に声援チップを2枚与える。その後、自分のメンバー全員を未行動にし、カードを2枚引く。"},
tenpuMikan:{"event":"天賦と未完","short":"蛟＆澪","color":"#8a7ca9","members":["mizuchi","mio"],"cost":[0,8],"costMembers":{"mizuchi":2,"mio":2},"effect":"経験を4得る（上限8）。蛟と澪を未行動にし、カードを1枚引く。"},
breakCage:{"event":"BREAK THE CAGE","short":"佳代＆光","color":"#b37c42","members":["kayo","hikari"],"cost":[0,8],"costMembers":{"kayo":2,"hikari":2},"effect":"カードを4枚引く。その後、手札の通常楽曲を2枚選んで捨てる（足りなければ残り全て）。佳代と光を未行動にする。"},
royalFlush:{"event":"ROYAL FLUSH","short":"麻智＆あやめ","color":"#83a28c","members":["machi","ayame"],"cost":[0,7],"costMembers":{"machi":2,"ayame":2},"effect":"観客席から好きな観客を1人獲得する。相手の独占付きは選べず、獲得人数の増減は適用しない。獲得時効果は通常どおり適用する。その後、くじ引き券を3枚得る。"}
};
const TRIOS={
threeYokai:{"event":"三者三妖、天を征く","short":"天子＆白花＆河奈","color":"#aa823f","members":["tenko","hakka","kana"],"cost":[0,12],"costMembers":{"tenko":3,"hakka":3,"kana":3},"effect":"自分のメンバー全員を未行動にする。その後、自分の捨て札から天子・白花・河奈の通常楽曲をそれぞれ1枚まで選び、手札に戻す。このイベントの支払いで捨てた楽曲も選べる。肉の使用個数に制限はない。"},
primaryJustice:{"event":"3原色の執行者","short":"鑑＆焔＆にとろ","color":"#777a9b","members":["kagami","homura","nitro"],"cost":[0,9],"costMembers":{"kagami":2,"homura":2,"nitro":2},"effect":"相手は声援チップを最大3枚、ファンチップを最大2枚失う。このターン、自分が獲得する観客の獲得時効果は発動しない。その後、手札の未改造の通常楽曲を2枚選び、無料で改造する（対象または改造デッキが不足する場合は可能な枚数）。改造内容はランダム。"},
allOurKids:{"event":"よいこ、わるいこ、みんなうちのこ","short":"円＆時音＆潤美","color":"#a77e85","members":["madoka","shion","urumi"],"cost":[0,10],"costMembers":{"madoka":2,"shion":2,"urumi":2},"effect":"相手は1・2・3人用から1つ予想する。自分の山札の上から最大3枚を公開し、一致1枚につき刺激を1得る（上限8）。不一致1枚につきファンチップを1枚得る。公開したカードは順番を変えず山札の下に戻す。その後、自分の家族チップの上限を1枚増やす（最大2枚）。増えた1枚を相手の獲得済み観客に無料で置いてもよい。円のリーダースキルは発動しない。"}
};
const COLLABS={...DUETS,...TRIOS};
const EVENTS={...CHAR,...COMMON,...COLLABS};
const ORIGINAL_CARDS=Object.freeze({characters:Object.freeze(["kayo", "machi", "natsume", "shio", "rai", "hana", "haru", "hakka", "homura"]),events:Object.freeze(["kayo", "machi", "natsume", "shio", "rai", "hana", "haru", "hakka", "homura", "redo", "switch", "trouble", "wit", "overcome", "viewing", "mc"])});
const EXTRA_CARDS=Object.freeze({characters:Object.freeze(["hikari", "aya", "emi", "akina", "moe", "nina", "fukurou", "ayame", "mimizuku", "shiro", "hibiki", "misa", "miyabi", "kono", "chie", "kana", "tenko", "mitsuha", "mitama", "riri", "chitose", "kokone", "kazuna", "mio", "yuu", "chris", "kagami", "nitro", "shion", "madoka", "urumi", "mizuchi", "juliet", "minerva", "mimino", "hotaru", "hataori", "nanaho", "maimai", "queen", "dragon", "ichiru", "iehime", "sickle", "ageha"]),events:Object.freeze(["hikari", "aya", "emi", "akina", "moe", "nina", "fukurou", "ayame", "mimizuku", "shiro", "hibiki", "misa", "miyabi", "kono", "chie", "kana", "tenko", "mitsuha", "mitama", "riri", "chitose", "kokone", "kazuna", "mio", "yuu", "chris", "kagami", "nitro", "shion", "madoka", "urumi", "mizuchi", "juliet", "minerva", "mimino", "hotaru", "hataori", "nanaho", "maimai", "queen", "dragon", "ichiru", "iehime", "sickle", "ageha", "request", "solo", "lastOrder", "finale", "duo", "scene", "collection", "rampage", "scandal", "buzz"])});
function cardSeries(kind,id){if(kind==='event'&&Object.hasOwn(COLLABS,id))return 'special';const key=kind==='character'?'characters':'events';return ORIGINAL_CARDS[key].includes(id)?'original':EXTRA_CARDS[key].includes(id)?'extra':'special';}
const FAN = {
local:{name:'地元ファン',points:1,count:0,text:'持ち主のターン開始時、メンバーに三葉がいれば声援チップを1枚与える。地元ファン全体で各ターン最大3枚。',icon:'⌂'},
light:{name:'ライトファン',points:1,count:14,text:'効果なし',icon:'♡'},
cheer:{name:'応援するファン',points:1,count:14,text:'声援チップ＋1',icon:'✦'},
trouble:{name:'厄介なファン',points:1,count:12,text:'自身以外の同時獲得観客から最高得点の1枚を観客デッキの下へ戻す。',icon:'！'},
heavy:{name:'愛が重いファン',points:2,count:8,text:'ボルテージ－10％',icon:'♥'},
core:{name:'コアファン',points:3,count:4,text:'効果なし',icon:'★'},
reporter:{name:'記者',points:1,count:1,text:'観客席に出た時、ゲーム外からインフルエンサー1枚を観客山札に加え、シャッフルする。獲得時には発動しない。',icon:'▣'},
influencer:{name:'インフルエンサー',points:5,count:0,text:'効果なし。初期観客山札には含まれない。',icon:'☆'},
believer:{name:'信者',points:3,count:0,text:'効果なし。交換時にゲーム外から登場する。',icon:'✧'},
anti:{name:'アンチ',points:-3,count:0,text:'効果なし。交換時にゲーム外から登場する。',icon:'×'},
dream:{name:'ゆめかわファン',points:0,count:0,text:'獲得側のメンバーに春がいるなら1ポイント。初期山札には含まれない。',icon:'☁'}
};

const MODS={power:{name:'過剰出力',text:'VOL＋20％',color:'#ff7638'},cheer:{name:'歪んだ喝采',text:'FAN＋1',color:'#bb68ee'},shortcut:{name:'禁じられた近道',text:'必要VOL－20％',color:'#37d9c5'},encore:{name:'終われない舞台',text:'使用後、参加者1人を未行動に戻す',color:'#eec34c'}};
function canModify(c,mode){return c.owner==='nitro'&&!c.special&&(mode==='fan'||c.n===3);}
function modTargets(p){return p.hand.filter(c=>!c.mod&&!c.special);}
function applyNitroMod(s,i){const p=s.players[i],targets=modTargets(p);if(!p.modDeck?.length||!targets.length)return false;const c=targets[Math.floor(rng(s)*targets.length)];c.mod=p.modDeck.shift();log(s,'改造カードを公開：'+MODS[c.mod].name+'（対象はランダム）');return true;}
function cleanMods(s){for(const p of s.players)for(const c of [...p.memory,...p.discard,...(p.goal?[p.goal]:[]),...(p.rehearsal?[p.rehearsal]:[])])if(c.mod){(p.modDiscard??=[]).push(c.mod);delete c.mod;}}
function nitroDraw(s,i){if(hasLeader(s.players[i],'nitro')){draw(s,i);log(s,'にとろ：改造した楽曲の使用で1枚ドロー');}}
function selfLower(s,i,n){voltage(s.players[i],-n);}
function cardReady(s,i,js){const p=s.players[i];js.forEach(j=>p.ready[j]=true);}
// Gain batches survive pending conversion choices and JSON room persistence.
function chipEvents(s,i,n){if(n<=0)return [];const batch=String(s.chipBatchSerial=(s.chipBatchSerial||0)+1);(s.chipBatches??={})[batch]={reduced:false,taxed:false};return [...Array.from({length:n},()=>({kind:'chip',p:i,batch})),{kind:'chipBatchEnd',p:i,batch}];}
function gainChips(s,i,kind,n,batch=null){const p=s.players[i],group=batch?s.chipBatches?.[batch]:null;if(n<=0)return 0;if(p.kagamiChipSealUntil||kind==='fanChips'&&p.kagamiScoreUntil){log(s,'第二独房：チップ獲得を封じた');return 0;}if(p.kagamiChipReduceUntil&&s.active===i&&!group?.reduced){n=Math.max(0,n-1);if(group)group.reduced=true;log(s,'鑑：チップ獲得を1枚減らした');}if(n){p[kind]=(p[kind]||0)+n;if(hasLeader(s.players[1-i],'kagami')&&!group?.taxed){if(group)group.taxed=true;lowerVoltage(s,i,10);log(s,'鑑：チップ獲得後VOL－10％');}}return n;}
function fanChips(s,i,n){return gainChips(s,i,'fanChips',n);}
function eventPoints(s,i,n){if(s.players[i].kagamiScoreUntil){log(s,'第二独房：イベントの一時ポイントを封じた');return;}s.players[i].temp+=n;}

function song(c){if(c.special==='future')return {name:'未来',owner:c.owner,n:0,vol:0,fan:0,need:0};if(c.special==='curtain')return {name:'終演',owner:c.owner,n:0,vol:0,fan:0,need:0};if(c.special==='painted')return {name:'塗りつぶされたカード',owner:'shiro',n:3,vol:0,fan:0,need:0};if(c.special==='world')return {name:'鳴り響く世界',owner:'shiro',n:1,vol:50,fan:5,need:100};return {name:CHAR[c.owner].songs[c.n-1],owner:c.owner,n:c.n,vol:(c.mod==='power'?20:0)+c.n*10+(['hibiki','ichiru'].includes(c.owner)?10:0)+(c.owner==='shio'||c.owner==='aya'&&c.n===1?10:0),fan:(c.mod==='cheer'?1:0)+(c.owner==='mitama'?(c.n===1?1:c.n+1):c.owner==='natsume'&&c.n===3?4:c.n),need:Math.max(0,[60,80,100][c.n-1]-(c.mod==='shortcut'?20:0)),printedNeed:[60,80,100][c.n-1]};}
function detail(c,p){const d=song(c);if(c.special==='future'){d.volText=d.fanText='アゲハ本人のFAN楽曲で予告4回連続成功して入手。自分のポイントが相手以上のとき、未行動のアゲハを行動済みにして特殊勝利。VOL・メモリー不要。';return d;}if(c.special==='curtain'){d.volText=d.fanText='主役の代表作が技1・2・3各3枚完成。必要人数0人・行動を消費せずに使用して特殊勝利。VOL・メモリーは消費しない。';return d;}if(c.special){d.volText=d.fanText=c.special==='painted'?'指定メンバーなし・任意の3人。選んで捨てる・メモリーへ置くことはできない。山札・手札以外ではゲーム外へ移動する。':'しろ1人で使用。山札・手札以外ではゲーム外へ移動する。';return d;}d.volText=c.owner==='kayo'?'カードを'+(c.n===3?2:1)+'枚引く。':c.owner==='hana'?'声援チップを1枚得る。':'';d.fanText=c.owner==='machi'&&c.n>1?(c.n===3?'相手の獲得済み観客をランダムに1枚戻す。':'相手は自身の獲得済み観客1枚を選んで戻す。'):c.owner==='natsume'&&c.n<3?'使用時のVOLが130％以上なら、VOLを下げずに獲得枚数＋1を選べる。130％未満ならVOLを追加で10％下げて獲得枚数＋1を選べる。':c.owner==='rai'?(c.n===1?'声援チップを1枚支払ってもよい。そうした場合、通常の獲得の代わりに、観客席から観客を1人選んで獲得する。':c.n===2?'通常獲得の代わりに観客席の1枚を選んで獲得してもよい。':'通常獲得の代わりに観客山札の上2枚を見て、観客席と合わせた最大5枚から2枚を選び、同時に獲得してもよい。'):c.owner==='hana'&&c.n===3?'声援チップを1枚得る。':'';if(c.owner==='moe'){if(c.n<3)d.fanText='このターン、次に行うファンサービス1回の効果を2倍にする。重複しない。';else d.fanText='声援チップを2枚得る。';}if(c.owner==='haru'){d.volText=c.n===3?'ゆめかわファン1枚を観客山札の一番上に置く。':'';d.fanText=c.n<3?'ゆめかわファン1枚を観客山札の一番上に置く。':'獲得済みのゆめかわファンが2枚以上なら、獲得枚数＋1。';}
if(c.owner==='kana')d.volText=d.fanText='漂流：'+(c.n===3?'声援チップの支払いなしで、':'声援チップを1枚支払ってもよい。')+'自分または相手のメモリー・捨て札にある同じ人数用楽曲1枚から、使用モードの追加効果を借りる。追加の支払い・条件も引き継ぐ。漂流自体は借りられない。';
if(c.owner==='tenko'&&c.n>1)d.volText=d.fanText='声援チップを1枚得る。';
if(c.owner==='mitsuha')d.volText='地元ファン1枚を観客山札の一番上に置く。';
if(c.owner==='riri'&&c.n>1)d.fanText='この使用で最初に獲得する厄介なファン1枚を、自分の代わりに相手に渡してもよい。そうしたらファンチップを1枚得る。';
if(c.owner==='chitose'&&c.n>1)d.fanText='相手の獲得済みの、現在1ポイントの観客1枚をランダムに観客山札の下に戻す。';
if(c.owner==='kokone')d.fanText='楽曲カードを1枚引く。';
if(c.owner==='mitama')d.fanText='使用時、VOLが必要VOLと同じなら、VOLを20％上げる。';
if(c.owner==='shiro')d.volText='相手の山札に「塗りつぶされたカード」'+(c.n===1?1:2)+'枚を加え、シャッフルする。';
if(c.owner==='shio'&&c.n===3)d.fanText='自分のVOLを10％上げる。';
if(c.owner==='kono'){d.volText='アイテム「現金」を1個得る。';if(c.n===3)d.fanText='アイテム「現金」を2個得る。';}
if(c.owner==='chie')d.volText='山札の上から'+(c.n===3?2:1)+'枚をメモリーに置く。';
if(c.owner==='miyabi'&&c.n>1){d.fanText='声援チップを1枚支払ってもよい。そうした場合、相手のVOLを20％下げる。';if(c.n===3)d.volText=d.fanText;}
if(c.owner==='misa')d.volText='声援チップを2枚支払ってもよい。そうしたら「紫のドリンク」を1つ得る。';
if(c.owner==='hibiki'&&c.n===3)d.fanText='声援チップを1枚得る。';
if(c.owner==='mimizuku')d.fanText='使用時、観客席の先頭が自分にとって1ポイントなら、声援チップを'+(c.n===3?2:1)+'枚得る。観客獲得前に判定する。';
if(c.owner==='fukurou'){d.fanText='相手のアイテムとファンチップを合わせ、その中からランダムに1枚を破壊する。';d.volText=d.fanText+'破壊するものがなければ、声援チップを1枚得る。';}
if(c.owner==='ayame'){d.volText='アイテム「くじ引き券」を1枚得る。';if(c.n===3)d.fanText=d.volText;}
if(c.owner==='nina'&&c.n>1)d.volText='アイテム「くまのぬいぐるみ」を1つ得る。';
if(c.owner==='hakka'){d.volText='アイテム「肉」を1個得る。';d.fanText=c.n===3?'アイテム「肉」を1個得る。':'';}
if(c.owner==='akina')d.fanText='使用後、この楽曲をメモリーから手札に戻してもよい。戻さなかった場合、声援チップを1枚得る。';
if(c.owner==='emi'){d.volText='観客席のカード1枚を選び、観客山札の下に戻してもよい。戻した後、補充する。';d.fanText='ファン獲得前に、観客席のカード1枚を選び、観客山札の下に戻してもよい。戻した後、補充する。';}
if(c.owner==='aya'&&c.n>1)d.fanText='使用後、VOLを'+(c.n===2?30:40)+'％下げてもよい。そうした場合、彩以外の行動済みメンバー'+(c.n===2?'1人':'全員')+'を未行動にする。';
if(c.owner==='hikari'){const text='手札を'+(c.n===3?2:1)+'枚選んで捨ててもよい。そうした場合、'+(c.n===3?2:1)+'枚引く。';d.fanText=text;if(c.n===3)d.volText=text;}
if(c.owner==='homura')d.fanText='今回獲得する厄介なファンの獲得時効果を無効にする。途中補充で出た観客も含む。';if(c.owner==='kazuna')d.volText=d.fanText='このカードで目標を達成したら声援チップを1枚得る。その後、このカードを目標に置く。';if(c.owner==='mio')d.volText=d.fanText='経験チップを2枚得る（4枚ごとに本人のFAN＋1、最大＋2。今回の使用には適用しない）。';if(c.owner==='chris')d.volText=d.fanText='愛情チップを1枚得る。';if(c.owner==='yuu')d.fanText='獲得観客を1人増やしてもよい。そうした場合、次の自分のターン開始時、自分のVOLを20％下げる。同じターンに複数回使っても、低下は合計20％。';if(p&&c.owner==='mio')d.fan+=Math.floor((p.experience||0)/4);if(c.owner==='kagami'){d.volText=d.fanText='次の相手ターン中、相手が獲得する声援チップとファンチップを、獲得するたびにそれぞれ1枚減らす。重複しない。';}if(c.owner==='nitro'){d.volText=c.n===3?'使用後、手札の未改造楽曲1枚をランダムに改造する（強制・VOL消費なし）。':'';d.fanText='使用後、手札の未改造楽曲1枚をランダムに改造する（強制・VOL消費なし）。';}if(c.owner==='shion')d.fanText='観客獲得の処理後、相手の獲得済み観客が6人以下なら、声援チップを'+(c.n>=2?2:1)+'枚得る。';if(c.owner==='madoka')d.volText=d.fanText='相手が人数を回答した後、自分の山札の一番上を公開する。一致した場合、相手に声援チップを1枚与える。不一致の場合、自分はファンチップを1枚得る。公開したカードを山札の下に戻す。';if(c.owner==='urumi'){d.volText='自分のVOLを10％下げてもよい。そうした場合、刺激'+(c.n*0.5)+'枚を得る。';d.fanText='刺激を全て消費してもよい。そうした場合、消費した刺激の端数を切り捨てた数だけ、獲得する観客を増やす。';}if(c.owner==='mizuchi'){d.volText='カードを1枚引く。';d.fanText='声援チップを1枚得る。';}if(c.owner==='juliet'&&c.n>1){d.volText='カードを1枚引く。';d.fanText='声援チップを1枚得る。';}if(c.owner==='minerva'){d.volText='さらにVOL＋10％してもよい。そうしたら相手に声援チップを1枚与える。';d.fanText='獲得枚数＋1してもよい。そうしたら相手に声援チップを1枚与える。';}if(PRISM[c.owner]){[d.volText,d.fanText]=PRISM_SONG_TEXTS[c.owner][c.n-1];}if(p?.songSeal){d.volText=d.fanText='追加効果は無効です。';}return d;}
function rng(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}
function shuffle(s,a){for(let i=a.length-1;i>0;i--){let j=Math.floor(rng(s)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function uid(s){return 'c'+s.serial++;}
const logContext=new WeakMap();
function inLogContext(s,i,fn){const previous=logContext.get(s);logContext.set(s,i);try{return fn();}finally{if(previous===undefined)logContext.delete(s);else logContext.set(s,previous);}}
function log(s,t,i=logContext.get(s)??s.active,refs=[]){const seats=s.logSeats??=[];while(seats.length<s.log.length)seats.push(null);s.log.push(t);seats.push(/^(CPU|あなた)/.test(t)?(t.startsWith('CPU')?1:0):i);const names=s.logRefs??=[];while(names.length<s.log.length-1)names.push([]);names.push(refs);}
function fanOrigin(s,i){const mode=s.players[i]?.presentationMode;return mode?{presentationMode:mode}:{};}
function leaders(p){return [p.leader,...(p.extraLeaders||[])].filter((id,j,a)=>id&&a.indexOf(id)===j);}
function hasLeader(p,id){return leaders(p).includes(id);}
function songPeople(p,c){return p.soloSpot&&c.n===3&&!['painted','curtain','future'].includes(c.special)?1:c.n;}
function changeLeader(s,i,id){const p=s.players[i];s.row.forEach(f=>{if(f.lock===i)f.lock=null;});p.buff=0;p.leader=id;p.extraLeaders=[];voltage(p,0);log(s,'リーダー変更：'+CHAR[id].name);}
function maxVoltage(p){return hasLeader(p,'hibiki')?400:200;}
function stimulus(p,n){p.stimulus=Math.min(8,(p.stimulus||0)+n);}
function voltage(p,n){const before=p.vol;p.vol=Math.max(0,Math.min(maxVoltage(p),p.vol+n));if(hasLeader(p,'urumi')&&p.vol<before)stimulus(p,1);}
function normalVoltage(p,c){return Math.max(0,song(c).need-(hasLeader(p,'miyabi')?20:0));}
function requiredVoltage(p,c){return normalVoltage(p,c);}
// Legacy boolean-only debts retain their original 10% repayment.
function reserveBorrow(p,n){p.borrowAmount=Math.max(p.borrowDue?(p.borrowAmount||10):0,n);p.borrowDue=true;}
function canMiyabiDebuff(c,mode){return c.owner==='miyabi'&&!c.special&&(mode==='fan'&&[2,3].includes(c.n)||mode==='vol'&&c.n===3);}
function lowerVoltage(s,i,n,source=1-i){const p=s.players[i];if(p.volGuard||p.springGuard&&source!==i){log(s,(p.volGuard?'春雷の誓い':'春の名残とふたり日和')+'：VOL低下を防いだ');return;}voltage(p,-n);}
function discardable(c){return !['painted','curtain','future'].includes(c.special);}
function memoryable(c){return !['painted','curtain','future'].includes(c.special);}
function songArt(c){if(c.special==='future')return 'special-future';if(c.special==='curtain')return 'special-curtain';return c.special==='painted'?'special-painted':c.special==='world'?'special-world':'song-'+c.owner+'-'+c.n;}
function cleanSpecial(s){cleanMods(s);for(const p of s.players)for(const z of ['memory','discard']){const removed=p[z].filter(c=>c.special);if(removed.length){(s.exiledCards??=[]).push(...removed);p[z]=p[z].filter(c=>!c.special);}}}
const DRINKS={drinkBlue:{name:'青のドリンク',art:'item-drink-blue',vol:10,fan:0,color:'#428cdf'},drinkRed:{name:'赤のドリンク',art:'item-drink-red',vol:0,fan:1,color:'#dd5270'},drinkPurple:{name:'紫のドリンク',art:'item-drink-purple',vol:10,fan:1,color:'#a46dd6'}};
const SHOP={support:{name:'声援チップ2枚'},fanChip:{name:'ファンチップ1枚'},meat:{name:'肉'},teddy:{name:'くまのぬいぐるみ'},drinkRed:{name:'赤のドリンク'}};
function cash(s,p,n=1){for(let j=0;j<n;j++)items(p).push({uid:uid(s),item:'cash'});log(s,'現金を'+n+'個獲得');}
function cashCount(p){return items(p).filter(c=>c.item==='cash').length;}
function drinkItems(p){return items(p).filter(c=>DRINKS[c.item]);}
function addDrink(s,p,type){(p.items??=[]).push({uid:uid(s),item:type});log(s,DRINKS[type].name+'を1つ獲得');}
function endDrinks(s,skip=false){s.ending=true;if(skip){next(s);return;}s.queue.push({kind:'endDrinks',p:s.active});process(s);}

function fanPoints(p,f){return (f.type==='dream'?((p?.team.includes('haru')||p?.team.includes('iehime'))&&!f.muted?1:0):FAN[f.type].points)+(f.plusOne||0);}
function deckFan(f){delete f.plusOne;delete f.family;delete f.luck;f.lock=null;return f;}
function score(p){return p.fans.reduce((a,f)=>a+fanPoints(p,f),0)+(p.temp||0)+(p.fanChips||0)+(p.familyPoints||0)+(p.luckPoints||0);}
function syncFamilyPoints(s){
 for(let i=0;i<2;i++){
  const opponent=s.players[1-i];
  s.players[i].luckPoints=opponent.fans.reduce((n,f)=>n+(f.luck?Math.max(0,Math.min(2,fanPoints(opponent,f))):0),0);
  s.players[i].familyPoints=opponent.fans.reduce((n,f)=>n+(f.family?fanPoints(opponent,f):0),0);
 }
}
function familyLimit(p){return p.familyCapacity??(p.familyUnlimited?2:1);}
function familySupportOK(s,i){const p=s.players[i],o=familyOptions(s,i);return hasLeader(p,'shion')&&p.familySupportTurn!==s.turn&&!supportSealed(s,i)&&o.targets.length>0&&(o.canPlace||o.marked.length>0);}
function familyOptions(s,i){
 const p=s.players[i],q=s.players[1-i],marked=q.fans.filter(f=>f.family);
 const targets=fansProtected(s,1-i,i)?[]:q.fans.filter(f=>!f.family);
 return {marked,targets,canPlace:marked.length<familyLimit(p)};
}
function familyChoice(s,i,atEnd=false){
 const {marked,targets,canPlace}=familyOptions(s,i);
 if(!targets.length)return false;
 const moves=atEnd?marked.map(f=>f.uid):[];
 if(!canPlace&&!moves.length)return false;
 if(atEnd)choice(s,'familyEnd',i,['skip',...(canPlace?['place']:[]),...moves],'時音：家族チップを置くか、移動するチップを選択');
 else choice(s,'familyTarget',i,['skip',...targets.map(f=>f.uid)],'時音：家族チップを置く観客を選択');
 return true;
}
function resolveMadokaQuiz(s,z,value){
 const i=1-z.p,p=s.players[i],cards=p.deck.splice(0,z.event?3:1),guess=Number(value);
 s.quizLast={id:uid(s),p:i,guess,event:z.event,trio:!!z.trio,cards:cards.map(c=>({name:song(c).name,art:songArt(c),n:c.n}))};
 let leaderDraw=false;
 for(const c of cards){
  const correct=c.n===guess;
  log(s,'円のクイズ：'+guess+'人と回答 → '+song(c).name+'（'+c.n+'人用）'+(correct?' 正解':' 不正解'),i);
  if(z.trio){if(correct)p.stimulus=Math.min(8,(p.stimulus||0)+1);else fanChips(s,i,1);}
  else if(!correct)fanChips(s,i,1);
  else if(z.event)fanChips(s,z.p,1);
  else{
   giveChips(s,i,z.p,1);
   leaderDraw=s.active===i&&hasLeader(p,'madoka')&&p.madokaRewardTurn!==s.turn;
  }
 }
 // The reveal stays out of the draw until the quiz's rewards have resolved.
 if(leaderDraw){p.madokaRewardTurn=s.turn;draw(s,i);awardChips(s,i,1);}
 p.deck.push(...cards);
}
function items(p){return p.items||[];}
function supportSealed(s,i){return s.players[i].supportSealTurn===s.turn;}
function destroyResource(s,i,fallback=false){const q=s.players[1-i],pool=items(q).length+(q.fanChips||0);if(!pool){if(fallback){awardChips(s,i,1);log(s,'フクロウ：破壊するものがないため声援＋1');}return;}const at=Math.floor(rng(s)*pool);let name='ファンチップ';if(at<items(q).length){const c=q.items.splice(at,1)[0];name=DRINKS[c.item]?.name||({meat:'肉',teddy:'くまのぬいぐるみ',ticket:'くじ引き券'})[c.item]||'アイテム';}else q.fanChips--;log(s,'フクロウ：相手の'+name+'1枚を破壊');}
function paymentCards(p){return [...p.memory.filter(c=>!c.special),...items(p).filter(c=>c.item==='meat')];}
function paymentOK(p,id,paid){const d=eventData(p,id),cards=paymentCards(p);if(!d||!Array.isArray(paid)||paid.length!==d.cost[1]||new Set(paid).size!==paid.length||!paid.every(x=>cards.some(c=>c.uid===x)))return false;const chosen=cards.filter(c=>paid.includes(c.uid));if(d.costMembers)return Object.entries(d.costMembers).reduce((n,[owner,min])=>n+Math.max(0,min-chosen.filter(c=>!c.item&&c.owner===owner).length),0)<=chosen.filter(c=>c.item==='meat').length;if(d.costEach){if(!p.team.includes(id))return false;const counts=p.team.map(owner=>chosen.filter(c=>c.owner===owner&&!c.item).length);return chosen.every(c=>c.item==='meat'||p.team.includes(c.owner))&&counts.every((n,j)=>n<=(p.team[j]===id?d.costSelf||d.costEach:d.costEach))&&counts.reduce((n,c,j)=>n+(p.team[j]===id?d.costSelf||d.costEach:d.costEach)-c,0)===chosen.filter(c=>c.item==='meat').length;}return chosen.filter(c=>c.owner===id||c.item==='meat').length>=d.cost[0];}
function meat(s,p){(p.items??=[]).push({uid:uid(s),item:'meat'});log(s,'肉を1つ獲得（手札のアイテム）');}
const LOTTERY={grand:{name:'大あたり',count:1,points:5},medium:{name:'中あたり',count:2,points:2},small:{name:'小あたり',count:3,points:1},miss:{name:'ハズレ',count:8,points:0},bomb:{name:'爆弾',count:1,points:0}};
function ticketCount(p){return items(p).filter(c=>c.item==='ticket').length;}
function ticket(s,p,n=1){for(let j=0;j<n;j++)(p.items??=[]).push({uid:uid(s),item:'ticket'});log(s,'くじ引き券を'+n+'枚獲得（手札のアイテム）');}
function lotteryDeck(s){return shuffle(s,Object.entries(LOTTERY).flatMap(([id,d])=>Array(d.count).fill(id)));}
function useTicket(s,i,id){const p=s.players[i],at=items(p).findIndex(c=>c.uid===id&&c.item==='ticket');if(at<0)throw Error('使用できるくじ引き券がありません');
 p.items.splice(at,1);s.lottery??=lotteryDeck(s);const result=s.lottery.shift(),d=LOTTERY[result];let detail=d.points?'ファンチップ＋'+d.points:'効果なし';
 if(result==='bomb'){const pool=[...p.fans],results=[];for(let n=0;n<3&&pool.length;n++){const f=pool.splice(Math.floor(rng(s)*pool.length),1)[0],name=FAN[f.type].name;results.push(removeFan(s,i,f.uid,i)?name+'を観客山札の下へ戻した':name+'はぬいぐるみに守られた');}detail=results.length?results.join(' ／ '):'獲得済み観客がいないため、何も起こらなかった';}
 else fanChips(s,i,d.points);
 s.lottery.push(result);shuffle(s,s.lottery);s.lotteryLast={uid:uid(s),p:i,result,detail};log(s,(i?'CPU':'あなた')+'のくじ：'+d.name+' / '+detail);finish(s);
}
function teddyCount(p){return items(p).filter(c=>c.item==='teddy').length;}
function teddy(s,p){(p.items??=[]).push({uid:uid(s),item:'teddy'});log(s,'くまのぬいぐるみを1つ獲得（手札のアイテム）');}
function teddyProtect(s,i,f){const p=s.players[i],at=items(p).findIndex(c=>c.item==='teddy');if(at<0)return false;p.items.splice(at,1);log(s,'くまのぬいぐるみを1つ捨て、'+FAN[f.type].name+'を獲得済みゾーンに残した');return true;}
function localFan(s,i){return {uid:uid(s),type:'local',lock:null,...fanOrigin(s,i)};}
function canMitsuhaSwap(s,i){return !!s.audience.length&&!!s.row[0]&&(s.row[0].lock===null||s.row[0].lock===i);}
function dream(s,i){s.audience.unshift({uid:uid(s),type:'dream',lock:null,muted:s.deckMuteTurn===s.turn,...fanOrigin(s,i)});log(s,'ゆめかわファンを観客山札の一番上に置いた');}

function draw(s,i,n=1,normal=false){const p=s.players[i];let got=0;while(n-->0&&p.deck.length){p.hand.push(p.deck.shift());got++;}if(got){log(s,(i?'CPU':'あなた')+'：'+got+'枚ドロー');}}
function seatEffect(s,f){if(f.type!=='reporter'||f.muted)return;const added={uid:uid(s),type:'influencer',lock:null};if(s.deckMuteTurn===s.turn)added.muted=true;s.audience.push(added);shuffle(s,s.audience);log(s,'記者が観客席に登場：インフルエンサー1枚を観客山札に加えてシャッフル');}
const FIVE_FANS={light:21,cheer:21,trouble:18,heavy:12,core:6,reporter:1};
function teamSize(s){return s?.players?.[0]?.team.length===5?5:3;}
function winTarget(s){return teamSize(s)===5?30:20;}
function chitoseThreshold(s){return teamSize(s)===5?20:13;}
function serviceLimit(p){return p.team.length===5?3:2;}
function refreshCost(p){return p.team.length===5?10:6;}
function turnSeconds(s){return teamSize(s)===5?150:99;}
function whiteoutPoints(discardCount){return Math.min(6,Math.floor(discardCount/3));}
function fill(s){while(s.row.length<teamSize(s)&&s.audience.length){const f=s.audience.shift();if(s.deckMuteTurn===s.turn)f.muted=true;s.row.push(f);seatEffect(s,f);}}

function unlocked(s,i){return s.row.filter(f=>f.lock===null||f.lock===i);}
function eventData(p,id){const d=EVENTS[id];if(!d)return d;if(id==='mizuchi'&&p?.team.includes(id))return {...d,cost:[0,5]};if(p?.team.length===5){if(id==='chitose')return {...d,effect:d.effect.replace('13ポイント','20ポイント')};if(id==='chie')return {...d,effect:d.effect.replace('19枚','29枚').replace('20点','30点')};if(id==='minerva')return {...d,effect:d.effect.replace('声援チップを6枚','声援チップを10枚')};}return d;}
function eventOK(s,i,id){const p=s.players[i],d=eventData(p,id);return !!d&&(id!=='ovation'||!!p.goal)&&(!['sleeplessCity','royalFlush'].includes(id)||unlocked(s,i).length>0)&&prismEventOK(s,i,id)&&(id!=='minerva'||s.pending?.kind==='minervaCounter'&&s.pending.p===i)&&p.events.some(e=>e.id===id&&!e.used&&(!d.repeat||d.unlimited||e.lastTurn!==s.turn))&&paymentCards(p).length>=d.cost[1]&&paymentCards(p).filter(c=>c.owner===id||c.item==='meat').length>=d.cost[0]&&(!d.costMembers&&id!=='moe'||paymentOK(p,id,autoPay(p,id)))&&(!d.members||d.members.every(id=>p.team.includes(id)))&&(id!=='rakugaki'||p.hand.some(c=>!['painted','curtain','future'].includes(c.special)))&&(id!=='dualThunder'||thunderTargets(s,i).length>0)&&(id!=='buzz'||(s.audienceHasInfluencer??s.audience.some(f=>f.type==='influencer'))&&s.row.length>0&&(s.row[0].lock===null||s.row[0].lock===i))&&(id!=='riri'||score(p)<score(s.players[1-i]))&&(id!=='lastOrder'||p.chips>=3)&&(id!=='duo'||leaders(p).length<2)&&(id!=='overcome'||p.vol>=100)&&(id!=='wit'||p.hand.some(memoryable))&&(id!=='kayo'||p.hand.some(discardable))&&(id!=='hana'||p.ready.some(x=>!x))&&(id!=='emi'||!fansProtected(s,1-i,i)&&s.players[1-i].fans.some(f=>fanPoints(s.players[1-i],f)===1))&&(id!=='kokone'||!!p.rehearsal||p.hand.some(c=>!['painted','curtain','future'].includes(c.special)))&&(id!=='chitose'||score(s.players[1-i])>=chitoseThreshold(s)&&s.players[1-i].team.some(id=>!hasLeader(s.players[1-i],id)&&!s.players[1-i].startLocked?.includes(id)))&&(id!=='rai'||(s.audienceCoreCount??s.audience.filter(f=>f.type==='core').length)>0&&unlocked(s,i).length>0);}


function starCounts(p){return [1,2,3].map(n=>(p.masterpieces||[]).filter(c=>c.owner===p.star&&c.n===n).length);}
function placeUsedSong(s,i,c){const p=s.players[i];if(c.n===1&&!c.special)p.smallSongTurn=s.turn;if((p.masterpieces||[]).some(x=>x.uid===c.uid))return;if(p.star===c.owner&&!c.special){(p.masterpieces??=[]).push(c);log(s,'代表作：'+song(c).name+'（'+starCounts(p).join('/')+'）');}else p.memory.push(c);}
function activeSongCard(p,id){return [...p.memory,...(p.masterpieces||[])].find(c=>c.uid===id);}
function curtainOK(s,i,card){const p=s.players[i],c=p?.hand.find(c=>c.uid===card&&c.special==='curtain'),j=p?.team.indexOf(p.star);return !!(c&&c.owner===p.star&&p.curtainGranted&&starCounts(p).every(n=>n>=3)&&j>=0&&s.active===i&&!s.pending&&!s.ending&&s.winner===null);}
function checkStars(s){for(let i=0;i<2;i++){const p=s.players[i];if(hasLeader(p,'mizuchi')&&!p.star){choice(s,'starSelect',i,p.team.slice(),'主役を1人指定（ゲーム中変更不可）');return true;}if(p.star){if(hasLeader(p,'mizuchi'))p.curtainEligible=true;if(p.curtainEligible&&!p.curtainGranted&&starCounts(p).every(n=>n>=3)){p.curtainGranted=true;p.curtainCompletedTurn=s.turn;p.hand.push({uid:uid(s),owner:p.star,n:0,special:'curtain'});log(s,'代表作完成：「終演」を手札へ。必要人数0人・行動不要で使用可能');}}}return false;}
function growth(p){return [hasLeader(p,'mizuchi'),false,false];}
function forecastBonus(s,i,c){return 0;}
function resetForecast(s,p){if(p.forecastStreak)log(s,'アゲハ：連続予告成功を0に戻した');p.forecastStreak=0;}
function prepareRoleSong(s,i,c,a){const p=s.players[i];s.roleSong={card:c.uid,fan:0,vol:0,draw:false,startVol:p.vol,startNeed:requiredVoltage(p,c)};if(c.special)return;
 if(s.active===i&&p.firstNormalTurn!==s.turn){p.firstNormalTurn=s.turn;const f=p.forecast;if(f&&s.turn>f.turn&&!f.used){f.used=true;if(hasLeader(p,'ageha')&&c.owner==='ageha'&&a.mode==='fan'&&f.n===c.n){p.forecastStreak=(p.forecastStreak||0)+1;log(s,'アゲハ：予告連続成功 '+p.forecastStreak+'/4');if(p.forecastStreak>=4&&!p.futureGranted){p.futureGranted=true;p.futureCompleted=true;p.hand.push({uid:uid(s),owner:'ageha',n:0,special:'future'});log(s,'4回連続予告成功：「未来」を手札へ');}}else resetForecast(s,p);}}
}
function counterOptions(p,selected=[]){const cs=paymentCards(p).filter(c=>!selected.includes(c.uid)),chosen=paymentCards(p).filter(c=>selected.includes(c.uid)),need=Math.max(0,2-chosen.filter(c=>c.owner==='minerva'||c.item==='meat').length),left=5-selected.length;return cs.filter(c=>{const n=need-Number(c.owner==='minerva'||c.item==='meat');return n<=left-1&&cs.filter(x=>x!==c&&(x.owner==='minerva'||x.item==='meat')).length>=n;}).map(c=>c.uid);}
function giveChips(s,source,target,n){awardChips(s,target,n);if(source!==target&&hasLeader(s.players[source],'minerva'))awardChips(s,source,n);}
function searchChoice(s,i,n,owner){const p=s.players[i],cards=p.deck.filter(c=>!c.special&&(!n||c.n===n)&&(!owner||c.owner===owner));if(cards.length)choice(s,'waresoraSearch',i,cards.map(c=>c.uid),'山札から'+(n?n+'人用':'通常')+'楽曲を1枚選択',{cards:JSON.parse(JSON.stringify(cards)),n,owner:owner||null});else shuffle(s,p.deck);}

function specialVictory(s,i,reason){const other=1-i;if(eventOK(s,other,'chie')){const options=paymentCards(s.players[other]).filter(c=>c.owner==='chie'||c.item==='meat').map(c=>c.uid);choice(s,'chiePayment',other,options,'終わりをほどく：EX勝利を防ぐため本人3枚分を支払う',{selected:[],count:3,exVictory:reason});log(s,'千詠：EX勝利の確定を保留');return;}s.winner=i;s.endReason=reason;}
function finish(s){
 cleanSpecial(s);
 syncFamilyPoints(s);
 if(s.queue.length||s.pending||s.winner!==null)return;
 if(checkStars(s))return;
 for(let i=0;i<2;i++)if(score(s.players[1-i])>=winTarget(s)&&eventOK(s,i,'chie')){const p=s.players[i],options=paymentCards(p).filter(c=>c.owner==='chie'||c.item==='meat').map(c=>c.uid);choice(s,'chiePayment',i,options,'終わりをほどく：敗北判定前に本人3枚分を支払う',{selected:[],count:3});return;}
 const winners=s.players.map((p,i)=>score(p)>=winTarget(s)?i:-1).filter(i=>i>=0);
 if(winners.length){s.winner=winners.includes(s.active)?s.active:winners[0];log(s,s.winner?'CPUの勝利！':'あなたの勝利！');return;}
 for(let i=0;i<2;i++){const p=s.players[i];if(!p.deck.length&&!p.hand.length&&!(p.rehearsal&&p.vol>=requiredVoltage(p,p.rehearsal))&&!ticketCount(p)&&!drinkItems(p).length&&cashCount(p)<2&&!p.events.some(e=>eventOK(s,i,e.id))){s.winner=1-i;log(s,(i?'CPU':'あなた')+'は山札・手札がなく、使用可能なイベントもないため敗北。');return;}}
}
function thunderTargets(s,i){const q=s.players[1-i];return fansProtected(s,1-i,i)?[]:q.fans.filter(f=>fanPoints(q,f)<=3);}
function fansProtected(s,i,source){return source!==i&&!!s.players[i].fanShield;}
function removeFan(s,i,id,source=i){if(fansProtected(s,i,source))return;const p=s.players[i],at=p.fans.findIndex(f=>f.uid===id);if(at<0||teddyProtect(s,i,p.fans[at]))return;const f=p.fans.splice(at,1)[0];f.lock=null;s.audience.push(deckFan(f));log(s,FAN[f.type].name+'を観客デッキの下へ戻した');return true;}
function exchangeFan(s,i,id,type,source=i){const p=s.players[i],at=p.fans.findIndex(f=>f.uid===id);if(at<0)throw Error('交換対象がありません');const old=p.fans[at];if(teddyProtect(s,i,old))return;delete old.family;delete old.luck;(s.exiledFans??=[]).push({...old,lock:null});p.fans[at]={uid:uid(s),type,lock:null,...fanOrigin(s,source)};log(s,FAN[old.type].name+'を'+FAN[type].name+'に交換（元の観客はゲーム外）');}
function moveOut(s,f){delete f.family;delete f.luck;s.row=s.row.filter(x=>x.uid!==f.uid);s.audience=s.audience.filter(x=>x.uid!==f.uid);f.lock=null;}
function acquisitionCount(p,n){return Math.max(0,n);}
function gain(s,i,list,effects=true,countAdjusted=false,ririPass=false){
 const chipQueue=[];
 if(!countAdjusted)list=list.slice(0,acquisitionCount(s.players[i],list.length));
 list=list.filter(f=>!s.players.some((p,j)=>j!==i&&p.fans.some(x=>x.uid===f.uid)&&(fansProtected(s,j,i)||teddyProtect(s,j,f))));
 if(!list.length)return;
 if(ririPass&&list.some(f=>f.type==='trouble')){choice(s,'ririPass',i,['skip','pass'],'梨里：最初の厄介なファンを相手に渡しますか？',{cards:JSON.parse(JSON.stringify(list)),effects});return;}
 if(hasLeader(s.players[1-i],'fukurou')){s.players[i].supportSealTurn=s.turn;log(s,'フクロウ：このターン、獲得した側の声援効果を封印');}
 for(const f of list){if(s.players[i].nanahoMuteTurn===s.turn)f.muted=true;if(s.audience.some(x=>x.uid===f.uid)&&s.deckMuteTurn===s.turn)f.muted=true;for(const p of s.players)p.fans=p.fans.filter(x=>x.uid!==f.uid);moveOut(s,f);s.players[i].fans.push(f);if(hasLeader(s.players[i],'nina')&&f.type==='light'){if(hasLeader(s.players[i],'shio')||hasLeader(s.players[i],'ichiru'))chipQueue.push({kind:'chip',p:i});else gainChips(s,i,'chips',1);log(s,'仁奈：ライトファン獲得で声援チップ＋1');}}
 log(s,(i?'CPU':'あなた')+'：'+list.map(f=>FAN[f.type].name).join('・')+'を獲得',i,list.map(f=>({type:f.type,...(f.presentationMode?{mode:f.presentationMode}:{})})));
 const leader=s.players[1-i];if(hasLeader(leader,'riri')&&leader.ririRewardTurn!==s.turn&&list.some(f=>f.type==='trouble')){leader.ririRewardTurn=s.turn;chipQueue.push(...chipEvents(s,1-i,2));log(s,'梨里：相手が厄介なファンを獲得、声援チップ＋2（各ターン1回）');}
 const ids=list.map(f=>f.uid);
 s.queue.unshift(...chipQueue,...(effects&&s.players[i].collabMuteTurn!==s.turn?list.map(f=>({kind:'fanEffect',p:i,f:JSON.parse(JSON.stringify(f)),batch:ids})):[]),{kind:'fill',p:i});
}
function normal(s,i,n,ririPass=false,mute=false,muteTrouble=false){n=acquisitionCount(s.players[i],n);const list=unlocked(s,i).slice(0,n);let left=n-list.length;for(let j=0;j<left&&j<s.audience.length;j++)list.push(s.audience[j]);for(const f of list)if(mute||muteTrouble&&f.type==='trouble')f.muted=true;gain(s,i,list,true,true,ririPass);}
function songChoiceKeys(c,mode){if(c.special)return [];const id=c.owner;if(id==='urumi')return [mode==='vol'?'urumiVol':'urumiFan'];if(id==='minerva')return [mode==='vol'?'minervaVol':'minervaFan'];if(id==='misa'&&mode==='vol')return ['misaPurple'];if(id==='akina'&&mode==='fan')return ['akinaReturn'];if(id==='mimino'&&mode==='fan')return ['miminoBoost'];if(id==='ichiru'&&c.n===3&&mode==='fan')return ['ichiruFan'];if(id==='hotaru'&&c.n<3&&mode==='fan')return ['hotaruPay'];if(id==='aya'&&c.n===3&&mode==='fan')return ['ayaReady'];return [];}
function validateSongChoices(p,c,mode,choices){if(choices===undefined)return;if(!choices||typeof choices!=='object'||Array.isArray(choices))throw Error('追加効果の指定が不正です');const keys=songChoiceKeys(c,mode),max=c.n===3&&hasLeader(p,'juliet')?2:1;for(const [k,v] of Object.entries(choices))if(!keys.includes(k)||!Array.isArray(v)||v.length!==max||v.some(x=>typeof x!=='boolean')||p.songSeal&&v.some(Boolean))throw Error('この楽曲の追加効果を確認してください');}
function choicePlan(e){return e.optionValues?{autoPick:e.optionValues[0],optionValues:e.optionValues}:{};}
function choice(s,kind,p,options,text,extra={}){s.pending={kind,p,options,text,...extra};}
function moeTargets(s,i){const q=s.players[1-i];return q.team.filter((id,j)=>!q.ready[j]&&!(q.moeHeld||[]).includes(id));}
function supportFree(p,effect){return (p.moeFreeSupport||0)>0&&['draw','lock','hold','family','luck'].includes(effect);}
function service(s,i,j){const p=s.players[i];if(!Number.isInteger(j)||j<0||j>=p.team.length||p.service>=serviceLimit(p)||!p.ready[j])throw Error('ファンサービスは未行動の1人で各ターン'+serviceLimit(p)+'回までです');const count=p.moeDouble?2:1;p.moeDouble=false;p.ready[j]=false;p.service++;if(p.liveViewing){fanChips(s,i,count);log(s,'ライブビューイング：ファンチップ＋'+count);}else s.queue.unshift(...chipEvents(s,i,count));log(s,'ファンサービス：'+CHAR[p.team[j]].short+(count===2?'（効果2倍）':''));}
function awardChips(s,i,n){if(hasLeader(s.players[i],'shio')||hasLeader(s.players[i],'ichiru'))s.queue.push(...chipEvents(s,i,n));else gainChips(s,i,'chips',n);}
function chipEffect(s,p){if(hasLeader(s.players[p],'queen'))s.queue.push({kind:'prism',p,op:'queenSupport'});if(hasLeader(s.players[p],'hana')){s.players[p].buff++;log(s,'華：次のファン獲得＋'+s.players[p].buff);}}
function ayaEventCount(p){return Math.min(6,[...p.memory,...p.discard].filter(c=>c.n===1).length);}
function spendEvent(s,i,id,paid){const p=s.players[i],d=eventData(p,id);if(!paymentOK(p,id,paid))throw Error('メモリーの支払い条件を確認してください');const cards=p.memory.filter(c=>paid.includes(c.uid));p.memory=p.memory.filter(c=>!paid.includes(c.uid));p.items=items(p).filter(c=>!paid.includes(c.uid));p.discard.push(...cards);const e=p.events.find(e=>e.id===id);e.used=!d.repeat;e.lastTurn=s.turn;log(s,'EVENT「'+d.event+'」');}
function resetEvent(s,i,id){const p=s.players[i];if(hasLeader(p,'chie')&&!p.chieResetUsed)s.queue.push({kind:'chieReset',p:i,id});}
function adversity(s,i){const q=s.players[1-i];if(!fansProtected(s,1-i,i)){for(const f of [...q.fans]){if(teddyProtect(s,1-i,f))continue;q.fans=q.fans.filter(x=>x.uid!==f.uid);delete f.family;delete f.luck;s.exiledFans.push({...f,lock:null});}s.exiledFanChips=(s.exiledFanChips||0)+(q.fanChips||0);q.fanChips=0;}else log(s,'MCタイム：終わりをほどくによる獲得済みエリアの移動を防いだ');fanChips(s,1-i,winTarget(s)-1);log(s,'終わりをほどく：相手にファンチップ'+(winTarget(s)-1)+'枚、現在ターン終了');s.queue.push({kind:'chieEnd',p:i});}
// PRISM choices use the same authoritative queue for local and online games.
function remembered(p,c){return p.memory.some(x=>!x.special&&x.uid!==c.uid&&x.owner===c.owner&&x.n===c.n);}
function prismChoice(s,i,op,options,text,extra={}){
 // An empty optional choice resolves just as skipping it would, including its continuation.
 if(!options.some(x=>x!=='skip'&&x!=='done')){
  const value=options.includes('skip')?'skip':options.includes('done')?'done':null;
  if(value!==null)prismChoose(s,{kind:'prism',p:i,op,options,text,...extra},value);
  return;
 }
 choice(s,'prism',i,options,text,{op,...extra});
}
function luckOptions(s,i){const p=s.players[i],q=s.players[1-i],marked=q.fans.filter(f=>f.luck);return {marked,targets:fansProtected(s,1-i,i)?[]:q.fans.filter(f=>!f.luck),canPlace:marked.length<(p.luckCapacity??1)};}
function luckCost(s,i){return 3;}
function luckOK(s,i){return false;}
function lockCost(s,i){return 2;}
function futureOK(s,i,id){const p=s.players[i],c=p.hand.find(c=>c.uid===id&&c.special==='future');return !!c&&c.owner==='ageha'&&p.futureGranted&&p.futureCompleted&&p.ready[p.team.indexOf('ageha')]&&score(p)>=score(s.players[1-i])&&s.active===i&&!s.pending&&!s.ending&&s.winner===null;}
function prismEventOK(s,i,id){const p=s.players[i];return (id!=='mimino'||s.players[1-i].fans.length>=6)&&(id!=='hataori'||p.hand.filter(c=>!c.special).length>=1)&&(id!=='queen'||p.team.includes('queen')&&!p.ready[p.team.indexOf('queen')])&&(id!=='dragon'||unlocked(s,i).length>0)&&(id!=='ichiru'||p.vol>=ROLE_TUNING.ichiruCost);}
function prismStart(s,i,id){const p=s.players[i];if(id==='mimino'&&s.players[1-i].fans.length>=6)fanChips(s,i,1);
 if(id==='nanaho')s.queue.unshift({kind:'chip',p:i});
 if(id==='hotaru'&&p.discard.filter(c=>!c.special).length>=6)s.queue.unshift({kind:'raiPick',p:i,count:1,exact:true,title:'ホタル'});
 if(id==='iehime'){const cards=p.discard.filter(c=>!c.special&&c.n===1);prismChoice(s,i,'recover',['skip',...cards.map(c=>c.uid)],'1人用楽曲1枚を無料で回収（任意）',{cards});}
}
function prismEffect(s,e){const i=e.p,p=s.players[i],q=s.players[1-i];
 if(e.op==='collabReady')cardReady(s,i,e.members.map(id=>p.team.indexOf(id)).filter(j=>j>=0));
 if(e.op==='collabTicket')ticket(s,p,3);
 if(e.op==='trioFamily'&&familyLimit(p)<2){p.familyCapacity=Math.min(2,familyLimit(p)+1);log(s,'家族チップの上限＋1（最大2枚）');familyChoice(s,i);}
 if(e.op==='trioRecover'&&e.owners.length){const [owner,...owners]=e.owners,cards=p.discard.filter(c=>!c.special&&c.owner===owner);if(owners.length)s.queue.unshift({...e,owners});prismChoice(s,i,e.op,['skip',...cards.map(c=>c.uid)],CHAR[owner].short+'の通常楽曲1枚を手札へ（任意）',{cards,owner});}
 if(e.op==='breakDiscard'&&e.left>0){const cards=p.hand.filter(c=>!c.special);prismChoice(s,i,e.op,cards.map(c=>c.uid),'BREAK THE CAGE：捨てる通常楽曲をあと'+e.left+'枚選択',{cards,left:e.left});}
 if(e.op==='trioModify'&&e.left>0&&p.modDeck?.length){const cards=modTargets(p);prismChoice(s,i,e.op,cards.map(c=>c.uid),'無料で改造する通常楽曲をあと'+Math.min(e.left,cards.length,p.modDeck.length)+'枚選択',{cards,left:e.left});}
 if(e.op==='sleeplessPick')prismChoice(s,i,e.op,unlocked(s,i).map(f=>f.uid),'ネオンは眠らない：＋1チップ2枚を置いて獲得する観客を選択');
 if(e.op==='sleeplessSet'&&!p.rehearsal){const cards=p.hand.filter(c=>!c.special&&(c.n===2||c.n===3));prismChoice(s,i,e.op,['skip',...cards.map(c=>c.uid)],'リハーサルに置く2人用・3人用通常楽曲を選択（任意）',{cards});}
 if(e.op==='wovenMemory'&&e.left>0){const cards=p.discard.filter(c=>!c.special);prismChoice(s,i,e.op,['done',...cards.map(c=>c.uid)],'金糸銀糸、縁ひとつ：メモリーに戻す通常楽曲をあと'+e.left+'枚まで選択',{cards,left:e.left});}

 if(e.op==='song'){const c=e.card,n=c.n,next=s.queue.find(x=>x.kind==='normal'&&x.p===i);
  if(e.mode==='vol'){
   if(c.owner==='queen'||c.owner==='dragon'&&score(p)<score(q))awardChips(s,i,1);
   if(c.owner==='hotaru')s.queue.unshift({kind:'emiBottom',p:i});
   if(['hataori','ageha'].includes(c.owner))draw(s,i);
   if(c.owner==='nanaho')s.queue.unshift({kind:'mutePick',p:i,left:1,selected:[]});
   if(c.owner==='maimai')meat(s,p);
   if(c.owner==='iehime')dream(s,e.p);
   if(c.owner==='sickle'){const cards=p.discard.filter(c=>!c.special);prismChoice(s,i,'memory',['skip',...cards.map(c=>c.uid)],'捨て札の通常楽曲1枚をメモリーへ',{cards});}
  }else{
   if(c.owner==='hotaru'&&!fansProtected(s,1-i,i)&&q.fans.length){if(n===3){const max=Math.max(...q.fans.map(f=>fanPoints(q,f)));prismChoice(s,1-i,'remove',q.fans.filter(f=>fanPoints(q,f)===max).map(f=>f.uid),'最高得点の観客1人を戻す',{source:i});}else if(p.chips>=2)prismChoice(s,i,'hotaruPay',['skip','use'],'声援2枚で相手に観客1人を戻させますか？',{autoPick:e.optional?.hotaruPay});}
   if(c.owner==='mimino'&&q.fans.length>=6&&p.chips>=(n===3?2:1))prismChoice(s,i,'miminoBoost',['skip','use'],'声援'+(n===3?2:1)+'枚でFAN＋'+(n===3?2:1)+'にしますか？',{cost:n===3?2:1,bonus:n===3?2:1,autoPick:e.optional?.miminoBoost});
   if(c.owner==='nanaho'){if(n===3)s.row.forEach(f=>f.muted=true);else s.queue.unshift({kind:'mutePick',p:i,left:1,selected:[]});}
   if(c.owner==='hataori'&&n===3&&p.hand.filter(c=>!c.special).length>=2){const cards=p.hand.filter(c=>!c.special);prismChoice(s,i,'boostDiscard',['skip',...cards.map(c=>c.uid)],'通常楽曲2枚を捨ててFAN＋2（任意）',{cards,selected:[]});}
   if(c.owner==='dragon'&&unlocked(s,i).length&&(n>1||p.chips>=1))prismChoice(s,i,'dragonPick',['skip','use'],'通常獲得を観客席からの選択獲得に置き換えますか？',{count:n===3?2:1,cost:n===1?1:0});
   if(c.owner==='iehime'&&n===3&&p.smallSongTurn===s.turn&&next)next.n+=2;
   if(c.owner==='sickle'){if(n===3&&e.remembered&&next)next.n+=2;else if(n<3&&e.remembered)awardChips(s,i,1);}
   if(c.owner==='maimai'&&n===3){const max=Math.min(3,items(p).filter(c=>c.item==='meat').length);prismChoice(s,i,'meatFan',['skip',...Array.from({length:max},(_,k)=>String(k+1))],'肉を何個使って獲得人数を増やしますか？');}
   if(c.owner==='ichiru'&&n===3&&p.vol>=60)prismChoice(s,i,'ichiruFan',['skip','use'],'VOL60％を追加で支払いFAN＋2にしますか？',{need:requiredVoltage(p,c),autoPick:e.optional?.ichiruFan});
  }return;
 }
 if(e.op==='afterSong'){const c=e.card;
  if(c.n===3&&c.owner==='queen'){awardChips(s,i,1);s.queue.push({kind:'prism',p:i,op:'queenReady'});}
  if(c.owner==='ageha'){draw(s,i,c.n===3?3:1);s.queue.push({kind:'prism',p:i,op:'bottomHand'});}return;
 }
 if(e.op==='queenReady'&&p.queenReadyTurn!==s.turn&&p.chips>=3)prismChoice(s,i,e.op,['skip',...p.team.flatMap((id,j)=>id!=='queen'&&!p.ready[j]?[String(j)]:[])],'声援3枚で未行動にするクイーン以外の仲間を選択（ターン1回）');
 if(e.op==='queenSupport'&&p.queenTurn!==s.turn){p.queenTurn=s.turn;draw(s,i);}
 if(e.op==='bottomHand'){const cards=p.hand.filter(c=>!c.special);prismChoice(s,i,e.op,cards.map(c=>c.uid),'山札の下へ戻す手札1枚を選択',{cards});}
 if(e.op==='eventMimino')prismChoice(s,i,e.op,q.fans.map(f=>f.uid),'得点に便乗する相手の観客を1人選択');
 if(e.op==='eventHataori'){const cards=p.hand.filter(c=>!c.special);prismChoice(s,i,e.op,cards.map(c=>c.uid),'捨てる通常楽曲を1〜2枚選択',{selected:[],cards});}
 if(e.op==='eventHotaru')prismChoice(s,i,e.op,['done',...unlocked(s,i).map(f=>f.uid)],'山札の下へ戻す観客を2人まで選択',{selected:[]});
 if(e.op==='hotaruRecover'){const cards=p.discard.filter(c=>!c.special&&c.owner==='hotaru');prismChoice(s,i,e.op,['skip',...cards.map(c=>c.uid)],'ホタルの通常楽曲1枚を回収（任意）',{cards});}
 if(e.op==='eventAgeha'){const cards=p.deck.filter(c=>!c.special&&c.owner==='ageha');if(cards.length)prismChoice(s,i,e.op,['done',...cards.map(c=>c.uid)],'山札のアゲハの通常楽曲を2枚まで選択',{selected:[],cards});else shuffle(s,p.deck);}
 if(e.op==='eventDragon')prismChoice(s,i,e.op,['skip',...unlocked(s,i).map(f=>f.uid)],'独占チップの配置・移動先を選択（任意）');
 if(e.op==='eventMaimai'){const max=Math.min(2,items(p).filter(c=>c.item==='meat').length);prismChoice(s,i,e.op,['skip',...Array.from({length:max},(_,k)=>String(k+1))],'消費する肉を選択：1個につきファンチップ1枚');}
 if(e.op==='eventIchiru')prismChoice(s,i,e.op,Array.from({length:Math.min(6,Math.floor(p.vol/30))},(_,k)=>String(k+1)),'支払うVOLを選択：30％につき、このターン1ポイント');
}
function spendMeat(p,n){const cs=items(p).filter(c=>c.item==='meat').slice(0,n);if(cs.length!==n)throw Error('肉が不足しています');p.items=items(p).filter(c=>!cs.includes(c));}
function prismChoose(s,z,value){const i=z.p,p=s.players[i];s.pending=null;
 switch(z.op){
 case 'trioRecover':if(value!=='skip'){const at=p.discard.findIndex(c=>c.uid===value&&!c.special&&c.owner===z.owner);if(at<0)throw Error('回収対象がありません');p.hand.push(p.discard.splice(at,1)[0]);}break;
 case 'breakDiscard':{const at=p.hand.findIndex(c=>c.uid===value&&!c.special);if(at<0)throw Error('捨てる通常楽曲を選択してください');p.discard.push(p.hand.splice(at,1)[0]);if(z.left>1)s.queue.unshift({kind:'prism',p:i,op:z.op,left:z.left-1});break;}
 case 'trioModify':{const c=value==='done'?modTargets(p)[0]:modTargets(p).find(c=>c.uid===value);if(!c||!p.modDeck?.length){if(value==='done')break;throw Error('改造できません');}c.mod=p.modDeck.shift();log(s,'改造カードを公開：'+MODS[c.mod].name);if(z.left>1)s.queue.unshift({kind:'prism',p:i,op:z.op,left:z.left-1});}break;
 case 'sleeplessPick':{const f=unlocked(s,i).find(f=>f.uid===value);if(!f)throw Error('獲得できる観客を選択してください');f.plusOne=(f.plusOne||0)+2;s.queue.unshift({kind:'prism',p:i,op:'sleeplessSet'});gain(s,i,[f],true,true);break;}
 case 'sleeplessSet':if(value!=='skip'){const at=p.hand.findIndex(c=>c.uid===value&&!c.special&&(c.n===2||c.n===3));if(at<0||p.rehearsal)throw Error('リハーサルに置ける楽曲がありません');p.rehearsal=p.hand.splice(at,1)[0];log(s,'ネオンは眠らない：'+song(p.rehearsal).name+'をリハーサルへ');}break;
 case 'wovenMemory':if(value!=='done'){const at=p.discard.findIndex(c=>c.uid===value&&!c.special);if(at<0||z.left<1)throw Error('戻せる通常楽曲がありません');p.memory.push(p.discard.splice(at,1)[0]);if(z.left>1)s.queue.unshift({kind:'prism',p:i,op:'wovenMemory',left:z.left-1});}break;

 case 'recover':case 'memory':case 'hotaruRecover':if(value!=='skip'){const at=p.discard.findIndex(c=>c.uid===value&&!c.special&&(z.op!=='recover'||c.n===1)&&(z.op!=='hotaruRecover'||c.owner==='hotaru'));if(at<0)throw Error('回収対象がありません');p[z.op==='memory'?'memory':'hand'].push(p.discard.splice(at,1)[0]);}break;
 case 'remove':removeFan(s,i,value,z.source);break;
 case 'miminoBoost':if(value==='use'){if(p.chips<z.cost)throw Error('声援不足');p.chips-=z.cost;const e=s.queue.find(e=>e.kind==='normal'&&e.p===i);if(e)e.n+=z.bonus;}break;
 case 'hotaruPay':if(value==='use'){if(p.chips<2)throw Error('声援不足');p.chips-=2;const q=s.players[1-i];if(!fansProtected(s,1-i,i))prismChoice(s,1-i,'remove',q.fans.map(f=>f.uid),'戻す自分の観客1人を選択',{source:i});}break;
 case 'dragonPick':if(value==='use'){if(p.chips<z.cost)throw Error('声援不足');p.chips-=z.cost;const at=s.queue.findIndex(e=>e.kind==='normal'&&e.p===i);if(at>=0)s.queue.splice(at,1,{kind:'raiPick',p:i,count:z.count,exact:true,title:'ドラゴン'});}break;
 case 'boostDiscard':if(value!=='skip'){const selected=[...z.selected,value];if(selected.length<2){const cards=p.hand.filter(c=>!c.special&&!selected.includes(c.uid));prismChoice(s,i,z.op,cards.map(c=>c.uid),'捨てる通常楽曲の2枚目を選択',{cards,selected});}else{const cards=p.hand.filter(c=>selected.includes(c.uid)&&!c.special);if(cards.length!==2)throw Error('通常楽曲2枚が必要');p.hand=p.hand.filter(c=>!selected.includes(c.uid));p.discard.push(...cards);const e=s.queue.find(e=>e.kind==='normal'&&e.p===i);if(e)e.n+=2;}}break;
 case 'meatFan':case 'eventMaimai':if(value!=='skip'){const n=Number(value);spendMeat(p,n);if(z.op==='meatFan'){const e=s.queue.find(e=>e.kind==='normal'&&e.p===i);if(e)e.n+=n;}else fanChips(s,i,n);}break;
 case 'ichiruFan':if(value==='use'){if(p.vol<60)throw Error('追加VOL不足');selfLower(s,i,60);const e=s.queue.find(e=>e.kind==='normal'&&e.p===i);if(e)e.n+=2;}break;
 case 'queenReady':if(value!=='skip'){const j=Number(value);if(p.chips<3||p.queenReadyTurn===s.turn||p.ready[j]||p.team[j]==='queen')throw Error('再行動の条件を満たしません');p.chips-=3;p.queenReadyTurn=s.turn;cardReady(s,i,[j]);}break;
 case 'bottomHand':{const at=p.hand.findIndex(c=>c.uid===value&&!c.special);if(at<0)throw Error('通常楽曲を選択してください');p.deck.push(p.hand.splice(at,1)[0]);break;}
 case 'eventMimino':{const q=s.players[1-i],f=q.fans.find(f=>f.uid===value);if(!f)throw Error('対象観客がありません');fanChips(s,i,Math.max(0,Math.min(3,fanPoints(q,f))));draw(s,i);break;}
 case 'eventIchiru':{const n=Number(value);if(n<1||n>6||p.vol<n*30)throw Error('VOL不足');selfLower(s,i,n*30);eventPoints(s,i,n);break;}
 case 'eventDragon':if(value!=='skip'){const f=unlocked(s,i).find(f=>f.uid===value);if(!f)throw Error('独占先がありません');s.row.forEach(f=>{if(f.lock===i)f.lock=null;});f.lock=i;}s.queue.unshift({kind:'normal',p:i,n:1},{kind:'draw',p:i});break;
 case 'eventHataori':case 'eventHotaru':case 'eventAgeha':{
  const selected=value==='done'?z.selected:[...z.selected,value],zone=z.op==='eventHotaru'?unlocked(s,i):z.op==='eventHataori'?p.hand.filter(c=>!c.special):p.deck.filter(c=>!c.special&&c.owner==='ageha'),remaining=zone.filter(c=>!selected.includes(c.uid));
  if(value!=='done'&&selected.length<2&&remaining.length){prismChoice(s,i,z.op,['done',...remaining.map(c=>c.uid)],z.text,{selected,cards:remaining});break;}
  if(z.op==='eventHotaru'){const fs=s.row.filter(f=>selected.includes(f.uid));for(const f of fs)moveOut(s,f);s.audience.push(...shuffle(s,fs.map(deckFan)));fill(s);s.queue.unshift({kind:'prism',p:i,op:'hotaruRecover'});}
  if(z.op==='eventHataori'){const cards=p.hand.filter(c=>selected.includes(c.uid)&&!c.special);if(!cards.length)throw Error('通常楽曲1枚以上が必要');p.hand=p.hand.filter(c=>!selected.includes(c.uid));p.discard.push(...cards);s.queue.unshift({kind:'normal',p:i,n:cards.length},{kind:'draw',p:i,n:1});}
  if(z.op==='eventAgeha'){const cards=p.deck.filter(c=>selected.includes(c.uid)&&!c.special&&c.owner==='ageha');p.deck=p.deck.filter(c=>!selected.includes(c.uid));p.hand.push(...cards);shuffle(s,p.deck);}break;
 }
 }
}
function prismEvent(s,i,id){const p=s.players[i];
 const ops={mimino:'eventMimino',hotaru:'eventHotaru',hataori:'eventHataori',ageha:'eventAgeha',dragon:'eventDragon',ichiru:'eventIchiru'};if(ops[id])s.queue.push({kind:'prism',p:i,op:ops[id]});
 if(id==='nanaho'){s.row.forEach(f=>f.muted=true);p.nanahoCardBuff=(p.nanahoCardBuff||0)+1;}
 if(id==='maimai'){fanChips(s,i,3);s.queue.push({kind:'prism',p:i,op:'eventMaimai'});}
 if(id==='queen'){cardReady(s,i,[p.team.indexOf('queen')]);awardChips(s,i,1);}
 if(id==='iehime'){gain(s,i,unlocked(s,i).filter(f=>f.type==='dream'),true,true);fanChips(s,i,2);}
 if(id==='sickle')p.sickleEvent=(p.sickleEvent||0)+1;
 if(s.active===i&&hasLeader(p,'maimai')&&p.maimaiTurn!==s.turn){p.maimaiTurn=s.turn;cardReady(s,i,[p.team.indexOf('maimai')]);}
}

function process(s){return inLogContext(s,logContext.get(s)??s.active,()=>processQueue(s));}
function processQueue(s){
 cleanSpecial(s);
 while(s.queue.length&&!s.pending&&s.winner===null){
 const e=s.queue.shift(),p=s.players[e.p];logContext.set(s,e.p??s.active);
 if(e.kind==='mizuchiEncore'){const j=p.team.indexOf(e.star);if(j>=0){cardReady(s,e.p,[j]);log(s,'蛟：このターン最初の主役VOLで'+CHAR[e.star].short+'を未行動にした');}continue;}
 if(e.kind==='prism'){prismEffect(s,e);continue;}
 if(e.kind==='chitoseStart'){if(s.row[2])choice(s,'chitoseStart',e.p,['skip','use'],'千登勢：観客席の3番目に＋1チップを置きますか？',{target:s.row[2].uid});continue;}
 if(e.kind==='startOrder'||e.kind==='endOrder'){const effects=e.effects||[];if(effects.length>1)choice(s,e.kind,e.p,effects,'同時に発動する効果：次に処理するものを選択',{effects});else if(effects.length)s.queue.unshift({kind:e.kind==='startOrder'?'startEffect':'endEffect',p:e.p,id:effects[0]},...(e.kind==='endOrder'?[{kind:'endOrder',p:e.p,effects:[]}]:[]));else if(e.kind==='endOrder'){finish(s);if(s.pending)s.queue.push(e);else if(s.winner===null)endDrinks(s);}continue;}
 if(e.kind==='repeatExtra'){const action={...e.action};if(action.debuff){if(p.chips>=1)p.chips--;else action.debuff=false;}s.songContinuation=s.queue.splice(0);return resolveSong(s,e.p,e.card,action,e.source,true);}
 if(e.kind==='waresoraSearch'){searchChoice(s,e.p,e.n,e.owner);continue;}
 if(e.kind==='mizuchiCycle'){draw(s,e.p,2);const cs=p.hand.filter(c=>!c.special);if(cs.length)choice(s,'mizuchiBottom',e.p,cs.map(c=>c.uid),'手札の楽曲1枚を山札の下に戻す');continue;}
 if(e.kind==='minervaVol'||e.kind==='minervaFan'){choice(s,e.kind,e.p,['skip','use'],e.kind==='minervaVol'?'相手に声援1枚を渡し、VOL＋10％しますか？':'相手に声援1枚を渡し、獲得枚数＋1しますか？',{base:e.base||0,left:e.left||1,bonus:e.bonus||0,...choicePlan(e)});continue;}
 if(e.kind==='familySong'){familyChoice(s,e.p);continue;}
 if(e.kind==='shionChips'){if(s.players[1-e.p].fans.length<=6)s.queue.push(...chipEvents(s,e.p,e.n));continue;}
 if(e.kind==='familyAdvance'){
  finish(s);
  if(s.pending)s.queue.push(e);
  else if(s.winner===null)next(s,true);
  continue;
 }
 if(e.kind==='madokaQuiz'){if(p.deck.length)choice(s,'madokaQuiz',1-e.p,['1','2','3'],'円のクイズ：楽曲の人数を予想してください',{event:!!e.event,trio:!!e.trio});continue;}
 if(e.kind==='urumiVol'){if(p.vol>=10)choice(s,'urumiVol',e.p,['skip','use'],'VOLを10％下げて刺激を得ますか？',{n:e.n,...choicePlan(e)});continue;}
 if(e.kind==='yuuFan'){if(!p.songSeal&&s.active===e.p&&(unlocked(s,e.p).length||s.audience.length))choice(s,'yuuBorrow',e.p,['skip','use'],'獲得観客を1人増やしますか？ 次の自分の開始時VOL－20％。',{n:e.n});else if(e.n>0)s.queue.unshift({kind:'normal',p:e.p,n:e.n});continue;}
 if(e.kind==='urumiFan'){if(p.stimulus>0)choice(s,'urumiFan',e.p,['skip','use'],'刺激を全消費して獲得枚数を増やしますか？',{n:e.n,...choicePlan(e)});else s.queue.unshift({kind:'normal',p:e.p,n:e.n});continue;}
 if(e.kind==='nitroMod'){for(let left=e.left||1;left>0&&applyNitroMod(s,e.p);left--){}continue;}
 if(e.kind==='modEncore'){const js=e.actors.filter(j=>!p.ready[j]);if(js.length)choice(s,'modEncore',e.p,js.map(String),'終われない舞台：参加した1人を未行動に戻す');continue;}
 if(e.kind==='kagamiSong'){s.players[1-e.p].kagamiChipReduceUntil=true;log(s,'鑑：次の相手ターンのチップ獲得を1枚減らす');continue;}
 if(e.kind==='kagamiLow'){lowerVoltage(s,e.p,10);log(s,'牢獄サンクチュアリ：必要VOL未満の使用後VOL－10％');continue;}
 if(e.kind==='funkSong'){const achieved=funkGoal(s,e.p,e.card);if(!p.songSeal&&e.owner==='mio'){p.experience=Math.min(8,(p.experience||0)+2);log(s,'澪：経験＋2（'+p.experience+'/8）');}if(!p.songSeal&&e.owner==='chris'){p.wealth=(p.wealth||0)+1;log(s,'愛情チップ＋1（'+p.wealth+'枚）');}if(!p.songSeal&&e.owner==='kazuna'&&p.star!==e.card.owner){if(achieved)awardChips(s,e.p,1);if(p.goal)p.hand.push(p.goal);p.memory=p.memory.filter(c=>c.uid!==e.card.uid);p.goal=e.card;p.goalTurn=s.turn;log(s,'目標：'+song(e.card).name);}continue;}
 if(e.kind==='startEffect'){startEffect(s,e.p,e.id);continue;}
 if(e.kind==='endEffect'){endEffect(s,e.p,e.id);continue;}
 if(e.kind==='finaleEnd'){finish(s);if(s.pending)s.queue.push(e);else if(s.winner===null){if(leaders(p).length>1)beginMultiEnd(s,e.p);else dispatch(s,{type:'end'});}continue;}

 if(e.kind==='emiConvert'&&p.chips>=2){const opts=p.fans.filter(f=>f.type==='trouble').map(f=>f.uid);if(opts.length)choice(s,'emiConvert',e.p,['skip',...opts],'あなたも、救われる。：声援2枚で信者に交換しますか？');}
 if(e.kind==='emiBottom'){const opts=unlocked(s,e.p).map(f=>f.uid);if(opts.length)choice(s,'emiBottom',e.p,['skip',...opts],'恵美：観客山札の下に戻す観客を1枚選択（任意）');}
 if(e.kind==='miyabiLower'){lowerVoltage(s,1-e.p,20);log(s,'雅：声援1枚で相手のVOL－20％');continue;}
 if(e.kind==='miyabiDebuff'&&p.chips>=1)choice(s,'miyabiDebuff',e.p,['skip','use'],'雅：声援1枚で相手のVOLを20％下げますか？');
 if(e.kind==='chieReset'&&hasLeader(p,'chie')&&!p.chieResetUsed&&p.chips>=2)choice(s,'chieReset',e.p,['skip','use'],'こんな私でも、変えられるなら：'+EVENTS[e.id].event+'を声援2枚で再使用可能にしますか？',{eventId:e.id});
 if(e.kind==='chieEnd'){s.queue=[];next(s);continue;}
 if(e.kind==='kanaMemory'){const options=p.memory.filter(c=>c.owner==='kana'&&!c.special).map(c=>c.uid);if(options.length)choice(s,'kanaMemory',e.p,['done',...options],'河奈：得点に変えるメモリーを選択（0枚から）');}
 if(e.kind==='konoCash'){cash(s,p,2);continue;}
 if(e.kind==='mitamaTax'){selfLower(s,e.p,20);log(s,'美珠：FAN楽曲使用後VOL－20％');continue;}
 if(e.kind==='mitamaChip'){const n=Math.min(1,p.chips);p.chips-=n;log(s,'美珠：声援チップを'+n+'枚捨てた');}
 if(e.kind==='mitsuhaStart'&&canMitsuhaSwap(s,e.p))choice(s,'mitsuhaStart',e.p,['skip','swap'],'三葉：先頭と山札の一番上を入れ替えますか？');
 if(e.kind==='chitoseRemove'){const q=s.players[1-e.p],fs=q.fans.filter(f=>fanPoints(q,f)===1);if(fs.length&&!fansProtected(s,1-e.p,e.p)){const f=fs[Math.floor(rng(s)*fs.length)];removeFan(s,1-e.p,f.uid,e.p);}}
 if(['rehearsalStart','kokoneStart'].includes(e.kind)&&p.rehearsal){const opts=rehearsalActors(p,p.rehearsal);if(p.vol>=requiredVoltage(p,p.rehearsal)&&opts.length)choice(s,'kokoneUse',e.p,['skip',...opts.map(a=>a.join(','))],'リハーサル：使用するメンバーを選ぶか、使用せず残す');else log(s,'リハーサル：必要VOLまたは未行動メンバーが不足しているため楽曲を残した');}
 if(e.kind==='kokoneEcho'){let c=e.card;if(!c){c=p.rehearsal;if(!c)continue;p.rehearsal=null;placeUsedSong(s,e.p,c);log(s,'リハーサル：'+song(c).name+'を'+(p.star===c.owner&&!c.special?'代表作':'メモリー')+'へ');}const n=fanCount(p,c,true,true);p.buff=0;s.queue.unshift({kind:'normal',p:e.p,n},...(e.times>1?[{kind:'kokoneEcho',p:e.p,card:c,times:e.times-1}]:[]));log(s,'狐々音イベント：'+song(c).name+'のFANを追加効果なしで発動');}
 if(e.kind==='truthMemory'){const opts=p.hand.filter(memoryable).map(c=>c.uid);if(opts.length&&e.left>0)choice(s,'truthMemory',e.p,['done',...opts],'貴方の嘘/私の本音：メモリーに置く楽曲をあと'+e.left+'枚まで選択',{left:e.left});}
 if(e.kind==='originDiscard'){const q=s.players[1-e.p],opts=q.hand.filter(discardable).map(c=>c.uid);if(opts.length)choice(s,'originDiscard',1-e.p,opts,'I Am Your Origin：捨てる楽曲を'+Math.min(2,opts.length)+'枚選択',{count:Math.min(2,opts.length),selected:[]});}
 if(e.kind==='originSteal'){const q=s.players[1-e.p],n=Math.min(3,q.chips);q.chips-=n;awardChips(s,e.p,n);log(s,'I Am Your Origin：声援チップ'+n+'枚を奪った');}
 if(e.kind==='duetFan')fanChips(s,e.p,e.n);
 if(e.kind==='rakugakiPick'){const opts=p.hand.filter(c=>!['painted','curtain','future'].includes(c.special)).map(c=>c.uid);if(opts.length)choice(s,'rakugakiSong',e.p,opts,'ラクガキ：FANモードで使用する楽曲を1枚選択');}
 if(e.kind==='thunderPick'){const opts=thunderTargets(s,e.p).map(f=>f.uid);if(opts.length)choice(s,'thunderPick',e.p,opts,'双雷惡華：相手の現在3ポイント以下の観客を1人選択');}
 if(e.kind==='fill')fill(s);
 if(e.kind==='shiroPeek'){const cards=JSON.parse(JSON.stringify(s.players[1-e.p].hand));if(cards.filter(c=>c.special==='painted').length>=2){fanChips(s,e.p,1);log(s,'しろ：相手の手札に塗りつぶされたカードが2枚以上あるためファンチップ＋1');}if(cards.length)choice(s,'shiroPeek',e.p,['confirm'],'色が音になる時：相手の手札を確認',{cards});}
 if(e.kind==='misaStart'&&p.chips>=1)choice(s,'misaStart',e.p,['skip','drinkBlue','drinkRed'],'貴方に相応しい一杯：声援1枚でドリンクを選択');
 if(e.kind==='misaPurple'&&p.chips>=(e.cost??2))choice(s,'misaPurple',e.p,['skip','use'],'声援'+(e.cost??2)+'枚で紫のドリンクを得ますか？',{cost:e.cost??2,...choicePlan(e)});
 if(e.kind==='endDrinks'){finish(s);if(s.winner!==null)continue;const ds=drinkItems(p);if(ds.length)choice(s,'endDrinks',e.p,['skip',...ds.map(c=>c.uid)],'ターン終了：ドリンクを1つずつ使用（順番自由）');else next(s);}

 if(e.kind==='mimizukuReveal'&&s.audience.length)choice(s,'mimizukuReveal',e.p,['confirm'],'ざこどもちゃれんじ！：観客山札の上を確認',{cards:JSON.parse(JSON.stringify(s.audience.slice(0,5)))});
 if(e.kind==='akinaDraw'){const opts=p.deck.slice(0,3).map(c=>c.uid);if(opts.length===1)draw(s,e.p,1,true);else if(opts.length)choice(s,'akinaDraw',e.p,opts,'私なりの最適解：山札の上から1枚選択');}
 if(e.kind==='moeReady')choice(s,'moeReady',e.p,p.team.map((_,j)=>String(j)),'萌：未行動にするアイドルを選択。その後、可能ならファンサービス');
 if(e.kind==='akinaReturn'&&p.memory.some(c=>c.uid===e.card))choice(s,'akinaReturn',e.p,['skip','return'],'秋奈：楽曲を手札に戻すか、メモリーに残して声援1枚を得ます。',{card:e.card,...choicePlan(e)});
 if(e.kind==='vol')voltage(p,e.n);
 if(e.kind==='recover'&&p.chips>=1&&p.discard.length)choice(s,'recover',e.p,['skip',...p.discard.map(c=>c.uid)],'春：声援チップ1枚を支払い、捨て札の楽曲1枚を手札に戻しますか？');
 if(e.kind==='hakkaReady'&&p.ready.some(x=>!x))choice(s,'hakkaReady',e.p,[...p.ready.flatMap((r,j)=>r?[]:[String(j)]),'skip'],'白花：未行動にするアイドルを1人選択（任意）');
 if(e.kind==='mutePick'){const opts=s.row.filter(f=>!f.muted&&!e.selected.includes(f.uid)).map(f=>f.uid);if(opts.length&&e.left>0)choice(s,'mutePick',e.p,[...opts,'skip'],'ナナホ：効果を失わせる観客を選択（あと'+e.left+'枚まで）',{left:e.left,selected:e.selected});}
 if(e.kind==='ayaReady'&&p.vol>=e.cost){const opts=p.team.flatMap((id,j)=>id!=='aya'&&!p.ready[j]?[String(j)]:[]);if(opts.length)choice(s,'ayaReady',e.p,['skip',...(e.all?['all']:opts)],'彩：VOLを'+e.cost+'％下げ、彩以外の'+(e.all?'全員':'1人')+'を未行動にしますか？',{cost:e.cost,all:e.all,...choicePlan(e)});}
 if(e.kind==='hikariCycle'&&p.hand.filter(discardable).length>=e.count)choice(s,'hikariOffer',e.p,['skip','accept'],'光：手札を'+e.count+'枚捨てて'+(e.draw??e.count+1)+'枚引きますか？',{count:e.count,draw:e.draw??e.count+1});
 if(e.kind==='draw')draw(s,e.p,e.n||1);
 if(e.kind==='chipBatchEnd'){delete s.chipBatches?.[e.batch];continue;}
 if(e.kind==='chip'){
 if(hasLeader(p,'shio')||hasLeader(p,'ichiru'))choice(s,'shio',e.p,['chip','vol'],'声援1枚、またはVOL＋'+10+'％を選択',{amount:10,batch:e.batch});
 else gainChips(s,e.p,'chips',1,e.batch);
 }
 if(e.kind==='fanEffect'){
 const f=e.f;if(f.muted||hasLeader(p,'mitama'))continue;
 if(f.type==='cheer')s.queue.unshift({kind:'chip',p:e.p});
 if(f.type==='heavy'){lowerVoltage(s,e.p,10,e.p);log(s,'愛が重いファン：vol－10％');}
 if(f.type==='trouble'){
 const candidates=p.fans.filter(x=>e.batch.includes(x.uid)&&x.uid!==f.uid);
 if(candidates.length){const max=Math.max(...candidates.map(x=>fanPoints(p,x)));const opts=candidates.filter(x=>fanPoints(p,x)===max).map(x=>x.uid);
 if(opts.length===1)removeFan(s,e.p,opts[0]);else choice(s,'trouble',e.p,opts,'厄介なファン：戻す観客を1枚選択');}
 }
 }
 if(e.kind==='machiRemove'){
 if(p.fans.length&&!fansProtected(s,e.p,1-e.p)){if(e.random)removeFan(s,e.p,p.fans[Math.floor(rng(s)*p.fans.length)].uid,1-e.p);else choice(s,'machiRemove',e.p,p.fans.map(f=>f.uid),'麻智の効果：自分の獲得済み観客から戻す1枚を選択');}
 }
 if(e.kind==='normal')normal(s,e.p,e.n,e.ririPass,e.mute,e.muteTrouble);
 if(e.kind==='raiPick'){
 const opts=unlocked(s,e.p).map(f=>f.uid);
 if(e.peek)opts.push(...s.audience.slice(0,2).map(f=>f.uid));
 if(opts.length){const count=Math.min(e.exact?e.count:acquisitionCount(p,e.count||1),opts.length);if(count>0)choice(s,'raiPick',e.p,opts,(e.title||'雷')+'：獲得する観客を'+count+'枚選択',{count,selected:[],...(e.exact?{rowOnly:true,title:e.title}: {})});}
 }
 }
 if(s.pending?.autoPick!==undefined){const z=s.pending,value=z.autoPick?(z.kind==='akinaReturn'?'return':z.kind==='ayaReady'?'all':'use'):'skip';delete z.autoPick;return dispatch(s,{type:'choose',value});}
 finish(s);
}
function create(team,leader,cpuTeam,cpuLeader,first=0,seed=Date.now(),playerEvents=team,cpuEvents=cpuTeam){
 if(![3,5].includes(team.length)||team.length!==cpuTeam.length)throw Error('両者の編成人数を3人または5人で揃えてください');
 const size=team.length;
 const s={version:1,seed:seed>>>0,serial:1,players:[],row:[],audience:[],exiledFans:[],active:first,turn:1,first,winner:null,queue:[],pending:null,log:[]};
 for(const [t,l,eventIds] of [[team,leader,playerEvents],[cpuTeam,cpuLeader,cpuEvents]]){
 if(eventIds.length!==size||new Set(eventIds).size!==size||eventIds.some(id=>typeof id!=='string'||!Object.hasOwn(EVENTS,id)))throw Error('イベントを異なる'+size+'枚選んでください');
 if(t.length!==size||new Set(t).size!==size||!t.includes(l)||t.some(x=>typeof x!=='string'||!Object.hasOwn(CHAR,x)))throw Error('編成を確認してください');
 const p={team:t,leader:l,vol:CHAR[l].vol,hand:[],deck:[],memory:[],discard:[],fans:[],events:eventIds.map(id=>({id,used:false,lastTurn:null})),experience:0,wealth:0,stimulus:0,luckCapacity:1,prismNegativeGains:0,familyCapacity:1,familySupportTurn:null,star:null,masterpieces:[],curtainGranted:false,goal:null,goalTurn:0,borrowDue:false,goalEvent:false,tomorrowEvent:false,ready:t.map(()=>true),chips:0,buff:0,eventBuff:0,cardBuff:0,temp:0,service:0,items:[],fanChips:0,liveViewing:false,fanShield:false,songsPlayed:0};
 if(l==='kono')cash(s,p,3);
 t.forEach(owner=>{for(let n=1;n<=3;n++)for(let k=0;k<3;k++)p.deck.push({uid:uid(s),owner,n});});shuffle(s,p.deck);p.modDeck=t.includes('nitro')?shuffle(s,Object.keys(MODS).flatMap(id=>Array(3).fill(id))):[];p.modDiscard=[];s.players.push(p);
 }
 for(const type in FAN)for(let n=0;n<(size===5?(FIVE_FANS[type]||0):FAN[type].count);n++)s.audience.push({uid:uid(s),type,lock:null});
 if(s.players.some(p=>p.team.includes('ayame')))s.lottery=lotteryDeck(s);
 shuffle(s,s.audience);fill(s);for(let i=0;i<2;i++)draw(s,i,CHAR[s.players[i].leader].hand+(size===5?2:0),true);
 log(s,(first?'CPU':'あなた')+'の先攻でライブ開始！');startSkill(s);process(s);return s;
}
function startTasks(s,i){const p=s.players[i],tasks=[];if(hasLeader(p,'chitose'))tasks.push('chitose');if(p.rehearsal)tasks.push('rehearsal');if(p.team.includes('mitsuha')&&!hasLeader(p,'mitama')&&p.fans.some(f=>f.type==='local'&&!f.muted))tasks.push('local');for(const id of ['mitsuha','hibiki','shiro','misa','emi','homura','haru','machi','mimino','nanaho','hotaru','iehime'])if(hasLeader(p,id))tasks.push(id);return tasks;}
function startDrawCount(p){return (p.team.length===5?1:0)+Math.max(hasLeader(p,'kayo')&&p.hand.length<=4?2:1,hasLeader(p,'hataori')&&p.hand.length<=1?3:1);}
function startEffect(s,i,id){const p=s.players[i];if(['mimino','nanaho','hotaru','iehime'].includes(id))return prismStart(s,i,id);if(id==='draw'){const n=startDrawCount(p);if(hasLeader(p,'akina'))s.queue.unshift(...Array.from({length:n},()=>({kind:'akinaDraw',p:i})));else draw(s,i,n,true);}
 if(id==='chitose'&&s.row[2])s.queue.unshift({kind:'chitoseStart',p:i});
 const kinds={rehearsal:'rehearsalStart',mitsuha:'mitsuhaStart',shiro:'shiroPeek',misa:'misaStart',emi:'emiConvert',homura:'chip',haru:'recover'};if(kinds[id])s.queue.unshift({kind:kinds[id],p:i});
 if(id==='local')s.queue.unshift(...p.fans.filter(f=>f.type==='local'&&!f.muted).slice(0,3).map(()=>({kind:'chip',p:i})));
 if(id==='hibiki'){voltage(p,10);log(s,'響：自分のターン開始時VOL＋10％');}
 if(id==='machi'&&s.players.reduce((n,x)=>n+x.memory.length,0)>=10){const opts=unlocked(s,i).map(x=>x.uid);if(opts.length)choice(s,'raiPick',i,opts,'麻智のリーダースキル：観客を1枚選んで獲得');}}
function funkStart(s,i){const p=s.players[i];if(p.borrowDue){const amount=p.borrowAmount||10;p.borrowDue=false;p.borrowAmount=0;const old=p.vol;lowerVoltage(s,i,amount,i);log(s,'予約した効果：VOL－'+amount+'％');if(p.vol<old&&hasLeader(p,'yuu')){draw(s,i);awardChips(s,i,2);log(s,'計画なんていらない：1枚ドロー、声援＋2');}}if(p.tomorrowEvent){p.tomorrowEvent=false;voltage(p,30);draw(s,i,2);log(s,'フライング・ハッピー！：VOL＋30％、2枚ドロー');}const income=Math.min(3,Math.floor((p.wealth||0)/2));if(income){awardChips(s,i,income);log(s,'愛情チップ：定期収入 声援＋'+income);}}
function completeGoal(s,i){const p=s.players[i];if(!p.goal)return false;p.hand.push(p.goal);p.goal=null;awardChips(s,i,1+(hasLeader(p,'kazuna')?1:0));log(s,'目標達成：楽曲を手札へ、声援＋'+(hasLeader(p,'kazuna')?2:1));if(p.goalEvent){p.goalEvent=false;fanChips(s,i,3);log(s,'一凪イベント：ファンチップ＋3');}return true;}
function funkGoal(s,i,c){const p=s.players[i];return !!p.goal&&s.turn>p.goalTurn&&p.goal.n===c.n?completeGoal(s,i):false;}
function startSkill(s,withDraw=false){const i=s.active,p=s.players[i];funkStart(s,i);p.kanaSongsPlayed=0;s.players[1-i].songSeal=false;const tasks=startTasks(s,i);if(leaders(p).length>1){s.queue.push({kind:'startOrder',p:i,effects:[...(withDraw?['draw']:[]),...tasks]});return;}
 // Legacy order: draw first, then the existing start effects.
 if(withDraw){if(hasLeader(p,'akina'))s.queue.push(...Array.from({length:startDrawCount(p)},()=>({kind:'akinaDraw',p:i})));else draw(s,i,startDrawCount(p),true);}
 if(hasLeader(p,'chitose')&&s.row[2])s.queue.push({kind:'chitoseStart',p:i});
 if(p.rehearsal)s.queue.push({kind:'rehearsalStart',p:i});if(p.team.includes('mitsuha')&&!hasLeader(p,'mitama'))for(const f of p.fans.filter(f=>f.type==='local'&&!f.muted).slice(0,3))s.queue.push({kind:'chip',p:i});
 for(const id of ['mitsuha','shiro','misa','emi','homura','haru'])if(hasLeader(p,id))s.queue.push({kind:({mitsuha:'mitsuhaStart',shiro:'shiroPeek',misa:'misaStart',emi:'emiConvert',homura:'chip',haru:'recover'})[id],p:i});if(hasLeader(p,'hibiki')){voltage(p,10);log(s,'響：自分のターン開始時VOL＋10％');}if(hasLeader(p,'machi'))startEffect(s,i,'machi');for(const id of ['mimino','nanaho','hotaru','iehime'])if(hasLeader(p,id))s.queue.push({kind:'startEffect',p:i,id});}
function beginMultiEnd(s,i,skip=false){if(skip){endDrinks(s,true);return;}const p=s.players[i];s.ending=true;const effects=skip?[]:['aya','ayame','kokone','mimizuku','chris'].filter(id=>hasLeader(p,id));s.queue.push({kind:'endOrder',p:i,effects});process(s);}
function endEffect(s,i,id){const p=s.players[i];if(id==='chris'&&p.chips>=2)choice(s,'chrisSave',i,['skip','use'],'声援2枚を支払い、愛情チップ1枚と1枚ドローを得ますか？',{continueEnd:true});if(id==='aya'){p.ayaEndDone=s.turn;if((p.songsPlayed||0)>=3){fanChips(s,i,2);log(s,'彩：ファンチップ＋2');}}
 if(id==='ayame'&&p.chips>=2)choice(s,'ayameEnd',i,['skip','use'],'あやめ：声援2枚でくじ引き券を得ますか？');
 if(id==='kokone'&&!p.rehearsal){const options=p.hand.filter(c=>c.n>=2&&!c.special).map(c=>c.uid);if(options.length)choice(s,'kokoneSet',i,['skip',...options],'リハーサルに置く楽曲を選択（任意）',{continueEnd:true});}
 if(id==='mimizuku'&&p.chips>=1&&s.players[1-i].hand.some(discardable))choice(s,'mimizukuEnd',i,['skip','use'],'任務を遂行します！：声援1枚で相手の手札を捨てさせますか？',{continueEnd:true});}
function next(s,afterFamily=false){
 const current=s.players[s.active];if(current.forecastResolvedTurn!==s.turn){current.forecastResolvedTurn=s.turn;if(current.forecast&&current.forecast.turn<s.turn&&!current.forecast.used){resetForecast(s,current);current.forecast.used=true;}if(!hasLeader(current,'ageha')&&!current.futureGranted)resetForecast(s,current);}current.sickleEvent=0;if(!afterFamily&&hasLeader(current,'ageha')&&current.suppressForecastTurn!==s.turn&&current.forecastAskedTurn!==s.turn){current.forecastAskedTurn=s.turn;choice(s,'forecast',s.active,['skip','1','2','3'],'次の自分ターン最初の通常楽曲をアゲハ本人のFAN楽曲で予告（人数）');return;}
 const chooser=1-s.active;
 const p=s.players[s.active];
 if(!afterFamily){
 s.players[chooser].springGuard=false;
 if(hasLeader(p,'mio')){p.experience=Math.min(8,(p.experience||0)+1);log(s,'澪：経験＋1（'+p.experience+'/8）');}
 if(hasLeader(p,'aya')&&p.ayaEndDone!==s.turn&&(p.songsPlayed||0)>=3){fanChips(s,s.active,2);log(s,'彩：私にできること、全部 ファンチップ＋2');finish(s);if(s.winner!==null)return;}
 }
 delete s.ending;
 delete p.kagamiChipSealUntil;delete p.kagamiChipReduceUntil;delete p.kagamiReadyUntil;delete p.kagamiLowUntil;delete p.kagamiScoreUntil;p.memoBoost=0;p.soloSpot=false;p.moeDouble=false;p.moeFreeSupport=0;p.songsPlayed=0;p.temp=0;p.buff=0;p.eventBuff=0;p.cardBuff=0;p.nanahoCardBuff=0;s.deckMuteTurn=null;
 for(const f of [...s.row,...s.audience,...s.players.flatMap(p=>p.fans)])delete f.muted;
 if((p.extraTurns||0)>0){p.extraTurns--;log(s,'天子：追加ターン');}else s.active=1-s.active;s.turn++;const q=s.players[s.active];q.fanShield=false;q.songsPlayed=0;q.ready=q.team.map((id,j)=>q.startLocked?.includes(id)?q.ready[j]:!(q.moeHeld||[]).includes(id));q.moeHeld=[];q.service=0;
 log(s,'── '+(s.active?'CPU':'あなた')+'のターン ──');startSkill(s,true);process(s);
}

function dispatch(s,a){return inLogContext(s,s.pending?.p??s.active,()=>dispatchAction(s,a));}
function dispatchAction(s,a){
 if(s.winner!==null)throw Error('ライブは終了しています');
 if(a.type==='choose'){
 const z=s.pending;if(!z||!z.options.includes(a.value))throw Error('選択対象がありません');
 if(z.kind==='forecast'){const p=s.players[z.p];if(a.value==='skip'&&!p.futureGranted)resetForecast(s,p);p.forecast=a.value==='skip'?null:{n:Number(a.value),turn:s.turn,used:false};log(s,a.value==='skip'?'アゲハ：予告を見送り':'アゲハの公開予告：次は'+a.value+'人用FAN');s.pending=null;next(s);return s;}
 if(z.kind==='forecastPay'){const p=s.players[z.p],c=activeSongCard(p,z.card);if(!c)throw Error('使用中の楽曲がありません');if(a.value==='use'){if(p.vol<requiredVoltage(p,c)+ROLE_TUNING.forecastCost)throw Error('予告の支払いが不足しています');selfLower(s,z.p,ROLE_TUNING.forecastCost);s.roleSong.fan+=z.bonus;log(s,'予告成功：VOL－30％、FAN＋2');}s.pending=null;return continueRoleSong(s,z.p,c,z.action);}
 if(z.kind==='ichiruBurst'){const p=s.players[z.p],c=activeSongCard(p,z.card);if(!c)throw Error('使用中の楽曲がありません');if(a.value==='use'){if(!hasLeader(p,'ichiru')||p.vol<requiredVoltage(p,c)+ROLE_TUNING.ichiruCost||p.ichiruBurstTurn===s.turn)throw Error('放出の条件を満たしていません');selfLower(s,z.p,ROLE_TUNING.ichiruCost);p.ichiruBurstTurn=s.turn;s.roleSong.fan+=ROLE_TUNING.ichiruBonus;log(s,'イチル：VOL－'+ROLE_TUNING.ichiruCost+'％、FAN＋'+ROLE_TUNING.ichiruBonus);}s.pending=null;return continueSong(s,z.p,c,z.action);}
 if(z.kind==='prism'){prismChoose(s,z,a.value);process(s);return s;}
 if(z.kind==='chitoseStart'){if(a.value==='use'){const f=s.row.find(f=>f.uid===z.target);if(f){f.plusOne=(f.plusOne||0)+1;log(s,'千登勢：観客席の3番目に＋1チップを置いた');}}s.pending=null;process(s);return s;}
 if(z.kind==='starSelect'){s.players[z.p].star=a.value;s.players[z.p].masterpieces??=[];log(s,'主役：'+CHAR[a.value].name);s.pending=null;process(s);return s;}
 if(z.kind==='waresoraSearch'){const p=s.players[z.p],at=p.deck.findIndex(c=>c.uid===a.value&&!c.special&&(!z.n||c.n===z.n)&&(!z.owner||c.owner===z.owner));if(at<0)throw Error('サーチ対象を確認してください');p.hand.push(p.deck.splice(at,1)[0]);shuffle(s,p.deck);log(s,'山札から楽曲1枚を手札へ（山札をシャッフル）');s.pending=null;process(s);return s;}
 if(z.kind==='mizuchiBottom'){const p=s.players[z.p],at=p.hand.findIndex(c=>c.uid===a.value&&!c.special);if(at<0)throw Error('戻す楽曲を選んでください');p.deck.push(p.hand.splice(at,1)[0]);s.pending=null;process(s);return s;}
 if(z.kind==='minervaVol'||z.kind==='minervaFan'){const p=s.players[z.p];s.pending=null;let bonus=z.bonus||0;if(a.value==='use'){giveChips(s,z.p,1-z.p,1);if(z.kind==='minervaVol')voltage(p,10);else bonus++;}if(z.left>1)s.queue.unshift({kind:z.kind,p:z.p,base:z.base,bonus,left:z.left-1,...(z.optionValues?{optionValues:z.optionValues.slice(1)}:{})});else if(z.kind==='minervaFan')s.queue.unshift({kind:'normal',p:z.p,n:z.base+bonus});process(s);return s;}
 if(z.kind==='minervaCounter'){if(a.value==='skip'){s.pending=null;s.players[1-z.p].ready=s.players[1-z.p].team.map(()=>true);log(s,'声援：全員回復');process(s);return s;}const selected=[...(z.selected||[]),a.value];if(selected.length<eventData(s.players[z.p],'minerva').cost[1]){choice(s,'minervaCounter',z.p,['skip',...counterOptions(s.players[z.p],selected)],'幕切れの勅命：支払うメモリー（残り'+(5-selected.length)+'枚）',{selected});return s;}if(!paymentOK(s.players[z.p],'minerva',selected))throw Error('本人2枚を含む5枚を選んでください');s.pending=null;spendEvent(s,z.p,'minerva',selected);awardChips(s,z.p,4);resetEvent(s,z.p,'minerva');if(hasLeader(s.players[z.p],'hakka'))s.queue.push({kind:'hakkaReady',p:z.p});log(s,'幕切れの勅命：相手の全員回復を無効、声援＋4');process(s);return s;}
 if(z.kind==='familyEnd'){
  s.pending=null;
  if(a.value!=='skip'){
   const targets=familyOptions(s,z.p).targets.map(f=>f.uid);
   choice(s,'familyTarget',z.p,['skip',...targets],a.value==='place'?'時音：家族チップを置く観客を選択':'時音：家族チップの移動先を選択',{atEnd:true,from:a.value==='place'?null:a.value});
   return s;
  }
  s.queue.push({kind:'familyAdvance',p:z.p});
  process(s);
  return s;
 }
 if(z.kind==='familyTarget'){
  const {marked,targets,canPlace}=familyOptions(s,z.p);
  if(a.value!=='skip'){
   const target=targets.find(f=>f.uid===a.value),from=marked.find(f=>f.uid===z.from);
   if(!target||(z.from?!from:!canPlace))throw Error('家族チップの対象を確認してください');
   if(from)delete from.family;
   target.family=true;
   log(s,'時音：'+FAN[target.type].name+'に家族チップを'+(from?'移動':'配置'));
  }
  s.pending=null;
  if(z.atEnd)s.queue.push({kind:'familyAdvance',p:z.p});
  process(s);
  return s;
 }
 if(z.kind==='madokaQuiz'){s.pending=null;resolveMadokaQuiz(s,z,a.value);process(s);return s;}
 if(z.kind==='urumiVol'){s.pending=null;const p=s.players[z.p];if(a.value==='use'){voltage(p,-10);stimulus(p,z.n*0.5);}process(s);return s;}
 if(z.kind==='yuuBorrow'){const p=s.players[z.p];if(a.value==='use'&&(p.songSeal||s.active!==z.p))throw Error('この追加効果は使用できません');s.pending=null;let n=z.n;if(a.value==='use'){reserveBorrow(p,20);n++;log(s,'釉：獲得観客＋1人、次の開始時VOL－20％');}if(n>0)s.queue.unshift({kind:'normal',p:z.p,n});process(s);return s;}
 if(z.kind==='urumiFan'){s.pending=null;const p=s.players[z.p];let n=z.n;if(a.value==='use'){n+=Math.floor(p.stimulus||0);p.stimulus=0;}s.queue.unshift({kind:'normal',p:z.p,n});process(s);return s;}
 if(z.kind==='nitroMod'){if(!['skip','use'].includes(a.value))throw Error('改造できません');s.pending=null;s.queue.unshift({kind:'nitroMod',p:z.p,left:z.left||1});process(s);return s;}
 if(z.kind==='modEncore'){s.pending=null;cardReady(s,z.p,[Number(a.value)]);process(s);return s;}
 if(z.kind==='kagamiDiscard'){const p=s.players[z.p],at=p.hand.findIndex(c=>c.uid===a.value&&discardable(c));if(at<0)throw Error('楽曲を選んでください');s.pending=null;p.discard.push(p.hand.splice(at,1)[0]);process(s);return s;}
 if(z.kind==='chrisSave'){s.pending=null;delete s.ending;if(a.value==='use'){const p=s.players[z.p];if(p.chips<2)throw Error('声援が足りません');p.chips-=2;p.wealth=(p.wealth||0)+1;draw(s,z.p);log(s,'クリス：声援2枚を支払い、愛情チップ＋1、1枚ドロー');}if(z.continueEnd){s.ending=true;process(s);return s;}return dispatch(s,{type:'end',ticket:z.ticket,skipEndSkill:z.skipEndSkill,chrisDone:true});}
 if(z.kind==='kanaDrift'||z.kind==='kanaDriftOption')return chooseDrift(s,z,a.value);
 if(z.kind==='mitsuhaStart'&&a.value==='swap'&&!canMitsuhaSwap(s,z.p))throw Error('先頭と山札を交換できません');
 if(z.kind==='kanaMemory'&&a.value!=='done'&&!s.players[z.p].memory.some(c=>c.uid===a.value&&c.owner==='kana'&&!c.special))throw Error('河奈のメモリーを選んでください');
 if(z.kind==='emiConvert'&&a.value!=='skip'&&s.players[z.p].chips<2)throw Error('声援チップが足りません');
 if(z.kind==='mimizukuEnd'&&a.value==='use'&&(!hasLeader(s.players[z.p],'mimizuku')||s.players[z.p].chips<1||!s.players[1-z.p].hand.some(discardable)))throw Error('声援チップ1枚と相手の楽曲手札が必要です');
 if(z.kind==='recover'&&a.value!=='skip'&&(s.players[z.p].chips<1||!s.players[z.p].discard.some(c=>c.uid===a.value)))throw Error('回収には声援チップ1枚と捨て札の楽曲が必要です');
 if((z.kind==='misaStart'||z.kind==='misaPurple')&&a.value!=='skip'&&s.players[z.p].chips<(z.kind==='misaStart'?1:(z.cost??2)))throw Error('声援チップが足りません');
 if(z.kind==='endDrinks'&&a.value!=='skip'&&!drinkItems(s.players[z.p]).some(c=>c.uid===a.value))throw Error('ドリンクがありません');
 if(z.kind==='miyabiDebuff'&&a.value==='use'&&s.players[z.p].chips<1)throw Error('声援チップが足りません');
 if(z.kind==='chieReset'&&a.value==='use'&&(!hasLeader(s.players[z.p],'chie')||s.players[z.p].chieResetUsed||s.players[z.p].chips<2))throw Error('未使用の再使用権と声援2枚が必要です');
 if(z.kind==='truthMemory'&&a.value!=='done'&&!s.players[z.p].hand.some(c=>c.uid===a.value&&memoryable(c)))throw Error('メモリーに置ける楽曲を選んでください');
 if(z.kind==='originDiscard'&&!s.players[z.p].hand.some(c=>c.uid===a.value&&discardable(c)))throw Error('捨てられる楽曲を選んでください');
 if(z.kind==='thunderPick'&&!thunderTargets(s,z.p).some(f=>f.uid===a.value))throw Error('移動できる相手の観客を選んでください');
 if(z.kind==='rakugakiSong'&&!s.players[z.p].hand.some(c=>c.uid===a.value&&!['painted','curtain','future'].includes(c.special)))throw Error('使用できる楽曲を選んでください');
 if(z.kind==='rakugakiExtra'&&a.value==='use'){const p=s.players[z.p],c=p.hand.find(c=>c.uid===z.card),opt=c&&!p.songSeal&&driftOption(s,z.p,c,'fan');if(!opt||opt.flag!==z.flag)throw Error('追加効果を使用できません');}
 s.pending=null;
 if(z.kind==='truthMemory'&&a.value!=='done'){const p=s.players[z.p],at=p.hand.findIndex(c=>c.uid===a.value);p.memory.push(p.hand.splice(at,1)[0]);s.queue.unshift({kind:'truthMemory',p:z.p,left:z.left-1});log(s,'貴方の嘘/私の本音：楽曲を1枚メモリーに置いた');}
 if(z.kind==='originDiscard'){const p=s.players[z.p],selected=[...z.selected,a.value];if(selected.length<z.count){choice(s,'originDiscard',z.p,z.options.filter(id=>id!==a.value),'I Am Your Origin：捨てる楽曲をあと'+(z.count-selected.length)+'枚選択',{count:z.count,selected});}else{const cards=p.hand.filter(c=>selected.includes(c.uid));p.hand=p.hand.filter(c=>!selected.includes(c.uid));p.discard.push(...cards);log(s,'I Am Your Origin：相手の選択で楽曲'+cards.length+'枚を捨てた');}}
 if(z.kind==='thunderPick'){const q=s.players[1-z.p],at=q.fans.findIndex(f=>f.uid===a.value),f=q.fans[at];if(!teddyProtect(s,1-z.p,f)){q.fans.splice(at,1);f.lock=null;delete f.family;delete f.luck;s.players[z.p].fans.push(f);log(s,'双雷惡華：'+FAN[f.type].name+'を獲得扱いにせず移動した');}}
 if(z.kind==='rakugakiSong'){const p=s.players[z.p],c=p.hand.find(c=>c.uid===a.value),opt=!p.songSeal&&driftOption(s,z.p,c,'fan');if(opt){choice(s,'rakugakiExtra',z.p,['skip','use'],'ラクガキ：'+opt.text,{card:c.uid,flag:opt.flag,optionText:opt.text});return s;}return useDuetSong(s,z.p,c.uid,{});}
 if(z.kind==='rakugakiExtra'){const flags={};if(a.value==='use'){flags[z.flag]=true;if(z.flag==='debuff')s.players[z.p].chips--;}return useDuetSong(s,z.p,z.card,flags);}
 if(z.kind==='startOrder'||z.kind==='endOrder'){s.queue.unshift({kind:z.kind==='startOrder'?'startEffect':'endEffect',p:z.p,id:a.value},{kind:z.kind,p:z.p,effects:z.effects.filter(id=>id!==a.value)});process(s);return s;}
 if(z.kind==='ayameEnd'&&a.value==='use'){const p=s.players[z.p];if(p.chips<2)throw Error('声援チップが足りません');p.chips-=2;ticket(s,p);}
 if(z.kind==='request'){const p=s.players[z.p];if(a.value!=='skip'){const at=p.deck.findIndex(c=>c.uid===a.value);if(at<0||at>=4)throw Error('確認した楽曲を選んでください');p.hand.push(p.deck.splice(at,1)[0]);}shuffle(s,p.deck);log(s,'リクエスト募集：'+(a.value==='skip'?'手札に加えず':'1枚を手札に加えて')+'山札をシャッフル');}

 if(z.kind==='ririPass'){const list=z.cards;if(a.value==='pass'){const at=list.findIndex(f=>f.type==='trouble'),f=list.splice(at,1)[0];fanChips(s,z.p,1);gain(s,z.p,list,z.effects,true);gain(s,1-z.p,[f],z.effects,true);log(s,'梨里：厄介なファンを相手へ渡し、ファンチップ＋1');}else gain(s,z.p,list,z.effects,true);}
 if(z.kind==='kokoneSet'){const p=s.players[z.p];if(a.value!=='skip'){const at=p.hand.findIndex(c=>c.uid===a.value);p.rehearsal=p.hand.splice(at,1)[0];log(s,'リハーサルに'+song(p.rehearsal).name+'を置いた');}if(z.continueEnd)process(s);else endDrinks(s,!!z.skipEndSkill);return s;}
 if(z.kind==='kokoneUse'&&a.value==='skip'){log(s,'リハーサル：使用せず楽曲を残した');process(s);return s;}
 if(z.kind==='kokoneUse'){const p=s.players[z.p],c=p.rehearsal,aa=a.value.split(',').map(Number);if(!c||p.vol<requiredVoltage(p,c)||!rehearsalActors(p,c).some(x=>x.join(',')===a.value))throw Error('リハーサルを使用できません');const opt=!p.songSeal&&driftOption(s,z.p,c,'fan');if(opt){choice(s,'kokoneExtra',z.p,['skip','use'],'リハーサル：'+opt.text,{actors:aa,flag:opt.flag,optionText:opt.text});return s;}return useRehearsal(s,z.p,aa,{});}
 if(z.kind==='kokoneExtra'){const p=s.players[z.p],c=p.rehearsal,opt=c&&!p.songSeal&&driftOption(s,z.p,c,'fan');if(a.value==='use'&&(!opt||opt.flag!==z.flag))throw Error('追加効果を使用できません');const flags={};if(a.value==='use'){flags[z.flag]=true;if(z.flag==='debuff')p.chips--;}return useRehearsal(s,z.p,z.actors,flags);}
 if(z.kind==='kokoneEventSet'){const p=s.players[z.p],at=p.hand.findIndex(c=>c.uid===a.value&&!['painted','curtain','future'].includes(c.special));if(at<0||p.rehearsal)throw Error('リハーサルに置く楽曲を選んでください');p.rehearsal=p.hand.splice(at,1)[0];s.queue.unshift({kind:'kokoneEcho',p:z.p,times:1});}
 if(z.kind==='miyabiDebuff'&&a.value==='use'){s.players[z.p].chips-=1;lowerVoltage(s,1-z.p,20);}
 if(z.kind==='chieReset'&&a.value==='use'){const p=s.players[z.p],e=p.events.find(e=>e.id===z.eventId);p.chips-=2;p.chieResetUsed=true;e.used=false;e.lastTurn=null;log(s,'千詠：'+EVENTS[e.id].event+'を声援2枚で再使用可能にした（メモリーの支払いは別途必要）');}
 if(z.kind==='chiePayment'){const paid=[...(z.selected||[]),a.value],p=s.players[z.p];if(paid.length<EVENTS.chie.cost[1]){choice(s,'chiePayment',z.p,z.options.filter(x=>x!==a.value),'終わりをほどく：本人3枚分を支払う（残り'+(EVENTS.chie.cost[1]-paid.length)+'枚）',{selected:paid,count:EVENTS.chie.cost[1],...(z.exVictory?{exVictory:z.exVictory}:{})});return s;}spendEvent(s,z.p,'chie',paid);if(z.exVictory)log(s,'千詠：EX勝利を防いだ（特殊勝利カードは消費済み）');resetEvent(s,z.p,'chie');adversity(s,z.p);process(s);return s;}
 if(z.kind==='misaStart'&&a.value!=='skip'){s.players[z.p].chips--;addDrink(s,s.players[z.p],a.value);}
 if(z.kind==='misaPurple'&&a.value==='use'){s.players[z.p].chips-=z.cost??2;addDrink(s,s.players[z.p],'drinkPurple');}
 if(z.kind==='endDrinks'){if(a.value==='skip'){next(s);return s;}const p=s.players[z.p],at=p.items.findIndex(c=>c.uid===a.value),c=p.items.splice(at,1)[0],d=DRINKS[c.item];log(s,d.name+'を1つ使用');if(d.vol)voltage(p,d.vol);if(d.fan){const n=d.fan+(p.buff||0)+(p.cardBuff||0);p.buff=0;s.queue.push({kind:'normal',p:z.p,n});}s.queue.push({kind:'endDrinks',p:z.p});process(s);return s;}
 if(z.kind==='mitsuhaStart'&&a.value==='swap'){const old=s.row[0],top=s.audience[0];old.lock=null;top.lock=null;s.row[0]=top;s.audience[0]=deckFan(old);if(s.deckMuteTurn===s.turn)top.muted=true;seatEffect(s,top);log(s,'三葉：観客席の先頭と山札の一番上を交換');}
 if(z.kind==='kanaMemory'&&a.value!=='done'){const p=s.players[z.p],at=p.memory.findIndex(c=>c.uid===a.value);p.discard.push(p.memory.splice(at,1)[0]);eventPoints(s,z.p,1);log(s,'河奈：メモリー1枚を捨て、このターン＋1ポイント');s.queue.unshift({kind:'kanaMemory',p:z.p});}
 if(z.kind==='mimizukuEnd'){if(a.value==='use'){s.players[z.p].chips--;log(s,'ミミズク：ターン終了時、声援チップ1枚を支払った');choice(s,'mimizukuDiscard',1-z.p,s.players[1-z.p].hand.filter(discardable).map(c=>c.uid),'ミミズク：自分の手札から捨てる楽曲を1枚選択',{endTurn:true,continueEnd:!!z.continueEnd});}else if(z.continueEnd)process(s);else endDrinks(s);return s;}
 if(z.kind==='mimizukuDiscard'){const p=s.players[z.p],at=p.hand.findIndex(c=>c.uid===a.value),c=p.hand.splice(at,1)[0];p.discard.push(c);log(s,'ミミズク：'+song(c).name+'を相手の選択で捨て札にした');if(z.endTurn){process(s);if(s.winner===null&&!z.continueEnd)endDrinks(s);return s;}}
 if(z.kind==='mimizukuReveal'){const p=s.players[z.p],ids=new Set(z.cards.map(f=>f.uid)),chosen=s.audience.filter(f=>ids.has(f.uid)&&fanPoints(p,f)===1);gain(s,z.p,chosen,false);shuffle(s,s.audience);log(s,'ざこどもちゃれんじ！：'+acquisitionCount(p,chosen.length)+'枚を観客効果なしで獲得し、残りの観客山札をシャッフル');}
 if(z.kind==='moeReady'){const p=s.players[z.p],j=Number(a.value);cardReady(s,z.p,[j]);log(s,'萌：'+CHAR[p.team[j]].short+'を未行動にした');if(p.service<serviceLimit(p))service(s,z.p,j);}
 if(z.kind==='akinaDraw'){const p=s.players[z.p],at=p.deck.findIndex(c=>c.uid===a.value);p.hand.push(p.deck.splice(at,1)[0]);shuffle(s,p.deck);log(s,'秋奈：山札の上から1枚選んでドローし、残りの山札をシャッフルした');}
 if(z.kind==='akinaReturn'){const p=s.players[z.p],at=p.memory.findIndex(c=>c.uid===z.card);if(at<0)throw Error('使用した楽曲がメモリーにありません');if(a.value==='return'){p.hand.push(p.memory.splice(at,1)[0]);log(s,'秋奈：使用した楽曲をメモリーから手札へ戻した');}else{awardChips(s,z.p,1);log(s,'秋奈：使用した楽曲をメモリーに残し、声援＋1');}}
 if(z.kind==='emiConvert'&&a.value!=='skip'){s.players[z.p].chips-=2;exchangeFan(s,z.p,a.value,'believer');log(s,'恵美：声援チップ2枚を支払った');}
 if(z.kind==='emiBottom'&&a.value!=='skip'){const f=s.row.find(f=>f.uid===a.value);moveOut(s,f);s.audience.push(deckFan(f));log(s,'恵美：'+FAN[f.type].name+'を観客山札の下へ戻した');fill(s);}
 if(z.kind==='ayaReady'&&a.value!=='skip'){const p=s.players[z.p];if(p.vol<z.cost)throw Error('追加のVOLが足りません');selfLower(s,z.p,z.cost);cardReady(s,z.p,z.all?p.team.flatMap((id,j)=>id!=='aya'?[j]:[]):[Number(a.value)]);log(s,'彩：VOL－'+z.cost+'％、仲間'+(z.all?'全員':'1人')+'を未行動にした');}
 if(z.kind==='hikariOffer'&&a.value==='accept'){const p=s.players[z.p];choice(s,'hikariDiscard',z.p,p.hand.filter(discardable).map(c=>c.uid),'光：捨てる手札を'+z.count+'枚選択',{count:z.count,draw:z.draw??z.count+1,selected:[]});}
 if(z.kind==='hikariDiscard'){const p=s.players[z.p],selected=[...(z.selected||[]),a.value];if(selected.length<z.count){choice(s,'hikariDiscard',z.p,z.options.filter(x=>x!==a.value),'光：捨てる手札をあと'+(z.count-selected.length)+'枚選択',{count:z.count,draw:z.draw??z.count+1,selected});}else{const cards=p.hand.filter(c=>selected.includes(c.uid));p.hand=p.hand.filter(c=>!selected.includes(c.uid));p.discard.push(...cards);draw(s,z.p,z.draw??z.count+1);log(s,'光：手札'+z.count+'枚を捨て、'+(z.draw??z.count+1)+'枚ドロー');}}
 if(z.kind==='recover'&&a.value!=='skip'){const p=s.players[z.p],at=p.discard.findIndex(c=>c.uid===a.value);p.chips--;p.hand.push(p.discard.splice(at,1)[0]);log(s,'春：声援チップ1枚を支払い、捨て札の楽曲を手札に戻した');}
 if(z.kind==='hakkaReady'&&a.value!=='skip')cardReady(s,z.p,[Number(a.value)]);
 if(z.kind==='mutePick'&&a.value!=='skip'){const f=s.row.find(f=>f.uid===a.value);if(f){f.muted=true;log(s,FAN[f.type].name+'の効果をターン終了まで無効');s.queue.unshift({kind:'mutePick',p:z.p,left:z.left-1,selected:[...z.selected,a.value]});}}
 if(z.kind==='shio'){if(a.value==='chip')gainChips(s,z.p,'chips',1,z.batch);else voltage(s.players[z.p],z.amount??10);}
 if(z.kind==='trouble'||z.kind==='machiRemove')removeFan(s,z.p,a.value,z.kind==='machiRemove'?1-z.p:z.p);
 if(z.kind==='raiPick'){const selected=[...(z.selected||[]),a.value],count=z.count||1;if(selected.length<count){choice(s,'raiPick',z.p,z.options.filter(id=>id!==a.value),(z.title||'雷')+'：獲得する観客をあと'+(count-selected.length)+'枚選択',{count,selected,...(z.rowOnly?{rowOnly:true,title:z.title}:{})});}else{const fs=(z.rowOnly?s.row:[...s.row,...s.audience.slice(0,2)]).filter(f=>selected.includes(f.uid));gain(s,z.p,fs,true,true);}}
 process(s);return s;
 }
 if(s.pending)throw Error('先に効果を選択してください');
 const i=s.active,p=s.players[i];
 if(s.ending)throw Error('ターン終了処理中です');
 if(a.type==='end'){if(a.skipEndSkill)p.suppressForecastTurn=s.turn;if(!a.skipEndSkill&&leaders(p).length===1&&hasLeader(p,'chris')&&p.chips>=2&&!a.chrisDone){s.ending=true;choice(s,'chrisSave',i,['skip','use'],'積もる雪、白い夜：声援2枚を支払い、愛情チップ1枚と1枚ドローを得ますか？',{ticket:a.ticket,skipEndSkill:a.skipEndSkill});return s;}if(leaders(p).length>1){beginMultiEnd(s,i,!!a.skipEndSkill);return s;}if(!a.skipEndSkill&&hasLeader(p,'kokone')&&!p.rehearsal&&p.hand.some(c=>c.n>=2&&!c.special)){s.ending=true;choice(s,'kokoneSet',i,['skip',...p.hand.filter(c=>c.n>=2&&!c.special).map(c=>c.uid)],'リハーサルに置く楽曲を選択（任意）',{skipEndSkill:!!a.skipEndSkill});return s;}if(!a.skipEndSkill&&hasLeader(p,'mimizuku')&&p.chips>=1&&s.players[1-i].hand.some(discardable)){choice(s,'mimizukuEnd',i,['skip','use'],'任務を遂行します！：ターン終了時に声援1枚で手札を捨てさせますか？');return s;}if(a.ticket){if(!hasLeader(p,'ayame')||p.chips<2)throw Error('あやめの終了時能力を使用できません');p.chips-=2;ticket(s,p);}endDrinks(s,!!a.skipEndSkill);return s;}
 if(a.type==='buy'){if(!Object.hasOwn(SHOP,a.item)||cashCount(p)<2)throw Error('現金2個と交換先が必要です');let left=2;p.items=items(p).filter(c=>c.item==='cash'&&left>0?(left--,false):true);log(s,'買い物：現金2個で'+SHOP[a.item].name);if(a.item==='support'){s.queue.push(...chipEvents(s,i,2));}else if(a.item==='fanChip')fanChips(s,i,1);else if(a.item==='meat')meat(s,p);else if(a.item==='teddy')teddy(s,p);else addDrink(s,p,'drinkRed');process(s);return s;}
 if(a.type==='ticket'){useTicket(s,i,a.id);return s;}
 if(a.type==='leaderSkill'){
 if(!hasLeader(p,'hikari')||p.hikariSkillUsed)throw Error('光のリーダースキルはゲーム中1度だけです');
 if(p.vol<100)throw Error('光のリーダースキルにはVOL100％以上が必要です');
 const paid=a.discard||[];if(paid.length!==3||new Set(paid).size!==3||paid.some(x=>!p.hand.some(c=>c.uid===x&&discardable(c))))throw Error('捨てる手札を異なる3枚選んでください');
 const cards=p.hand.filter(c=>paid.includes(c.uid));p.hand=p.hand.filter(c=>!paid.includes(c.uid));p.discard.push(...cards);p.hikariSkillUsed=true;awardChips(s,i,6);log(s,'光：怖いからこそ、全速力！ 手札3枚を捨て、声援チップ＋6');process(s);return s;
 }
 if(a.type==='service'){service(s,i,a.actor);process(s);return s;
 }
 if(a.type==='wealth')throw Error('愛情チップを取り崩せるのは専用イベントのみです');
 if(a.type==='support'){
 if(supportSealed(s,i))throw Error('このターン、声援効果は封印されています');
 const cost={draw:2,refresh:refreshCost(p),lock:lockCost(s,i),hold:3,family:3,luck:luckCost(s,i)}[a.effect],free=a.free===true;
 if(free&&!supportFree(p,a.effect))throw Error('無料で使用できる声援効果がありません');
 if(cost===undefined||!free&&p.chips<cost)throw Error('声援チップが足りません');
 if(a.effect==='refresh'&&p.ready.every(Boolean))throw Error('全員が未行動です');
 if(a.effect==='draw'&&!p.deck.length)throw Error('山札にカードがありません');
 if(a.effect==='lock'&&(!hasLeader(p,'rai')&&!hasLeader(p,'dragon')||s.row.some(f=>f.lock===i)||!s.row.some(f=>f.uid===a.target&&f.lock===null)))throw Error('独占チップを置けません');
 if(a.effect==='hold'&&(!hasLeader(p,'moe')||!moeTargets(s,i).includes(a.target)))throw Error('相手の行動済みで、まだ行動封じがないアイドルを選んでください');
 if(a.effect==='luck'){const o=luckOptions(s,i);if(!luckOK(s,i)||!o.targets.some(f=>f.uid===a.target)||(a.from?!o.marked.some(f=>f.uid===a.from):!o.canPlace))throw Error('幸運チップの回数・配置先・移動元を確認してください');}
 if(a.effect==='family'){const o=familyOptions(s,i);if(!familySupportOK(s,i)||!o.targets.some(f=>f.uid===a.target)||(a.from?!o.marked.some(f=>f.uid===a.from):!o.canPlace))throw Error('家族チップの使用回数・対象・移動元を確認してください');}
 if(free)p.moeFreeSupport--;else p.chips-=cost;chipEffect(s,i);
 if(a.effect==='draw')draw(s,i,1,true);
 if(a.effect==='hold'){const q=s.players[1-i];q.moeHeld=[...(q.moeHeld||[]),a.target];log(s,CHAR[a.target].short+'は次のターン開始時に未行動に戻らない');}
 if(a.effect==='refresh'){const j=1-i,q=s.players[j];const old=s.pending;s.pending={kind:'minervaCounter',p:j};const usable=eventOK(s,j,'minerva');s.pending=old;if(usable){choice(s,'minervaCounter',j,['skip',...counterOptions(q)],'幕切れの勅命：相手の全員回復を無効にしますか？ 本人2枚を含む5枚を選択',{selected:[]});return s;}p.ready=p.team.map(()=>true);}
 if(a.effect==='lock')s.row.find(f=>f.uid===a.target).lock=i;
 if(a.effect==='luck'){if(a.from)delete s.players[1-i].fans.find(f=>f.uid===a.from).luck;s.players[1-i].fans.find(f=>f.uid===a.target).luck=true;p.luckTurn=s.turn;}
 if(a.effect==='family'){const q=s.players[1-i];if(a.from)delete q.fans.find(f=>f.uid===a.from).family;q.fans.find(f=>f.uid===a.target).family=true;p.familySupportTurn=s.turn;log(s,'時音：家族チップを'+(a.from?'移動':'配置'));}
 log(s,'声援チップ効果：'+({draw:'1枚ドロー',refresh:'全員を未行動に',lock:'独占チップを配置',hold:'相手の行動封じ',luck:'幸運チップを配置・移動',family:'家族チップを配置・移動'}[a.effect])+(free?'（無料・残り'+p.moeFreeSupport+'回）':''));process(s);return s;
 }
 if(a.type==='future'){if(!futureOK(s,i,a.card))throw Error('未来には未行動のアゲハと、相手以上のポイントが必要です');const c=p.hand.find(c=>c.uid===a.card);p.ready[p.team.indexOf(c.owner)]=false;p.hand=p.hand.filter(x=>x.uid!==c.uid);(s.exiledCards??=[]).push(c);specialVictory(s,i,'future');log(s,s.winner===i?'未来：予告4回連続成功による特殊勝利':'未来：千詠の敗北回避を処理');return s;}
 if(a.type==='curtain'){if(!curtainOK(s,i,a.card))throw Error('終演は代表作の完成と自分の手番が必要です');const c=p.hand.find(c=>c.uid===a.card);p.hand=p.hand.filter(x=>x.uid!==c.uid);(s.exiledCards??=[]).push(c);specialVictory(s,i,'curtain');log(s,s.winner===i?'終演：'+CHAR[p.star].name+'が主役の舞台を完成し、特殊勝利！':'終演：千詠の敗北回避を処理');return s;}
 if(a.type==='play'){
 const at=p.hand.findIndex(c=>c.uid===a.card);if(at<0)throw Error('カードがありません');
 const c=p.hand[at],d=song(c),actors=a.actors||[],effects=!p.songSeal;
 validateSongChoices(p,c,a.mode,a.choices);
 if(a.modify&&!canModify(c,a.mode))throw Error('このモードでは改造できません');if(!effects&&(a.boost||a.pick||a.debuff||a.modify||a.borrow))throw Error('楽曲の追加効果は封印されています');
 if(!playOK(s,i,c,actors,a.mode))throw Error('必要人数と指定メンバーを選んでください');
 if(a.mode==='fan'&&p.vol<requiredVoltage(p,c))throw Error('必要ボルテージが足りません');
 if(a.borrow&&!(effects&&c.owner==='yuu'&&a.mode==='fan'))throw Error('この楽曲・モードでは獲得観客を増やせません');
 if(a.boost&&!(a.mode==='fan'&&c.owner==='natsume'&&c.n<3))throw Error('追加支払いができません');
 if(a.pick&&!(a.mode==='fan'&&c.owner==='rai'))throw Error('選択獲得ができません');
 if(a.pick&&c.n===1&&p.chips<1)throw Error('声援チップが足りません');
 if(a.debuff&&!canMiyabiDebuff(c,a.mode))throw Error('この楽曲・モードでは追加効果を使えません');
 if(a.debuff&&p.chips<1)throw Error('声援チップが足りません');
 if(a.debuff)p.chips-=1;
 if(c.n===3&&!['painted','curtain','future'].includes(c.special))p.soloSpot=false;p.hand.splice(at,1);placeUsedSong(s,i,c);p.songsPlayed=(p.songsPlayed||0)+1;actors.forEach(j=>p.ready[j]=false);log(s,(i?'CPU':'あなた')+'「'+d.name+'」'+(a.mode==='vol'?' vol＋'+d.vol+'％':' fan'));
 return prepareSong(s,i,c,a);
 }
 if(a.type==='event'){
 const id=a.id,d=eventData(p,id);if(!d||!eventOK(s,i,id))throw Error('イベントの使用条件を満たしていません');
 const paid=a.memory||[];
 if(!paymentOK(p,id,paid))throw Error('メモリーの支払い条件を確認してください');
 if(id==='mizuchi'&&!p.team.includes(a.target))throw Error('自分のメンバーを選んでください');
 if(id==='chitose'&&(!s.players[1-i].team.includes(a.target)||hasLeader(s.players[1-i],a.target)||s.players[1-i].startLocked?.includes(a.target)))throw Error('相手のリーダー以外で、まだ開始時回復を封じていないアイドルを選んでください');
 if(id==='kayo'&&(!(a.discard?.length>=1&&a.discard.length<=3)||(a.discard||[]).some(x=>!p.hand.some(c=>c.uid===x&&discardable(c)))||new Set(a.discard||[]).size!==(a.discard||[]).length))throw Error('捨てる手札を確認してください');
 if(id==='emi'&&(!s.players[1-i].fans.some(f=>f.uid===a.target&&fanPoints(s.players[1-i],f)===1)||fansProtected(s,1-i,i)))throw Error('相手の1ポイントの観客を選んでください');
 if(id==='hana'&&(!Number.isInteger(a.actor)||p.ready[a.actor]!==false))throw Error('行動済みのアイドルを選んでください');
 if(id==='machi'&&((a.targets||[]).some(x=>!unlocked(s,i).some(f=>f.uid===x))||new Set(a.targets||[]).size!==(a.targets||[]).length))throw Error('戻す観客を確認してください');
 if(id==='rai'&&(!s.row.some(f=>f.uid===a.target&&(f.lock===null||f.lock===i))||!s.audience.some(f=>f.type==='core')))throw Error('交換できるコアファンまたは観客がありません');
 if(id==='switch'&&leaders(p).length<2&&(!p.team.includes(a.leader)||a.leader===p.leader))throw Error('別のリーダーを選んでください');
 if(id==='akina'&&((a.targets||[]).some(x=>!p.hand.some(c=>c.uid===x&&memoryable(c)))||new Set(a.targets||[]).size!==(a.targets||[]).length))throw Error('メモリーに置く手札を確認してください');
 if(id==='wit'&&!p.hand.some(c=>c.uid===a.hand&&memoryable(c)))throw Error('手札を1枚選んでください');
 if(id==='duo'&&(leaders(p).length>=2||!p.team.includes(a.target)||hasLeader(p,a.target)))throw Error('追加する非リーダーを選んでください');
 if(id==='lastOrder'&&(![3,6,9].includes(a.amount)||p.chips<a.amount))throw Error('声援チップを3・6・9枚から選んでください');
 const ayaCount=ayaEventCount(p),whiteTrigger=hasLeader(p,'hakka');const spending=p.memory.filter(c=>paid.includes(c.uid));p.items=items(p).filter(c=>!paid.includes(c.uid));p.memory=p.memory.filter(c=>!paid.includes(c.uid));p.discard.push(...spending);p.events.find(e=>e.id===id).used=!d.repeat;p.events.find(e=>e.id===id).lastTurn=s.turn;log(s,(i?'CPU':'あなた')+' EVENT「'+d.event+'」');
 if(id==='kagami'){s.players[1-i].kagamiChipSealUntil=true;log(s,'第二独房：次の相手ターン終了まで声援・ファンチップ獲得を封印');}if(id==='nitro'){draw(s,i,2);s.queue.push({kind:'nitroMod',p:i,free:true,left:2});}if(id==='kazuna')p.goalEvent=true;if(id==='mio'){p.experience=Math.min(8,(p.experience||0)+4);cardReady(s,i,p.team.flatMap((id,j)=>id==='mio'?[j]:[]));log(s,'澪イベント：経験＋4、澪を未行動にした');}if(id==='yuu')p.tomorrowEvent=true;if(id==='chris'){const n=p.wealth||0;p.wealth=0;awardChips(s,i,n);fanChips(s,i,Math.floor(n/2));log(s,'クリスイベント：愛情チップ'+n+'枚を声援へ、ファンチップ＋'+Math.floor(n/2));}
 if(id==='kayo'){const cards=p.hand.filter(c=>(a.discard||[]).includes(c.uid));p.hand=p.hand.filter(c=>!(a.discard||[]).includes(c.uid));p.discard.push(...cards);s.queue.push({kind:'normal',p:i,n:Math.min(3,cards.length+p.buff+(p.cardBuff||0))});p.buff=0;}
 if(id==='machi'){const targets=s.row.filter(f=>(a.targets||[]).includes(f.uid));for(const f of targets)moveOut(s,f);s.audience.push(...shuffle(s,targets.map(deckFan)));fill(s);}
 if(id==='redo'){const cards=unlocked(s,i);for(const f of cards)moveOut(s,f);s.audience.push(...cards.map(deckFan));shuffle(s,s.audience);fill(s);}
 if(id==='switch'){if(leaders(p).length>=2)log(s,'センタースイッチ：リーダーが2人以上のため失敗');else changeLeader(s,i,a.leader);}
 if(id==='trouble'){for(const [who,n] of [[i,1],[1-i,2]]){if(fansProtected(s,who,i))continue;for(let j=0;j<n&&s.players[who].fans.length;j++){const list=s.players[who].fans;removeFan(s,who,list[Math.floor(rng(s)*list.length)].uid,i);}}}
 if(id==='mimizuku')s.queue.push({kind:'mimizukuReveal',p:i});
 if(id==='fukurou'){const q=s.players[1-i],n=Math.min(6,q.chips);q.chips-=n;awardChips(s,i,n);log(s,'摘出カーテンコール：声援チップ'+n+'枚を奪った');}
 if(id==='ayame')ticket(s,p,5);
 if(id==='threeYokai'){cardReady(s,i,p.team.map((_,j)=>j));s.queue.push({kind:'prism',p:i,op:'trioRecover',owners:TRIOS.threeYokai.members});}
 if(id==='primaryJustice'){const q=s.players[1-i];q.chips=Math.max(0,q.chips-3);q.fanChips=Math.max(0,q.fanChips-2);p.collabMuteTurn=s.turn;s.queue.push({kind:'prism',p:i,op:'trioModify',left:2});}
 if(id==='allOurKids')s.queue.push({kind:'madokaQuiz',p:i,event:true,trio:true},{kind:'prism',p:i,op:'trioFamily'});
 if(id==='tenpuMikan'){p.experience=Math.min(8,(p.experience||0)+4);cardReady(s,i,DUETS.tenpuMikan.members.map(id=>p.team.indexOf(id)));draw(s,i);}
 if(id==='breakCage'){draw(s,i,4);s.queue.push({kind:'prism',p:i,op:'breakDiscard',left:2},{kind:'prism',p:i,op:'collabReady',members:DUETS.breakCage.members});}
 if(id==='royalFlush')s.queue.push({kind:'raiPick',p:i,count:1,exact:true,title:'ROYAL FLUSH'},{kind:'prism',p:i,op:'collabTicket'});
 if(id==='lastCall'){voltage(p,60);addDrink(s,p,'drinkPurple');addDrink(s,p,'drinkPurple');}
 if(id==='sleeplessCity')s.queue.push({kind:'prism',p:i,op:'sleeplessPick'});
 if(id==='wovenBond'){cash(s,p,4);s.queue.push({kind:'prism',p:i,op:'wovenMemory',left:2});}
 if(id==='ovation'){completeGoal(s,i);cardReady(s,i,DUETS.ovation.members.map(id=>p.team.indexOf(id)));}
 if(id==='borrowedWarmth'){p.wealth=(p.wealth||0)+2;draw(s,i,2);reserveBorrow(p,10);log(s,'ぬくもり、まえがり。：愛情＋2、次の開始時VOL－10％を予約');}
 if(id==='commandApplause'){giveChips(s,i,1-i,2);cardReady(s,i,p.team.map((_,j)=>j));draw(s,i,2);}
 if(id==='tempest')s.queue.push({kind:'raiPick',p:i,count:2,exact:true,title:'TEMPEST'},{kind:'draw',p:i,n:3});
 if(id==='nightmare'){fanChips(s,i,3);for(let j=0;j<3;j++)teddy(s,p);log(s,'からふる☆まじかる☆ないとめあ：ファンチップ＋3、くまのぬいぐるみ＋3');}
 if(id==='detatoko'){draw(s,i,3);ticket(s,p,5);}
 if(id==='vengeance'){cardReady(s,i,p.team.flatMap((id,j)=>['emi','aya'].includes(id)?[j]:[]));fanChips(s,i,4);log(s,'Crystalline Vengeance：恵美と彩を未行動に、ファンチップ＋4');}
 if(id==='truth'){draw(s,i,3);s.queue.push({kind:'truthMemory',p:i,left:2},{kind:'duetFan',p:i,n:2});}
 if(id==='origin')s.queue.push({kind:'originDiscard',p:i},{kind:'originSteal',p:i});
 if(id==='rakugaki')s.queue.push({kind:'rakugakiPick',p:i},{kind:'draw',p:i,n:2});
 if(id==='foxfire'){voltage(p,40);lowerVoltage(s,1-i,20);awardChips(s,i,3);}
 if(id==='springDuo'){fanChips(s,i,3);awardChips(s,i,3);p.springGuard=true;}
 if(id==='dualThunder')s.queue.push({kind:'thunderPick',p:i},{kind:'duetFan',p:i,n:2});
 if(id==='collection'){teddy(s,p);teddy(s,p);}
 if(id==='request'){const cards=p.deck.slice(0,4);if(cards.length)choice(s,'request',i,['skip',...cards.map(c=>c.uid)],'リクエスト募集：手札に加える楽曲を1枚まで選択',{cards:JSON.parse(JSON.stringify(cards))});else shuffle(s,p.deck);}
 if(id==='solo'){p.soloSpot=true;log(s,'ソロスポット：次の手札の3人用楽曲を本人1人で使用');}
 if(id==='lastOrder'){p.chips-=a.amount;fanChips(s,i,a.amount/3);log(s,'ラストオーダー：声援'+a.amount+'枚でファンチップ＋'+a.amount/3);}
 if(id==='duo'){p.extraLeaders=[a.target];log(s,'DUO：'+CHAR[a.target].name+'もリーダーになった');}
 if(id==='scene'){const q=s.players[1-i];if(leaders(q).length>=2)log(s,'場面転換：相手のリーダーが2人以上のため失敗');else{const opts=q.team.filter(id=>!hasLeader(q,id));changeLeader(s,1-i,opts[Math.floor(rng(s)*opts.length)]);}}
 if(id==='finale'){const n=p.ready.filter(x=>!x).length;fanChips(s,i,n);log(s,'静かなフィナーレ：ファンチップ＋'+n);}
 if(id==='rampage'){const q=s.players[1-i];fanChips(s,1-i,5);log(s,'暴走舞台：相手のファンチップ＋5');voltage(p,100);log(s,'暴走舞台：VOL＋100％');}
 if(id==='scandal'){let returned=0;for(const f of [...p.fans])if(removeFan(s,i,f.uid))returned++;const n=returned+3+p.buff+(p.cardBuff||0);p.buff=0;log(s,'炎上商法：'+returned+'枚を戻し、観客'+n+'枚を獲得');s.queue.push({kind:'normal',p:i,n});}
 if(id==='buzz'){const at=s.audience.findIndex(f=>f.type==='influencer'),old=s.row[0],next=s.audience[at];old.lock=null;s.audience[at]=deckFan(old);s.row[0]=next;log(s,'唐突バズ：先頭をインフルエンサーと交換');}
 if(id==='overcome')draw(s,i,2);
 if(id==='moe'){p.moeFreeSupport=3;log(s,'信じてくれるなら：このターン、声援3枚以下の声援効果を無料であと3回');}
 if(id==='nina'){const n=Math.min(2,teddyCount(p));fanChips(s,i,n);log(s,'枕の横のテディベア：ファンチップ＋'+n+'（ぬいぐるみは消費しない）');}
 if(id==='viewing')p.liveViewing=true;
 if(id==='mc')p.fanShield=true;
 if(id==='akina'){const cards=p.hand.filter(c=>(a.targets||[]).includes(c.uid));p.hand=p.hand.filter(c=>!(a.targets||[]).includes(c.uid));p.memory.push(...cards);log(s,'秋奈：手札の楽曲'+cards.length+'枚をメモリーに置いた');}
 if(id==='wit'){const at=p.hand.findIndex(c=>c.uid===a.hand);p.memory.push(p.hand.splice(at,1)[0]);draw(s,i);}
 if(id==='haru'){const list=[...unlocked(s,i),...(fansProtected(s,1-i,i)?[]:s.players[1-i].fans)].filter(f=>f.type==='dream');gain(s,i,list);}
 if(id==='hakka'){const n=3+Math.floor(p.memory.length/3);fanChips(s,i,n);p.discard.push(...p.memory);p.memory=[];log(s,'ファンチップ＋'+n+'（1つにつき1ポイント）');}
 if(id==='homura'){s.deckMuteTurn=s.turn;s.audience.forEach(f=>f.muted=true);p.cardBuff=(p.cardBuff||0)+1;}
 if(id==='natsume')p.eventBuff++;
 if(id==='shio'){const n=p.vol>=180?7:3;eventPoints(s,i,n);log(s,'常盤戯ノ宴：このターン＋'+n+'ポイント');}
 if(id==='emi')exchangeFan(s,1-i,a.target,'anti',i);
 if(id==='aya'){log(s,'彩：観客1人の獲得を'+ayaCount+'回繰り返す');for(let j=0;j<ayaCount;j++)s.queue.push({kind:'normal',p:i,n:1});}
 if(id==='hikari'){const n=whiteoutPoints(p.discard.length);eventPoints(s,i,n);log(s,'WHITEOUT：支払い後の捨て札'+p.discard.length+'枚で、このターン＋'+n+'ポイント');}
 if(id==='hana')cardReady(s,i,[a.actor]);
 if(id==='rai'){const at=s.row.findIndex(f=>f.uid===a.target),old=s.row[at],core=s.audience.find(f=>f.type==='core');s.audience=s.audience.filter(f=>f.uid!==core.uid);old.lock=null;s.audience.push(deckFan(old));s.row[at]=core;shuffle(s,s.audience);}
 if(id==='shiro'){const q=s.players[1-i],cards=q.hand.filter(c=>c.special==='painted');q.hand=q.hand.filter(c=>c.special!=='painted');p.hand.push(...cards.map(c=>({...c,owner:'shiro',n:1,special:'world'})));log(s,'Chroma & Crescent：'+cards.length+'枚を奪い、鳴り響く世界に変化');}
 if(id==='hibiki'){if(p.vol>=300){eventPoints(s,i,15);log(s,'MAXIMUM!!!：このターン＋15ポイント');}else{s.queue.push(...chipEvents(s,i,10));log(s,'MAXIMUM!!!：声援チップ10枚を獲得');}}
 if(id==='miyabi'){p.volGuard=true;log(s,'春雷の誓い：残りゲーム中VOL低下を防ぐ');}
 if(id==='kana')s.queue.push({kind:'kanaMemory',p:i});
 if(id==='tenko'){p.extraTurns=(p.extraTurns||0)+1;log(s,'天子：このターンの後に追加ターン');}
 if(id==='mitsuha'){const cards=unlocked(s,i);for(const f of cards){const at=s.row.indexOf(f);f.lock=null;s.audience.push(deckFan(f));s.row[at]=localFan(s,i);}log(s,'三葉：観客席の'+cards.length+'枚を地元ファンに交換');s.queue.push({kind:'normal',p:i,n:1+p.buff+(p.cardBuff||0)});p.buff=0;}
 if(id==='mitama'){s.queue.push({kind:'normal',p:i,n:2+p.buff+(p.cardBuff||0)});p.buff=0;}
 if(id==='riri'){const n=Math.min(6,Math.max(0,s.players[1-i].fans.length-3));eventPoints(s,i,n);log(s,'梨里：このターン＋'+n+'ポイント');}
 if(id==='chitose'){const q=s.players[1-i];q.startLocked=[...(q.startLocked||[]),a.target];log(s,'千登勢：'+CHAR[a.target].short+'は残りのゲーム中、ターン開始時に未行動に戻らない');}
 if(id==='kokone'){if(p.rehearsal)s.queue.push({kind:'kokoneEcho',p:i,times:2});else choice(s,'kokoneEventSet',i,p.hand.filter(c=>!['painted','curtain','future'].includes(c.special)).map(c=>c.uid),'イベント：リハーサルに置いてFANを発動する楽曲を選択');}
 if(id==='kono')cash(s,p,6);
 if(id==='shion'&&familyLimit(p)<2){p.familyCapacity=2;log(s,'Familia∞：家族チップを1枚追加（上限2枚）');s.queue.push({kind:'familySong',p:i});}
 if(id==='mizuchi'){cardReady(s,i,[p.team.indexOf(a.target)]);draw(s,i,2);}if(id==='juliet'){s.queue.push({kind:'waresoraSearch',p:i,n:3});cardReady(s,i,p.team.map((_,j)=>j));}
 if(id==='urumi'){eventPoints(s,i,Math.floor(p.stimulus||0));p.stimulus=0;voltage(p,-40);}
 if(id==='madoka'&&p.deck.length)s.queue.push({kind:'madokaQuiz',p:i,event:true});
 prismEvent(s,i,id);
 resetEvent(s,i,id);
 if(id==='chie')adversity(s,i);
 if(id==='misa'){addDrink(s,p,'drinkPurple');addDrink(s,p,'drinkPurple');}
 if(whiteTrigger)s.queue.push({kind:'hakkaReady',p:i});
 if(id==='finale')s.queue.push({kind:'finaleEnd',p:i});
 process(s);return s;
 }
 throw Error('不明な操作です');
}
// Drift reads both players' public memory and discard piles and borrows only printed additional effects, never base values or card ownership.
function driftSources(s,i,n,mode){return [s.players[i],s.players[1-i]].flatMap(p=>[...p.memory,...p.discard]).filter(c=>!c.special&&c.owner!=='kana'&&c.n===n&&detail(c)[mode+'Text']);}
function driftExtraCost(c,mode){if(canMiyabiDebuff(c,mode))return 1;if(c.owner==='misa'&&mode==='vol')return 2;if(c.owner==='rai'&&c.n===1&&mode==='fan')return 1;return 0;}
function driftOption(s,i,source,mode){const p=s.players[i];if(mode==='fan'&&source.owner==='yuu')return {flag:'borrow',text:'獲得観客＋1人／次の自分の開始時VOL－20％（同ターンの低下は合計20％）'};if(mode==='fan'&&source.owner==='natsume'&&source.n<3)return {flag:'boost',text:p.vol>=130?'VOLを下げずに獲得＋1':'VOLを10％下げて獲得＋1'};if(mode==='fan'&&source.owner==='rai'&&(source.n!==1||p.chips>=1))return {flag:'pick',text:'通常獲得を'+(source.n===3?'上2枚と観客席から2枚':'観客席の1枚を選ぶ獲得')+'に変更'+(source.n===1?'（追加で声援1枚）':'')};if(canMiyabiDebuff(source,mode)&&p.chips>=1)return {flag:'debuff',text:'追加で声援1枚を支払い、相手のVOL－20％'};return null;}
function chooseDrift(s,z,value){
 const p=s.players[z.p],c=activeSongCard(p,z.card);if(!c)throw Error('使用中の河奈の楽曲がありません');
 const a={type:'play',card:c.uid,mode:z.mode};
 if(z.kind==='kanaDrift'){
 if(value==='skip'){s.pending=null;return resolveSong(s,z.p,c,a);}
 const source=driftSources(s,z.p,c.n,z.mode).find(c=>c.uid===value);if(!source)throw Error('漂流元がありません');if(!z.free&&p.chips<1)throw Error('漂流には声援チップ1枚が必要です');
 s.pending=null;if(!z.free)p.chips--;log(s,'漂流：'+song(source).name+'の'+z.mode+'追加効果を借りた'+(z.free?'（漂流コスト無料）':'（声援1枚）'));
 const extra=driftExtraCost(source,z.mode);if(extra>p.chips)log(s,'漂流：借りた追加効果には声援'+extra+'枚が必要ですが、漂流の支払い後に不足しているため追加効果は使えません');
 const opt=driftOption(s,z.p,source,z.mode);if(opt){choice(s,'kanaDriftOption',z.p,['skip','use'],'漂流：'+opt.text,{card:c.uid,mode:z.mode,source:source.uid,flag:opt.flag,optionText:opt.text});return s;}
 return resolveSong(s,z.p,c,a,source);
 }
 const source=driftSources(s,z.p,c.n,z.mode).find(c=>c.uid===z.source);if(!source)throw Error('漂流元がありません');
 const opt=driftOption(s,z.p,source,z.mode);if(value==='use'&&(!opt||opt.flag!==z.flag))throw Error('追加の支払い条件を満たしていません');
 if(value==='use'){a[z.flag]=true;if(z.flag==='debuff')p.chips-=1;}
 s.pending=null;return resolveSong(s,z.p,c,a,source);
}
function driftValue(s,i,c,mode,cost=0){const p={...s.players[i],chips:s.players[i].chips-cost},q=s.players[1-i];if(driftExtraCost(c,mode)>p.chips)return 0;if(c.owner==='chitose')return c.n>1&&!fansProtected(s,1-i,i)&&q.fans.some(f=>fanPoints(q,f)===1)?1:0;if(c.owner==='mitama')return mode==='fan'&&p.vol===requiredVoltage(p,c)?.7:0;if(c.owner==='kayo')return mode==='vol'?Math.min(p.deck.length,c.n===3?2:1):0;if(c.owner==='tenko'||c.owner==='hana')return .7;if(c.owner==='fukurou')return items(q).length+(q.fanChips||0)>0?1:mode==='vol'?.7:0;if(c.owner==='ayame')return .9;if(c.owner==='shiro')return 1;if(c.owner==='chie')return p.deck.length?.8:0;if(c.owner==='akina')return mode==='fan'?.7:0;if(c.owner==='machi')return q.fans.length?1:0;if(c.owner==='hikari')return p.hand.length>0?.6:0;if(c.owner==='miyabi')return p.chips>=1&&q.vol>=40?.8:0;if(c.owner==='natsume')return mode==='fan'?.8:0;if(c.owner==='rai')return .7;if(c.owner==='aya')return p.vol>=100?1:0;if(c.owner==='moe')return 1;if(c.owner==='misa')return p.chips>=(c.n===3?1:2)?.8:0;if(c.owner==='kono'||c.owner==='hakka'||c.owner==='nina')return .8;if(c.owner==='haru')return .4;if(c.owner==='mitsuha')return p.team.includes('mitsuha')?.6:.1;return .3;}
function resolveSong(s,i,c,a,ec=c,extraOnly=false){
 const queueStart=s.queue.length;const p=s.players[i],d=song(c),effects=!p.songSeal,role=!extraOnly&&s.roleSong?.card===c.uid?s.roleSong:{fan:0,vol:0,draw:false},minervaBase=a.mode==='fan'?fanCount(p,{...c},true)+role.fan:0;if(!extraOnly){a.mitamaExactVoltage=(role.startVol??p.vol)===(role.startNeed??requiredVoltage(p,c));delete s.roleSong;}const low=false;const mod=extraOnly?null:c.mod;if(mod){p.modDiscard.push(mod);delete c.mod;nitroDraw(s,i);}const actorsUsed=a.actors||c.usedActors||[];if(mod==='power')d.vol=song({...c,mod}).vol;
 const prismFanRepeat=effects&&!extraOnly&&!c.special&&c.n===3&&hasLeader(p,'juliet')&&a.mode==='fan'&&['mimino','hataori','iehime','sickle','ichiru'].includes(ec.owner);

 if(effects&&PRISM[ec.owner]&&!ec.special)for(let j=0;j<(prismFanRepeat?2:1);j++)s.queue.push({kind:'prism',op:'song',p:i,card:{...ec},mode:a.mode,repeatIndex:j,remembered:remembered(p,c)});
 if(!extraOnly)a.miminoEligible=s.players[1-i].fans.length>=6;a.prismMemoBonus=0;
 if(effects&&ec.owner==='mimizuku'&&a.mode==='fan'&&s.row[0]&&fanPoints(p,s.row[0])===1){const n=ec.n===3?2:1;log(s,'ミミズク：使用時の先頭が1ポイント、声援チップ＋'+n);s.queue.push(...chipEvents(s,i,n));}
 if(effects&&ec.owner==='kono'&&a.mode==='vol')cash(s,p);
 if(effects&&ec.owner==='fukurou'&&!ec.special)destroyResource(s,i,a.mode==='vol');
 if(effects&&ec.owner==='ayame'&&(a.mode==='vol'||ec.n===3))ticket(s,p);
 if(effects&&ec.owner==='mitsuha'&&a.mode==='vol'){const f=localFan(s,i);if(s.deckMuteTurn===s.turn)f.muted=true;s.audience.unshift(f);log(s,'三葉：地元ファンを観客山札の一番上に配置');}
 if(effects&&ec.owner==='tenko'&&ec.n>1)s.queue.push({kind:'chip',p:i});
 if(a.mode==='vol'){
 if(effects&&ec.owner==='shiro'&&!ec.special){const q=s.players[1-i],count=ec.n===1?1:2;q.deck.push(...Array.from({length:count},()=>({uid:uid(s),owner:'shiro',n:3,special:'painted'})));shuffle(s,q.deck);log(s,'しろ：塗りつぶされたカード'+count+'枚を相手の山札に加えてシャッフル');}
 if(effects&&ec.owner==='chie'){const cards=p.deck.splice(0,ec.n===3?2:1);p.memory.push(...cards);cleanSpecial(s);log(s,'千詠：山札から'+cards.length+'枚をメモリーへ');}
 if(effects&&ec.owner==='emi')s.queue.push({kind:'emiBottom',p:i});
 if(effects&&ec.owner==='kayo')s.queue.push({kind:'draw',p:i,n:ec.n===3?2:1});
 if(effects&&ec.owner==='hana')s.queue.push({kind:'chip',p:i});
 if(effects&&ec.owner==='haru'&&ec.n===3)dream(s,i);
 if(effects&&ec.owner==='hakka')meat(s,p);
 if(effects&&ec.owner==='nina'&&ec.n>1)teddy(s,p);
 if(!extraOnly)s.queue.push({kind:'vol',p:i,n:d.vol+role.vol});if(effects&&ec.owner==='urumi')s.queue.push({kind:'urumiVol',p:i,n:ec.n});if(a.debuff)s.queue.push({kind:'miyabiLower',p:i});if(effects&&ec.owner==='misa')s.queue.push({kind:'misaPurple',p:i,cost:2});
 }else{
 let n=(extraOnly?0:fanCount(p,{...c,mod},true)+role.fan)+(a.prismMemoBonus||0);if(!extraOnly&&effects&&ec.owner==='haru'&&ec.n===3&&p.fans.filter(f=>f.type==='dream').length>=2)n+=(c.owner==='kana'?1:0)+(c.n===3&&!c.special&&hasLeader(p,'juliet')?1:0);if(!extraOnly)p.buff=0;
 if(effects&&ec.owner==='mitama'&&!ec.special&&a.mitamaExactVoltage)s.queue.push({kind:'vol',p:i,n:20});
 if(effects&&ec.owner==='shio'&&ec.n===3)s.queue.push({kind:'vol',p:i,n:10});
 if(a.debuff)s.queue.push({kind:'miyabiLower',p:i});
 if(a.boost){if(p.vol<130)selfLower(s,i,10);n++;}
 if(!extraOnly&&effects&&ec.owner==='yuu'&&a.borrow){const bonus=c.n===3&&!c.special&&hasLeader(p,'juliet')?2:1;n+=bonus;reserveBorrow(p,20);log(s,'釉：獲得観客＋'+bonus+'人、次の開始時VOL－20％');}
 if(a.pick&&ec.n===1)p.chips--;
 if(effects&&ec.owner==='haru'&&ec.n<3)dream(s,i);
 if(effects&&ec.owner==='hakka'&&ec.n===3)meat(s,p);

 if(effects&&ec.owner==='emi')s.queue.push({kind:'emiBottom',p:i});
 if(effects&&ec.owner==='machi'&&ec.n>1)s.queue.push({kind:'machiRemove',p:1-i,random:ec.n===3});
 if(effects&&ec.owner==='chitose'&&ec.n>1)s.queue.push({kind:'chitoseRemove',p:i});
 if(effects&&['hana','hibiki'].includes(ec.owner)&&ec.n===3)s.queue.push({kind:'chip',p:i});
 if(a.pick&&!extraOnly)s.queue.push({kind:'raiPick',p:i,peek:ec.n===3,count:ec.n===3?2:1});else if(effects&&ec.owner==='urumi')s.queue.push({kind:'urumiFan',p:i,n});else if((!extraOnly||n>0)&&ec.owner!=='minerva')s.queue.push({kind:'normal',p:i,n,ririPass:effects&&ec.owner==='riri'&&ec.n>1,muteTrouble:effects&&ec.owner==='homura'});
 }
 if(effects&&PRISM[ec.owner]&&a.mode==='fan')s.queue.push({kind:'prism',op:'afterSong',p:i,card:{...ec},negativeBefore:a.prismNegativeBefore||0});

 if(effects&&ec.owner==='mizuchi')s.queue.push(a.mode==='vol'?{kind:'draw',p:i}:{kind:'chip',p:i});
 if(effects&&ec.owner==='juliet'&&ec.n>1){if(a.mode==='vol')s.queue.push({kind:'draw',p:i});else s.queue.push(...chipEvents(s,i,1));}
 if(ec.owner==='minerva'&&!extraOnly){const left=effects&&hasLeader(p,'juliet')&&c.n===3&&!c.special?2:1;if(effects)s.queue.push({kind:a.mode==='vol'?'minervaVol':'minervaFan',p:i,base:minervaBase,left});else if(a.mode==='fan')s.queue.push({kind:'normal',p:i,n:minervaBase});}
 if(effects&&ec.owner==='shion'&&a.mode==='fan')s.queue.push({kind:'shionChips',p:i,n:ec.n>=2?2:1});
 if(effects&&ec.owner==='madoka')s.queue.push({kind:'madokaQuiz',p:i});
 if(effects&&ec.owner==='kokone'&&a.mode==='fan')s.queue.push({kind:'draw',p:i});
 if(effects&&ec.owner==='moe'&&a.mode==='fan'){if(ec.n<3)p.moeDouble=true;else s.queue.push(...chipEvents(s,i,2));}
 if(effects&&ec.owner==='akina'&&a.mode==='fan')s.queue.push({kind:'akinaReturn',p:i,card:c.uid});
 if(effects&&ec.owner==='aya'&&ec.n>1&&a.mode==='fan')s.queue.push({kind:'ayaReady',p:i,cost:ec.n===2?30:40,all:ec.n===3});
 if(effects&&ec.owner==='hikari'&&(a.mode==='fan'||ec.n===3))s.queue.push({kind:'hikariCycle',p:i,count:ec.n===3?2:1,draw:ec.n===3?2:1});
 if(effects&&ec.owner==='kono'&&ec.n===3&&a.mode==='fan')s.queue.push({kind:'konoCash',p:i});
 if(!extraOnly&&role.draw)s.queue.push({kind:'draw',p:i});
 if(!extraOnly&&!c.special&&s.active===i&&c.owner===p.star&&hasLeader(p,'mizuchi')&&a.mode==='vol'&&p.mizuchiEncoreTurn!==s.turn){p.mizuchiEncoreTurn=s.turn;s.queue.push({kind:'mizuchiEncore',p:i,star:p.star});}
 if(!extraOnly||['mio','chris'].includes(ec.owner))s.queue.push({kind:'funkSong',p:i,card:c,owner:ec.owner});if(effects&&ec.owner==='kagami')s.queue.push({kind:'kagamiSong',p:i,n:ec.n,mode:a.mode});if(mod==='encore')s.queue.push({kind:'modEncore',p:i,actors:actorsUsed});if(effects&&canModify(ec,a.mode))s.queue.push({kind:'nitroMod',p:i});if(low&&!extraOnly)s.queue.push({kind:'kagamiLow',p:i});
 if(!extraOnly&&hasLeader(p,'tenko')&&ec.n===2)s.queue.push({kind:'chip',p:i});
 if(effects&&!extraOnly&&!c.special&&c.n===3&&hasLeader(p,'juliet')&&ec.owner!=='minerva'&&!(ec.owner==='yuu'&&a.mode==='fan')&&!prismFanRepeat)s.queue.push({kind:'repeatExtra',p:i,card:{...c},action:{...a},source:{...ec}});
 for(const e of s.queue.slice(queueStart)){if(e.p!==i)continue;if(e.kind==='prism'&&e.op==='song'){e.optional=Object.fromEntries(Object.entries(a.choices||{}).map(([k,v])=>[k,v[(extraOnly?1:0)+(e.repeatIndex||0)]]));}else if(a.choices?.[e.kind])e.optionValues=e.kind==='minervaVol'||e.kind==='minervaFan'?a.choices[e.kind].slice():[a.choices[e.kind][extraOnly?1:0]];}
 if(!extraOnly&&a.mode==='fan'&&hasLeader(p,'mitama'))s.queue.push({kind:'mitamaTax',p:i});
 if(s.songContinuation){s.queue.push(...s.songContinuation);delete s.songContinuation;}
 process(s);return s;
}
function rehearsalActors(p,c){const count=Math.max(1,c.n-1),own=p.team.indexOf(c.owner);if(own<0||!p.ready[own])return [];const ready=p.ready.flatMap((r,j)=>r?[j]:[]);return count===1?[[own]]:ready.filter(j=>j!==own).map(j=>[own,j].sort());}
function useDuetSong(s,i,id,flags){const p=s.players[i],at=p.hand.findIndex(c=>c.uid===id&&!['painted','curtain','future'].includes(c.special));if(at<0)throw Error('使用できる楽曲がありません');const c=p.hand.splice(at,1)[0];placeUsedSong(s,i,c);p.songsPlayed=(p.songsPlayed||0)+1;s.songContinuation=s.queue.splice(0);log(s,'ラクガキ：「'+song(c).name+'」FAN（人数・指定メンバー・必要VOLを無視、行動消費なし）');return prepareSong(s,i,c,{type:'play',card:c.uid,mode:'fan',actors:[],...flags});}
function useRehearsal(s,i,aa,flags){const p=s.players[i],c=p.rehearsal;if(!c||p.vol<requiredVoltage(p,c)||!rehearsalActors(p,c).some(x=>x.join(',')===aa.join(',')))throw Error('リハーサルを使用できません');p.rehearsal=null;placeUsedSong(s,i,c);aa.forEach(j=>p.ready[j]=false);log(s,'リハーサル「'+song(c).name+'」FAN（必要人数－1）');return prepareSong(s,i,c,{type:'play',card:c.uid,mode:'fan',actors:aa,...flags});}
function prepareSong(s,i,c,a){const p=s.players[i];prepareRoleSong(s,i,c,a);return continueRoleSong(s,i,c,a);}
function continueRoleSong(s,i,c,a){return continueSong(s,i,c,a);}
function continueSong(s,i,c,a){const p=s.players[i],effects=!p.songSeal;
 if(c.owner==='kana'){const free=c.n===3||hasLeader(p,'kana')&&!(p.kanaSongsPlayed||0);p.kanaSongsPlayed=(p.kanaSongsPlayed||0)+1;const sources=driftSources(s,i,c.n,a.mode);if(effects&&(free||p.chips>=1)&&sources.length){choice(s,'kanaDrift',i,['skip',...sources.map(x=>x.uid)],'漂流：双方のメモリー・捨て札から追加効果を借りますか？',{card:c.uid,mode:a.mode,free});return s;}}
 return resolveSong(s,i,c,a);
}
function playOK(s,i,c,selected,mode){const p=s.players[i],a=selected||[];return !['curtain','future'].includes(c.special)&&s.winner===null&&!s.pending&&s.active===i&&p.hand.some(x=>x.uid===c.uid)&&['vol','fan'].includes(mode)&&a.length===songPeople(p,c)&&new Set(a).size===songPeople(p,c)&&a.every(j=>Number.isInteger(j)&&j>=0&&j<p.team.length&&p.ready[j])&&(c.special==='painted'||a.some(j=>p.team[j]===c.owner))&&(mode!=='fan'||p.vol>=requiredVoltage(p,c));}
function actors(p,c){if(['curtain','future'].includes(c.special))return null;if(c.special==='painted'){const ready=p.ready.flatMap((v,j)=>v?[j]:[]);return ready.length>=3?ready.slice(0,3):null;}const own=p.team.indexOf(c.owner);if(!p.ready[own])return null;const a=[own];for(let j=0;j<p.team.length&&a.length<songPeople(p,c);j++)if(j!==own&&p.ready[j])a.push(j);return a.length===songPeople(p,c)?a:null;}
function estimate(s,i,n){
 const list=unlocked(s,i).slice(0,n).map(f=>({...f}));
 let bears=teddyCount(s.players[i]);let val=0;for(const f of list){val+=fanPoints(s.players[i],f);if((!f.muted&&!hasLeader(s.players[i],'mitama')&&f.type==='cheer')||(f.type==='light'&&hasLeader(s.players[i],'nina')))val+=.3;if(!f.muted&&!hasLeader(s.players[i],'mitama')&&f.type==='heavy')val-=.25;}
 for(const f of list.filter(f=>f.type==='trouble'&&!f.muted&&!hasLeader(s.players[i],'mitama'))){const other=list.filter(x=>x!==f&&!x.removed);if(other.length){other.sort((a,b)=>fanPoints(s.players[i],b)-fanPoints(s.players[i],a));if(bears>0){bears--;val-=.15;}else{other[0].removed=true;val-=fanPoints(s.players[i],other[0]);}}}
 val+=Math.max(0,n-list.length)*.95;return Math.max(0,val);
}
function yuuBorrowValue(s,i,n){
 const p=s.players[i];if(p.songSeal||s.active!==i||!(unlocked(s,i).length||s.audience.length))return 0;
 const base=acquisitionCount(p,n),extra=acquisitionCount(p,n+1),gain=estimate(s,i,extra)-estimate(s,i,base);
 if(score(p)+estimate(s,i,extra)>=winTarget(s)&&score(p)+estimate(s,i,base)<winTarget(s))return 50;
 const oldDebt=p.borrowDue?(p.borrowAmount||10):0,added=Math.max(0,20-oldDebt),repays=!p.volGuard&&p.vol>0;
 const reward=hasLeader(p,'yuu')&&repays&&!oldDebt?(p.deck.length?.5:0)+.5:0;
 const nextVol=Math.max(0,p.vol-20)+(p.tomorrowEvent?30:0);
 const risk=repays&&added?added*.015+(nextVol<60?.4:nextVol<80?.2:0):0;
 return gain+reward-risk;
}
function autoPay(p,id){const d=eventData(p,id),cards=paymentCards(p);if(d.costMembers){const picked=Object.entries(d.costMembers).flatMap(([owner,n])=>cards.filter(c=>!c.item&&c.owner===owner).slice(0,n)),deficit=Object.values(d.costMembers).reduce((a,b)=>a+b,0)-picked.length;const meat=cards.filter(c=>c.item==='meat').slice(0,deficit);if(meat.length<deficit)return [];picked.push(...meat);return [...picked,...cards.filter(c=>!picked.includes(c)).slice(0,d.cost[1]-picked.length)].map(c=>c.uid);}if(d.costEach){const picked=p.team.flatMap(owner=>cards.filter(c=>c.owner===owner&&!c.item).slice(0,owner===id?d.costSelf||d.costEach:d.costEach));return [...picked,...cards.filter(c=>c.item==='meat').slice(0,d.cost[1]-picked.length)].map(c=>c.uid);}const req=cards.filter(c=>c.owner===id).slice(0,d.cost[0]);for(const c of cards.filter(c=>c.item==='meat'))if(req.length<d.cost[0])req.push(c);return [...req,...cards.filter(c=>!req.includes(c)).slice(0,d.cost[1]-req.length)].map(c=>c.uid);}
function fanCount(p,c,raw=false,noExtra=false){if(c.special==='painted')return 0;const n=song(c).fan+(c.owner==='mio'?Math.floor((p.experience||0)/4):0)+p.buff+p.eventBuff+(p.cardBuff||0)+(c.special?0:(p.nanahoCardBuff||0))+(c.special?0:(p.sickleEvent||0)*(remembered(p,c)?2:1))+(hasLeader(p,'natsume')&&c.n===3?1:0)+(hasLeader(p,'sickle')&&!c.special&&remembered(p,c)?1:0)+(!noExtra&&!p.songSeal&&c.owner==='haru'&&c.n===3&&p.fans.filter(f=>f.type==='dream').length>=2?1:0);return raw?n:acquisitionCount(p,n);}

function ai(s){
 if(s.pending?.kind==='chitoseStart'){const z=s.pending,f=s.row.find(f=>f.uid===z.target);return {type:'choose',value:f&&f.lock!==1-z.p?'use':'skip'};}
 if(s.pending?.kind==='forecastPay')return {type:'choose',value:'use'};
 if(s.pending?.kind==='forecast'){const z=s.pending,p=s.players[z.p],ns=[1,2,3].map(n=>({n,v:p.hand.filter(c=>!c.special&&c.owner==='ageha'&&c.n===n).reduce((v,c)=>Math.max(v,p.vol>=requiredVoltage(p,c)?(n+2)/n:0),0)})).sort((a,b)=>b.v-a.v||a.n-b.n);return {type:'choose',value:ns[0].v?String(ns[0].n):'skip'};}
 if(s.pending?.kind==='ichiruBurst'){const z=s.pending,p=s.players[z.p],c=activeSongCard(p,z.card),n=fanCount(p,c)+(s.roleSong?.fan||0);return {type:'choose',value:estimate(s,z.p,n+ROLE_TUNING.ichiruBonus)>estimate(s,z.p,n)?'use':'skip'};}
 if(s.pending?.kind==='prism'){const z=s.pending,p=s.players[z.p],q=s.players[1-z.p];let value=z.options.find(x=>!['skip','done'].includes(x))||z.options[0];
 if(z.op==='sleeplessPick')value=z.options.slice().sort((a,b)=>fanPoints(p,s.row.find(f=>f.uid===b))-fanPoints(p,s.row.find(f=>f.uid===a)))[0];
 if(z.op==='sleeplessSet'){const cards=p.hand.filter(c=>z.options.includes(c.uid)).sort((a,b)=>Number(p.vol>=requiredVoltage(p,b))-Number(p.vol>=requiredVoltage(p,a))||b.n-a.n);value=cards[0]?.uid||'skip';}
 if(z.op==='dragonPick'){const fs=unlocked(s,z.p),base=s.queue.find(e=>e.kind==='normal'&&e.p===z.p)?.n||0;let best=0;for(let j=0;j<fs.length;j++){if(z.count===1)best=Math.max(best,estimate({...s,row:[fs[j]],audience:[]},z.p,1));else for(let k=j+1;k<fs.length;k++)best=Math.max(best,estimate({...s,row:[fs[j],fs[k]],audience:[]},z.p,2));}value=best>estimate(s,z.p,base)+z.cost*.25?'use':'skip';}
 if(['eventMaimai','meatFan','eventIchiru'].includes(z.op))value=z.options[z.options.length-1];
 if(z.op==='boostDiscard'||z.op==='bottomHand'){const cs=p.hand.filter(c=>z.options.includes(c.uid)).sort((a,b)=>Number(b.special)-Number(a.special)||Number(p.ready[p.team.indexOf(a.owner)])-Number(p.ready[p.team.indexOf(b.owner)])||b.n-a.n);value=cs[0]?.uid||'skip';}
 if(z.op==='remove')value=z.options.slice().sort((a,b)=>fanPoints(p,p.fans.find(f=>f.uid===a))-fanPoints(p,p.fans.find(f=>f.uid===b)))[0];
 if(z.op==='eventMimino')value=z.options.slice().sort((a,b)=>fanPoints(q,q.fans.find(f=>f.uid===b))-fanPoints(q,q.fans.find(f=>f.uid===a)))[0];
 if(z.op==='eventDragon')value=z.options.filter(x=>x!=='skip').sort((a,b)=>fanPoints(p,s.row.find(f=>f.uid===b))-fanPoints(p,s.row.find(f=>f.uid===a)))[0]||'skip';
 if(z.op==='queenReady'){value=z.options.filter(x=>x!=='skip').sort((a,b)=>p.hand.filter(c=>c.owner===p.team[Number(b)]).length-p.hand.filter(c=>c.owner===p.team[Number(a)]).length)[0]||'skip';if(value!=='skip'&&!p.hand.some(c=>c.owner===p.team[Number(value)]))value='skip';}
 return {type:'choose',value};}
 if(!s.pending&&s.active!==undefined){const i=s.active,p=s.players[i],future=p.hand.find(c=>c.special==='future'&&futureOK(s,i,c.uid));if(future)return {type:'future',card:future.uid};if(luckOK(s,i)&&p.chips>=luckCost(s,i)){const o=luckOptions(s,i),q=s.players[1-i],target=[...o.targets].sort((a,b)=>fanPoints(q,b)-fanPoints(q,a))[0],from=o.canPlace?null:o.marked[0];if(target&&fanPoints(q,target)>0&&(!from||fanPoints(q,target)>fanPoints(q,from)))return {type:'support',effect:'luck',target:target.uid,...(from?{from:from.uid}:{})};}for(const id of Object.keys(PRISM))if(eventOK(s,i,id)&&(id!=='ichiru'||score(p)+Math.min(6,Math.floor(p.vol/30))>=winTarget(s)))return {type:'event',id,memory:autoPay(p,id)};}

 if(s.pending?.kind==='nitroMod')return {type:'choose',value:'use'};if(s.pending?.kind==='modEncore'){const z=s.pending,p=s.players[z.p],opts=[...z.options].sort((a,b)=>{const val=j=>p.hand.reduce((v,c)=>v+(c.owner===p.team[Number(j)]&&c.n===1?(p.vol>=requiredVoltage(p,c)?3:1):0),0);return val(b)-val(a);});return {type:'choose',value:opts[0]};};if(s.pending?.kind==='kagamiDiscard'){const z=s.pending,p=s.players[z.p],cs=p.hand.filter(c=>z.options.includes(c.uid));cs.sort((a,b)=>b.n-a.n);return {type:'choose',value:cs[0].uid};}if(s.pending?.kind==='startOrder'||s.pending?.kind==='endOrder')return {type:'choose',value:s.pending.options[0]};
 if(s.pending?.kind==='ayameEnd')return {type:'choose',value:s.players[s.pending.p].chips>=2?'use':'skip'};
 if(s.pending?.kind==='request'){const p=s.players[s.pending.p],cards=[...(s.pending.cards||[])];cards.sort((a,b)=>(actors(p,b)?3:0)+song(b).fan/b.n-((actors(p,a)?3:0)+song(a).fan/a.n));return {type:'choose',value:cards[0]?.uid||'skip'};}

 if(s.pending){const z=s.pending,p=s.players[z.p];
 if(z.kind==='starSelect')return {type:'choose',value:p.team.includes('mizuchi')?'mizuchi':p.team[0]};
 if(z.kind==='waresoraSearch'){const cs=z.cards.filter(c=>z.options.includes(c.uid)).sort((a,b)=>Number(b.owner===p.star)-Number(a.owner===p.star)||Number(!!actors(p,b))-Number(!!actors(p,a)));return {type:'choose',value:cs[0].uid};}
 if(z.kind==='mizuchiBottom'){const cs=p.hand.filter(c=>z.options.includes(c.uid)).sort((a,b)=>Number(a.owner===p.star)-Number(b.owner===p.star)||b.n-a.n);return {type:'choose',value:cs[0].uid};}
 if(z.kind==='minervaVol')return {type:'choose',value:p.vol<maxVoltage(p)?'use':'skip'};
 if(z.kind==='minervaFan')return {type:'choose',value:'use'};
 if(z.kind==='minervaCounter'){const cs=paymentCards(p).filter(c=>z.options.includes(c.uid)).sort((a,b)=>Number(b.owner==='minerva'||b.item==='meat')-Number(a.owner==='minerva'||a.item==='meat'));return {type:'choose',value:cs[0]?.uid||'skip'};}
 if(z.kind==='madokaQuiz')return {type:'choose',value:z.options[(s.turn+z.p)%z.options.length]};
 if(z.kind==='urumiVol')return {type:'choose',value:p.stimulus<8&&p.vol-10>=80?'use':'skip'};
 if(z.kind==='yuuBorrow')return {type:'choose',value:yuuBorrowValue(s,z.p,z.n)>0?'use':'skip'};
 if(z.kind==='urumiFan'){
  const more=Math.floor(p.stimulus||0);
  const points=n=>estimate(s,z.p,acquisitionCount(p,n));
  return {type:'choose',value:more>0&&points(z.n+more)>points(z.n)?'use':'skip'};
 }
 if(z.kind==='familyEnd'||z.kind==='familyTarget'){
  const q=s.players[1-z.p],{marked,targets}=familyOptions(s,z.p);
  const highest=targets.filter(f=>z.kind==='familyEnd'||z.options.includes(f.uid)).sort((a,b)=>fanPoints(q,b)-fanPoints(q,a))[0];
  if(!highest)return {type:'choose',value:'skip'};
 if(z.kind==='familyEnd'){
   if(z.options.includes('place')&&fanPoints(q,highest)>0)return {type:'choose',value:'place'};
   const lowest=marked.filter(f=>z.options.includes(f.uid)).sort((a,b)=>fanPoints(q,a)-fanPoints(q,b))[0];
   return {type:'choose',value:lowest&&fanPoints(q,highest)>fanPoints(q,lowest)?lowest.uid:'skip'};
  }
  const from=marked.find(f=>f.uid===z.from);
  return {type:'choose',value:fanPoints(q,highest)>(from?fanPoints(q,from):0)?highest.uid:'skip'};
 }
 if(z.kind==='ririPass'){const f=z.cards.find(f=>f.type==='trouble'),q=s.players[1-z.p];return {type:'choose',value:score(q)+fanPoints(q,f)<winTarget(s)?'pass':'skip'};}
 if(z.kind==='kokoneSet'){const cs=p.hand.filter(c=>z.options.includes(c.uid)).sort((a,b)=>(Number(p.vol>=requiredVoltage(p,b))-Number(p.vol>=requiredVoltage(p,a)))||song(b).fan/(b.n-1)-song(a).fan/(a.n-1));return {type:'choose',value:cs[0]?.uid||'skip'};}
 if(z.kind==='kokoneUse')return {type:'choose',value:eventOK(s,z.p,'kokone')&&p.rehearsal?'skip':z.options.find(x=>x!=='skip')||'skip'};
 if(z.kind==='kokoneExtra')return {type:'choose',value:z.flag==='borrow'?yuuBorrowValue(s,z.p,fanCount(p,p.rehearsal,true))>0?'use':'skip':z.flag==='debuff'&&s.players[1-z.p].vol<40?'skip':'use'};
 if(z.kind==='kokoneEventSet'){const cs=p.hand.filter(c=>z.options.includes(c.uid)).sort((a,b)=>song(b).fan-song(a).fan);return {type:'choose',value:cs[0].uid};}
 if(z.kind==='kanaDrift'){const xs=driftSources(s,z.p,activeSongCard(s.players[z.p],z.card)?.n,z.mode).sort((a,b)=>driftValue(s,z.p,b,z.mode,z.free?0:1)-driftValue(s,z.p,a,z.mode,z.free?0:1));return {type:'choose',value:xs.length&&driftValue(s,z.p,xs[0],z.mode,z.free?0:1)>(z.free?0:.5)?xs[0].uid:'skip'};}
 if(z.kind==='kanaDriftOption'){const source=driftSources(s,z.p,activeSongCard(p,z.card)?.n,z.mode).find(c=>c.uid===z.source);let use=z.flag==='borrow'&&yuuBorrowValue(s,z.p,fanCount(p,activeSongCard(p,z.card),true))>0||z.flag==='boost'||z.flag==='debuff'&&s.players[1-z.p].vol>=40;if(z.flag==='pick'){const row=unlocked(s,z.p),n=source?.n===3?2:1;use=source?.n===3||Math.max(0,...row.map(f=>fanPoints(p,f)))>estimate(s,z.p,n);}return {type:'choose',value:use?'use':'skip'};}
 if(z.kind==='chrisSave')return {type:'choose',value:p.deck.length||(p.wealth||0)<6&&(p.wealth||0)%2===1?'use':'skip'};
 if(z.kind==='miyabiDebuff')return {type:'choose',value:p.chips>=1&&!s.players[1-z.p].volGuard&&s.players[1-z.p].vol>=40?'use':'skip'};
 if(z.kind==='kanaMemory')return {type:'choose',value:score(p)>=winTarget(s)?'done':z.options.find(x=>x!=='done')||'done'};
 if(z.kind==='mitsuhaStart')return {type:'choose',value:s.row[0]&&['heavy','trouble'].includes(s.row[0].type)?'swap':'skip'};
 if(z.kind==='chieReset')return {type:'choose',value:p.chips>=2?'use':'skip'};
 if(z.kind==='chiePayment')return {type:'choose',value:z.options[0]};
 if(z.kind==='truthMemory'){const cs=p.hand.filter(c=>z.options.includes(c.uid)).sort((a,b)=>{const need=c=>p.events.some(e=>!e.used&&EVENTS[e.id].costMembers?.[c.owner])?1:0;return need(b)-need(a)||b.n-a.n;});return {type:'choose',value:cs[0]?.uid||'done'};}
 if(z.kind==='originDiscard')return {type:'choose',value:p.hand.filter(c=>z.options.includes(c.uid)).sort((a,b)=>b.n-a.n)[0].uid};
 if(z.kind==='thunderPick'){const q=s.players[1-z.p],fs=q.fans.filter(f=>z.options.includes(f.uid)).sort((a,b)=>(fanPoints(q,b)+fanPoints(p,b))-(fanPoints(q,a)+fanPoints(p,a)));return {type:'choose',value:fs[0].uid};}
 if(z.kind==='rakugakiSong'){const cs=p.hand.filter(c=>z.options.includes(c.uid)).sort((a,b)=>estimate(s,z.p,fanCount(p,b))-estimate(s,z.p,fanCount(p,a))||b.n-a.n);return {type:'choose',value:cs[0].uid};}
 if(z.kind==='rakugakiExtra'){const c=p.hand.find(c=>c.uid===z.card);return {type:'choose',value:z.flag==='borrow'&&c&&yuuBorrowValue(s,z.p,fanCount(p,c,true))>0||z.flag==='boost'||z.flag==='modify'||z.flag==='debuff'&&s.players[1-z.p].vol>=40&&!s.players[1-z.p].volGuard||z.flag==='pick'&&c?.n===3?'use':'skip'};}
 if(z.kind==='shiroPeek')return {type:'choose',value:'confirm'};
 if(z.kind==='misaStart')return {type:'choose',value:p.chips>=1?'drinkRed':'skip'};
 if(z.kind==='misaPurple')return {type:'choose',value:p.chips>=(z.cost??2)?'use':'skip'};
 if(z.kind==='endDrinks'){const ds=drinkItems(p).filter(c=>z.options.includes(c.uid)),c=ds.sort((a,b)=>(DRINKS[b.item].fan-DRINKS[a.item].fan))[0];return {type:'choose',value:c?.uid||'skip'};}
 if(z.kind==='mimizukuEnd')return {type:'choose',value:p.chips>=1&&s.players[1-z.p].hand.some(discardable)?'use':'skip'};
 if(z.kind==='mimizukuReveal')return {type:'choose',value:'confirm'};
 if(z.kind==='mimizukuDiscard')return {type:'choose',value:[...p.hand].filter(c=>z.options.includes(c.uid)).sort((a,b)=>(b.n*2+(p.hand.filter(x=>x.owner===b.owner&&x.n===b.n).length>1?3:0))-(a.n*2+(p.hand.filter(x=>x.owner===a.owner&&x.n===a.n).length>1?3:0)))[0].uid};
 if(z.kind==='moeReady'){const options=z.options.map(Number),j=p.service>=serviceLimit(p)?options.find(j=>p.hand.some(c=>c.owner===p.team[j]&&c.n===1)):options[0];return {type:'choose',value:String(j??options[0])};}
 if(z.kind==='akinaDraw'){const cs=p.deck.slice(0,3).filter(c=>z.options.includes(c.uid));cs.sort((a,b)=>((a.special==='painted'?100:a.n)+(p.hand.some(c=>c.owner===a.owner&&c.n===a.n)?3:0))-((b.special==='painted'?100:b.n)+(p.hand.some(c=>c.owner===b.owner&&c.n===b.n)?3:0)));return {type:'choose',value:cs[0].uid};}
 if(z.kind==='akinaReturn'){const c=activeSongCard(p,z.card),without={...p,memory:p.memory.filter(c=>c.uid!==z.card)},keepForPayment=p.events.some(e=>e.id!=='akina'&&!e.used&&eventOK(s,z.p,e.id)&&!paymentOK(without,e.id,autoPay(without,e.id))),duplicate=c&&p.hand.some(h=>h.owner===c.owner&&h.n===c.n);return {type:'choose',value:c&&p.hand.length<4&&!keepForPayment&&!duplicate?'return':'skip'};}
 if(z.kind==='emiConvert')return {type:'choose',value:p.chips>=2?z.options.find(x=>x!=='skip')||'skip':'skip'};
 if(z.kind==='emiBottom'){const f=s.row.find(f=>z.options.includes(f.uid)&&(fanPoints(p,f)<1||f.type==='heavy'||f.type==='trouble'&&!hasLeader(p,'emi')));return {type:'choose',value:f?.uid||'skip'};}
 if(z.kind==='ayaReady'){const ready=[...p.ready];p.team.forEach((id,j)=>{if(id!=='aya')ready[j]=true;});const needed=p.hand.filter(c=>actors({...p,ready},c));const opts=z.options.filter(x=>x!=='skip');return {type:'choose',value:needed.length?(z.all?'all':opts.find(x=>needed.some(c=>c.owner===p.team[Number(x)]))||opts[0]):'skip'};}
 if(z.kind==='hikariOffer')return {type:'choose',value:p.deck.length>z.count?'accept':'skip'};
 if(z.kind==='hikariDiscard')return {type:'choose',value:p.hand.filter(c=>z.options.includes(c.uid)).sort((a,b)=>b.n-a.n)[0].uid};
 if(z.kind==='recover')return {type:'choose',value:[...p.discard].filter(c=>z.options.includes(c.uid)).sort((a,b)=>a.n-b.n)[0].uid};
 if(z.kind==='raiPick'&&(z.count||1)>1){const pool=[...s.row,...s.audience.slice(0,2)],fixed=pool.filter(f=>z.selected?.includes(f.uid)),options=pool.filter(f=>z.options.includes(f.uid));let best=null,value=-Infinity;for(let j=0;j<options.length;j++){const candidates=fixed.length?[fixed.concat(options[j])]:options.slice(j+1).map(f=>[options[j],f]);for(const pair of candidates){const v=estimate({...s,row:pair},z.p,pair.length);if(v>value){value=v;best=options[j];}}}return {type:'choose',value:(best||options[0]).uid};}
 if(z.kind==='hakkaReady')return {type:'choose',value:z.options.find(x=>x!=='skip')||'skip'};
 if(z.kind==='mutePick'){const fs=s.row.filter(f=>z.options.includes(f.uid)&&['trouble','heavy'].includes(f.type));return {type:'choose',value:fs[0]?.uid||'skip'};}
 if(z.kind==='shio')return {type:'choose',value:hasLeader(p,'ichiru')?(p.vol<130?'vol':'chip'):(p.vol<90||p.vol>=150&&p.vol<180?'vol':'chip')};
 if(z.kind==='trouble'||z.kind==='machiRemove'){const fs=p.fans.filter(f=>z.options.includes(f.uid)).sort((a,b)=>fanPoints(p,a)-fanPoints(p,b));return {type:'choose',value:fs[0].uid};}
 const fs=[...s.row,...s.audience.slice(0,2)].filter(f=>z.options.includes(f.uid)).sort((a,b)=>(fanPoints(p,b)+(b.type==='cheer'?.3:0))-(fanPoints(p,a)+(a.type==='cheer'?.3:0)));
 return {type:'choose',value:fs[0].uid};
 }
 const i=s.active,p=s.players[i],ready=p.ready.filter(Boolean).length,volTarget=p.events.some(e=>e.id==='hibiki'&&!e.used)&&hasLeader(p,'hibiki')?300:p.events.some(e=>e.id==='shio'&&!e.used)&&p.vol>=140&&score(p)>=10?180:100;
 const canSupport=!supportSealed(s,i),free=(effect)=>canSupport&&supportFree(p,effect);
 const ending=p.hand.find(c=>c.special==='curtain');if(ending&&curtainOK(s,i,ending.uid))return {type:'curtain',card:ending.uid};
 if(ticketCount(p)){const t=items(p).find(c=>c.item==='ticket');return {type:'ticket',id:t.uid};}
 if(canSupport&&(hasLeader(p,'hana')||hasLeader(p,'queen')&&p.queenTurn!==s.turn)&&p.chips>=2&&p.deck.length&&p.hand.some(c=>actors(p,c)&&p.vol>=requiredVoltage(p,c)))return {type:'support',effect:'draw'};
 if(canSupport&&hasLeader(s.players[1-i],'fukurou')&&p.chips>=2&&p.deck.length&&p.hand.length<4&&ready)return {type:'support',effect:'draw'};
 const ev=(id,extra={})=>({type:'event',id,memory:autoPay(p,id),...extra});
 for(const id of ['threeYokai','primaryJustice','allOurKids','tenpuMikan','breakCage','royalFlush'])if(eventOK(s,i,id))return ev(id);
 if(canSupport&&familySupportOK(s,i)&&(p.chips>=3||free('family'))){const o=familyOptions(s,i),q=s.players[1-i],target=[...o.targets].sort((a,b)=>fanPoints(q,b)-fanPoints(q,a))[0],lowest=[...o.marked].sort((a,b)=>fanPoints(q,a)-fanPoints(q,b))[0],from=(!o.canPlace||lowest&&fanPoints(q,lowest)<0)?lowest:null;if(target&&fanPoints(q,target)>(from?fanPoints(q,from):0))return {type:'support',effect:'family',target:target.uid,...(from?{from:from.uid}:{}),free:free('family')};}

 if(eventOK(s,i,'mizuchi')&&p.deck.length)return ev('mizuchi',{target:p.star||p.team[0]});
 if(eventOK(s,i,'juliet')&&ready<2)return ev('juliet');
 if(eventOK(s,i,'shion')&&familyLimit(p)<2&&familyOptions(s,i).targets.some(f=>fanPoints(s.players[1-i],f)>0))return ev('shion');
 if(eventOK(s,i,'madoka')&&p.deck.length>=2)return ev('madoka');
 if(eventOK(s,i,'urumi')&&Math.floor(p.stimulus||0)>0&&score(p)+Math.floor(p.stimulus)>=winTarget(s)&&!p.kagamiScoreUntil)return ev('urumi');
 if(eventOK(s,i,'nitro')&&p.modDeck?.length&&(modTargets(p).length||p.deck.length))return ev('nitro');if(eventOK(s,i,'kagami')&&s.players[1-i].events.some(e=>!e.used))return ev('kagami');
 for(const id of ['kazuna','mio','yuu','chris'])if(eventOK(s,i,id)&&(id==='kazuna'?!!p.goal:id==='mio'?(p.experience||0)<8||p.team.includes('mio')&&!p.ready[p.team.indexOf('mio')]:id==='yuu'?true:(p.wealth||0)>=4))return ev(id);
 if(eventOK(s,i,'shiro')&&s.players[1-i].hand.some(c=>c.special==='painted'))return ev('shiro');
 if(eventOK(s,i,'hibiki')&&(p.vol>=300?(score(p)+15>=winTarget(s)||!p.deck.length&&!p.hand.length):!p.deck.length))return ev('hibiki');
 if(cashCount(p)>=2)return {type:'buy',item:p.vol>=60?'drinkRed':'support'};
 if(eventOK(s,i,'kana')&&p.memory.filter(c=>c.owner==='kana'&&!autoPay(p,'kana').includes(c.uid)).length+score(p)>=winTarget(s))return ev('kana');
 if(eventOK(s,i,'riri')&&(score(p)+Math.min(6,Math.max(0,s.players[1-i].fans.length-3))>=winTarget(s)||s.players[1-i].fans.length>=8))return ev('riri');
 if(eventOK(s,i,'chitose')){const q=s.players[1-i],targets=q.team.filter(id=>!hasLeader(q,id)&&!q.startLocked?.includes(id));return ev('chitose',{target:targets[0]});}
 if(eventOK(s,i,'kokone')&&(p.rehearsal||p.hand.some(c=>c.n===3&&!['painted','curtain','future'].includes(c.special))))return ev('kokone');
 if(eventOK(s,i,'mitama'))return ev('mitama');
 if(eventOK(s,i,'tenko')&&(ready===0||p.hand.length<3))return ev('tenko');
 if(eventOK(s,i,'mitsuha')&&unlocked(s,i).some(f=>f.type!=='local'))return ev('mitsuha');
 if(eventOK(s,i,'miyabi')&&!p.volGuard)return ev('miyabi');
 if(eventOK(s,i,'kono'))return ev('kono');
 if(eventOK(s,i,'misa')){const own=score(p),drinks=drinkItems(p).reduce((n,c)=>n+DRINKS[c.item].fan,0);if(own+drinks+2>=winTarget(s)||ready===0)return ev('misa');}
 if(eventOK(s,i,'mimizuku'))return ev('mimizuku');
 if(eventOK(s,i,'fukurou')&&(s.players[1-i].chips>=3||!p.deck.length&&!p.hand.length))return ev('fukurou');
 for(const id of ['lastCall','sleeplessCity','wovenBond','ovation','borrowedWarmth','commandApplause'])if(eventOK(s,i,id)&&(id!=='commandApplause'||ready<2||!p.hand.length))return ev(id);
 if(eventOK(s,i,'dualThunder'))return ev('dualThunder');
 if(eventOK(s,i,'springDuo'))return ev('springDuo');
 if(eventOK(s,i,'rakugaki'))return ev('rakugaki');
 if(eventOK(s,i,'truth'))return ev('truth');
 if(eventOK(s,i,'origin')&&(s.players[1-i].hand.some(discardable)||s.players[1-i].chips||!p.deck.length&&!p.hand.length))return ev('origin');
 if(eventOK(s,i,'foxfire')&&(p.vol<160||s.players[1-i].vol>=20||!p.deck.length&&!p.hand.length))return ev('foxfire');
 if(eventOK(s,i,'tempest'))return ev('tempest');
 if(eventOK(s,i,'nightmare'))return ev('nightmare');
 if(eventOK(s,i,'detatoko'))return ev('detatoko');
 if(eventOK(s,i,'vengeance')&&(score(p)+4>=winTarget(s)||p.team.some((id,j)=>(id==='emi'||id==='aya')&&!p.ready[j])))return ev('vengeance');
 if(eventOK(s,i,'ayame'))return ev('ayame');
 if(eventOK(s,i,'duo'))return ev('duo',{target:p.team.filter(id=>!hasLeader(p,id)).sort((a,b)=>({natsume:5,hana:4,nina:4,kayo:4,hibiki:4,mitama:2}[b]||2)-({natsume:5,hana:4,nina:4,kayo:4,hibiki:4,mitama:2}[a]||2))[0]});
 if(eventOK(s,i,'request')&&p.hand.length<6)return ev('request');
 if(eventOK(s,i,'solo')&&!p.soloSpot&&p.hand.some(c=>c.n===3&&!c.special&&p.ready[p.team.indexOf(c.owner)]&&p.ready.filter(Boolean).length<3))return ev('solo');
 if(eventOK(s,i,'lastOrder')&&(p.chips>=9||score(p)+Math.floor(Math.min(9,p.chips)/3)>=winTarget(s)||!ready))return ev('lastOrder',{amount:Math.floor(Math.min(9,p.chips)/3)*3});
 if(eventOK(s,i,'finale')&&(!ready||score(p)+p.ready.filter(x=>!x).length>=winTarget(s)))return ev('finale');
 if(eventOK(s,i,'scene')&&leaders(s.players[1-i]).length===1)return ev('scene');
 if(eventOK(s,i,'rampage')&&ready>0){const target=Math.min(volTarget,Math.max(60,...p.hand.filter(c=>actors(p,c)).map(c=>song(c).need)));if(p.vol<target&&score(s.players[1-i])+5<winTarget(s))return ev('rampage');}
 if(eventOK(s,i,'collection')&&(teddyCount(p)<2||p.events.some(e=>e.id==='nina'&&!e.used)))return ev('collection');
 if(eventOK(s,i,'buzz')&&p.hand.some(c=>actors(p,c)&&p.vol>=requiredVoltage(p,c)))return ev('buzz');
 if(eventOK(s,i,'scandal')&&(score(p)>=16||p.fans.length<=4||p.fans.some(f=>fanPoints(p,f)<1)))return ev('scandal');
 if(hasLeader(p,'hikari')&&!p.hikariSkillUsed&&p.vol>=100&&p.hand.filter(discardable).length>=4&&(ready===0||p.chips<2&&p.hand.length>=6))return {type:'leaderSkill',discard:p.hand.filter(discardable).sort((a,b)=>b.n-a.n).slice(0,3).map(c=>c.uid)};
 if(eventOK(s,i,'moe')&&(p.deck.length||hasLeader(p,'moe')&&moeTargets(s,i).length||(hasLeader(p,'rai')||hasLeader(p,'dragon'))&&!s.row.some(f=>f.lock===i)))return ev('moe');
 if(hasLeader(p,'moe')&&free('hold')&&moeTargets(s,i).length)return {type:'support',effect:'hold',target:moeTargets(s,i)[0],free:true};
 if(free('draw')&&p.deck.length&&p.hand.length<5)return {type:'support',effect:'draw',free:true};
 if(p.moeDouble&&p.service<serviceLimit(p)&&ready){const j=p.ready.findIndex((v,j)=>v&&!p.hand.some(c=>c.owner===p.team[j]&&c.n===1));return {type:'service',actor:j>=0?j:p.ready.findIndex(Boolean)};}
 if(eventOK(s,i,'akina')){const candidates=p.hand.filter(c=>memoryable(c)&&(c.n===3||p.hand.filter(h=>h.owner===c.owner&&h.n===c.n).length>1));if(candidates.length&&((hasLeader(p,'hakka')&&p.ready.some(x=>!x)&&p.hand.some(c=>p.vol>=requiredVoltage(p,c)))||p.hand.length>6&&p.events.some(e=>e.id!=='akina'&&!e.used)))return ev('akina',{targets:candidates.slice(0,3).map(c=>c.uid)});}
 if(eventOK(s,i,'nina')&&teddyCount(p)>0&&(score(p)+Math.min(2,teddyCount(p))>=winTarget(s)||teddyCount(p)>=2||!p.deck.length||ready===0))return ev('nina');
 if(eventOK(s,i,'emi'))return ev('emi',{target:(s.players[1-i].fans.find(f=>fanPoints(s.players[1-i],f)===1&&f.type==='trouble')||s.players[1-i].fans.find(f=>fanPoints(s.players[1-i],f)===1)).uid});
 if(eventOK(s,i,'aya')&&ayaEventCount(p)>0&&(ayaEventCount(p)>=3||score(p)+ayaEventCount(p)>=winTarget(s)||!p.deck.length))return ev('aya');
 if(eventOK(s,i,'hikari')&&score(p)+whiteoutPoints(p.discard.length+autoPay(p,'hikari').filter(uid=>p.memory.some(c=>c.uid===uid)).length)>=winTarget(s))return ev('hikari');
 if(eventOK(s,i,'viewing')&&!p.liveViewing)return ev('viewing');
 if(eventOK(s,i,'overcome')&&p.deck.length&&p.hand.length<6)return ev('overcome');
 if(eventOK(s,i,'mc')&&p.fans.length&&!p.fanShield)return ev('mc');
 if(eventOK(s,i,'haru')&&[...unlocked(s,i),...(fansProtected(s,1-i,i)?[]:s.players[1-i].fans)].some(f=>f.type==='dream'))return ev('haru');
 if(eventOK(s,i,'hakka')&&(score(p)+2+Math.floor((p.memory.length-autoPay(p,'hakka').filter(x=>p.memory.some(c=>c.uid===x)).length)/3)>=winTarget(s)||p.memory.length>=7||!p.deck.length))return ev('hakka');
 if(eventOK(s,i,'homura')&&p.hand.some(c=>actors(p,c)&&p.vol>=requiredVoltage(p,c)))return ev('homura');
 if(eventOK(s,i,'wit')&&p.deck.length)return ev('wit',{hand:p.hand.filter(memoryable).sort((a,b)=>b.n-a.n)[0].uid});
 if(eventOK(s,i,'trouble')&&!fansProtected(s,1-i,i)&&s.players[1-i].fans.length>=2)return ev('trouble');
 if(eventOK(s,i,'redo')&&unlocked(s,i).filter(f=>f.type==='trouble').length>=2)return ev('redo');
 if(eventOK(s,i,'switch')&&leaders(p).length===1&&(hasLeader(p,'rai')||hasLeader(p,'dragon'))&&p.team.includes('natsume')&&p.vol>=100)return ev('switch',{leader:'natsume'});
 if(eventOK(s,i,'shio')&&score(p)+(p.vol>=180?7:3)>=winTarget(s))return ev('shio');
 if(eventOK(s,i,'kayo')&&p.hand.filter(discardable).length>=3&&(estimate(s,i,acquisitionCount(p,p.hand.length))>=winTarget(s)-score(p)||p.hand.length>=5))return ev('kayo',{discard:p.hand.filter(discardable).sort((a,b)=>b.n-a.n).slice(0,3).map(c=>c.uid)});
 if(eventOK(s,i,'natsume')&&p.hand.some(c=>actors(p,c)&&p.vol>=requiredVoltage(p,c)))return ev('natsume');
 if(eventOK(s,i,'machi')){
 const bad=unlocked(s,i).filter(f=>f.type==='trouble'||f.type==='heavy'&&p.vol<100);if(bad.length)return ev('machi',{targets:bad.map(f=>f.uid)});
 }
 if(eventOK(s,i,'rai')&&s.audience.some(f=>f.type==='core')){
 const target=unlocked(s,i).find(f=>f.type==='trouble'||f.type==='light');if(target&&p.hand.some(c=>actors(p,c)&&p.vol>=requiredVoltage(p,c)))return ev('rai',{target:target.uid});
 }
 if(canSupport&&(hasLeader(p,'rai')||hasLeader(p,'dragon'))&&(p.chips>=lockCost(s,i)||free('lock'))&&!s.row.some(f=>f.lock===i)){
 const core=unlocked(s,i).find(f=>f.type==='core'&&f.lock===null);
 if(core&&(p.vol<60||ready===0))return {type:'support',effect:'lock',target:core.uid,free:free('lock')};
 }
 let best=null,bestValue=-1;
 for(const c of p.hand){
 const aa=actors(p,c);if(!aa)continue;const d=song(c);
 if(p.vol<requiredVoltage(p,c)||volTarget>=180&&p.vol<volTarget||c.owner==='shiro'&&!c.special&&p.vol<100||c.owner==='misa'&&p.chips>=2&&drinkItems(p).length<3||c.owner==='nina'&&c.n>1&&teddyCount(p)<2&&p.events.some(e=>e.id==='nina'&&!e.used)){
 const value=Math.min(d.vol,Math.max(0,volTarget-p.vol))/d.n*.12+(c.owner==='shiro'&&!c.special?1.1/c.n:c.owner==='misa'&&p.chips>=2?.7/c.n:c.owner==='kayo'?.9*(c.n===3?2:1):c.owner==='ayame'?1/c.n:c.owner==='hana'?.5:c.owner==='hakka'?.7:c.owner==='nina'&&c.n>1?(teddyCount(p)<2?.75:.25):0);
 const resourceBonus=!p.songSeal?(c.owner==='fukurou'?.6/c.n:c.owner==='kagami'&&!s.players[1-i].kagamiChipReduceUntil?.35/c.n:0):0;
 if(value+resourceBonus+(!p.songSeal&&['mizuchi','juliet','minerva'].includes(c.owner)?.6/d.n:0)>bestValue){bestValue=value+resourceBonus+(!p.songSeal&&['mizuchi','juliet','minerva'].includes(c.owner)?.6/d.n:0);best={type:'play',card:c.uid,actors:aa,mode:'vol',...(canMiyabiDebuff(c,'vol')?{debuff:!p.songSeal&&p.chips>=1&&!s.players[1-i].volGuard&&s.players[1-i].vol>=40}:{})};}
 }
 if(p.vol>=requiredVoltage(p,c)&&!['painted','curtain','future'].includes(c.special)){
 const n=fanCount(p,c)+(!p.songSeal&&c.owner==='mimino'&&s.players[1-i].fans.length>=6&&p.chips>=(c.n===3?2:1)?(c.n===3?2:1):0)+forecastBonus(s,i,c)+(c.owner===p.star&&growth(p)[1]?1:0)+(!p.songSeal&&c.owner==='ichiru'&&c.n===3&&p.vol>=60?2:0)+(!p.songSeal&&c.owner==='maimai'&&c.n===3?Math.min(3,items(p).filter(c=>c.item==='meat').length):0)+(!p.songSeal&&c.owner==='hataori'&&c.n===3&&p.hand.filter(x=>!x.special&&x.uid!==c.uid).length>=2?2:0)+(!p.songSeal&&c.owner==='iehime'&&c.n===3&&p.smallSongTurn===s.turn?2:0)+(!p.songSeal&&c.owner==='sickle'&&c.n===3&&remembered(p,c)?2:0)+(!p.songSeal&&c.owner==='urumi'?Math.floor(p.stimulus||0):0),boost=!p.songSeal&&c.owner==='natsume'&&c.n<3&&p.vol>=d.need+10;
 let value=(!p.songSeal&&c.owner==='kokone'&&p.deck.length?.8/d.n:0)+(!p.songSeal&&c.owner==='chitose'&&c.n>1&&!fansProtected(s,1-i,i)&&s.players[1-i].fans.some(f=>fanPoints(s.players[1-i],f)===1)?.9/d.n:0)+(c.owner==='mimizuku'&&s.row[0]&&fanPoints(p,s.row[0])===1?(c.n===3?2:1)*.3/d.n:0)+(!p.songSeal&&c.owner==='fukurou'&&(items(s.players[1-i]).length+(s.players[1-i].fanChips||0))>0?.6/d.n:0)+(!p.songSeal&&c.owner==='akina'?.6/d.n:0)+estimate(s,i,n+(boost?1:0))/d.n+(c.owner==='ayame'&&c.n===3?1/d.n:0)+(c.owner==='machi'&&c.n>1&&s.players[1-i].fans.length?.8/d.n:0)+(c.owner==='hana'&&c.n===3?.2:0)+(c.owner==='moe'&&(c.n===3||!p.moeDouble&&p.service<serviceLimit(p))?.4:0);
 if(hasLeader(p,'mitama'))value-=Math.min(20,p.vol)*.02/d.n;
 if(!p.songSeal&&c.owner==='mitama'&&!c.special&&p.vol===requiredVoltage(p,c))value+=Math.min(20,maxVoltage(p)-p.vol)*.02/d.n;
 if(!p.songSeal&&c.owner==='kono'&&c.n===3)value+=.8/d.n;
 if(!p.songSeal&&c.owner==='chris'&&(p.wealth||0)<6)value+=.4/d.n;
 if(!p.songSeal&&c.owner==='homura'){const mute=f=>f.type==='trouble'?{...f,muted:true}:f;value+=(estimate({...s,row:s.row.map(mute),audience:s.audience.map(mute)},i,n)-estimate(s,i,n))/d.n;}
 if(!p.songSeal&&c.owner==='yuu')value+=Math.max(0,yuuBorrowValue(s,i,fanCount(p,c,true)))/c.n;
 if(hasLeader(p,'ageha')&&c.owner==='ageha'&&p.forecast&&!p.forecast.used&&p.forecast.turn<s.turn&&p.firstNormalTurn!==s.turn&&p.forecast.n===c.n)value+=2+(p.forecastStreak||0)*2;
 if(!p.songSeal&&c.owner==='hotaru'&&s.players[1-i].fans.length)value+=(c.n===3?2: p.chips>=1?.7:0)/c.n;
 if(!p.songSeal&&c.owner==='queen'&&c.n===3)value+=(hasLeader(p,'juliet')?2:1)*.3/c.n+(p.chips+(hasLeader(p,'juliet')?2:1)>=3?.3:0);
 if(!p.songSeal&&c.owner==='ageha')value+=.5/c.n;
 if(!p.songSeal&&c.owner==='juliet')value+=(c.n===3&&hasLeader(p,'juliet')?2:c.n>1?1:0)*.3/c.n;
 if(!p.songSeal&&c.owner==='minerva')value+=.5/c.n;
 if(!p.songSeal&&c.owner==='shion'&&s.players[1-i].fans.length<=6)value+=(c.n>=2?2:1)*.3/c.n;
 if(!p.songSeal&&c.owner==='kagami'&&!s.players[1-i].kagamiChipReduceUntil)value+=.35/c.n;if(c.mod==='encore')value+=.65/c.n;if(estimate(s,i,n+(boost?1:0))+score(p)>=winTarget(s))value+=50;
 let pick=false;
 if(!p.songSeal&&c.owner==='rai'&&(c.n!==1||p.chips>=1)){
 const row=unlocked(s,i),count=acquisitionCount(p,c.n===3?2:1);let top=count===1?Math.max(0,...row.map(f=>fanPoints(p,f))):0;if(count===2){for(let j=0;j<row.length;j++)for(let k=j+1;k<row.length;k++)top=Math.max(top,estimate({...s,row:[row[j],row[k]]},i,2));}if(count>0&&top/d.n>value){value=top/d.n;pick=true;}
 }
 if(value>bestValue){bestValue=value;best={type:'play',card:c.uid,actors:aa,mode:'fan',boost,pick,...(c.owner==='yuu'?{borrow:yuuBorrowValue(s,i,fanCount(p,c,true))>0}:{}),...(canMiyabiDebuff(c,'fan')?{debuff:!p.songSeal&&p.chips>=1&&!s.players[1-i].volGuard&&s.players[1-i].vol>=40}:{})};}
 }
 }
 // Avoid delaying FAN acquisition for MAXIMUM before its memory cost is nearly available.
 if(best?.type==='play'&&best.mode==='vol'&&hasLeader(p,'hibiki')&&p.vol>=100&&p.vol<300&&paymentCards(p).length<EVENTS.hibiki.cost[1]){
 const choices=p.hand.map(c=>({c,actors:actors(p,c)})).filter(x=>x.actors&&playOK(s,i,x.c,x.actors,'fan')&&!['painted','curtain','future'].includes(x.c.special)&&fanCount(p,x.c)>0);
 choices.sort((a,b)=>estimate(s,i,fanCount(p,b.c))/b.c.n-estimate(s,i,fanCount(p,a.c))/a.c.n);
 if(choices.length){const x=choices[0];return {type:'play',card:x.c.uid,actors:x.actors,mode:'fan'};}
 }
 if(best&&(bestValue>.05||best.mode==='fan'&&!p.deck.length))return best;
 const painted=p.hand.find(c=>c.special==='painted'&&actors(p,c));if(painted)return {type:'play',card:painted.uid,actors:actors(p,painted),mode:'vol'};
 if(free('draw')&&p.deck.length)return {type:'support',effect:'draw',free:true};
 if(canSupport&&hasLeader(p,'moe')&&p.chips>=3&&ready===0&&moeTargets(s,i).length)return {type:'support',effect:'hold',target:moeTargets(s,i)[0]};
 if(canSupport&&p.chips>=refreshCost(p)&&ready<2&&p.hand.some(c=>p.vol>=requiredVoltage(p,c)))return {type:'support',effect:'refresh'};
 if(eventOK(s,i,'hana')){
 const at=p.ready.findIndex((r,j)=>!r&&p.hand.some(c=>c.owner===p.team[j]&&c.n<=ready+1));if(at>=0)return ev('hana',{actor:at});
 }
 if(canSupport&&p.chips>=2&&p.deck.length&&(p.hand.length<4||ready>0))return {type:'support',effect:'draw'};
 if(p.service<serviceLimit(p)&&ready)return {type:'service',actor:p.ready.findIndex(Boolean)};
 return {type:'end',...(hasLeader(p,'ayame')&&p.chips>=2?{ticket:true}:{})};
}
// Deterministic timeout: finish already-triggered choices, then end this turn.
function timeout(s){if(s.winner!==null)return s;process(s);const turn=s.turn;let guard=0;while(s.pending&&s.turn===turn&&s.winner===null){if(++guard>512)throw Error('効果の自動処理が上限に達しました');dispatch(s,{type:'choose',value:s.pending.options[0]});}if(s.winner===null&&s.turn===turn){log(s,turnSeconds(s)+'秒経過：未確定の操作を取り消してターン終了');dispatch(s,{type:'end',skipEndSkill:true});}return s;}
function structuredChoices(v){if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).length>2)throw Error('追加効果の指定が不正です');const out={};for(const [k,a] of Object.entries(v)){if(!['urumiVol','urumiFan','minervaVol','minervaFan','misaPurple','akinaReturn','miminoBoost','ichiruFan','hotaruPay','ayaReady'].includes(k)||!Array.isArray(a)||a.length<1||a.length>2||a.some(x=>typeof x!=='boolean'))throw Error('追加効果の指定が不正です');out[k]=a.slice();}return out;}
function validateAction(a){if(!a||typeof a!=='object'||Array.isArray(a))throw Error('操作が不正です');const str=x=>typeof x==='string'&&x.length>0&&x.length<=60,ids=x=>Array.isArray(x)&&x.length<=256&&x.every(str),actor=x=>Number.isInteger(x)&&x>=0&&x<5;let out={type:a.type};
 if(a.type==='end'&&(a.ticket===undefined||typeof a.ticket==='boolean')&&(a.skipEndSkill===undefined||typeof a.skipEndSkill==='boolean'))return {...out,...(a.ticket!==undefined?{ticket:a.ticket}:{}),...(a.skipEndSkill!==undefined?{skipEndSkill:a.skipEndSkill}:{})};
 if(a.type==='buy'&&typeof a.item==='string'&&Object.hasOwn(SHOP,a.item))return {...out,item:a.item};
 if(['curtain','future'].includes(a.type)&&str(a.card))return {...out,card:a.card};
 if(a.type==='ticket'&&str(a.id))return {...out,id:a.id};
 if(a.type==='leaderSkill'&&ids(a.discard)&&a.discard.length===3)return {...out,discard:[...a.discard]};
 if(a.type==='choose'&&str(a.value))return {...out,value:a.value};
 if(a.type==='service'&&actor(a.actor))return {...out,actor:a.actor};
 if(a.type==='support'&&['draw','refresh','lock','hold','family','luck'].includes(a.effect)&&(!['lock','hold','family','luck'].includes(a.effect)||str(a.target))&&(a.from===undefined||['family','luck'].includes(a.effect)&&str(a.from))&&(a.free===undefined||typeof a.free==='boolean'))return {...out,effect:a.effect,...(a.target?{target:a.target}:{}),...(a.from?{from:a.from}:{}),...(a.free!==undefined?{free:a.free}:{})};
 if(a.type==='play'&&str(a.card)&&['vol','fan'].includes(a.mode)&&Array.isArray(a.actors)&&a.actors.length<=3&&a.actors.every(actor)&&[a.boost,a.pick,a.debuff,a.modify,a.borrow].every(x=>x===undefined||typeof x==='boolean'))return {...out,card:a.card,mode:a.mode,actors:[...a.actors],boost:!!a.boost,pick:!!a.pick,modify:!!a.modify,...(a.choices!==undefined?{choices:structuredChoices(a.choices)}:{}),...(a.borrow!==undefined?{borrow:a.borrow}:{}),...(a.debuff!==undefined?{debuff:a.debuff}:{})};
 if(a.type==='event'&&typeof a.id==='string'&&Object.hasOwn(EVENTS,a.id)&&ids(a.memory)&&[a.discard,a.targets].every(x=>x===undefined||ids(x))&&[a.target,a.hand,a.leader].every(x=>x===undefined||x===null||str(x))&&(a.actor===undefined||a.actor===null||actor(a.actor))&&(a.amount===undefined||Number.isInteger(a.amount)&&(a.id==='lastOrder'?[3,6,9].includes(a.amount):a.amount>=1&&a.amount<=5)))return {...out,id:a.id,memory:[...a.memory],discard:a.discard||[],targets:a.targets||[],target:a.target,hand:a.hand,leader:a.leader,actor:a.actor,...(a.amount!==undefined?{amount:a.amount}:{})};
 throw Error('操作が不正です');}
function peerAction(s,a,i){if(s.winner!==null)throw Error('ライブは終了しています');if((s.pending?.p??s.active)!==i)throw Error('相手の手番です');const clean=validateAction(a),copy=JSON.parse(JSON.stringify(s));dispatch(copy,clean);return copy;}
function publicView(s,i){const v=JSON.parse(JSON.stringify(s)),remap=x=>x===null?null:x===i?0:1;delete v.seed;delete v.serial;delete v.clock;delete v.songContinuation;delete v.roleSong;if(v.quizLast)v.quizLast.p=remap(s.quizLast.p??s.active);if(v.logSeats)v.logSeats=v.logSeats.map(p=>p===null?null:remap(p));if(v.lottery)v.lottery={count:s.lottery.length};if(v.lotteryLast)v.lotteryLast.p=remap(s.lotteryLast.p);v.queue=[];v.audienceCoreCount=s.audience.filter(f=>f.type==='core').length;v.audienceHasInfluencer=s.audience.some(f=>f.type==='influencer');
 v.audience=s.audience.map((f,j)=>j<2&&s.pending?.p===i&&s.pending.kind==='raiPick'&&(s.pending.options.includes(f.uid)||s.pending.selected?.includes(f.uid))?{...f}:{uid:'hidden-a-'+j,type:null,lock:null});
 v.players=[i,1-i].map((who,j)=>{const p=JSON.parse(JSON.stringify(s.players[who]));p.modDeck=(p.modDeck||[]).map(()=>null);p.deck=p.deck.map((c,k)=>j===0&&s.pending?.p===i&&s.pending.kind==='akinaDraw'&&k<3?{...c}:{uid:'hidden-d-'+j+'-'+k});if(j){p.hand=p.hand.map((_,k)=>({uid:'hidden-h-'+k}));p.events=p.events.map(e=>e.used?e:{id:null,used:false,lastTurn:null});}for(const f of p.fans)f.lock=remap(f.lock);return p;});
 v.row.forEach(f=>f.lock=remap(f.lock));v.active=remap(s.active);v.first=remap(s.first);v.winner=remap(s.winner);if(v.pending){v.pending.p=remap(s.pending.p);if(s.pending.p!==i){v.pending.options=[];if(v.pending.selected)v.pending.selected=[];if(v.pending.cards)delete v.pending.cards;if(v.pending.source!==undefined)v.pending.source=remap(v.pending.source);if(v.pending.kind==='familyTarget')delete v.pending.from;v.pending.text='相手が効果を選択しています';}}
 v.log=v.log.map(t=>t.replace(/あなた|CPU/g,x=>(x==='あなた'?0:1)===i?'あなた':'相手'));return v;}
return {ORIGINAL_CARDS,teamSize,winTarget,chitoseThreshold,serviceLimit,refreshCost,turnSeconds,whiteoutPoints,songChoiceKeys,EXTRA_CARDS,cardSeries,ROLE_TUNING,PRISM,futureOK,luckOptions,luckCost,luckOK,lockCost,curtainOK,eventData,starCounts,counterOptions,familyLimit,familyOptions,familySupportOK,MODS,canModify,modTargets,leaders,hasLeader,songPeople,driftExtraCost,driftSources,canMitsuhaSwap,CHAR,COMMON,DUETS,TRIOS,COLLABS,EVENTS,FAN,LOTTERY,DRINKS,SHOP,cashCount,canMiyabiDebuff,requiredVoltage,drinkItems,maxVoltage,acquisitionCount,discardable,memoryable,songArt,ticketCount,song,detail,create,dispatch,playOK,score,fanPoints,fanCount,items,teddyCount,fansProtected,ayaEventCount,moeTargets,supportFree,supportSealed,paymentCards,paymentOK,eventOK,actors,autoPay,ai,estimate,timeout,validateAction,peerAction,publicView};
})();

export {IDOL};
