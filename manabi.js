/* まなびラン（もとの けいさんラン）の 問題。走りながら 3つの 道から 答えを えらぶ。
   さんすう（1年の 計算）は app.js の quiz() が 作る。ここは 九九・ひらがな・カタカナ・かん字・えいご。
   かん字は やさしい・ふつう＝1年、むずかしい＝2年までの 字だけを つかう。
   1つの 問題＝[しるし, 正かい, まちがい1, まちがい2]（まちがいが ないものは おなじ なかまから えらぶ） */
const MANABI=(()=>{
  const SUBJ=[['san','🔢','さんすう'],['kuku','✖️','九九'],['hira','あ','ひらがな'],['kata','ア','カタカナ'],['kanji','字','かん字'],['eigo','🔤','えいご']];
  const L=s=>s.trim().split('\n').map(l=>l.trim().split(/\s+/));
  const D={
    hira:{
      easy:L(`🐶 いぬ
🐱 ねこ
🍎 りんご
🐟 さかな
🐦 とり
🚗 くるま
🌸 はな
⭐ ほし
🌙 つき
👟 くつ
🍊 みかん
🍓 いちご
🐮 うし
🐴 うま
🐢 かめ
🐙 たこ
🦀 かに
🐻 くま
🐵 さる
🦑 いか
🍉 すいか
🐭 ねずみ
🐰 うさぎ
🍑 もも`),
      normal:L(`🔑 かぎ かき がぎ
🐘 ぞう そう ぞお
🍇 ぶどう ふどう ぶとう
🐝 はち ぱち はぢ
🐸 かえる がえる かへる
🍙 おにぎり おにきり おにぎい
🦊 きつね ぎつね きづね
🥁 たいこ だいこ たいご
🌈 にじ にし にぢ
🍆 なす なず なつ
🐳 くじら くぢら ぐじら
🦉 ふくろう ふくろお ぶくろう
🍄 きのこ きのご ぎのこ
🐓 にわとり にはとり にわどり
🎆 はなび はなひ ばなび
🧦 くつした ぐつした くつじた
🐞 てんとうむし てんとおむし でんとうむし
🍂 おちば おちぱ おちは`),
      hard:L(`🚂 きしゃ きしや きしょ
🍵 おちゃ おちや おちょ
💉 ちゅうしゃ ちゅしゃ ちゅうしや
🥒 きゅうり きゅり きうり
🐠 きんぎょ きんぎよ きんきょ
🥛 ぎゅうにゅう ぎゅにゅう ぎゅうにゅ
🏫 がっこう がっこ がつこう
🌏 ちきゅう ちきゅ ちきう
🥟 ぎょうざ ぎょざ ぎようざ
🚲 じてんしゃ じてんしや じでんしゃ
🦋 ちょうちょ ちょおちょ ちようちょ
🏥 びょういん びょおいん びょうい
🚒 しょうぼうしゃ しょぼうしゃ しょうぼうしや`)},
    kata:{
      easy:L(`🎂 ケーキ
🍞 パン
🍌 バナナ
🍅 トマト
🦁 ライオン
🐼 パンダ
🐧 ペンギン
🚀 ロケット
🚌 バス
📺 テレビ
🎹 ピアノ
🍈 メロン
📷 カメラ
🎸 ギター
🦍 ゴリラ
🐨 コアラ
🍕 ピザ
🧀 チーズ
🍦 アイス
🍩 ドーナツ`),
      normal:L(`🍞 パン バン パソ
🍌 バナナ パナナ バナメ
🦁 ライオン ライオソ ライヲン
🐼 パンダ バンダ パソダ
🧀 チーズ チース テーズ
🚌 バス パス バヌ
📺 テレビ テレピ テレヒ
🎹 ピアノ ビアノ ピアメ
🐨 コアラ ユアラ コアテ
🍕 ピザ ビザ ピサ
🍈 メロン メロソ ナロン
📷 カメラ カナラ ガメラ
🍮 プリン ブリン プリソ
🦍 ゴリラ コリラ ゴリテ
🎸 ギター キター ギクー
🍅 トマト ドマト トマド
🍦 アイス アイズ ヤイス
🐬 イルカ イルガ ルイカ`),
      hard:L(`🎂 ケーキ ケキ ケーキー
🚀 ロケット ロケツト ロケト
🧃 ジュース ジユース ジュス
🍫 チョコ チヨコ チョーコ
🥄 スプーン スプン スップン
🍩 ドーナツ ドナツ ドーナシ
☕ コーヒー コヒー コーヒ
🚕 タクシー タクシ タックシー
🎮 ゲーム ゲム ゲエム
🍛 カレー カレ カレエ
⚽ サッカー サツカー サッカ
👕 シャツ シヤツ シャッツ
🧣 マフラー マフラ マッフラー
🚁 ヘリコプター ヘリコプタ ヘリコップター
🥞 ホットケーキ ホツトケーキ ホットケキ`)},
    /* かん字：やさしい＝絵と 読みから（1年）、ふつう＝読みから（1年）、むずかしい＝読みから（2年）。まちがいは 形や 読みが にた 字 */
    kanji:{
      easy:L(`⛰️やま 山 出 上
🏞️かわ 川 小 三
🌳き 木 本 休
🔥ひ 火 水 大
💧みず 水 火 木
🌙つき 月 日 目
🌾た 田 日 口
🧍ひと 人 入 八
👄くち 口 日 田
👁️め 目 日 月
👂みみ 耳 目 王
✋て 手 子 千
🦶あし 足 正 石
☔あめ 雨 田 空
🌸はな 花 草 竹
🐶いぬ 犬 大 天
🪨いし 石 右 名
🎋たけ 竹 林 休
🐛むし 虫 中 口
🌲もり 森 林 木
👑おう 王 玉 土
🚗くるま 車 早 十
🐚かい 貝 見 目
💰かね 金 土 王`),
      normal:L(`した 下 上 土
うえ 上 下 土
いち 一 二 十
さん 三 二 川
ご 五 王 正
なな 七 十 九
きゅう 九 力 七
じゅう 十 千 七
ひゃく 百 白 日
みぎ 右 石 左
ひだり 左 右 石
はいる 入 人 八
おとこ 男 田 町
おんな 女 子 文
でる 出 山 上
ただしい 正 上 足
とし 年 生 先
はやい 早 草 百
じ 字 子 学
まなぶ 学 字 文
むら 村 林 木
みる 見 目 貝
おと 音 日 立
たつ 立 音 文
あお 青 月 生
しろ 白 百 日
あか 赤 土 先
ゆう 夕 名 文
なか 中 虫 口
ちいさい 小 水 川
ちから 力 九 入
そら 空 天 字
いと 糸 水 小`),
      hard:L(`はる 春 夏 秋
なつ 夏 春 冬
あき 秋 科 春
ふゆ 冬 夏 秋
あさ 朝 昼 明
ひる 昼 朝 書
よる 夜 外 名
ひがし 東 西 車
にし 西 四 南
みなみ 南 西 北
きた 北 南 外
そと 外 夕 名
いえ 家 室 字
ちち 父 母 交
はは 母 毎 父
あに 兄 足 光
あね 姉 妹 市
いもうと 妹 姉 毎
おとうと 弟 兄 弓
とり 鳥 鳴 馬
うま 馬 鳥 魚
さかな 魚 黒 鳥
ゆき 雪 雲 電
くも 雲 雪 電
ほし 星 生 晴
はれ 晴 青 星
ふね 船 線 角
いろ 色 角 毎
くろ 黒 里 魚
きいろ 黄 黒 東
あたま 頭 顔 首
かお 顔 頭 首
みせ 店 広 点
ふるい 古 今 右
いま 今 会 合
あたらしい 新 親 近
はしる 走 足 歩
あるく 歩 走 止
うた 歌 語 話
よむ 読 語 話
はなす 話 語 読
かぜ 風 気 雲
いわ 岩 石 右
うし 牛 午 半
こめ 米 来 光`)},
    eigo:{
      easy:L(`🍎 apple
🍌 banana
🐱 cat
🐶 dog
🦁 lion
🐻 bear
🥚 egg
🐟 fish
🐦 bird
🚗 car
🚌 bus
🎂 cake
🥛 milk
☀️ sun
⭐ star
📖 book
🍋 lemon
🍇 grapes
🍓 strawberry
🍑 peach
🍅 tomato
🥕 carrot
🌽 corn
🐵 monkey
🐼 panda
🐘 elephant
🐰 rabbit
🐮 cow
🐷 pig`),
      color:L(`🔴 red
🔵 blue
🟡 yellow
🟢 green
⚫ black
⚪ white
🟠 orange
🟣 purple
🟤 brown`),
      num:'one two three four five six seven eight nine ten eleven twelve'.split(' '),
      hard:L(`🐱 cat cap car
🐻 bear pear hear
🐟 fish dish wish
🎩 hat hot hit
🛏️ bed red bad
🍐 pear bear peach
🦊 fox box six
📦 box fox bus
🖊️ pen ten hen
🐔 hen pen ten
☀️ sun son run
🗺️ map cap mop
🧢 cap cat map
🌙 moon noon room
🥛 milk mill silk
🍰 cake lake make
🚗 car cat far
🐭 mouse house horse
🏠 house mouse horse
🐴 horse house mouse`)}
  };
  const r=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), pick=a=>a[Math.floor(Math.random()*a.length)];
  /* まちがいが 書いて いない ものは、おなじ なかまの べつの 答えから 2つ */
  const fill=(row,pool,k)=>{ const w=row.slice(k+1); while(w.length<2){ const x=pick(pool)[k]; if(x!==row[k]&&!w.includes(x)) w.push(x); } return w; };
  function make(subj,d,last){ let q,tx,a,wr;
    for(let n=0;n<20;n++){
      if(subj==='kuku'){ const dan=d==='easy'?pick([2,5,3]):d==='normal'?r(2,5):r(6,9), m=r(1,9); q=dan+'×'+m; tx=q+' ＝ ？'; a=dan*m;
        const c=new Set(); [a+dan,a-dan,a+1,a-1,dan*(m+1)+1,a+10,a-10].forEach(x=>{ if(x>0&&x!==a&&x<=90) c.add(x); }); wr=[...c].sort(()=>Math.random()-.5).slice(0,2); }
      else if(subj==='eigo'&&d==='normal'){ if(Math.random()<.5){ const row=pick(D.eigo.color); q=row[0]; tx=row[0]+' は えいごで？'; a=row[1]; wr=fill(row,D.eigo.color,1); }
        else { const i=r(0,11); q=String(i+1); tx=q+' は えいごで？'; a=D.eigo.num[i]; const c=[i-1,i+1,i-2,i+2].filter(j=>j>=0&&j<12).sort(()=>Math.random()-.5); wr=[D.eigo.num[c[0]],D.eigo.num[c[1]]]; } }
      else { const pool=D[subj][d], row=pick(pool);
        if(subj==='kanji'){ const m=row[0].match(/^(\P{Script=Hiragana}*)(\p{Script=Hiragana}+)$/u); q=row[0]; tx=(m[1]?m[1]+' ':'')+'「'+m[2]+'」は どの 字？'; a=row[1]; wr=fill(row,pool,1); }
        else { q=row[0]; tx=row[0]+(subj==='eigo'?' は えいごで？':' は どれ？'); a=row[1]; wr=fill(row,pool,1); } }
      if(q!==last) break; }
    const ans=[a,...wr]; for(let i=2;i>0;i--){ const j=r(0,i); [ans[i],ans[j]]=[ans[j],ans[i]]; }
    return {q,tx,ans,ok:ans.indexOf(a)}; }
  return {SUBJ,D,make};
})();
