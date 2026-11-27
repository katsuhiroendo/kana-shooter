const words = {
  hira: [
    'sora:そら neko:ねこ asa:あさ inu:いぬ umi:うみ yama:やま ame:あめ hana:はな hoshi:ほし mizu:みず',
    'kagi:かぎ kaze:かぜ mado:まど zasshi:ざっし enpitsu:えんぴつ sanpo:さんぽ usagi:うさぎ tebukuro:てぶくろ budou:ぶどう kaban:かばん',
    'shashin:しゃしん kitte:きって gakkou:がっこう densha:でんしゃ benkyou:べんきょう ryouri:りょうり issho:いっしょ matcha:まっちゃ kyaku:きゃく shuppatsu:しゅっぱつ'
  ],
  kata: [
    'basu:バス terebi:テレビ kamera:カメラ anime:アニメ remon:レモン tomato:トマト miso:ミソ sando:サンド sarada:サラダ rajio:ラジオ',
    'koohii:コーヒー pan:パン keeki:ケーキ suupu:スープ biiru:ビール mootaa:モーター takushii:タクシー nooto:ノート seminaa:セミナー juusu:ジュース',
    'beddo:ベッド fooku:フォーク konpyuutaa:コンピューター kappu:カップ sakkaa:サッカー chekku:チェック tisshu:ティッシュ shatsu:シャツ poketto:ポケット paatii:パーティー'
  ],
  kanji: [
    '駅:えき 山:やま 川:かわ 水:みず 花:はな 空:そら 雨:あめ 犬:いぬ 猫:ねこ 本:ほん',
    '電車:でんしゃ 入口:いりぐち 出口:でぐち 切符:きっぷ 会社:かいしゃ 学校:がっこう 写真:しゃしん 名前:なまえ 仕事:しごと 電話:でんわ',
    '食べる:たべる 飲む:のむ 読む:よむ 書く:かく 買う:かう 乗る:のる 行く:いく 帰る:かえる 聞く:きく 見る:みる'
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
