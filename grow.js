/* ==========================================================================
   ウゴ！：やりこみ（星・メダル・からだレベル・あいぼうの 進化・ミッション・ボス図鑑・ぼうけんマップ）
   ・上半分＝ルール（store.js が つかう）。すべて 走った 記録（log）から 計算するので、べつに ほぞんは しない
   ・下半分＝画面
   ========================================================================== */
const GROW=(()=>{
  const RUN={normal:1,ghost:1,rhythm:1,circuit:1,boss:1,calc:1,daruma:1,pair:1};   /* 星が とれる「走る」モード */
  /* ぼうけんマップの じゅんばんと、星の 課題（1回の 走りで たっせい） */
  const C={m:n=>[`1回で ${n}m 走る`,r=>r.m>=n],nm:n=>[`ぶつからずに ${n}m 走る`,r=>r.m>=n&&!r.hit],coin:n=>[`コインを ${n}まい とる`,r=>r.coin>=n],jump:n=>[`ジャンプを ${n}回 せいこう`,r=>r.jump>=n],squat:n=>[`しゃがみを ${n}回 せいこう`,r=>r.squat>=n],
    dodge:n=>[`${n}回 よける`,r=>r.dodge>=n],combo:n=>[`${n}れんぞくで せいこう`,r=>r.combo>=n],steps:n=>[`その場で ${n}歩 走る`,r=>r.steps>=n],boss:()=>['ボスを たおす',r=>!!r.bossWin]};
  const MAP=[['field',C.m(150),C.nm(100),C.coin(10)],['sea',C.m(180),C.jump(4),C.coin(15)],['castle',C.m(180),C.dodge(8),C.nm(120)],['dino',C.m(200),C.squat(4),C.coin(20)],['candy',C.m(200),C.jump(5),C.coin(25)],['snow',C.m(220),C.nm(150),C.steps(100)],
    ['xmas',C.m(220),C.squat(5),C.coin(25)],['undersea',C.m(240),C.dodge(12),C.nm(150)],['night',C.m(240),C.combo(10),C.boss()],['volcano',C.m(260),C.jump(6),C.nm(180)],['future',C.m(280),C.combo(15),C.coin(30)],['space',C.m(300),C.nm(200),C.boss()]];
  const URA={field:'night',sea:'rain',castle:'night',dino:'rain',candy:'night',snow:'gyaku',xmas:'gyaku',undersea:'gyaku',night:'rain',volcano:'gyaku',future:'rain',space:'gyaku'}, URA_M=200, KING_STAR=20;
  const URANM={night:['🌙','夜の うらコース'],rain:['☔','雨の うらコース'],gyaku:['🌀','ぎゃくそう うらコース（ものが むかって くる）']};
  const BOSS={field:['boss_bee','じょおうバチ'],sea:['boss_crab','大ガニ大王'],castle:['boss_samurai','よろいむしゃ'],dino:['boss_trex','ティラノキング'],candy:['boss_cake','ケーキかいじゅう'],snow:['boss_yeti','ゆきおとこ'],xmas:['boss_nut','くるみわり大将'],undersea:['boss_kraken','クラーケン'],
    night:['boss_bat','コウモリはくしゃく'],volcano:['boss','ほのおの ドラゴン'],future:['boss_mecha','メカゴーレム'],space:['boss_ufo','UFOせんちょう'],king:['boss_king','キングドラゴン']};
  /* ボスの 落としもの（はじめて たおすと もらえる）と、星3つで なかまに なる キャラクター */
  const DROP={field:'back_bee',sea:'hand_crab',castle:'hat_kabuto',dino:'hat_trex',candy:'hat_cake',snow:'hat_yeti',xmas:'hand_baton',undersea:'back_kraken',night:'back_bat',volcano:'hand_flame',future:'back_mecha',space:'hat_ufo',king:'back_king'};
  const STARCH={sea:'chara_captain',castle:'chara_tengu',snow:'chara_snowqueen',undersea:'chara_mermaid'};
  /* メダル（銅・銀・金・にじ）：[記録の 名前（#は 合計の 回数）, めやす, 数え方] */
  const LESS={num:1};   /* 小さい ほうが よい 記録（タイム） */
  const MEDAL={num:['tm',[25,16,12,9],'びょう いない'],ninja:['cnt',[5,10,15,22],'こ'],nawa:['cnt',[8,16,28,45],'回'],keeper:['cnt',[8,15,23,34],'こ'],dance:['cnt',[8,16,26,40],'こ'],normal:['m',[150,250,350,450],'m'],ghost:['#ghostWin',[1,3,7,15],'回 勝つ'],rhythm:['perfect',[15,30,60,100],'Perfect'],circuit:['gates',[2,4,6,9],'ゲート'],boss:['#bossWin',[1,3,6,12],'回 たおす'],dodge:['dodge',[10,18,28,40],'回 よける'],daruma:['m',[50,100,150,200],'m'],
    pose:['poses',[4,7,10,15],'こ'],fruit:['fruits',[20,35,50,80],'こ'],side:['side',[20,30,40,50],'回'],punch:['cnt',[15,30,45,70],'こ'],climb:['cnt',[30,60,90,140],'回'],rope:['cnt',[15,30,45,80],'回'],row:['cnt',[15,25,35,60],'回'],balance:['cnt',[5,10,20,40],'びょう'],
    limbo:['cnt',[8,14,20,36],'本'],calc:['cnt',[3,6,9,15],'問'],reverse:['cnt',[8,14,20,35],'回'],flag:['cnt',[8,14,20,35],'回'],pair:['m',[80,150,220,300],'m'],warmup:['#wu',[1,5,10,20],'回 ぜんぶ できる'],target:['cnt',[12,24,38,55],'点'],far:['cnt',[20,35,55,80],'m'],dojo:['cnt',[12,30,55,80],'この ○']};
  Object.assign(MEDAL,{ev_yuki:['cnt',[10,20,32,45],'点'],ev_haru:['fruits',[20,35,50,80],'こ'],ev_natsu:['cnt',[10,20,32,45],'点'],ev_aki:['fruits',[20,35,50,80],'こ']});
  const EVR={yuki:'pside_snow',haru:'pside_petal',natsu:'pneck_ukiwa',aki:'pside_leaf'};   /* 季節の イベントの 銅メダルで もらえる もの */
  const RANK=[['―','まだ'],['🥉','銅'],['🥈','銀'],['🥇','金'],['🌈','にじ']];
  const BODY=[['run','🏃','走る',['normal','ghost','rhythm']],['jump','🦘','とぶ',['rope','nawa','normal']],['squat','🧘','しゃがむ',['ninja','limbo','circuit','balance']],['dodge','💨','よける',['dodge','keeper','side','calc']],['arm','💪','うで',['target','dojo','punch','dance','climb','row','flag','num']]];
  const EGG=[[2000,'pet_star'],[6000,'pet_unicorn'],[15000,'pet_drake']], EVO=[0,5,15,30,50,75,100];
  /* あいぼうの 7だん階の 名前 */
  const PETNM={chick:'ひよこ,わかどり,金の とり,火の ひな,ほのおの とり,ばくえんの とり,フェニックス',turtle:'かめ,とげがめ,金の かめ,わか葉の かめ,森の かめ,大地の かめ,ガイアタートル',puppy:'こいぬ,わんぱく犬,金の 犬,ビリビリ犬,いなずま犬,かみなり犬,サンダーウルフ',robo:'ちびロボ,パワーロボ,金の ロボ,エナジーロボ,ターボロボ,ギガロボ,ウルトラロボ',flamingo:'フラミンゴ,おしゃれフラミンゴ,金の フラミンゴ,ハートの とり,ときめきの とり,バラの 女王,ラブリークイーン',unicorn:'ユニコーン,スターユニコーン,金の ユニコーン,ジュエルユニコーン,クリスタルホース,オーロラホース,ペガサスキング',drake:'ちびドラゴン,やんちゃドラゴン,金の ドラゴン,ほのおドラゴン,マグマドラゴン,ばくえんドラゴン,ドラゴンキング',
   star:'ほしのこ,わっかの ほしのこ,金の ほし,ながれぼし,スーパースター,ギャラクシー,うちゅうの 王さま',hamster:'ハムスター,マフラーハム,金の ハムスター,わか葉ハム,お花ばたけハム,大草原ハム,ハムキング',kitten:'こねこ,三つ しっぽねこ,金の ねこ,三日月ねこ,まん月ねこ,月光ねこ,ムーンタイガー',owl:'ふくろう,はかせふくろう,金の ふくろう,よぞらふくろう,よげんふくろう,大けんじゃ,ナイトマスター',kraken:'ミニクラーケン,かいぞくクラーケン,金の クラーケン,しぶきクラーケン,うずしおクラーケン,大なみクラーケン,海の 王さま',ufo:'ちびUFO,スーパーUFO,金の UFO,ビームUFO,ワープUFO,ぎんがUFO,スペースマザー',yuki:'ゆきんこ,けっしょうゆきんこ,金の ゆきんこ,こおりの 子,ふぶきの 子,オーロラの 子,ゆきの せいれい王'};
  Object.keys(PETNM).forEach(k=>PETNM[k]=PETNM[k].split(','));
  /* あいぼうの もちもの：いっしょに 走った 合計の 回数で もらえる もの */
  const PGEAR={pneck_bell:3,phead_flower:6,pside_bubble:10,pback_prop:15,pneck_medal:25,phead_halo:40,pback_rocket:60,pside_spirit:100};
  /* きょうの ミッション（9しゅるいから 3つ。日づけで 決まる） */
  const DAY=[['m','🏁','合計 300m 走る',300],['jump','🚧','ジャンプを 8回 せいこう',8],['squat','🐝','しゃがみを 8回 せいこう',8],['dodge','🪨','15回 よける',15],['coin','🪙','コインを 30まい とる',30],['kinds','🎮','ちがう モードを 3つ あそぶ',3],['arm','💪','パンチ・まとあてなど うでの モードで 20こ',20],['nomiss','✨','ぶつからずに 100m 走る',1],['combo','🔥','8れんぞくで せいこう',8]];
  const STAR_COIN=10, MEDAL_COIN=5, DAY_COIN=20, REST_SEC=900;

  const dayMis=d=>{ const a=d.split('/').map(Number); let s=a[0]*372+a[1]*31+a[2]; const L=DAY.slice(), out=[]; while(out.length<3){ s=(s*1103515245+12345)%2147483648; out.push(L.splice(Math.floor(s/65536)%L.length,1)[0]); } return out; };
  const level=xp=>Math.min(99,Math.floor((1+Math.sqrt(1+4*xp/50))/2)), need=n=>50*n*(n-1);
  const stage=n=>EVO.filter(x=>n>=x).length||1;
  const rank=(m,v)=>MEDAL[m]?MEDAL[m][1].filter(x=>LESS[m]?v>0&&v<=x:v>=x).length:0;
  const start=()=>({st:{},md:{},xp:{run:0,jump:0,squat:0,dodge:0,arm:0},pet:{},bk:{},king:0,day:{}});
  /* 走った 記録を 1つずつ 足していく（r＝記録、d＝日づけ） */
  function add(g,r,d){ const v=n=>r[n]||0, q={m:v('m'),hit:v('hit'),coin:v('coin'),jump:v('jump'),squat:v('squat'),dodge:v('dodge'),combo:v('combo'),steps:v('steps'),bossWin:r.bossWin}, c=r.course, M=MAP.find(x=>x[0]===c), md=r.mode;
    if(M&&RUN[md]){ const s=g.st[c]||(g.st[c]=[0,0,0,0]); [1,2,3].forEach(i=>{ if(M[i][1](q)) s[i-1]=1; }); if(r.ura&&q.m>=URA_M) s[3]=1; }
    { const md=r.ev?'ev_'+r.ev:r.mode; if(MEDAL[md]){ const f=MEDAL[md][0]; if(LESS[md]){ const s=v('tm')/100; if(s) g.md[md]=Math.min(g.md[md]||1e9,s); } else g.md[md]=f==='#wu'?(g.md[md]||0)+(v('cnt')>=6?1:0):f[0]==='#'?(g.md[md]||0)+(r[f.slice(1)]?1:0):Math.max(g.md[md]||0,v(f)); } }
    const X=g.xp, n=v('cnt'), arm=md==='fruit'?v('fruits'):md==='pose'?v('poses'):({num:1,dance:1,keeper:1,ninja:1,punch:1,climb:1,row:1,flag:1,target:1,dojo:1})[md]?n:md==='far'&&n?6:0;
    X.run+=v('steps')||(RUN[md]?Math.floor(q.m/3):0); X.jump+=q.jump*5+(md==='rope'||md==='nawa'?n*3:md==='ninja'?n*2:0); X.squat+=(md==='limbo'?n:q.squat)*5+v('gates')*8+(md==='balance'?n*3:md==='ninja'?n*2:0); X.dodge+=q.dodge*3+v('side')*2+(md==='calc'?n*6:0)+(md==='reverse'||md==='keeper'?n*4:0); X.arm+=({num:2,dance:3,keeper:1,ninja:1,target:3,dojo:2,far:8,punch:3,fruit:2,climb:2,row:3,flag:5,pose:10})[md]*arm||0;
    if(r.pet) g.pet[r.pet]=(g.pet[r.pet]||0)+1; if(r.bossWin){ if(r.king) g.king++; else g.bk[c]=(g.bk[c]||0)+1; }
    const D=g.day[d]||(g.day[d]={m:0,jump:0,squat:0,dodge:0,coin:0,kinds:0,arm:0,nomiss:0,combo:0,sec:0,_k:{}}); ['m','jump','squat','dodge','coin'].forEach(k=>D[k]+=q[k]); D.arm+=arm; D.sec+=v('sec'); if(md!=='practice') D._k[md]=1; D.kinds=Object.keys(D._k).length; if(q.m>=100&&!q.hit&&RUN[md]) D.nomiss=1; D.combo=Math.max(D.combo,q.combo); }
  function fin(g,total,today){ const S=c=>g.st[c]||[0,0,0,0];
    g.starN=MAP.reduce((a,x)=>a+S(x[0]).slice(0,3).reduce((p,q)=>p+q,0),0); g.uraN=MAP.reduce((a,x)=>a+S(x[0])[3],0); g.rk={}; g.medalN=0; g.goldN=0; Object.keys(MEDAL).forEach(m=>{ const q=g.rk[m]=rank(m,g.md[m]||0); g.medalN+=q; if(q>=3) g.goldN++; });
    g.lv={}; g.lvSum=0; BODY.forEach(b=>{ g.lv[b[0]]=level(g.xp[b[0]]); g.lvSum+=g.lv[b[0]]; });
    g.courses=['field']; for(let i=0;i<MAP.length-1;i++) if(S(MAP[i][0]).slice(0,3).some(x=>x)) g.courses.push(MAP[i+1][0]); else break;
    g.kingOK=g.starN>=KING_STAR&&MAP.every(x=>S(x[0]).slice(0,3).some(y=>y)); g.eggs=EGG.filter(e=>total>=e[0]).map(e=>e[1]); g.total=total; g.bossN=Object.keys(g.bk).length; g.petN=Object.values(g.pet).reduce((a,n)=>a+n,0); g.evoMax=Object.values(g.pet).reduce((a,n)=>Math.max(a,stage(n)),0);
    const ok=d=>dayMis(d).every(q=>g.day[d][q[0]]>=q[3]); g.dayN=Object.keys(g.day).filter(ok).length;
    const t=g.day[today]||{}; g.today={list:dayMis(today).map(q=>({e:q[1],jp:q[2],goal:q[3],now:Math.min(q[3],t[q[0]]||0)})),sec:t.sec||0}; g.today.done=g.today.list.every(q=>q.now>=q.goal);
    g.bonus=(g.starN+g.uraN)*STAR_COIN+g.medalN*MEDAL_COIN+g.dayN*DAY_COIN; return g; }
  /* ごほうび（コインでは かえない もの） */
  const rewards=g=>g.courses.slice(1).map(c=>'course_'+c).concat(g.eggs,g.starN>=18?['aura_star']:[],g.king?['aura_king',DROP.king]:[],Object.keys(g.bk).map(c=>DROP[c]).filter(Boolean),Object.keys(STARCH).filter(c=>(g.st[c]||[]).slice(0,3).reduce((a,n)=>a+n,0)===3).map(c=>STARCH[c]),(g.bk.undersea||0)>=3?['pet_kraken']:[],(g.st.space||[]).slice(0,3).reduce((a,n)=>a+n,0)===3?['pet_ufo']:[],(g.st.snow||[])[3]?['pet_yuki']:[],Object.keys(PGEAR).filter(i=>g.petN>=PGEAR[i]),Object.keys(EVR).filter(k=>(g.rk['ev_'+k]||0)>=1).map(k=>EVR[k]));
  const badges=g=>[['⭐','星あつめ名人','コースの 星を 12こ あつめる',g.starN>=12],['🎯','まとあて名人','まとあてスローで 1回に 30点',(g.md.target||0)>=30],['☄️','遠投名人','ウゴ！遠投で 50m',(g.md.far||0)>=50],['🥋','投げ方はかせ','投げ方道場で 1回に ○を 50こ',(g.md.dojo||0)>=50],['🥷','でんせつの にんじゃ','にんじゃの しゅぎょうで 1回に 22こ',(g.md.ninja||0)>=22],['🪢','心は ひとつ','エア大なわで 1回に 20回 そろえる',(g.md.nawa||0)>=20],['🧤','まもりの 名人','ゴールキーパーで 1回に 20こ 止める',(g.md.keeper||0)>=20],['💃','ダンス名人','ダンスコピーで 1回に 25こ まねする',(g.md.dance||0)>=25],['🌟','星マスター','コースの 星 36こを ぜんぶ あつめる',g.starN>=36],['🌀','うらコースの たつじん','うらコースの 星を 6こ あつめる',g.uraN>=6],['🥇','金メダリスト','金メダル いじょうを 5つ とる',g.goldN>=5],['💪','からだマスター','からだレベルの 合計 25',g.lvSum>=25],
    ['🐣','そだての 名人','あいぼうを 3だん目まで 進化させる',g.evoMax>=3],['🌠','でんせつの あいぼう','あいぼうを 7だん目まで 進化させる',g.evoMax>=7],['🐲','ボス図鑑 コンプリート','12体の ボスを ぜんぶ たおす',g.bossN>=12],['🗝️','おたからハンター','ボスの 落としもの 13こを ぜんぶ あつめる',g.bossN>=12&&g.king>=1],['👑','ウゴ！の 王さま','さいごの 大ボスを たおす',g.king>=1]];
  /* 前と くらべて、あたらしく できたこと（けっか画面で 見せる） */
  function diff(a,b){ const o=[]; MAP.forEach(x=>{ const p=a.st[x[0]]||[0,0,0,0], q=b.st[x[0]]||[0,0,0,0]; [0,1,2].forEach(i=>{ if(q[i]&&!p[i]) o.push(['⭐','星 ゲット！ '+x[i+1][0]]); }); if(q[3]&&!p[3]) o.push(['🌟','うらコースの 星 ゲット！']); if(q.slice(0,3).every(y=>y)&&!p.slice(0,3).every(y=>y)) o.push([URANM[URA[x[0]]][0],'うらコースが 開いた！']); });
    Object.keys(MEDAL).forEach(m=>{ if(b.rk[m]>a.rk[m]) o.push([RANK[b.rk[m]][0],RANK[b.rk[m]][1]+'メダル ゲット！']); }); BODY.forEach(q=>{ if(b.lv[q[0]]>a.lv[q[0]]) o.push([q[1],`「${q[2]}」レベル ${b.lv[q[0]]}に アップ！`]); });
    Object.keys(b.pet).forEach(p=>{ const n=stage(b.pet[p]); if(n>stage(a.pet[p]||0)) o.push(['@'+petIcon(p,n),(n===7?'さいごの すがた「':'あいぼうが「')+petName(p,n)+'」に 進化！']); }); b.eggs.forEach(p=>{ if(!a.eggs.includes(p)) o.push(['🥚','ひみつの たまごが かえった！']); });
    Object.keys(b.bk).forEach(c=>{ if(!a.bk[c]) o.push(['@'+BOSS[c][0],BOSS[c][1]+'を ボス図鑑に とうろく！']); }); if(b.king&&!a.king) o.push(['👑','さいごの 大ボスを たおした！ ほんとうに すごい！']); if(b.kingOK&&!a.kingOK) o.push(['🐲','さいごの 大ボスが あらわれた！ ぼうけんマップを 見てみよう']); if(b.dayN>a.dayN) o.push(['🎁','きょうの ミッション ぜんぶ たっせい！ たからばこ ＋20まい']); return o; }
  const petName=(id,s)=>(PETNM[id.slice(4)]||[])[Math.max(1,s)-1]||'あいぼう';
  const petIcon=(id,s)=>s>1?id+'_'+s:id;
  const slim=g=>{ const o=Object.assign({},g); delete o.day; return o; };
  return {DROP,STARCH,MAP,URA,URANM,URA_M,KING_STAR,BOSS,MEDAL,RANK,BODY,EGG,EVO,REST_SEC,start,add,fin,rewards,badges,diff,slim,stage,need,petIcon,petName,PGEAR};
})();

/* ==========================================================================
   画面
   ========================================================================== */
const gme=()=>ST.me&&ST.me.grow, cid=()=>EQ().course.replace('course_','');
const uraOpen=c=>{ const g=gme(), s=g&&g.st[c]; return !!s&&s[0]+s[1]+s[2]===3; };
const uraNow=()=>ST.ura&&!ST.king&&!STATIC[ST.mode]&&uraOpen(cid())?GROW.URA[cid()]:'';
const bossNow=()=>GROW.BOSS[ST.king?'king':cid()]||GROW.BOSS.volcano;
const petStage=()=>{ const p=EQ().pet, g=gme(); return p&&g?GROW.stage(g.pet[p]||0):0; };
let gTab='map', gSel='';
const GTABS=[['map','🗺 ぼうけん'],['day','🎁 きょう'],['medal','🥇 メダル'],['body','💪 からだ'],['pet','🐣 あいぼう'],['boss','🐲 ボス']];
const gTabGo=t=>{ gTab=t; growView(); };
function growOpen(t){ gTab=t; growView(); jump('grow'); }
const stars=s=>[0,1,2].map(i=>`<i class="${s[i]?'on':''}">★</i>`).join('')+(s[3]?'<i class="ura">★</i>':'');
const faceOf=e=>e[0]==='@'?ic(e.slice(1)):e;
function growView(){ const box=$('growBody'); if(!box) return; $('growTabs').innerHTML=GTABS.map(([k,t])=>`<button class="chip ${gTab===k?'on':''}" onclick="gTabGo('${k}')">${t}</button>`).join('');
  const g=gme(); if(!g){ box.innerHTML='<p class="muted">名前を えらぶと、ぼうけんの きろくが 見られるよ。</p>'; return; }
  box.innerHTML=({map:gMap,day:gDay,medal:gMedal,body:gBody,pet:gPet,boss:gBoss})[gTab](g); if(gTab==='body') radar(g); if(gTab==='map') gmapLay(); }
/* 🗺 ぼうけんマップ */
function gMap(g){ const has=c=>owns('course_'+c), sel=gSel||cid(), i=GROW.MAP.findIndex(x=>x[0]===sel), M=GROW.MAP[i], s=g.st[sel]||[0,0,0,0];
  const node=(x,k)=>{ const c=x[0], T=THEMES['course_'+c], o=has(c); return `<button class="gnode ${o?'':'lock'} ${c===sel?'sel':''}" style="--a:${T.sky[0]};--b:${T.ground}" onclick="gPick('${c}')"><small>${k+1}</small><span class="gi">${pl('course_'+c)||(o?ic(C2M['course_'+c]):'🔒')}${o||!uiOK?'':`<i class="glk">${ui('lock')}</i>`}</span><b>${T.nm}</b><span class="gst">${stars(g.st[c]||[0,0,0,0])}</span></button>`; };
  const king=`<button class="gnode king ${g.kingOK?'':'lock'} ${sel==='king'?'sel':''}" onclick="gPick('king')"><small>さいご</small><span class="gi">${g.kingOK?pl('course_king',ic('boss_king')):`<i class="gq">${ui('ques')||'❓'}</i>`}</span><b>${g.kingOK?'キングドラゴン':'？？？'}</b><span class="gst">${g.king?'<i class="on">♛</i>':''}</span></button>`;
  let d; if(sel==='king') d=g.kingOK?`<h3>👑 さいごの 大ボス キングドラゴン</h3><p>2分間の しょうぶ！ 体力は ふつうの ボスの 約2ばい。たおすと ＋50まいと「キングの オーラ」が もらえるよ。</p><button class="btn o" onclick="gKing()">⚔️ たたかう！</button>`
    :`<h3>❓ なにかが まって いる…</h3><p>12コース すべてで 星を 1こ いじょう とって、星を 合計 ${GROW.KING_STAR}こ あつめると あらわれるよ（いま ${g.starN}こ）。</p>`;
  else { const o=has(sel), prev=i>0?THEMES['course_'+GROW.MAP[i-1][0]].nm:'', U=GROW.URANM[GROW.URA[sel]], open=uraOpen(sel);
    d=`<h3>${THEMES['course_'+sel].nm}</h3>`+(o?'':`<p>🔒「${prev}」で 星を 1こ とると 行けるよ（ショップで かっても 行けるよ）。</p>`)+`<ul class="gtask">${[1,2,3].map(k=>`<li class="${s[k-1]?'ok':''}"><i>★</i>${M[k][0]}</li>`).join('')}<li class="ura ${s[3]?'ok':''}"><i>★</i>${open?`${U[0]} ${U[1]}で ${GROW.URA_M}m 走る`:'星を 3つ とると、うらコースが 開くよ'}</li></ul>`+(GROW.STARCH[sel]?`<p class="gfr ${owns(GROW.STARCH[sel])?'':'sil'}">${ic(GROW.STARCH[sel])} ${owns(GROW.STARCH[sel])?'<b>'+IT[GROW.STARCH[sel]][0]+'</b>が なかまに なったよ！':'星を 3つ とると、だれかが なかまに なるよ'}</p>`:'')
     +(o?`<div class="row"><button class="btn o" onclick="gPlay('${sel}',false)">▶ このコースで 走る</button>${open?`<button class="btn" style="background:#4c1d95" onclick="gPlay('${sel}',true)">${U[0]} うらコースで 走る</button>`:''}</div>`:''); }
  return `<p class="gsum">⭐ <b>${g.starN}</b> / 36　🌟 うらの 星 <b>${g.uraN}</b> / 12</p><div class="gmap">${GROW.MAP.map(node).join('')}${king}</div><div class="gdet">${d}</div><p class="muted">星は「ふつう」「ゴースト」「ボス」などの 走る モードで とれるよ。星 1こで ＋10まい。</p>`; }
function gPick(c){ gSel=c; SE.tick(); growView(); }
async function gPlay(c,ura){ ST.king=false; ST.ura=ura; if(STATIC[ST.mode]||AUTO[ST.mode]) ST.mode='normal'; await pickCourse('course_'+c); ST.ura=ura; saveSet(); chips(); toSetup(); }
function gKing(){ ST.king=true; ST.ura=false; ST.mode='boss'; chips(); toSetup(); }
/* 🎁 きょうの ミッション */
function gDay(g){ const T=g.today, n=T.list.filter(q=>q.now>=q.goal).length;
  return `<p class="gsum">きょうの 3つの ミッション　<b>${n}</b> / 3</p>${T.list.map(q=>`<div class="gday ${q.now>=q.goal?'ok':''}"><span>${q.e}</span><div><b>${q.jp}</b><div class="pbar"><i style="width:${q.now/q.goal*100}%"></i></div></div><em>${q.now>=q.goal?'✔':q.now+' / '+q.goal}</em></div>`).join('')}
   <div class="gchest ${T.done?'open':''}">${ui(T.done?'chesto':'chest')}${T.done?'🎉 たからばこが 開いた！ ＋20まい':'ぜんぶ できると、たからばこが 開くよ（＋20まい）'}</div><p class="muted">ミッションは 毎日 かわるよ。つかれたら 休もう。15分 あそんだ 日は「きょうは おしまい」を おすと、つぎに あそぶ 日に ＋30まい もらえるよ。</p>`; }
/* 🥇 メダル */
function gMedal(g){ return `<p class="gsum">メダル <b>${g.medalN}</b> / ${Object.keys(GROW.MEDAL).length*4}</p><div class="gmed">${Object.keys(GROW.MEDAL).map(m=>{ const q=GROW.MEDAL[m], r=g.rk[m], v=g.md[m]||0, nx=q[1][r], t=MODES[m][0].split(' ');
    return `<button onclick="gMode('${m}')" class="r${r}"><span>${r?rkE(r):'<i>'+(mart(m)||t[0])+'</i>'}</span><b>${t.slice(1).join(' ')}</b><small>いま ${v||(m==='num'?'まだ':0)}</small><small>${nx?`つぎ ${rkE(r+1)} ${nx}${q[2]}`:'🎉 さいこう！'}</small></button>`; }).join('')}</div><p class="muted">おすと、その モードを えらべるよ。メダル 1つで ＋5まい。</p>`; }
function gMode(m){ if(m.startsWith('ev_')){ if(m!=='ev_'+EVK()) return toast(MODES[m][0]+' は '+EVS[m.slice(3)].m[0]+'〜'+EVS[m.slice(3)].m[2]+'月に あそべるよ'); m='event'; } ST.mode=m; ST.king=false; saveSet(); chips(); SE.tick(); toast(MODES[m][0]+' を えらんだよ'); jump('goBtn'); }
/* 💪 からだレベル */
function gBody(g){ const low=GROW.BODY.slice().sort((a,b)=>g.xp[a[0]]-g.xp[b[0]])[0];
  return `<p class="gsum">からだレベル 合計 <b>${g.lvSum}</b></p><div class="gbody"><canvas id="radar"></canvas><div>${GROW.BODY.map(b=>{ const l=g.lv[b[0]], a=GROW.need(l), z=GROW.need(l+1), x=g.xp[b[0]]; return `<div class="gday"><span>${b[1]}</span><div><b>${b[2]}　レベル ${l}</b><div class="pbar"><i style="width:${clamp((x-a)/(z-a)*100,0,100)}%"></i></div></div><em>あと ${Math.max(0,z-x)}</em></div>`; }).join('')}</div></div>
   <div class="gtip">💡 つぎは「<b>${low[2]}</b>」を のばして みよう！ <span class="row">${low[3].map(m=>`<button class="chip" onclick="gMode('${m}')">${mart(m)+mName(m)}</button>`).join('')}</span></div>`; }
function radar(g){ const cv=$('radar'); if(!cv) return; const r0=Math.min(devicePixelRatio||1,2), W=cv.clientWidth||300, H=W; cv.width=W*r0; cv.height=H*r0; const c=cv.getContext('2d'); c.scale(r0,r0); const mx=Math.max(5,...GROW.BODY.map(b=>g.lv[b[0]])), cx=W/2, cy=H/2+8, R=W*.33, p=(i,k)=>[cx+Math.sin(i*Math.PI*.4)*R*k,cy-Math.cos(i*Math.PI*.4)*R*k];
  const poly=f=>{ c.beginPath(); for(let i=0;i<5;i++) c[i?'lineTo':'moveTo'](...p(i,f(i))); c.closePath(); };
  for(let k=1;k<=4;k++){ poly(()=>k/4); c.fillStyle=k===4?'#f0fdf6':'transparent'; c.fill(); c.strokeStyle='#cfe5da'; c.lineWidth=1.5; c.stroke(); } for(let k=1;k<4;k++){ poly(()=>k/4); c.stroke(); } for(let i=0;i<5;i++){ c.beginPath(); c.moveTo(cx,cy); c.lineTo(...p(i,1)); c.stroke(); }
  const f=i=>clamp(g.lv[GROW.BODY[i][0]]/mx,.08,1); poly(f); c.fillStyle='rgba(249,115,22,.38)'; c.fill(); c.strokeStyle='#f97316'; c.lineWidth=4; c.lineJoin='round'; c.stroke();
  for(let i=0;i<5;i++){ const q=p(i,f(i)), t=p(i,1.27), b=GROW.BODY[i]; c.beginPath(); c.arc(q[0],q[1],5,0,7); c.fillStyle='#f97316'; c.fill(); c.textAlign='center'; c.fillStyle='#085041'; c.font='600 15px "Klee One",sans-serif'; c.fillText(b[1]+b[2],t[0],t[1]); c.font='600 14px Fredoka,sans-serif'; c.fillStyle='#b45309'; c.fillText('Lv.'+g.lv[b[0]],t[0],t[1]+17); } }
/* 🐣 あいぼう */
const PSLOT=[['phead','あたま'],['pneck','くび'],['pback','せなか'],['pside','まわり']];
function gPet(g){ const P=ALLIDS().filter(id=>id.startsWith('pet_')), eq=EQ().pet, nx=GROW.EGG.find(e=>g.total<e[0]), pv=nx?(GROW.EGG[GROW.EGG.indexOf(nx)-1]||[0])[0]:0, E=GROW.EVO;
  const hero=()=>{ const n=g.pet[eq]||0, s=GROW.stage(n), t=E[s]; return `<div class="phero"><div class="pbig">${ic(GROW.petIcon(eq,s))}</div><div class="pinfo"><small>${s} / 7 だん目　いっしょに ${n}回</small><b>${GROW.petName(eq,s)}</b>${t?`<div class="pbar"><i style="width:${(n-E[s-1])/(t-E[s-1])*100}%"></i></div><small>つぎの 進化まで あと ${t-n}回</small>`:'<small>🎉 さいごの すがたに なったよ！</small>'}</div></div>
   <div class="proad">${E.map((e,i)=>`<div class="${i<s?'':'sil'} ${i+1===s?'now':''}">${ic(GROW.petIcon(eq,i+1))}<small>${i<s?GROW.petName(eq,i+1):'？？？'}</small><em>${e?e+'回':'はじめ'}</em></div>`).join('')}</div>
   <h4>もちもの <small>どの あいぼうにも つけられるよ（1か所に 1つ）</small></h4><div class="pgear">${PSLOT.map(q=>`<div><b>${q[1]}</b>${ALLIDS().filter(id=>id.startsWith(q[0]+'_')).map(id=>{ const o=owns(id), on=EQ()[q[0]]===id; return `<button class="${on?'on':''} ${o?'':'no'}" onclick="gGear('${id}')">${ic(id)}<small>${IT[id][0]}</small><em>${on?'つけて いる':o?'もっている':GROW.PGEAR[id]?`🔒 あと ${GROW.PGEAR[id]-g.petN}回`:'🪙 '+PRICE[id]}</em></button>`; }).join('')}</div>`).join('')}</div>`; };
  return `${eq?hero():'<p class="gsum">つれて いく あいぼうを えらぼう。いっしょに 走ると どんどん 進化するよ！</p>'}<h4>なかま <small>${P.filter(owns).length} / ${P.length}ぴき　おすと いれかわるよ</small></h4><div class="gpet">${P.map(id=>{ const o=owns(id), s=GROW.stage(g.pet[id]||0); return `<div class="${o?'':'no'} ${eq===id?'sel':''}" onclick="${o?`gPetOn('${id}')`:`toast('${REWARD[id]?'🔒 '+REWARD[id]+' と もらえるよ':'ショップで なかまに できるよ'}')`}"><span class="pi ${o?'':'sil'}">${ic(GROW.petIcon(id,o?s:1))}</span><b>${o?GROW.petName(id,s):IT[id][0]}</b><small>${!o?'🔒 まだ':'●'.repeat(s)+'○'.repeat(7-s)}</small></div>`; }).join('')}</div>
   <div class="gegg"><span>🥚</span><div>${nx?`<b>ひみつの たまご</b>　あと ${nx[0]-g.total}m 走ると 生まれるよ<div class="pbar"><i style="width:${(g.total-pv)/(nx[0]-pv)*100}%"></i></div>`:'<b>たまごは ぜんぶ かえったよ！</b>'}</div></div><p class="muted">進化すると とくぎを おぼえるよ。2だん目：となりの 道の コインを とって くれる。3だん目：さらに、1回だけ ぶつかるのを まもって くれる。4だん目からは、すがたが どんどん ごうかに なる！</p>`; }
async function gGear(id){ await shopClick(id); growView(); }
async function gPetOn(id){ if(EQ().pet===id) return; try{ ST.me=await run('equipItem',ST.no,'pet',id); SE.ok(); shopView(); chips(); growView(); }catch(e){ toast(String(e)); } }
/* 🐲 ボス図鑑（落としものは おすと つけられる） */
const dropBtn=(c,n)=>{ const id=GROW.DROP[c], sl=id.split('_')[0], on=EQ()[sl]===id; return n?`<button class="gdrop ${on?'on':''}" onclick="gDrop('${id}')">${ic(id)}<small>${on?'つけて いるよ':itemFace(id)[1]}</small></button>`:`<div class="gdrop no">${ic(id)}<small>落としもの</small></div>`; };
async function gDrop(id){ const sl=id.split('_')[0]; try{ ST.me=await run('equipItem',ST.no,sl,EQ()[sl]===id?'':id); SE.ok(); shopView(); chips(); growView(); }catch(e){ toast(String(e)); } }
function gBoss(g){ return `<p class="gsum">たおした ボス <b>${g.bossN+(g.king?1:0)}</b> / 13</p><div class="gboss">${GROW.MAP.map(x=>x[0]).concat('king').map(c=>{ const b=GROW.BOSS[c], n=c==='king'?g.king:g.bk[c]||0; return `<div class="${n?'':'no'}"><span>${ic(b[0])}</span><b>${n?b[1]:'？？？'}</b><small>${n?n+'回 たおした':c==='king'?'ぼうけんマップの さいご':THEMES['course_'+c].nm+'に いるよ'}</small>${dropBtn(c,n)}</div>`; }).join('')}</div><p class="muted">コースを えらんで「🐲 ボス」モードで 走ると、そのコースの ボスが 出るよ。はじめて たおすと「落としもの」が もらえて、身に つけられるよ。</p>`; }
/* けっか画面：あたらしく できたこと */
const growNews=L=>L&&L.length?`<div class="gnews">${L.map((q,i)=>`<div class="pop" style="animation-delay:${.15*i}s"><span>${faceOf(q[0])}</span>${q[1]}</div>`).join('')}</div>`:'';
const restHtml=()=>{ const g=gme(), q=ST.me; if(!g||!q||g.today.sec<GROW.REST_SEC) return ''; return q.resting?`🍵 <b>きょうは おしまい！</b> よく うごいたね。つぎに あそぶ 日に、🪙 ＋${q.restCoin}まい もらえるよ。水を のんで、ゆっくり 休もう。`:`🍵 きょうは たくさん 体を うごかしたね。水を のんで 休もう。ここで おしまいに すると、つぎに あそぶ 日に <b>🪙 ＋${q.restCoin}まい</b>！<br><button class="btn o sm" onclick="restGo()">🍵 きょうは おしまいに する</button>`; };
const restMsg=()=>{ const h=restHtml(); return h?`<div class="gtip rest">${h}</div>`:''; };
async function restGo(){ try{ ST.me=await run('rest',ST.no); SE.ok(); document.querySelectorAll('.gtip.rest').forEach(e=>e.innerHTML=restHtml()); restHome(); }catch(e){ toast(String(e)); } }
const restHome=()=>{ const b=$('restBox'); if(b) b.innerHTML=restMsg(); };
