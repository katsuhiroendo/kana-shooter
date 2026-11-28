const words = {
  hira: [
    'sora:そら neko:ねこ asa:あさ inu:いぬ umi:うみ yama:やま ame:あめ hana:はな hoshi:ほし mizu:みず',
    'kagi:かぎ kaze:かぜ mado:まど ringo:りんご enpitsu:えんぴつ sanpo:さんぽ usagi:うさぎ tebukuro:てぶくろ budou:ぶどう kaban:かばん',
    'kitte:きって zasshi:ざっし gakkou:がっこう ocha:おちゃ shashin:しゃしん kyaku:きゃく densha:でんしゃ jisho:じしょ kyou:きょう issho:いっしょ',
    'benkyou:べんきょう ryouri:りょうり matcha:まっちゃ shuppatsu:しゅっぱつ byouin:びょういん jugyou:じゅぎょう ryokou:りょこう oshougatsu:おしょうがつ shukudai:しゅくだい yuubinkyoku:ゆうびんきょく',
    'arigatou:ありがとう sumimasen:すみません ohayou:おはよう konnichiwa:こんにちは sayounara:さようなら daijoubu:だいじょうぶ onegaishimasu:おねがいします gomennasai:ごめんなさい hajimemashite:はじめまして douitashimashite:どういたしまして',
    'taberu:たべる nomu:のむ hanasu:はなす kiku:きく miru:みる iku:いく kaeru:かえる kaku:かく yomu:よむ au:あう',
    'oishii:おいしい tanoshii:たのしい omoshiroi:おもしろい kawaii:かわいい takai:たかい yasui:やすい shizuka:しずか nigiyaka:にぎやか benri:べんり genki:げんき',
    'kinou:きのう kyou:きょう ashita:あした mainichi:まいにち getsuyoubi:げつようび nichiyoubi:にちようび ue:うえ shita:した migi:みぎ hidari:ひだり',
    'reizouko:れいぞうこ sentakuki:せんたくき tokei:とけい daidokoro:だいどころ genkan:げんかん kouen:こうえん eki:えき ginkou:ぎんこう toshokan:としょかん kousaten:こうさてん',
    'ureshii:うれしい kanashii:かなしい tsukareta:つかれた onakagasuita:おなかがすいた nodogakawaita:のどがかわいた shiawase:しあわせ shinpai:しんぱい maniau:まにあう kiwotsukete:きをつけて ganbatte:がんばって'
  ],
  kata: [
    'basu:バス terebi:テレビ kamera:カメラ anime:アニメ remon:レモン tomato:トマト miso:ミソ sando:サンド sarada:サラダ rajio:ラジオ',
    'koohii:コーヒー pan:パン keeki:ケーキ suupu:スープ biiru:ビール mootaa:モーター takushii:タクシー nooto:ノート chiizu:チーズ karee:カレー',
    'beddo:ベッド kappu:カップ sakkaa:サッカー shatsu:シャツ poketto:ポケット koppu:コップ surippa:スリッパ torakku:トラック matchi:マッチ rokku:ロック',
    'paatii:パーティー nyuusu:ニュース menyuu:メニュー chokoreeto:チョコレート juusu:ジュース kyabetsu:キャベツ sukii:スキー supootsu:スポーツ sukaato:スカート gitaa:ギター',
    'hoteru:ホテル depaato:デパート resutoran:レストラン suupaa:スーパー erebeetaa:エレベーター esukareetaa:エスカレーター puuru:プール apaato:アパート biru:ビル suteeshon:ステーション',
    'sumaho:スマホ pasokon:パソコン apuri:アプリ kurikku:クリック sukuriin:スクリーン deeta:データ fairu:ファイル netto:ネット meeru:メール saito:サイト',
    'supuun:スプーン fooku:フォーク naifu:ナイフ dezaato:デザート aisu:アイス sandoitchi:サンドイッチ pasuta:パスタ piza:ピザ hanbaagaa:ハンバーガー suteeki:ステーキ',
    'suutsu:スーツ nekutai:ネクタイ seetaa:セーター buutsu:ブーツ mafuraa:マフラー kyappu:キャップ beruto:ベルト piasu:ピアス taoru:タオル hankachi:ハンカチ',
    'tisshu:ティッシュ disuko:ディスコ fasshon:ファッション firumu:フィルム kafe:カフェ sofaa:ソファ shefu:シェフ chekku:チェック uisukii:ウィスキー wootaa:ウォーター',
    'konpyuutaa:コンピューター intaanetto:インターネット eakon:エアコン rimokon:リモコン komyunikeeshon:コミュニケーション borantia:ボランティア anaunsaa:アナウンサー kurisumasu:クリスマス risaikuru:リサイクル orinpikku:オリンピック'
  ],
  kanji: [
    '駅:えき 山:やま 川:かわ 水:みず 花:はな 空:そら 雨:あめ 犬:いぬ 猫:ねこ 本:ほん',
    '電車:でんしゃ 入口:いりぐち 出口:でぐち 切符:きっぷ 会社:かいしゃ 学校:がっこう 写真:しゃしん 名前:なまえ 仕事:しごと 電話:でんわ',
    '食べる:たべる 飲む:のむ 読む:よむ 書く:かく 買う:かう 乗る:のる 行く:いく 帰る:かえる 聞く:きく 見る:みる',
    '今日:きょう 明日:あした 昨日:きのう 時間:じかん 友達:ともだち 家族:かぞく 先生:せんせい 部屋:へや 病院:びょういん 車:くるま',
    '父:ちち 母:はは 兄:あに 姉:あね 弟:おとうと 妹:いもうと 子ども:こども 元気:げんき 天気:てんき 休み:やすみ',
    '東:ひがし 西:にし 南:みなみ 北:きた 右:みぎ 左:ひだり 銀行:ぎんこう 郵便局:ゆうびんきょく 図書館:としょかん 公園:こうえん',
    '話す:はなす 待つ:まつ 呼ぶ:よぶ 泳ぐ:およぐ 走る:はしる 歩く:あるく 働く:はたらく 教える:おしえる 習う:ならう 会う:あう',
    '新しい:あたらしい 古い:ふるい 大きい:おおきい 小さい:ちいさい 楽しい:たのしい 難しい:むずかしい 優しい:やさしい 近い:ちかい 遠い:とおい 広い:ひろい',
    '旅行:りょこう 勉強:べんきょう 宿題:しゅくだい 質問:しつもん 教室:きょうしつ 料理:りょうり 地震:じしん 台風:たいふう 頭:あたま 体:からだ',
    '約束:やくそく 準備:じゅんび 説明:せつめい 案内:あんない 相談:そうだん 連絡:れんらく 経験:けいけん 予定:よてい 経済:けいざい 専門:せんもん'
  ]
};
const rows = ['あいうえお','かきくけこ','さしすせそ','たちつてと','なにぬねの','はひふへほ','まみむめも','や　ゆ　よ','らりるれろ','わ　を　ん'];
const extra = ['がぎぐげご','ざじずぜぞ','だぢづでど','ばびぶべぼ','ぱぴぷぺぽ','ぁぃぅぇぉ','ゃゅょっー','ゔ'];
const kana = (s, mode) => mode === 'kata' ? s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0)+96)) : s;

// Dynamic extension API for adding or customizing questions
window.KanaShooterContent = {
  words,
  rows,
  extra,
  kana,
  addWords(mode, levelIndex, newEntries) {
    if (!words[mode]) words[mode] = [];
    while (words[mode].length <= levelIndex) words[mode].push("");
    const str = Array.isArray(newEntries) ? newEntries.join(" ") : String(newEntries);
    words[mode][levelIndex] = (words[mode][levelIndex] ? words[mode][levelIndex] + " " : "") + str.trim();
  },
  setWords(mode, levelIndex, entries) {
    if (!words[mode]) words[mode] = [];
    while (words[mode].length <= levelIndex) words[mode].push("");
    words[mode][levelIndex] = Array.isArray(entries) ? entries.join(" ") : String(entries).trim();
  },
  setAllWords(customWords) {
    if (customWords && typeof customWords === "object") {
      for (const m of ["hira", "kata", "kanji"]) {
        if (customWords[m]) words[m] = customWords[m];
      }
    }
  }
};
