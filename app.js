/* ==========================================================================
   ウゴ！
   ・カメラ：MediaPipe Pose Landmarker（端末の 中で 体の 33か所の 位置を 読む）
   ・その場ジャンプの ような「その場走り」の 歩数 → スピード、腰の 左右 → レーン、
     腰と 足首の 上がり → ジャンプ、肩の 下がり → しゃがみ
   ・名前や 記録の ほぞんは store.js（この 端末の 中だけ）
   ========================================================================== */
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* 記録の よみ書き（store.js）。どこにも 送信しない */
const run=(fn,...a)=>new Promise((ok,ng)=>{ try{ ok(STORE[fn](...a)); }catch(e){ ng(e&&e.message||String(e)); } });
/* 3Dの 絵（icons.webp。Blender で えがいた もの）。ic=ページの 中、emo=キャンバスの 中 */
const ICN=["chara_kid","chara_dog","chara_cat","chara_frog","chara_rabbit","chara_fox","chara_panda","chara_penguin","chara_ninja","chara_robot","chara_wizard","chara_astro","chara_hero","chara_knight","chara_dino","chara_dragon","chara_ghost","chara_alien","pet_chick","pet_turtle","pet_puppy","pet_robo","pet_flamingo","ob_rock","ob_crab","ob_snowman","ob_car","ob_gift","ob_meteor","ob_fire","ob_lantern","ob_donut","ob_octopus","ob_robot","ob_egg","ob_ball","ob_volley","bug_bee","bug_fish","bug_bat","bug_bell","bug_ufo","bug_eagle","bug_candy","bug_penguin","coin_coin","coin_star","coin_donut","coin_onigiri","coin_gem","fr_apple","fr_orange","fr_banana","fr_grape","fr_strawberry","fr_peach","fr_melon","fr_cherry","fr_star","tg_glove","tg_shoe","tg_boom","hat_cap","hat_ribbon","hat_straw","hat_tophat","hat_grad","hat_crown","hat_santa","hat_oni","hat_sakura","hat_frog","hat_moon","hat_pumpkin","hat_helmet","hat_phone","hat_chef","hat_cat","hat_pirate","face_sun","face_goggle","face_glasses","face_beard","face_mask","back_bag","back_balloon","back_cape","back_wing","back_rocket","hand_light","hand_pom","hand_star","hand_wand","hand_flag","hand_goldrope","hand_glove","hand_oar","tree","palm","snowpine","bldg1","shop","tower","xmastree","planet","volcano","castle","cupcake","coral","fut3","bronto","pet_unicorn","pet_drake","pet_star","pet_chick_2","pet_chick_3","pet_turtle_2","pet_turtle_3","pet_puppy_2","pet_puppy_3","pet_robo_2","pet_robo_3","pet_flamingo_2","pet_flamingo_3","pet_unicorn_2","pet_unicorn_3","pet_drake_2","pet_drake_3","pet_star_2","pet_star_3","pet_hamster","pet_kitten","pet_owl","pet_kraken","pet_ufo","pet_yuki","pet_hamster_2","pet_hamster_3","pet_kitten_2","pet_kitten_3","pet_owl_2","pet_owl_3","pet_kraken_2","pet_kraken_3","pet_ufo_2","pet_ufo_3","pet_yuki_2","pet_yuki_3","phead_ribbon","phead_party","phead_flower","phead_phones","phead_halo","pneck_bell","pneck_tie","pneck_scarf","pneck_medal","pback_bag","pback_cape","pback_prop","pback_rocket","pside_butterfly","pside_bubble","pside_drone","pside_spirit","pet_chick_4","pet_chick_5","pet_chick_6","pet_chick_7","pet_turtle_4","pet_turtle_5","pet_turtle_6","pet_turtle_7","pet_puppy_4","pet_puppy_5","pet_puppy_6","pet_puppy_7","pet_robo_4","pet_robo_5","pet_robo_6","pet_robo_7","pet_flamingo_4","pet_flamingo_5","pet_flamingo_6","pet_flamingo_7","pet_unicorn_4","pet_unicorn_5","pet_unicorn_6","pet_unicorn_7","pet_drake_4","pet_drake_5","pet_drake_6","pet_drake_7","pet_star_4","pet_star_5","pet_star_6","pet_star_7","pet_hamster_4","pet_hamster_5","pet_hamster_6","pet_hamster_7","pet_kitten_4","pet_kitten_5","pet_kitten_6","pet_kitten_7","pet_owl_4","pet_owl_5","pet_owl_6","pet_owl_7","pet_kraken_4","pet_kraken_5","pet_kraken_6","pet_kraken_7","pet_ufo_4","pet_ufo_5","pet_ufo_6","pet_ufo_7","pet_yuki_4","pet_yuki_5","pet_yuki_6","pet_yuki_7","tw_ball","tw_gold","tw_can","tw_board","tw_star","tw_balloon","tw_flag","gm_glover","gm_glovel","gm_boat","gm_oar","gm_flagr","gm_flagw","gm_daruma","gm_flamingo","gm_arrow","gm_cone","gm_note","gm_wall","gm_holda","gm_holdb","gm_holdc","gm_holdg","gm_wave","gm_shuri","gm_ya","gm_log","gm_dummy","gm_kglove","gm_goalf","chara_lion","chara_koala","chara_elephant","chara_shark","chara_fire","chara_patissier","chara_soccer","chara_tantei","chara_mermaid","chara_captain","chara_tengu","chara_snowqueen","back_bee","hand_crab","hat_kabuto","hat_trex","hat_cake","hat_yeti","hand_baton","back_kraken","back_bat","hand_flame","back_mecha","hat_ufo","back_king","hat_mane","hat_snowman","hat_witch","back_butterfly","back_shell","back_jet","back_koi","hand_hose","hand_net","hand_soft","hand_saber","hand_uchiwa","coin_melon","coin_takoyaki","coin_cookie","coin_dango","jfx_spring","ev_snowball","ev_yuki_s","ev_yuki_b","ev_yuki_t","ev_mizu","ev_natsu_s","ev_natsu_b","ev_natsu_t","ev_sakura","ev_dango","ev_tulip","ev_cho","ev_acorn","ev_momiji","ev_icho","ev_kinoko","phead_santa","pside_snow","phead_sakura","pside_petal","phead_straw","pneck_ukiwa","phead_acorn","pside_leaf","hat_galaxy","hat_diamond","face_star","back_phoenix","back_orbit","hand_comet","pside_moon","trail_milky","jfx_oodama","aura_galaxy","gm_chokin","hat_kyushoku","hand_otama","coin_pudding","hat_hachimaki","hand_relay","shoe_gold","hat_band","hand_trumpet","snd_piano","hat_explorer","back_dinotail","trail_dino","face_snorkel","shoe_fin","jfx_dolphin","face_kitsune","hand_wataame","shoe_geta","hat_nightcap","back_pillow","aura_firefly","face_digital","shoe_robo","snd_robo","face_number","hand_hanamaru","back_scroll","aura_mirror","hand_keeper","hand_megaphone","goal_confetti","goal_kusudama","goal_balloon","goal_peacock","goal_trophy","boss","boss_bee","boss_crab","boss_yeti","boss_bat","boss_nut","boss_ufo","boss_samurai","boss_cake","boss_kraken","boss_mecha","boss_trex","boss_king"], ICC=12, ICP=112;
const E2M={"🍎":"fr_apple","🍊":"fr_orange","🍌":"fr_banana","🍇":"fr_grape","🍓":"fr_strawberry","🍑":"fr_peach","🍉":"fr_melon","🍒":"fr_cherry","⭐":"fr_star","✊":"tg_glove","🦶":"tg_shoe","💥":"tg_boom","🪨":"ob_rock","🪙":"coin_coin","🦀":"ob_crab","⛄":"ob_snowman","🚗":"ob_car","🎁":"ob_gift","☄️":"ob_meteor","🔥":"ob_fire","🏮":"ob_lantern","🍩":"ob_donut","🐙":"ob_octopus","🤖":"ob_robot","🥚":"ob_egg","🐝":"bug_bee","🐟":"bug_fish","🐧":"bug_penguin","🦇":"bug_bat","🔔":"bug_bell","🛸":"bug_ufo","🦅":"bug_eagle","🍬":"bug_candy","🐲":"boss"}, C2M={"course_field":"tree","course_sea":"palm","course_snow":"snowpine","course_night":"bldg1","course_xmas":"xmastree","course_space":"planet","course_volcano":"volcano","course_castle":"castle","course_candy":"cupcake","course_undersea":"coral","course_future":"fut3","course_dino":"bronto"};
const ICI=new Image(); ICI.src='icons.webp?v=ae85199f';
const ic=n=>{ const i=ICN.indexOf(n); return i<0?'':`<i class="ic" style="background-position:${(i%ICC)*100/(ICC-1)}% ${Math.floor(i/ICC)*100/(Math.ceil(ICN.length/ICC)-1)}%"></i>`; };
const icE=e=>E2M[e]?ic(E2M[e]):e;
/* 絵文字の かわりに 3Dの 絵を かく。x=まん中、y=文字の 下の 線（fillText と 同じ） */
function emo(g,e,x,y,s){ const i=ICN.indexOf(e[0]==='@'?e.slice(1):E2M[e]); if(i<0||!ICI.naturalWidth){ if(uiDraw(g,e[0]==='@'?e.slice(1):emName(e),x,y-s*.36,s*1.25)) return; g.font=`${s}px serif`; g.textAlign='center'; g.fillStyle='#000'; g.fillText(e,x,y); return; } const w=s*1.25; g.drawImage(ICI,(i%ICC)*ICP,Math.floor(i/ICC)*ICP,ICP,ICP,x-w/2,y-s*.36-w/2,w,w); }
let D3=false;   /* 3Dの 画面（scene3d.js）で えがいて いるか */
function toast(m){ const t=$('toast'); t.textContent=m; t.className='toast on'; clearTimeout(t._h); t._h=setTimeout(()=>t.className='toast',2400); }
function go(id){ document.querySelectorAll('.scr').forEach(s=>s.classList.toggle('on',s.id===id)); }

/* ---------- 効果音 ---------- */
let AC=null;
function beep(seq,vol){ try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); let t=AC.currentTime;
  seq.forEach(([f,d,type,f2])=>{ const o=AC.createOscillator(),g=AC.createGain(); o.type=type||'square'; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d); g.gain.setValueAtTime(vol||.08,t); g.gain.exponentialRampToValueAtTime(.001,t+d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+d); t+=d*.85; }); }catch(e){} }
const SE={beat:()=>beep([[1046,.05,'sine']],.07),step:()=>beep([[330,.05,'triangle']],.06),coin:()=>beep([[988,.06],[1319,.14]]),hit:()=>beep([[160,.18,'sawtooth'],[110,.2,'sawtooth']],.12),jump:()=>beep([[523,.06],[784,.1]]),ok:()=>beep([[660,.05],[880,.08]]),
  go:()=>beep([[523,.12],[659,.12],[784,.12],[1047,.3]]),tick:()=>beep([[880,.08]]),end:()=>beep([[784,.15],[659,.15],[523,.3]])};

/* 音セット（ショップで かえられる） */
const SNDSET={snd_drum:{step:[[120,.1,'sine',55]],coin:[[240,.08,'triangle',180],[360,.14,'triangle',260]],jump:[[90,.18,'sine',220]],ok:[[200,.07,'triangle'],[300,.1,'triangle']]},
 snd_bird:{step:[[1900,.05,'sine',2500]],coin:[[2100,.06,'sine',3000],[2700,.1,'sine',3300]],jump:[[1500,.15,'sine',3200]],ok:[[2400,.05,'sine',3000],[3000,.08,'sine',2600]]},
 snd_space:{step:[[500,.05,'square',900]],coin:[[1200,.05,'square',2400],[2400,.12,'square',1300]],jump:[[300,.2,'sawtooth',1600]],ok:[[900,.05,'square',1800],[1800,.09,'square',900]]}};
Object.assign(SNDSET,{snd_piano:{step:[[262,.09,'triangle']],coin:[[784,.1,'triangle'],[1047,.22,'triangle']],jump:[[523,.07,'triangle'],[659,.07,'triangle'],[784,.16,'triangle']],ok:[[523,.09,'triangle'],[659,.09,'triangle'],[784,.09,'triangle'],[1047,.25,'triangle']]},
 snd_robo:{step:[[160,.05,'square',110]],coin:[[700,.05,'square',1400],[1400,.05,'square',700],[1050,.1,'square']],jump:[[220,.08,'square',440],[440,.14,'square',1100]],ok:[[600,.06,'square'],[900,.06,'square'],[600,.06,'square'],[1200,.12,'square']]}});
['step','coin','jump','ok'].forEach(k=>{ const f0=SE[k]; SE[k]=()=>{ let q=null; try{ q=SNDSET[EQ().snd]; }catch(e){} if(q&&q[k]) beep(q[k],k==='step'?.07:.09); else f0(); }; });
/* ---------- 設定 ---------- */
const ST={no:null,name:'',dur:60,diff:'normal',ctrl:'cam',self:true,mode:'normal',subj:'san',roster:[]};
try{ Object.assign(ST,JSON.parse(localStorage.getItem('rrr_set')||'{}')); }catch(e){}
ST.ctrl='cam';   /* そうさは カメラだけ */
function MODES_OK(m){ return m==='event'||Object.keys(MODES).includes(m); }
const saveSet=()=>{ try{ localStorage.setItem('rrr_set',JSON.stringify({no:ST.no,name:ST.name,dur:ST.dur,diff:ST.diff,ctrl:ST.ctrl,self:ST.self,mode:ST.mode,lite:!!ST.lite,sit:!!ST.sit,subj:ST.subj||'san'})); }catch(e){} };
const DUR=[[60,'60秒'],[90,'90秒'],[120,'2分']];
const DIFFS={easy:{jp:'やさしい',gap:15,pRock:.5,pHurdle:.25,pBar:.25,two:false,vmax:6},normal:{jp:'ふつう',gap:11,pRock:.45,pHurdle:.27,pBar:.28,two:true,vmax:7.5},hard:{jp:'むずかしい',gap:8,pRock:.42,pHurdle:.29,pBar:.29,two:true,vmax:9}};
const MODES={normal:['🏃 ふつう','よけて、とんで、しゃがんで ゴールを めざそう。'],ghost:['👻 ゴースト','前の 自分の 記録（ない ときは この 端末の 1位）の ゴーストと きょうそう！ 勝つと ＋10まい。'],
 rhythm:['🎵 リズム','「ポン」の 音に 合わせて 足を 上げよう。ぴったり 5回ごとに ＋1まい（さいだい 20まい）。'],circuit:['💪 サーキット','おだいゲートで スクワット・ジャンプ・バンザイ！ クリアで ＋5まい。'],
 boss:['🐲 ボス','よけたり とんだり しゃがんだり すると ボスに ダメージ！ ボスの こうげき（ほのお・じひびき・ビーム）も かわそう。たおすと ＋20まい。']};
Object.assign(MODES,{
 dodge:['⚽ ボールよけ','前から とんでくる ボールを、右か 左に うごいて よけよう！ 走らなくて いいよ。 2回 よけると ＋1まい。'],
 daruma:['🎎 だるまさん','「だ・る・ま・さ・ん・が…」と 1文字ずつ 出て いる 間に 走って、「ころんだ」で 止まろう。ゆっくり 止まれば だいじょうぶ。止まれたら ＋1まい、足ぶみを つづけると 少し もどされる。'],
 pose:['🧘 まねっこ','出てきた ポーズを まねして、2びょう がまん！ 1こで ＋2まい。'],
 fruit:['🍎 フルーツ','手で フルーツに タッチして とろう！ 金の 星は ＋3まい。'],
 side:['↔️ はんぷく横とび','20びょうで 線を いくつ こえられるかな？ 5回ごとに ＋1まい。']});
if(!MODES_OK(ST.mode)) ST.mode='normal';
Object.assign(MODES,{
 punch:['🥊 パンチ＆キック','出てきた 的（まと）に、✊は 手で、🦶は 足で タッチ！「右」「左」は その手で。動く 的や、2つ 同時の 的（＋3まい）も 出るよ。'],
 climb:['🧗 かべのぼり','「右手と 左ひざ」「左手と 右ひざ」を かわりばんこに 上げて、かべを のぼろう。'],
 rope:['🪢 なわとび','なわが 足もとに 来る ときに ジャンプ！ つづけて とぼう。'],
 row:['🚣 ボートこぎ','りょう手を 上に あげて、下まで 大きく おろすと ボートが すすむよ。岩が 来たら、体を 左右に かたむけて よけよう（＋2まい）。すわっても できる。'],
 balance:['🦩 バランス','かた足を 上げて 立って（前でも うしろでも OK）、何びょう がまん できるかな？ 3びょうごとに ＋1まい。'],
 limbo:['🌊 リンボー','バーの 高さに 合わせて くぐろう。高い バーは 少し かがむ、ひくい バーは しっかり しゃがむ。'],
 calc:['📚 まなびラン','さんすう・九九・ひらがな・カタカナ・かん字・えいごから えらべるよ。走りながら、答えの 道に よけよう！ 正かいで ＋3まい。'],
 reverse:['🚦 はんたいゲーム','「右！」と 出たら 左へ、「ジャンプ！」と 出たら しゃがむ。はんたいに うごこう！'],
 flag:['🎌 はたあげ','赤は 右手、白は 左手。「あげて」「さげて」「あげないで」を よく 見て うごこう。'],
 practice:['🔰 れんしゅう','走る・よける・ジャンプ・しゃがむが、ちゃんと 読みとられるか ためせるよ。コインは 入らない。']});
Object.assign(MODES,{
 pair:['👫 ペア','2人で ならんで 走ろう。2人とも ジャンプ、2人とも しゃがむと せいこう！ コインは 名前を えらんだ 人に 入るよ。'],
 warmup:['🤸 じゅんびうんどう','お手本の とおりに 体を うごかして、けがを しないように じゅんびしよう。ぜんぶ できると ＋12まい。']});
Object.assign(MODES,{
 target:['🎯 まとあてスロー','うでを 上げて かまえ、前に ふりぬくと ボールが とぶよ。的の 正めんに うごいて 投げよう。おくの 的ほど 強く ふってね（かん 1点・ふうせんと まと 2点・スター 3点）。'],
 far:['☄️ ウゴ！遠投','3回 投げて、いちばん 遠い 記録を のこそう。うでを 速く ふり、反対の 手を ななめ上に のばすと 遠くへ とぶよ。きょりは ゲーム用の めやす。'],
 dojo:['🥋 投げ方道場','「横を 向く・ひじを 上げる・ふみ出す・ふりぬく」を 1つずつ れんしゅう。4つ ぜんぶ ○で ひっさつ ゴールドボール！']});
Object.assign(MODES,{
 ninja:['🥷 にんじゃの しゅぎょう','手うらけん・しゃがみ・ジャンプ・しのび足が つぎつぎに 出るよ。見て すぐ 動こう。5こ せいこうで まきもの ＋3まい！'],
 nawa:['🪢 エア大なわ','2人〜4人で カメラの 前に ならんで、同時に とぼう。みんな そろうと 1回！ コインは 名前を えらんだ 人に 入るよ。'],
 keeper:['🧤 ゴールキーパー','とんで くる ボールを、手を 大きく のばして 止めよう。わが 小さく なった ときが 止める ときだよ。2つ 来たら りょう手を 広げて！'],
 dance:['💃 ダンスコピー','お手本の 動きを 見て、つぎの 4はくで まねしよう。ぜんぶ できると「カンペキ」＋2まい！'],
 num:['🔟 すうじタッチ','1から 10までの 数字が、1つずつ どこかに 出るよ。見つけて 手を「ピタッ」と あてて タッチ！ 10まで 何びょうかな？ 3回 ちょうせんして、いちばん はやい タイムが 記録に なるよ。']});
const STATIC={num:1,ninja:1,nawa:1,keeper:1,dance:1,target:1,far:1,dojo:1,warmup:1,pose:1,fruit:1,side:1,punch:1,climb:1,rope:1,row:1,balance:1,reverse:1,flag:1,practice:1};
const AUTO={dodge:1,limbo:1};   /* 走らなくても 前に すすむ モード */
const MODEUI={num:['#0891b2','見つけて タッチ！ タイムアタック'],ninja:['#334155','つぎつぎ 出る しゅぎょう'],nawa:['#d97706','2〜4人で そろって とぶ'],keeper:['#16a34a','手を のばして 止めろ！'],dance:['#c026d3','お手本を まねしよう'],target:['#ea580c','投げて 当てろ！'],far:['#4f46e5','3回 投げて 記録に ちょうせん'],dojo:['#b45309','投げ方が 上手に なる'],normal:['#10b981','よけて とんで ゴール'],ghost:['#6366f1','ゴーストと きょうそう'],rhythm:['#ec4899','音に 合わせて 走る'],circuit:['#8b5cf6','おだいに チャレンジ'],boss:['#ef4444','ボスを たおせ！'],
 dodge:['#f97316','ボールを よけろ！'],daruma:['#e11d48','ピタッと 止まれ！'],pose:['#0ea5e9','ポーズを まねっこ'],fruit:['#22c55e','手で タッチ！'],side:['#eab308','20びょう チャレンジ'],
 punch:['#dc2626','的を ねらえ！'],climb:['#78716c','手足で のぼれ！'],rope:['#f59e0b','タイミングよく！'],row:['#0284c7','うでで こごう'],balance:['#db2777','かた足で がまん'],limbo:['#0d9488','高さに 合わせて'],calc:['#2563eb','答えて よける'],reverse:['#7c3aed','はんたいに うごけ'],flag:['#e11d48','赤 白 どっち？'],practice:['#64748b','読みとりを ためす'],pair:['#f43f5e','2人で 力を 合わせて'],warmup:['#14b8a6','はじめに やろう']};
function jump(id){ const el=$(id); if(el) el.scrollIntoView({behavior:'smooth',block:'center'}); }
function dockView(){ if(!$('dockSum')) return; const m=MODES[ST.mode][0].split(' '), th=THEMES[EQ().course]||THEMES.course_field;
  $('goIcon').innerHTML=mart(ST.mode)||m[0]; $('dockSum').innerHTML=`<span>${ST.king?'👑 さいごの 大ボス':MODES[ST.mode][0]}</span>${uraNow()?`<span style="background:#6d28d9">${GROW.URANM[uraNow()][0]} うら</span>`:''}<span>${ic(C2M[EQ().course]||'tree')} ${th.nm}</span><span>⏱ ${ST.mode==='far'?'3回 投げる':ST.mode==='num'?'3回 ちょうせん':ST.mode==='side'?'20びょう':ST.mode==='warmup'?'90びょう':(DUR.find(d=>d[0]===ST.dur)||[0,''])[1]}</span><span>${UNM({easy:'d1',normal:'d2',hard:'d3'}[ST.diff],'💪')} ${DIFFS[ST.diff].jp}</span>${ST.mode==='calc'?'<span>'+(MANABI.SUBJ.find(x=>x[0]===(ST.subj||'san'))||MANABI.SUBJ[0]).slice(1).join(' ')+'</span>':''}${ST.sit?'<span>💺 すわって</span>':''}`+(ST.name?`<span>🙂 ${esc(ST.name)}</span>`:''); }
function helloView(){ if(!$('hello')) return; const me=ST.me; if(!ST.no){ $('hello').innerHTML=''; return; }
  $('hello').innerHTML=`<span class="pill hi">👋 ${esc(ST.name)}さん、きょうも 走ろう！</span>`+(me?`<span class="pill">🪙 ${me.coins}まい</span>${me.streak?`<span class="pill">🔥 ${me.streak}日 れんぞく</span>`:''}<span class="pill">🏅 ${(me.badges||[]).filter(b=>b.got).length}こ</span>${setTitle()?`<span class="pill tpill">${ttlSet(setTitle())}</span>`:''}${me.grow?`<button class="pill pb" onclick="growOpen('map')">⭐ ${me.grow.starN} / 36</button><button class="pill pb" onclick="growOpen('day')">🎁 きょうの ミッション ${me.grow.today.list.filter(q=>q.now>=q.goal).length} / 3</button>`:''}`:''); }
const ROUTE=[[0,'🚉','東京えき'],[3000,'🗼','東京タワー'],[15000,'✈️','はねだ'],[28000,'⚓','よこはま'],[45000,'⛩️','かまくら'],[80000,'♨️','はこね'],[110000,'🗻','ふじさん'],
 [300000,'🏯','なごや'],[440000,'⛩️','きょうと'],[490000,'🐙','おおさか'],[820000,'🕊️','ひろしま'],[1100000,'🍜','ふくおか'],[1800000,'🌺','おきなわ']];
const km=m=>m>=1000?(m/1000).toFixed(m>=100000?0:1)+'km':Math.round(m)+'m';
function journeyView(total){ let i=0; while(i<ROUTE.length-1&&total>=ROUTE[i+1][0]) i++;
  $('route').innerHTML=ROUTE.map((r,j)=>`<span class="${j<i?'on':j===i?'now':''}"><b>${pl('t'+j,r[1])}</b>${r[2]}</span>`).join('');
  if(i>=ROUTE.length-1){ $('jBar').style.width='100%'; $('jTxt').textContent=`🎉 ゴール！ ${km(total)}`; return; }
  const a=ROUTE[i][0], b=ROUTE[i+1][0]; $('jBar').style.width=Math.min(100,(total-a)/(b-a)*100)+'%'; $('jTxt').innerHTML=`${pl('t'+(i+1),ROUTE[i+1][1])} ${ROUTE[i+1][2]}まで あと ${km(b-total)}`;
  const nowEl=$('route').querySelector('.now'); if(nowEl) $('route').scrollLeft=nowEl.offsetLeft-60; }
function missionView(M){ if(!M){ $('mis').textContent='名前を えらぶと、今週の ミッションが 出るよ。'; return; } const p=Math.min(100,M.now/M.goal*100);
  $('mis').innerHTML=`<div style="font-size:18px;color:var(--ink)">${M.e} ${esc(M.jp)}　<b>${M.goal}${M.u}</b></div><div class="mcard" style="margin-top:6px"><div class="pbar"><i style="width:${p}%"></i></div><b>${M.now} / ${M.goal}</b></div>
   <div class="mdone ${M.done?'ok':''}">${M.done?wh('clear','','🎉 たっせい！')+'<b>＋30まい もらったよ！</b>':wi('gift','🎁')+'<b>たっせいすると ＋30まい！</b>'}</div>`; }
function histView(){ const me=ST.me, H=me&&me.hist; if(!H){ $('histCard').style.display='none'; return; } $('histCard').style.display='';
  const cv=$('histCv'), W=cv.width=cv.clientWidth||600, Hh=cv.height=190, g=cv.getContext('2d'), mx=Math.max(100,...H.map(x=>x.m)), bw=W/H.length;
  g.clearRect(0,0,W,Hh); g.font='12px sans-serif'; g.textAlign='center';
  H.forEach((x,i)=>{ const h=(Hh-46)*x.m/mx, X=i*bw; g.fillStyle=x.m?'#34d399':'#e5efe9'; rr(g,X+bw*.18,Hh-24-h,bw*.64,Math.max(3,h),4); g.fill();
    g.fillStyle='#5b6b66'; const md=x.d.split('/'); const cx=Math.max(20,Math.min(W-20,X+bw/2)), ev=Math.ceil(50/bw); if((H.length-1-i)%ev===0) g.fillText(Number(md[0])+'/'+Number(md[1]),cx,Hh-8); if(x.m){ g.fillStyle='#085041'; g.fillText(x.m+'m',cx,Hh-30-h); } });
  const sum=H.reduce((a,x)=>a+x.m,0), st=H.reduce((a,x)=>a+x.steps,0), dd=H.filter(x=>x.n).length;
  $('histTxt').textContent=`2しゅうかんで ${dd}日 走った。ごうけい ${sum}m・${st}歩${me.sideMax?'　はんぷく横とび さいこう '+me.sideMax+'回':''}`; }
function meView(){ try{ growView(); histView(); helloView(); missionView(ST.me&&ST.me.mission); }catch(e){} const me=ST.me; if(!me||!me.badges){ $('meCard').style.display='none'; return; } $('meCard').style.display='';
  $('streak').textContent=me.streak?`🔥 ${me.streak}日 れんぞく`:'';
  $('bdg').innerHTML=ttlView(me.badges); }
/* ---------- コース（見た目と よける もの が かわる） ---------- */
const THEMES={
 course_field:{nm:'のはら',e:'🌳',sky:['#7dd3fc','#e0f2fe'],hill:'#86c5a4',ground:'#7ccf6b',road:'#d9b382',line:'rgba(255,255,255,.85)',deco:['🌳','🌲','🏠','🌳','🌷','🏫','🌳','🌻'],rock:'🪨',bug:'🐝',bar:'#facc15',post:'#8b5a2b',hd:['#fff','#ef4444'],cloud:'#fff'},
 course_sea:{nm:'うみべ',e:'🏖️',sky:['#38bdf8','#bae6fd'],sea:'#0ea5e9',hill:null,ground:'#fde68a',road:'#f5d0a0',line:'rgba(255,255,255,.9)',deco:['🌴','⛱️','🐚','🌴','🏖️','🌺'],rock:'🦀',bug:'🐟',bar:'#38bdf8',post:'#a16207',hd:['#fff','#0ea5e9'],cloud:'#fff'},
 course_snow:{nm:'ゆきやま',e:'⛄',sky:['#a5b4fc','#f1f5f9'],hill:'#e2e8f0',ground:'#f8fafc',road:'#cbd5e1',line:'rgba(59,130,246,.6)',deco:['🌲','⛄','🌲','🎄','🏔️','🌲'],rock:'⛄',bug:'🐧',bar:'#93c5fd',post:'#64748b',hd:['#fff','#3b82f6'],cloud:'#fff',snow:true},
 course_night:{nm:'よるの まち',e:'🌃',sky:['#0f172a','#3730a3'],hill:'#1e1b4b',city:true,ground:'#1f2937',road:'#4b5563',line:'#fde047',deco:['🏢','🏬','🏠','🏪','🏢','🗼'],rock:'🚗',bug:'🦇',bar:'#a855f7',post:'#111827',hd:['#fde047','#111827'],cloud:null,stars:true},
 course_xmas:{nm:'クリスマス',e:'🎄',sky:['#1e3a8a','#93c5fd'],hill:'#e2e8f0',ground:'#f8fafc',road:'#fca5a5',line:'rgba(255,255,255,.9)',deco:['🎄','🎁','⛄','🔔','🎄','🦌','🍬'],rock:'🎁',bug:'🔔',bar:'#ef4444',post:'#166534',hd:['#fff','#ef4444'],cloud:'#fff',snow:true},
 course_space:{nm:'うちゅう',e:'🚀',sky:['#020617','#1e1b4b'],hill:null,ground:'#0b1026',road:'#4c1d95',line:'#a5f3fc',deco:['🪐','🌙','⭐','🛰️','🌎','✨'],rock:'☄️',bug:'🛸',bar:'#22d3ee',post:'#312e81',hd:['#a5f3fc','#7c3aed'],cloud:null,stars:true,starGround:true},
 course_volcano:{nm:'かざん',e:'🌋',sky:['#7f1d1d','#fb923c'],hill:'#44403c',ground:'#57534e',road:'#292524',line:'#fb923c',deco:['🌋','🔥','🪨','🌋','🦴','🔥'],rock:'🔥',bug:'🦇',bar:'#ef4444',post:'#1c1917',hd:['#fde047','#dc2626'],cloud:'#a8a29e'},
 course_castle:{nm:'おしろ',e:'🏯',sky:['#93c5fd','#fde68a'],hill:'#a7c4a0',ground:'#86b97a',road:'#cbd5e1',line:'rgba(255,255,255,.9)',deco:['🏯','🌸','🏮','🌲','⛩️','🌸'],rock:'🏮',bug:'🦅',bar:'#b91c1c',post:'#78350f',hd:['#fff','#b91c1c'],cloud:'#fff'},
 course_candy:{nm:'おかしの国',e:'🍭',sky:['#f9a8d4','#fef3c7'],hill:'#fbcfe8',ground:'#fde68a',road:'#fff1f2',line:'#f472b6',deco:['🍭','🍩','🧁','🍬','🍰','🍪'],rock:'🍩',bug:'🍬',bar:'#f472b6',post:'#a16207',hd:['#fff','#f472b6'],cloud:'#fff'},
 course_undersea:{nm:'海の 中',e:'🐠',sky:['#0369a1','#22d3ee'],hill:'#0e7490',ground:'#155e75',road:'#fde68a',line:'rgba(255,255,255,.7)',deco:['🪸','🐠','🐙','🌿','🐚','🐡'],rock:'🐙',bug:'🐟',bar:'#22d3ee',post:'#0f766e',hd:['#fff','#0ea5e9'],cloud:null,snow:true},
 course_future:{nm:'みらいの 町',e:'🏙️',sky:['#1e1b4b','#c026d3'],hill:'#312e81',city:true,ground:'#0f172a',road:'#1e293b',line:'#22d3ee',deco:['🏙️','🤖','🛰️','🏢','🚀','💡'],rock:'🤖',bug:'🛸',bar:'#22d3ee',post:'#0f172a',hd:['#22d3ee','#c026d3'],cloud:null,stars:true},
 course_dino:{nm:'きょうりゅうの森',e:'🦕',sky:['#fdba74','#fef9c3'],hill:'#4d7c0f',ground:'#65a30d',road:'#a16207',line:'rgba(255,255,255,.8)',deco:['🌴','🦕','🌿','🦖','🌴','🥚'],rock:'🥚',bug:'🦅',bar:'#a3e635',post:'#713f12',hd:['#fff','#65a30d'],cloud:'#fff'}
};
const COLORS={color_green:['みどり','#1D9E75'],color_red:['あか','#ef4444'],color_blue:['あお','#3b82f6'],color_yellow:['きいろ','#eab308'],color_pink:['ピンク','#ec4899'],color_purple:['むらさき','#8b5cf6'],color_black:['くろ','#1f2937'],color_gold:['きんいろ','#d4a017'],color_rainbow:['にじいろ','rainbow']};
const HATS={hat_cap:['キャップ','🧢'],hat_ribbon:['リボン','🎀'],hat_straw:['むぎわら','👒'],hat_tophat:['シルクハット','🎩'],hat_grad:['はかせ','🎓'],hat_crown:['おうかん','👑'],hat_santa:['サンタ','🎅'],hat_oni:['おに','👹'],hat_sakura:['さくら','🌸'],hat_frog:['かえる','🐸'],hat_moon:['おつきみ','🌕'],hat_pumpkin:['かぼちゃ','🎃']};
Object.assign(HATS,{"hat_helmet":["ヘルメット","⛑️"],"hat_phone":["ヘッドホン","🎧"],"hat_chef":["コックぼう","👨‍🍳"],"hat_cat":["ねこみみ","🐱"],"hat_pirate":["かいぞく","🏴‍☠️"]});
const FXS={fx_sparkle:['キラキラ','✨'],fx_heart:['ハート','💖'],fx_snow:['ゆき','❄️'],fx_note:['おんぷ','🎵'],fx_fire:['ほのお','🔥'],fx_rainbow:['にじ','🌈'],fx_koi:['こいのぼり','🎏'],fx_firework:['はなび','🎆'],fx_leaf:['もみじ','🍁'],fx_classstar:['ミッションの くんしょう','🎖️']};
/* キャラクター・あいぼう・くつ など（名前と 絵） */
const IT=Object.assign({chara_kid:['いつもの','🧒'],snd_game:['ゲーム','🎮']},{"chara_dog":["いぬ","🐶"],"chara_cat":["ねこ","🐱"],"chara_frog":["かえる","🐸"],"chara_rabbit":["うさぎ","🐰"],"chara_fox":["きつね","🦊"],"chara_panda":["パンダ","🐼"],"chara_penguin":["ペンギン","🐧"],"chara_ninja":["にんじゃ","🥷"],"chara_robot":["ロボット","🤖"],"chara_wizard":["まほうつかい","🧙"],"chara_astro":["うちゅうひこうし","🧑‍🚀"],"chara_hero":["ヒーロー","🦸"],"chara_knight":["ゆうしゃ","🛡️"],"chara_dino":["きょうりゅう","🦖"],"chara_dragon":["ドラゴン","🐉"],"chara_ghost":["おばけ","👻"],"chara_alien":["うちゅう人","👽"],"pet_chick":["ひよこ","🐥"],"pet_turtle":["かめ","🐢"],"pet_puppy":["こいぬ","🐕"],"pet_robo":["ちびロボ","🤖"],"pet_flamingo":["フラミンゴ","🦩"],"shoe_sneaker":["赤い スニーカー","👟"],"shoe_boots":["ながぐつ","🥾"],"shoe_ballet":["バレエシューズ","🩰"],"shoe_roller":["ローラーシューズ","🛼"],"shoe_bolt":["いなずまシューズ","⚡"],"shoe_climb":["のぼりぐつ","⛰️"],"back_bag":["ランドセル","🎒"],"back_balloon":["ふうせん","🎈"],"back_cape":["マント","🧣"],"back_wing":["はね","🕊️"],"back_rocket":["ロケット","🚀"],"face_sun":["サングラス","🕶️"],"face_goggle":["ゴーグル","🥽"],"face_beard":["へんそうメガネ","🥸"],"face_mask":["おめん","🎭"],"face_glasses":["はかせメガネ","👓"],"hand_light":["ライト","🔦"],"hand_pom":["クラッカー","🎉"],"hand_star":["スターステッキ","🌟"],"hand_wand":["まほうの つえ","🪄"],"hand_flag":["はた","🎌"],"hand_goldrope":["金の なわ","🪢"],"hand_glove":["グローブ","🥊"],"hand_oar":["オール","🛶"],"trail_star":["ほし","⭐"],"trail_paw":["にくきゅう","🐾"],"trail_petal":["花びら","🌸"],"trail_drop":["しずく","💧"],"trail_wave":["なみ","🌊"],"jfx_star":["きらりジャンプ","💫"],"jfx_spin":["くるっとジャンプ","🌀"],"jfx_wing":["はねジャンプ","🦋"],"coin_star":["ほし","⭐"],"coin_donut":["ドーナツ","🍩"],"coin_onigiri":["おにぎり","🍙"],"coin_gem":["ほうせき","💎"],"snd_drum":["たいこ","🥁"],"snd_bird":["ことり","🐤"],"snd_space":["うちゅう","🛸"],"aura_gold":["金の オーラ","🌟"],"aura_fire":["ほのおの オーラ","🔥"],"aura_rainbow":["にじの オーラ","🌈"],"aura_team":["なかまの オーラ","🤝"],"aura_boss":["ボスたおしの オーラ","🏆"]});
const PRICE={course_field:0,course_sea:100,course_snow:200,course_night:300,course_space:500,hat_cap:30,hat_ribbon:40,hat_straw:60,hat_tophat:100,hat_grad:120,hat_crown:200,
 color_green:0,color_red:20,color_blue:20,color_yellow:20,color_pink:20,color_purple:30,color_black:30,color_gold:150,color_rainbow:250,fx_sparkle:60,fx_heart:80,fx_snow:80,fx_note:100,fx_fire:120,fx_rainbow:200};
const SEASON={phead_santa:[70,[12,1,2]],phead_sakura:[70,[3,4,5]],phead_straw:[70,[6,7,8]],phead_acorn:[70,[9,10,11]],course_xmas:[150,[12]],hat_santa:[80,[12]],hat_oni:[60,[1,2]],hat_sakura:[60,[3,4]],fx_koi:[80,[4,5]],hat_frog:[60,[6]],fx_firework:[100,[7,8]],hat_moon:[60,[9]],hat_pumpkin:[60,[10]],fx_leaf:[80,[11]]};
Object.keys(SEASON).forEach(k=>PRICE[k]=SEASON[k][0]);
Object.assign(PRICE,{chara_kid:0,snd_game:0},{"chara_dog":120,"chara_cat":120,"chara_frog":120,"chara_rabbit":150,"chara_fox":150,"chara_panda":180,"chara_penguin":180,"chara_ninja":250,"chara_robot":250,"chara_wizard":250,"chara_astro":300,"chara_hero":300,"chara_knight":300,"pet_chick":100,"pet_turtle":100,"pet_puppy":120,"pet_robo":150,"shoe_sneaker":40,"shoe_boots":50,"shoe_ballet":60,"shoe_roller":100,"shoe_bolt":150,"back_bag":60,"back_balloon":80,"back_cape":100,"back_wing":150,"back_rocket":200,"face_sun":50,"face_goggle":60,"face_beard":80,"hand_light":60,"hand_pom":80,"hand_star":100,"hand_wand":120,"hat_helmet":70,"hat_phone":80,"hat_chef":90,"hat_cat":90,"hat_pirate":100,"trail_star":60,"trail_paw":60,"trail_petal":80,"trail_drop":80,"jfx_star":80,"jfx_spin":100,"jfx_wing":120,"coin_star":50,"coin_donut":50,"coin_onigiri":50,"coin_gem":100,"snd_drum":80,"snd_bird":80,"snd_space":100,"aura_gold":100,"aura_fire":150,"aura_rainbow":200,"course_volcano":300,"course_castle":300,"course_candy":350,"course_undersea":350,"course_future":400,"course_dino":400});
/* コインでは かえない ごほうび（どう すれば 手に 入るか） */
const REWARD={"chara_dino":"3日 れんぞくで 走る","chara_dragon":"ボスを たおす","chara_ghost":"ゴーストに 3回 勝つ","chara_alien":"うちゅうコースで 走る","pet_flamingo":"バランスで 10びょう がまん","shoe_climb":"かべのぼりで 合計 100回","face_mask":"はんたいゲームで 合計 30回 正かい","face_glasses":"まなびランで 合計 30問 正かい","hand_flag":"はたあげで 合計 30回 正かい","hand_goldrope":"なわとびで 合計 100回","hand_glove":"パンチ＆キックで 合計 100こ","hand_oar":"ボートこぎで 合計 100回","trail_wave":"リンボーで 合計 30本 くぐる","aura_team":"ペアモードで 5回 走る","aura_boss":"ボスを 5回 たおす","fx_classstar":"今週の ミッションを たっせい"};
Object.assign(IT,{pet_star:['ほしのこ','⭐'],pet_unicorn:['ユニコーン','🦄'],pet_drake:['ちびドラゴン','🐲'],aura_star:['星の オーラ','🌟'],aura_king:['キングの オーラ','👑']});
GROW.EGG.forEach(e=>REWARD[e[1]]='合計 '+e[0]+'m 走る（ひみつの たまご）'); Object.assign(REWARD,{aura_star:'コースの 星を 18こ あつめる',aura_king:'さいごの 大ボスを たおす'});
/* あとから ふやした キャラクターと、ボスの 落としもの */
Object.assign(IT,{chara_lion:['ライオン','🦁'],chara_koala:['コアラ','🐨'],chara_elephant:['ゾウ','🐘'],chara_shark:['サメ','🦈'],chara_fire:['しょうぼうし','🧑‍🚒'],chara_patissier:['パティシエ','🧁'],chara_soccer:['サッカー せんしゅ','⚽'],chara_tantei:['めいたんてい','🕵️'],
 chara_mermaid:['人魚','🧜'],chara_captain:['かいぞく せんちょう','🏴‍☠️'],chara_tengu:['てんぐ','👺'],chara_snowqueen:['雪の 女王','❄️'],back_bee:['ハチの はね','🐝'],hand_crab:['カニの ハサミ','🦀'],hand_baton:['大将の つえ','🌰'],back_kraken:['タコの 足','🐙'],back_bat:['コウモリの はね','🦇'],hand_flame:['ほのおの 剣','🗡️'],back_mecha:['メカアーム','🦾'],back_king:['キングの つばさ','👑']});
Object.assign(HATS,{hat_kabuto:['むしゃの かぶと','🪖'],hat_trex:['ティラノの ぼうし','🦖'],hat_cake:['ケーキの ぼうし','🎂'],hat_yeti:['ゆきおとこの つの','🦬'],hat_ufo:['UFOの ぼうし','🛸']});
Object.assign(PRICE,{chara_lion:180,chara_koala:180,chara_elephant:200,chara_shark:220,chara_fire:250,chara_patissier:250,chara_soccer:250,chara_tantei:280});
Object.keys(GROW.STARCH).forEach(c=>REWARD[GROW.STARCH[c]]='「'+THEMES['course_'+c].nm+'」で 星を 3つ とる');
Object.keys(GROW.DROP).forEach(c=>REWARD[GROW.DROP[c]]='「'+(c==='king'?'さいごの 大ボス':THEMES['course_'+c].nm+'の ボス')+'」を たおす');
Object.assign(IT,{pet_hamster:['ハムスター','🐹'],pet_kitten:['こねこ','🐈'],pet_owl:['ふくろう','🦉'],pet_kraken:['ミニクラーケン','🐙'],pet_ufo:['ちびUFO','🛸'],pet_yuki:['ゆきんこ','⛄']});
Object.assign(PRICE,{pet_hamster:120,pet_kitten:120,pet_owl:150}); Object.assign(REWARD,{pet_kraken:'「'+THEMES.course_undersea.nm+'」の ボスを 3回 たおす',pet_ufo:'「'+THEMES.course_space.nm+'」で 星を 3つ とる',pet_yuki:'「'+THEMES.course_snow.nm+'」の うらコースで 星を とる'});
/* アイテム24こ と「おそろいセット」 */
Object.assign(HATS,{hat_mane:['ライオンの たてがみ','🦁'],hat_snowman:['ゆきだるまの ぼうし','⛄'],hat_witch:['まじょの ぼうし','🧙']});
Object.assign(IT,{back_butterfly:['ちょうの はね','🦋'],back_shell:['カメの こうら','🐢'],back_jet:['ジェットパック','🚀'],back_koi:['こいのぼり','🎏'],hand_hose:['ホース','🚿'],hand_net:['虫とりあみ','🥅'],hand_soft:['ソフトクリーム','🍦'],hand_saber:['ひかりの 剣','🗡️'],hand_uchiwa:['うちわ','🪭'],
 trail_note:['おんぷ','🎵'],trail_fire:['ほのお','🔥'],trail_rainbow:['にじの 道','🌈'],trail_foot:['足がた スタンプ','👣'],jfx_firework:['花火','🎆'],jfx_spring:['ばね','🌀'],jfx_balloon:['ふうせん','🎈'],jfx_thunder:['かみなり','⚡'],coin_melon:['メロンパン','🍈'],coin_takoyaki:['たこやき','🐙'],coin_cookie:['クッキー','🍪'],coin_dango:['おだんご','🍡']});
Object.assign(PRICE,{hat_mane:90,hat_snowman:100,hat_witch:110,back_butterfly:150,back_shell:90,back_jet:200,back_koi:150,hand_hose:90,hand_net:70,hand_soft:60,hand_saber:150,hand_uchiwa:70,trail_note:70,trail_fire:90,trail_rainbow:150,trail_foot:60,jfx_firework:120,jfx_spring:100,jfx_balloon:90,jfx_thunder:120,coin_melon:60,coin_takoyaki:60,coin_cookie:60,coin_dango:60});
/* [なまえ, 3つの アイテム, とび出す 絵, つぶの 色] */
const KUMI=[['🚒 しょうぼうたい',['chara_fire','hat_helmet','hand_hose'],['💦','💧'],['#7fd4ff','#ffffff']],['🦁 ライオンの おやこ',['hat_mane','pet_kitten','trail_paw'],['🐾','🦁'],['#f5a02b','#ffd76a']],
 ['⛄ ゆきあそび',['hat_snowman','pet_yuki','course_snow'],['❄️','⛄'],['#ffffff','#bfe8ff']],['🧙 まじょの よる',['hat_witch','hand_wand','pet_owl'],['✨','🌙'],['#b48cff','#ffd23f']],
 ['🦋 虫とり 名人',['back_butterfly','hand_net','course_field'],['🦋','🐞'],['#ff7ac0','#6fc7ff']],['🐢 のんびり カメさん',['back_shell','pet_turtle','trail_foot'],['🐢','🍀'],['#8fd67a','#3f9e57']],
 ['🚀 みらいの ヒーロー',['back_jet','hand_saber','jfx_thunder'],['⚡','💠'],['#39e6ff','#ffffff']],['🎏 こどもの日',['back_koi','hat_kabuto','coin_dango'],['🎏','🍡'],['#e2453b','#8fa8e8']],
 ['🎐 なつまつり',['hand_uchiwa','jfx_firework','coin_takoyaki'],['🌟','🎐'],['#ff5a4e','#ffe14d','#7dd3fc']],['🍦 おかしの 国',['hand_soft','coin_cookie','course_candy'],['🍬','🍪'],['#ffd9e8','#d99a52']],
 ['🥐 うたう パンやさん',['chara_patissier','coin_melon','trail_note'],['🎵','🥐'],['#f3d37a','#ffffff']],['🔥 ばくそう ダッシュ',['shoe_bolt','trail_fire','jfx_spring'],['🔥','💨'],['#ff7a1a','#ffd23f']],
 ['🌈 にじの さんぽ',['color_rainbow','trail_rainbow','jfx_balloon'],['🌈','🎈'],['#ff5a5a','#ffe14d','#5ad07a','#5aa9f5']]];
const kumiOn=k=>{ const e=EQ(); return k[1].every(id=>e[id.split('_')[0]]===id)&&(k[1][0]!=='color_rainbow'||e.chara==='chara_kid'); }, kumi=()=>KUMI.find(kumiOn);
const DROPS=Object.values(GROW.DROP).concat(['hat_mane','hat_snowman','hat_witch','back_butterfly','back_shell','back_jet','back_koi','hand_hose','hand_net','hand_soft','hand_saber','hand_uchiwa']);   /* 絵文字ではなく 3Dの 絵で かく もの */
/* あいぼうの もちもの（コインで 買う もの と、いっしょに 走って もらう もの） */
Object.assign(IT,{phead_santa:['サンタぼうし','🎅'],pside_snow:['ゆきの けっしょう','❄️'],phead_sakura:['さくらの かみかざり','🌸'],pside_petal:['さくらふぶき','🌸'],phead_straw:['むぎわらぼうし','👒'],pneck_ukiwa:['うきわ','🛟'],phead_acorn:['どんぐりぼうし','🌰'],pside_leaf:['もみじ','🍁'],phead_ribbon:['リボン','🎀'],phead_party:['とんがり ぼうし','🥳'],phead_phones:['ヘッドホン','🎧'],phead_flower:['お花の かんむり','🌸'],phead_halo:['天使の わ','😇'],pneck_tie:['ちょうネクタイ','👔'],pneck_scarf:['マフラー','🧣'],pneck_bell:['すず','🔔'],pneck_medal:['金メダル','🏅'],pback_bag:['ちび リュック','🎒'],pback_cape:['ちび マント','🦸'],pback_prop:['プロペラ','🚁'],pback_rocket:['ちび ロケット','🚀'],pside_butterfly:['ちょうちょ','🦋'],pside_drone:['ドローン','🛸'],pside_bubble:['シャボン玉','🫧'],pside_spirit:['光の ようせい','🧚']});
Object.assign(PRICE,{phead_ribbon:40,phead_party:60,phead_phones:90,pneck_tie:50,pneck_scarf:60,pback_bag:70,pback_cape:90,pside_butterfly:80,pside_drone:150}); Object.keys(GROW.PGEAR).forEach(id=>REWARD[id]='あいぼうと 合計 '+GROW.PGEAR[id]+'回 走る');
/* あこがれの 品：コインを たくさん ためた 人の ごうかな 品（1000〜2000まい）。形は blender/lux.py → models/lux.glb。にじ色の すがた（ずかん かんせい）には いらない */
const LUX=['hat_galaxy','hat_diamond','face_star','back_phoenix','back_orbit','hand_comet','trail_milky','jfx_oodama','aura_galaxy','pside_moon'];
Object.assign(HATS,{hat_galaxy:['ぎんがの かんむり','🪐'],hat_diamond:['ダイヤの かんむり','💎']});
Object.assign(IT,{face_star:['スターの サングラス','🤩'],back_phoenix:['ふしちょうの つばさ','🔥'],back_orbit:['わくせいの わ','🪐'],hand_comet:['ほうき星の つえ','☄️'],trail_milky:['天の川の 道','🌌'],jfx_oodama:['大玉 花火','🎆'],aura_galaxy:['ぎんがの オーラ','🌌'],pside_moon:['お月さま','🌙']});
Object.assign(PRICE,{hat_galaxy:1500,hat_diamond:1500,face_star:1000,back_phoenix:2000,back_orbit:2000,hand_comet:1500,trail_milky:1500,jfx_oodama:1500,aura_galaxy:1500,pside_moon:1000});
DROPS.push('hat_galaxy','hat_diamond','back_phoenix','back_orbit','hand_comet');
/* みがく：見た目が かわる（3Dの 形が ある）ものだけ。つよさは かわらない */
const polOK=id=>/^(chara|hat|face|back|hand|shoe|pet|phead|pneck|pback|pside|coin)_/.test(id), POLNM=['もとの 色','キラキラ','にじ色'];
const polL=id=>((ST.me&&ST.me.pol||{})[id]||[0,0])[0], polV=id=>((ST.me&&ST.me.pol||{})[id]||[0,0])[1];
/* 2026-12-24 に ふやした 品。形は blender/items3.py → models/items3.glb。
   NEWI は 図鑑の 完成（にじ色の すがた）には いらない。前に 完成した 子から、すがたが きえない ように するため */
Object.assign(HATS,{hat_kyushoku:['きゅうしょくの ぼうし','👩‍🍳'],hat_hachimaki:['はちまき','🎗️'],hat_band:['がくたいの ぼうし','💂'],hat_explorer:['たんけんぼう','🤠'],hat_nightcap:['ナイトキャップ','😴']});
Object.assign(IT,{hand_otama:['おたま','🥄'],coin_pudding:['プリン','🍮'],hand_relay:['バトン','🏃'],shoe_gold:['金の スニーカー','👟'],hand_trumpet:['ラッパ','🎺'],snd_piano:['ピアノ','🎹'],back_dinotail:['きょうりゅうの しっぽ','🦕'],trail_dino:['きょうりゅうの 足あと','🦖'],
 face_snorkel:['シュノーケル','🤿'],shoe_fin:['足ひれ','🐟'],jfx_dolphin:['イルカ ジャンプ','🐬'],face_kitsune:['きつねの おめん','🦊'],hand_wataame:['わたあめ','🍭'],shoe_geta:['げた','🩴'],back_pillow:['ふわふわ まくら','🛏️'],aura_firefly:['ホタルの オーラ','✨'],face_digital:['デジタル ゴーグル','🥽'],shoe_robo:['ロボの ブーツ','🥾'],snd_robo:['ロボ','🤖'],
 face_number:['すうじの めがね','👓'],hand_hanamaru:['はなまるの はた','💮'],back_scroll:['まきものの せおいもの','📜'],aura_mirror:['ミラーボールの オーラ','🪩'],hand_keeper:['ゴールキーパーの てぶくろ','🧤'],hand_megaphone:['金の メガホン','📣'],
 goal_confetti:['紙ふぶき','🎊'],goal_kusudama:['くす玉','🎉'],goal_balloon:['ふうせん','🎈'],goal_peacock:['クジャクの はね','🦚'],goal_trophy:['金の 大トロフィー','🏆']});
const NEWP={hat_kyushoku:60,hand_otama:70,coin_pudding:60,hat_hachimaki:40,hand_relay:60,shoe_gold:180,hat_band:100,hand_trumpet:90,snd_piano:80,hat_explorer:80,back_dinotail:150,trail_dino:80,face_snorkel:70,shoe_fin:80,jfx_dolphin:130,face_kitsune:90,hand_wataame:60,shoe_geta:70,hat_nightcap:70,back_pillow:100,aura_firefly:150,face_digital:120,shoe_robo:140,snd_robo:80,goal_confetti:80,goal_kusudama:120,goal_balloon:100,goal_peacock:150,goal_trophy:1500};
/* 条件は store.js の rewards と そろえる */
const NEWR={face_number:'すうじタッチで 10回 あそぶ',hand_hanamaru:'まなびランで 合計 50問 正かい',back_scroll:'にんじゃの しゅぎょうで 10回 あそぶ',aura_mirror:'ダンスコピーで 10回 あそぶ',hand_keeper:'ゴールキーパーで 合計 100こ 止める',hand_megaphone:'「れんしゅう」の ほかの ゲーム 29しゅるいを ぜんぶ 1回ずつ あそぶ'};
Object.assign(PRICE,NEWP); Object.assign(REWARD,NEWR); const NEWI=Object.keys(NEWP).concat(Object.keys(NEWR));
LUX.push('goal_trophy'); DROPS.push('face_star',...NEWI.filter(id=>/^(hat|face|back|hand)_/.test(id)));
KUMI.push(['🍛 きゅうしょく とうばん',['hat_kyushoku','hand_otama','coin_pudding'],['🍛','🍮'],['#ffd76a','#ffffff']],['🏅 うんどうかい',['hat_hachimaki','hand_relay','shoe_gold'],['🏅','🚩'],['#ff5a5a','#ffd23f']],
 ['🎺 おんがくたい',['hat_band','hand_trumpet','snd_piano'],['🎵','🎶'],['#ffc93a','#ff7ac0']],['🦕 きょうりゅう たんけん',['hat_explorer','back_dinotail','trail_dino'],['🦖','🌿'],['#46b85a','#ffb52e']],
 ['🤿 海の たんけん',['face_snorkel','shoe_fin','jfx_dolphin'],['🐬','💧'],['#8fe6ff','#ffffff']],['🦊 きつねの おまつり',['face_kitsune','hand_wataame','shoe_geta'],['🏮','🍭'],['#ff9fc8','#ffe98a']],
 ['🌙 おやすみ',['hat_nightcap','back_pillow','aura_firefly'],['💤','⭐'],['#dcff5a','#cbb8ff']],['🤖 ロボット こうじょう',['face_digital','shoe_robo','snd_robo'],['⚙️','⚡'],['#39e6ff','#ff7a2c']]);
const tabOf=id=>/^p(head|neck|back|side)_/.test(id)?'pwear':id.split('_')[0];
/* 図鑑の 完成ごほうび：どの キャラも 金色・にじ色に なる。きかんげんていの ものは なくても かんせい */
Object.assign(IT,{skin_gold:['金色の すがた','🏆'],skin_rainbow:['にじ色の すがた','💎']}); Object.assign(REWARD,{skin_gold:'キャラクターを ぜんいん あつめる',skin_rainbow:'ずかんを ぜんぶ あつめる（きかんげんてい・あこがれの 品・12月24日から ふえた 品は のぞく）'});
const SKINS=[['skin_gold',id=>id.startsWith('chara_')],['skin_rainbow',()=>true]], skinNeed=f=>ALLIDS().filter(id=>PRICE[id]!==0&&!SEASON[id]&&!EVLIM[id]&&!LUX.includes(id)&&!NEWI.includes(id)&&!id.startsWith('skin_')&&f(id));
const skinGot=a=>{ const h=new Set(a); return SKINS.filter(s=>skinNeed(s[1]).every(id=>h.has(id))).map(s=>s[0]); };
/* キャラの とくぎ（ジャンプした ときの 見た目だけ。強さは みんな 同じ）：[なまえ, うごき, 絵, つぶの 色] */
const TOKU={chara_kid:['くるっと ジャンプ','spin','✨⭐','#ffe14d #ffffff'],chara_dog:['ほねほね 大ジャンプ','high','🦴🐾','#ffffff #c68a4e'],chara_cat:['ねこの ちゅうがえり','flip','🐾🐟','#ffd76a #9ca3af'],chara_frog:['けろけろ 大ジャンプ','high','💦🍀','#7fd4ff #4ade80'],chara_rabbit:['月まで ジャンプ','high','🌙⭐','#ffe14d #fbcfe8'],
 chara_fox:['きつね火 スピン','spin','🔥🍁','#ff7a1a #ffd23f'],chara_panda:['ころころ まわり','flip','🎋🍃','#5ad07a #ffffff'],chara_penguin:['おなかで すべる','fly','❄️🐟','#bfe8ff #ffffff'],chara_ninja:['けむりの 術','flip','💨🍃','#9aa3b5 #ffffff'],chara_robot:['ロケット あし','high','⚡🔩','#39e6ff #ff7a1a'],
 chara_wizard:['まほうの うきあし','float','✨🔮','#b48cff #ffd23f'],chara_astro:['ふわふわ 月ジャンプ','float','⭐🪐','#ffffff #7dd3fc'],chara_hero:['スーパー フライト','fly','💥⭐','#ff5a4e #ffe14d'],chara_knight:['ゆうしゃの かいてん','spin','⚔️✨','#ffffff #8fa8e8'],chara_dino:['どしんと ちゃくち','stomp','💥🦴','#d9b98a #8fd67a'],
 chara_dragon:['ほのおの ひこう','fly','🔥💨','#ff5a1a #ffd23f'],chara_ghost:['ふわり おばけ','float','👻💜','#ffffff #d8c8ff'],chara_alien:['UFOの 光','float','🛸💫','#8ff4ff #7be88f'],chara_lion:['王さまの おたけび','grow','👑💥','#f5a02b #ffd76a'],chara_koala:['まんまる ころりん','flip','🌿🍃','#8fd67a #cfd6e4'],
 chara_elephant:['どーんと 大きく','grow','💦💧','#7fd4ff #ffffff'],chara_shark:['とびはね サメ','fly','💦🐟','#4fc3ff #ffffff'],chara_fire:['水の ジェット','high','💦💧','#7fd4ff #ffffff'],chara_patissier:['ケーキ くるくる','spin','🍰🍓','#ffd9e8 #fffaf0'],chara_soccer:['オーバーヘッド キック','flip','⚽⭐','#ffffff #5ad07a'],
 chara_tantei:['ひらめき ジャンプ','high','💡🔍','#ffe14d #d9a860'],chara_mermaid:['なみのり ジャンプ','fly','🫧🐚','#7fe0ff #ffb3d9'],chara_captain:['おたから スピン','spin','💎💰','#ffd23f #39e6ff'],chara_tengu:['風の まい','float','🍃🌀','#8fd67a #ffffff'],chara_snowqueen:['雪の まい','spin','❄️💎','#ffffff #8fd0ff']};
Object.values(TOKU).forEach(t=>{ t[2]=[...new Intl.Segmenter('ja',{granularity:'grapheme'}).segment(t[2])].map(x=>x.segment); t[3]=t[3].split(' '); });
const toku=()=>TOKU[EQ().chara]||TOKU.chara_kid;
const ALLIDS=()=>Object.keys(PRICE).concat(Object.keys(REWARD));
const MONTH=()=>ST.month||(new Date().getMonth()+1);
/* 季節の イベント（その季節だけ あそべる）：中みは 投げる ゲーム（target）か フルーツ（fruit）の しくみを つかい、絵だけ かえる。
   銅メダルを とると、その季節の あいぼうの いしょうが もらえる（rew）。絵は blender/season.py と events.webp */
const EVS={yuki:{m:[12,1,2],eng:'target',nm:'❄️ ゆきがっせん',tx:'雪玉を 投げて、ゆきだるまや ツリーに 当てよう！ 12〜2月だけの ゲームだよ。',col:'#38bdf8',tag:'雪玉を 投げろ！',sk:{ball:'ev_snowball',can:'ev_yuki_s',board:'ev_yuki_b',star:'ev_yuki_t'},rew:'pside_snow'},
 haru:{m:[3,4,5],eng:'fruit',nm:'🌸 さくらキャッチ',tx:'さくら・おだんご・チューリップ・ちょうちょに 手で タッチ！ 3〜5月だけの ゲームだよ。',col:'#f472b6',tag:'春を タッチ！',it:['ev_sakura','ev_dango','ev_tulip','ev_cho'],rew:'pside_petal'},
 natsu:{m:[6,7,8],eng:'target',nm:'💦 みずふうせん',tx:'水ふうせんを 投げて、すいかや うきわに 当てよう！ 6〜8月だけの ゲームだよ。',col:'#0ea5e9',tag:'水ふうせんで ねらえ！',sk:{ball:'ev_mizu',can:'ev_natsu_s',board:'ev_natsu_b',star:'ev_natsu_t'},rew:'pneck_ukiwa'},
 aki:{m:[9,10,11],eng:'fruit',nm:'🌰 どんぐりキャッチ',tx:'どんぐり・もみじ・いちょう・きのこに 手で タッチ！ 9〜11月だけの ゲームだよ。',col:'#ea580c',tag:'秋を タッチ！',it:['ev_acorn','ev_momiji','ev_icho','ev_kinoko'],rew:'pside_leaf'}};
const EVK=()=>Object.keys(EVS).find(k=>EVS[k].m.includes(MONTH())), EV=()=>EVS[EVK()], EVENG=m=>m==='event'?EV().eng:m;
const TSKIN=k=>{ const e=G.on||G.done?EVS[G.ev]:null; return e&&e.sk&&e.sk[k]||'tw_'+k; };   /* 投げる ゲームの 的と ボールの 絵 */
const EVLIM={}; Object.keys(EVS).forEach(k=>{ const e=EVS[k]; MODES['ev_'+k]=[e.nm,e.tx]; MODEUI['ev_'+k]=[e.col,e.tag]; EVLIM[e.rew]=1; REWARD[e.rew]=e.nm.split(' ')[1]+'で 銅メダル（'+e.m[0]+'〜'+e.m[2]+'月）'; });
MODES.event=MODES['ev_'+EVK()]; MODEUI.event=MODEUI['ev_'+EVK()]; MTAG.event=[2,'うで'];
const inSeason=id=>!SEASON[id]||SEASON[id][1].includes(MONTH());
const SEASONMSG={1:'🎍 1・2月の きかんげんてい：おにの ぼうし',2:'👹 2月の きかんげんてい：おにの ぼうし',3:'🌸 3・4月の きかんげんてい：さくらの ぼうし',4:'🎏 4・5月の きかんげんてい：さくら・こいのぼり',5:'🎏 5月の きかんげんてい：こいのぼり エフェクト',6:'🐸 6月の きかんげんてい：かえるの ぼうし',
 7:'🎆 7・8月の きかんげんてい：はなび エフェクト',8:'🎆 8月の きかんげんてい：はなび エフェクト',9:'🌕 9月の きかんげんてい：おつきみ ぼうし',10:'🎃 10月の きかんげんてい：かぼちゃの ぼうし',11:'🍁 11月の きかんげんてい：もみじ エフェクト',12:'🎄 12月の きかんげんてい：クリスマスコースと サンタの ぼうし！'};
function seasonView(){ $('seasonBox').innerHTML=`<div class="ev season"><b style="font-size:18px">${SEASONMSG[MONTH()]||''}</b><br><small>ショップで その月だけ かえるよ。かったら ずっと つかえる！</small></div>`; }
const SHOPTAB=[['chara','🧒 キャラ'],['pet','🐥 あいぼう'],['pwear','🎀 もちもの'],['course','🗺 コース'],['hat','🎩 ぼうし'],['face','🕶 かお'],['back','🎒 せなか'],['hand','🪄 手'],['shoe','👟 くつ'],['color','👕 ふくの 色'],['fx','✨ エフェクト'],['trail','🐾 足あと'],['jfx','🌀 ジャンプ'],['goal','🎊 ゴール'],['coin','🪙 コイン'],['snd','🥁 音'],['aura','🌟 オーラ'],['skin','🏆 かんせい'],['lux','👑 あこがれ'],['migaku','💎 みがく'],['gacha','🎰 ガチャ'],['zukan','📖 ずかん'],['kumi','👯 おそろい'],['sets','👗 きがえセット']];
const TABNOTE={goal:'ゲームが おわった ときに、おいわいの えんしゅつが 出るよ。「▶ 見る」で、かう 前に ためせるよ。',lux:'コインを たくさん ためて 手に 入れる、とくべつな 品だよ。見た目だけで、強さは みんな 同じ。',migaku:'もっている ものを ピカピカに できるよ。100まいで「キラキラ」、さらに 200まいで「にじ色」。見た目だけで、強さは 同じ。もとの 色にも もどせるよ。',pwear:'あいぼうに つける もちもの。あたま・くび・せなか・まわりに 1つずつ つけられるよ。',skin:'ずかんを かんせい させた 人だけの とくべつな すがた。どの キャラでも 光るよ！',chara:'キャラごとに、ジャンプした ときの「とくぎ」が ちがうよ（見た目だけで、強さは みんな 同じ）。なりきりキャラと レアキャラは、ふくの 色が きまって いるよ。「自分の すがた」で 走る ときは キャラは 出ないよ。',pet:'あいぼうは うしろを ついて くるよ。いっしょに 5回・15回 走ると 進化する！',face:'「自分の すがた」で 走ると、かおに つくよ。',snd:'走る 音や コインの 音が かわるよ。',aura:'体の まわりが 光るよ。',trail:'走った あとに のこるよ。',jfx:'ジャンプした ときに 出るよ。'};
/* 組み合わせで もらえる しょうごう */
const SETB=[[e=>e.chara==='chara_ninja'&&e.course==='course_night','🌙 やみの にんじゃ'],[e=>e.chara==='chara_astro'&&e.course==='course_space','🚀 うちゅう たんけんたい'],[e=>e.chara==='chara_alien'&&e.course==='course_space','🛸 うちゅうからの おきゃくさん'],[e=>e.chara==='chara_penguin'&&e.course==='course_snow','🐧 ゆきの 友だち'],[e=>e.chara==='chara_knight'&&e.course==='course_castle','🏯 おしろの ゆうしゃ'],[e=>(e.chara==='chara_dino'||e.pet==='pet_turtle')&&e.course==='course_dino','🦖 きょうりゅう時代'],[e=>e.chara==='chara_dragon'&&e.course==='course_volcano','🌋 かざんの ぬし'],[e=>e.chara==='chara_wizard'&&e.hand==='hand_wand','🪄 大まほうつかい'],[e=>e.chara==='chara_hero'&&e.back==='back_cape','🦸 せいぎの ヒーロー'],[e=>e.chara==='chara_robot'&&e.course==='course_future','🤖 みらいロボ'],[e=>e.chara==='chara_frog'&&e.course==='course_undersea','🐸 およぎの 名人'],[e=>e.hat==='hat_chef'&&e.course==='course_candy','🍰 おかしの コックさん'],[e=>e.hat==='hat_pirate'&&e.course==='course_sea','🏴‍☠️ 海の かいぞく'],[e=>e.chara==='chara_rabbit'&&e.hat==='hat_moon','🌕 月の うさぎ']];
const setTitle=()=>{ const e=EQ(), k=kumi(); if(k) return k[0]; const q=SETB.find(q=>{ try{ return q[0](e); }catch(x){ return false; } }); return q?q[1]:''; };
let shopTab='course';
const EQ0={course:'course_field',hat:'',color:'color_green',fx:'',chara:'chara_kid',snd:'snd_game'};
const EQ=()=>(ST.me&&ST.me.equip&&ST.me.equip.course)?ST.me.equip:EQ0;
const owns=id=>PRICE[id]===0||!!(ST.me&&Array.isArray(ST.me.items)&&ST.me.items.includes(id));
let thK='',thV=null; const THEME=()=>{ const id=THEMES[EQ().course]?EQ().course:'course_field', q=typeof G!=='undefined'&&G&&G.mode?stageOf(G.mode,id,G.uraK):null; if(!q||q.mix) return THEMES[id]; if(thK!==q.k+id){ thK=q.k+id; thV=Object.assign({},THEMES[id],{city:false,sea:null,snow:false,starGround:false,stars:false,cloud:null},q.s.T); } return thV; };
/* おなじ 絵を つかう もの */
const UIA={trail_star:'fr_star',trail_note:'fx_note',trail_fire:'fx_fire',trail_rainbow:'fx_rainbow',jfx_firework:'fx_firework'};
/* ショップの ボタンの 絵（ほかは 文字の 中の 絵文字から） */
const TABI={goal:'goal_confetti',aura:'aura_gold',jfx:'jfx_spring',skin:'skin_gold',pet:'pet_hamster',chara:'chara_kid'};
const tabT=(k,t)=>{ const h=TABI[k]&&ui(TABI[k]); return h?h+' '+t.slice(t.indexOf(' ')+1):t; };
function itemFace(id){ const sl=id.split('_')[0];
  if(sl==='course') return [pl(id,ic(C2M[id])),THEMES[id].nm];
  if(sl==='pet') return [ic(GROW.petIcon(id,GROW.stage((gme()&&gme().pet[id])||0)))||IT[id][1],IT[id][0]];
  if(sl==='hat') return [ic(id)||HATS[id][1],HATS[id][0]];
  if(sl==='fx') return [ui(id)||FXS[id][1],FXS[id][0]];
  if(IT[id]) return [ui(UIA[id]||id)||IT[id][1],IT[id][0]];
  const c=COLORS[id]; return [ui(id)||`<span class="swatch" style="background:${c[1]==='rainbow'?'linear-gradient(135deg,#ef4444,#f59e0b,#eab308,#22c55e,#3b82f6,#8b5cf6)':c[1]}"></span>`,c[0]]; }
function shopView(){ restHome(); boxView(); if(!$('shop')) return;
  $('wallet').textContent='🪙 '+(ST.me?ST.me.coins:0)+'まい';
  $('stabs').innerHTML=SHOPTAB.map(([k,t])=>`<button class="chip ${shopTab===k?'on':''}" onclick="shopTab='${k}';shopView()">${tabT(k,t)}</button>`).join('');
  if(!ST.no){ $('items').innerHTML='<p class="muted" style="grid-column:1/-1">名前を えらぶと、コインが 見られて かいものが できるよ。</p>'; return; }
  const eq=EQ(), tt=setTitle(), head=(TABNOTE[shopTab]?`<p class="muted" style="grid-column:1/-1;margin:0">${TABNOTE[shopTab]}</p>`:'')+(tt?`<p class="tset"><span>${ttl(...ttlCut(tt))}</span><b>しょうごう：${ttlCut(tt)[0]}</b><small>組み合わせ ボーナス</small></p>`:'');
  if(shopTab==='gacha') return $('items').innerHTML=gachaHtml();
  if(shopTab==='zukan') return $('items').innerHTML=zukanHtml();
  if(shopTab==='kumi') return $('items').innerHTML=kumiHtml();
  if(shopTab==='sets') return $('items').innerHTML=setsHtml();
  if(shopTab==='migaku') return $('items').innerHTML=head+polHtml();
  const ids=ALLIDS().filter(id=>(shopTab==='lux'?LUX.includes(id):tabOf(id)===shopTab)&&(inSeason(id)||owns(id)));
  $('items').innerHTML=head+ids.map(id=>{ const [face,nm]=itemFace(id), own=owns(id), on=eq[id.split('_')[0]]===id, rw=REWARD[id];
    return `<div class="item ${own?'own':'lock'} ${on?'on':''} ${rw&&!own?'rw':''} pol${polV(id)}" onclick="shopClick('${id}')">${LUX.includes(id)&&!own?'<span class="lim" style="background:#b7791f">あこがれ</span>':''}${SEASON[id]&&!own?'<span class="lim">きかんげんてい</span>':''}${rw?'<span class="lim" style="background:#7c3aed">ごほうび</span>':''}<div class="e" style="${rw&&!own?'filter:grayscale(1);opacity:.45':''}">${face}</div><div class="n">${nm}</div>${TOKU[id]?`<div class="tk">${TOKU[id][0]}</div>`:''}${own?`<div class="pr">${on?(NOOFF[shopTab]||!PRICE[id]&&!rw?'つけて いるよ':'おすと はずす'):'もっている'}</div>`:rw?`<div class="how">🔒 ${rw}</div>`:`<div class="pr">🪙 ${PRICE[id]}</div>`}${shopTab==='goal'||id.startsWith('goal_')?`<button class="gtry" onclick="event.stopPropagation();goalFx('${id}')">▶ 見る</button>`:''}</div>`; }).join(''); }
/* 💎 みがく */
function polHtml(){ const L=ALLIDS().filter(id=>polOK(id)&&owns(id)), C=(ST.me&&ST.me.polCost)||[0,100,200], n=L.filter(id=>polL(id)>0).length;
  return `<p class="gsum" style="grid-column:1/-1;margin:0">みがいた もの <b>${n}</b> / ${L.length}</p>`+L.map(id=>{ const [f,nm]=itemFace(id), l=polL(id), v=polV(id);
    return `<div class="item own polcard pol${v}"><div class="e">${f}</div><div class="n">${nm}</div>${l?`<div class="plk">${[0,1,2].slice(0,l+1).map(i=>`<button class="${v===i?'on':''}" onclick="polShow('${id}',${i})">${POLNM[i]}</button>`).join('')}</div>`:''}${l<2?`<button class="btn o sm" onclick="polGo('${id}')">${POLNM[l+1]}に する<br>🪙 ${C[l+1]}</button>`:'<div class="pr">✨ ピカピカ</div>'}</div>`; }).join(''); }
async function polGo(id){ const l=polL(id), p=ST.me.polCost[l+1], have=ST.me.coins; if(have<p) return toast(`コインが たりないよ（あと ${p-have}まい）`); if(!confirm(`${itemFace(id)[1]} を 🪙${p}まいで「${POLNM[l+1]}」に しますか？`)) return;
  try{ ST.me=await run('polish',ST.no,id); SE.go(); shopView(); chips(); growView(); toast('✨ '+itemFace(id)[1]+' が「'+POLNM[l+1]+'」に なったよ'); }catch(e){ toast(String(e)); } }
async function polShow(id,v){ try{ ST.me=await run('polishShow',ST.no,id,v); SE.tick(); shopView(); }catch(e){ toast(String(e)); } }
/* 🐷 みんなの ちょきん箱（この 端末の みんなで ためる） */
const BOXNM={hanabi:['🎆','花火の 夜'],aurora:['🌌','オーロラの 空'],okashi:['🍭','おかしの 国']};
function boxView(){ const b=$('boxCard'), q=ST.me&&ST.me.box||ST.box; if(!b||!q) return; const nx=q.steps.find(s=>q.n<s[0]), pv=nx?(q.steps[q.steps.indexOf(nx)-1]||[0])[0]:0, op=q.steps.filter(s=>q.n>=s[0]);
  b.innerHTML=`<h2>みんなの ちょきん箱</h2><div class="bxw"><span class="bxp">${ic('gm_chokin')||'🐷'}</span><div class="bxt"><b>🪙 ${q.n}まい</b>${nx?`<div class="pbar"><i style="width:${(q.n-pv)/(nx[0]-pv)*100}%"></i></div><small>あと ${nx[0]-q.n}まいで、ホームが「${BOXNM[nx[1]].join(' ')}」に かわるよ！</small>`:'<small>🎉 ぜんぶ ひらいたよ！ みんな ありがとう！</small>'}</div></div>
   <p class="muted" style="margin:8px 0">この 端末で あそぶ みんなで、コインを 出し合おう。入れても 入れなくても いいよ。入れた コインは もどらないよ。</p>
   ${nx?`<div class="row">${[10,50,100].map(n=>`<button class="btn o sm" onclick="boxGo(${n})">🪙 ${n}まい 入れる</button>`).join('')}</div>`:''}
   ${op.length?`<div class="opt"><b>ホームの けしき</b><div class="chips"><button class="chip ${q.home?'':'on'}" onclick="boxHome('')">いつもの</button>${op.map(s=>`<button class="chip ${q.home===s[1]?'on':''}" onclick="boxHome('${s[1]}')">${BOXNM[s[1]].join(' ')}</button>`).join('')}</div></div>`:''}`; }
async function boxGo(n){ if(!ST.no) return toast('名前を えらんでね'); if(ST.me.coins<n) return toast(`コインが たりないよ（あと ${n-ST.me.coins}まい）`); if(!confirm(`🪙${n}まいを みんなの ちょきん箱に 入れますか？（もどせないよ）`)) return;
  try{ const r=await run('boxGive',ST.no,n); ST.me=r.me; ST.box=r.me.box; SE.coin(); shopView(); if(r.open.length){ SE.go(); toast('🎉 ホームが「'+BOXNM[r.open[r.open.length-1]].join(' ')+'」に かわったよ！'); $('home').scrollTo({top:0,behavior:'smooth'}); } else toast('ありがとう！ '+n+'まい 入ったよ'); }catch(e){ toast(String(e)); } }
async function boxHome(k){ try{ ST.box=await run('boxHome',k); if(ST.me) ST.me.box=ST.box; SE.tick(); boxView(); }catch(e){ toast(String(e)); } }
const homeK=()=>((ST.me&&ST.me.box||ST.box)||{}).home||'';
const NOOFF={course:1}, BACKTO={color:'color_green',chara:'chara_kid',snd:'snd_game'};
const skinNews=k0=>{ const n=ST.me.items.filter(id=>id.startsWith('skin_')&&!(k0||[]).includes(id)); if(!n.length) return false; SE.go(); toast('🎉 ずかん かんせい！ 「'+n.map(id=>IT[id][0]).join('」「')+'」を もらったよ'); return true; };
async function shopClick(id){ if(!ST.no) return toast('名前を えらんでね'); const sl=id.split('_')[0], eq=EQ();
  try{
    if(owns(id)){ const next=eq[sl]===id?(NOOFF[sl]?id:(BACKTO[sl]||'')):id; ST.me=await run('equipItem',ST.no,sl,next); SE.ok(); if(sl==='goal'&&next) goalFx(next); const t=setTitle(); if(t) toast('しょうごう：'+t); else if(next&&TOKU[next]) toast('とくぎ：'+TOKU[next][0]+'（ジャンプで 出るよ）'); }
    else if(REWARD[id]) return toast('🔒 '+REWARD[id]+' と もらえるよ');
    else { const p=PRICE[id], have=ST.me?ST.me.coins:0; if(have<p) return toast(`コインが たりないよ（あと ${p-have}まい）`);
      if(!confirm(`${itemFace(id)[1]} を 🪙${p}まいで かいますか？`)) return; const k0=ST.me.items; ST.me=await run('buyItem',ST.no,id); SE.coin(); if(!skinNews(k0)) toast('かったよ！ つけて みよう'); }
    shopView(); chips();
  }catch(e){ toast(String(e&&e.message||e).replace(/^Error:\s*/,'')); } }
/* 🎰 ガチャ（1日 1回） */
let GRES=null;
function gachaHtml(){ const me=ST.me||{}, cost=me.gachaCost||30;
  return `<div class="gbox" style="grid-column:1/-1">${GRES?`<div class="big pop">${itemFace(GRES.got)[0]}</div><p style="font-size:22px"><b>${itemFace(GRES.got)[1]}</b> が 出た！</p><p class="muted">${GRES.dup?'もう もって いたので、コインが 20まい もどったよ。':'「'+((SHOPTAB.find(t=>t[0]===tabOf(GRES.got))||[0,''])[1])+'」の ところで つけられるよ。'}</p>`:uiOK?gmHtml():'<div class="big">🎰</div>'}
   <p>コイン ${cost}まいで 1回。何が 出るかは おたのしみ！（1日 1回）</p>
   <button class="btn o" ${me.gachaOK?'':'disabled style="opacity:.45"'} onclick="gachaGo()">${me.gachaOK?'🎰 ガチャを 回す':'きょうは もう 回したよ。また あした！'}</button></div>`; }
async function gachaGo(){ if(!ST.no||GOV) return; const me=ST.me||{}; if((me.coins||0)<(me.gachaCost||30)) return toast('コインが たりないよ');
  try{ const k0=ST.me.items, r=await run('gacha',ST.no); ST.me=r.me; await gachaShow(r.got,r.dup,'「'+((SHOPTAB.find(t=>t[0]===tabOf(r.got))||[0,' '])[1].split(' ').slice(1).join(' '))+'」の ところで つけられるよ。'); GRES={got:r.got,dup:r.dup}; skinNews(k0); shopView(); chips(); }catch(e){ toast(String(e&&e.message||e).replace(/^Error:\s*/,'')); } }
/* 📖 ずかん */
function zukanHtml(){ const all=ALLIDS().filter(id=>PRICE[id]!==0), have=all.filter(owns).length;
  return `<div style="grid-column:1/-1"><p style="font-size:20px;margin:0 0 8px"><b>あつめた かず：${have} / ${all.length}</b></p><p class="muted" style="margin:0 0 8px">10こ・30こ・60こ あつめると、しょうごうが もらえるよ。</p>`+SKINS.map(s=>{ const n=skinNeed(s[1]), h=n.filter(owns).length; return `<div class="skb ${h===n.length?'ok':''}"><span class="e">${itemFace(s[0])[0]}</span><div><b>${IT[s[0]][0]}</b><small>${REWARD[s[0]]}</small><i><u style="width:${h/n.length*100}%"></u></i></div><b>${h===n.length?'かんせい！':h+' / '+n.length}</b></div>`; }).join('')
   +SHOPTAB.filter(t=>!['gacha','zukan','sets'].includes(t[0])).map(([k,t])=>{ const ids=all.filter(id=>tabOf(id)===k); if(!ids.length) return '';
     return `<b>${tabT(k,t)}（${ids.filter(owns).length}/${ids.length}）</b><div class="zk">${ids.map(id=>`<span class="${owns(id)?'':'no'}" title="${itemFace(id)[1]}">${itemFace(id)[0]}</span>`).join('')}</div>`; }).join('')+'</div>'; }
/* 👗 きがえセット（3つまで ほぞん） */
function kumiHtml(){ const n=KUMI.filter(k=>k[1].every(owns)).length;
  return `<div style="grid-column:1/-1"><p style="font-size:20px;margin:0 0 4px"><b>そろった セット：${n} / ${KUMI.length}</b></p><p class="muted" style="margin:0 0 8px">3つ そろえて 身に つけると、スタートの 前に きめポーズ！ 走って いる ときも とくべつな エフェクトが 出るよ。</p><div class="kumi">${KUMI.map((k,i)=>{ const all=k[1].every(owns), on=kumiOn(k);
    return `<div class="kset ${on?'on':''}"><b class="kttl ${all?'':'no'}">${ttl(...ttlCut(k[0]))}${ttlCut(k[0])[0]}</b><div class="kit">${k[1].map(id=>{ const [f,nm]=itemFace(id), o=owns(id); return `<button class="${o?'':'no'}" onclick="kumiItem('${id}')"><span class="e">${f}</span><small>${nm}</small><em>${o?'もっている':REWARD[id]?'🔒 ごほうび':'🪙 '+PRICE[id]}</em></button>`; }).join('')}</div>${on?'<span class="kon">✨ つけて いるよ</span>':all?`<button class="btn o" onclick="kumiGo(${i})">まとめて きがえる</button>`:`<span class="muted">あと ${k[1].filter(id=>!owns(id)).length}こ</span>`}</div>`; }).join('')}</div></div>`; }
function kumiItem(id){ if(!owns(id)) return shopClick(id); toast('もう もって いるよ！'); }
async function kumiGo(i){ if(!ST.no) return; try{ const L=KUMI[i][1].slice(); if(L[0]==='color_rainbow') L.push('chara_kid'); for(const id of L) ST.me=await run('equipItem',ST.no,id.split('_')[0],id); SE.go(); toast('おそろい かんせい！ '+KUMI[i][0]); shopView(); chips(); }catch(e){ toast(String(e&&e.message||e).replace(/^Error:\s*/,'')); } }
function setsHtml(){ const S=(ST.me&&ST.me.sets)||[null,null,null];
  return `<div style="grid-column:1/-1"><p class="muted" style="margin:0">いまの かっこうを 3つまで ほぞん できるよ。ボタン 1つで きがえられる！</p>`+[0,1,2].map(i=>{ const e=S[i];
    return `<div class="setrow"><b>セット${i+1}</b><span style="font-size:26px;flex:1">${e?Object.keys(e).filter(k=>e[k]&&ALLIDS().includes(e[k])&&!['color'].includes(k)).map(k=>itemFace(e[k])[0]).join(' '):'<small class="muted">まだ ないよ</small>'}</span>${e?`<button class="btn o" style="font-size:16px;padding:6px 14px" onclick="setDo('outfitLoad',${i})">きがえる</button>`:''}<button class="btn g" style="font-size:16px;padding:6px 14px" onclick="setDo('outfitSave',${i})">いまのを ほぞん</button></div>`; }).join('')+'</div>'; }
async function setDo(fn,i){ if(!ST.no) return; try{ ST.me=await run(fn,ST.no,i); SE.ok(); toast(fn==='outfitSave'?'ほぞん したよ':'きがえたよ！'); shopView(); chips(); }catch(e){ toast(String(e&&e.message||e).replace(/^Error:\s*/,'')); } }
function loadMe(){ if(!ST.no){ ST.me=null; shopView(); chips(); meView(); return; } run('getMe',ST.no).then(m=>{ ST.me=m; shopView(); chips(); meView(); }).catch(e=>toast(String(e))); }
function chips(){
  menuView();
  const eq=EQ(); $('cCourse').innerHTML=Object.keys(THEMES).filter(id=>inSeason(id)||owns(id)).map(id=>owns(id)?`<button class="chip ${eq.course===id?'on':''}" onclick="pickCourse('${id}')">${ic(C2M[id])} ${THEMES[id].nm}</button>`:`<button class="chip" style="opacity:.55" onclick="shopTab='course';shopView();$('shop').scrollIntoView({behavior:'smooth'})">🔒 ${THEMES[id].nm}</button>`).join('');
  $('cDur').innerHTML=DUR.map(([v,t])=>`<button class="chip ${ST.dur===v?'on':''}" onclick="ST.dur=${v};saveSet();chips()">${t}</button>`).join('');
  if($('cSubj')){ $('subjRow').style.display=ST.mode==='calc'?'':'none'; $('cSubj').innerHTML=MANABI.SUBJ.map(([k,e,t])=>`<button class="chip ${(ST.subj||'san')===k?'on':''}" onclick="ST.subj='${k}';saveSet();chips()">${e} ${t}</button>`).join(''); }
  $('cDiff').innerHTML=Object.keys(DIFFS).map(k=>`<button class="chip ${ST.diff===k?'on':''}" onclick="ST.diff='${k}';saveSet();chips()">${ui({easy:'d1',normal:'d2',hard:'d3'}[k])} ${DIFFS[k].jp}</button>`).join('');
  if($('cLite')) $('cLite').innerHTML=[[false,'ふつう'],[true,'🪶 かるい（うごきが おもい とき）']].map(([v,t])=>`<button class="chip ${!!ST.lite===v?'on':''}" onclick="ST.lite=${v};saveSet();chips()">${t}</button>`).join('');
  $('cSelf').innerHTML=[[true,'🧍 自分の すがた'],[false,'🏃 キャラクター']].map(([v,t])=>`<button class="chip ${ST.self===v?'on':''}" onclick="ST.self=${v};saveSet();chips()">${t}</button>`).join('');
  if($('cSit')) $('cSit').innerHTML=[[false,'🧍 立って'],[true,(ui('sit')||'💺')+' すわって（うでと 上半身だけ）']].map(([v,t])=>`<button class="chip ${!!ST.sit===v?'on':''}" onclick="ST.sit=${v};saveSet();chips()">${t}</button>`).join('');
  $('ctrlNote').innerHTML=ST.sit?'💺 <b>すわって あそぶ</b>：走る＝うでを ふる　ジャンプ＝手を 頭より 上に　しゃがむ＝前に かがむ　よける＝体を 左右に かたむける。足は つかいません。かた手だけでも できます（りょう手を つかう ゲームも あるよ）。いすが 動かないように して、手が ぶつからない 場所で はじめよう。':'体を うごかして そうさ します。まわりに ものが ないか、たしかめてから はじめよう。';
  dockView(); helloView();
}
async function pickCourse(id){ if(!ST.no) return; ST.king=false; ST.ura=false; gSel=''; try{ ST.me=await run('equipItem',ST.no,'course',id); chips(); shopView(); growView(); }catch(e){ toast(String(e)); } }
function whoView(){ const R=ST.roster;
  $('who').innerHTML=(R.length?`<select id="selNo" aria-label="あそぶ 人" onchange="pickPlayer(+this.value)"><option value="">えらんでね</option>${R.map(r=>`<option value="${r.no}" ${ST.no===r.no?'selected':''}>${esc(r.name)}</option>`).join('')}</select>`:'')
   +`<input id="nmIn" maxlength="12" aria-label="新しい 名前" placeholder="${R.length?'新しい 人の 名前':'名前（ニックネーム）'}" onkeydown="if(event.key==='Enter'&&!event.isComposing) addPlayer()"><button class="btn sm" onclick="addPlayer()">＋ とうろく</button>`; }
function pickPlayer(no){ const p=ST.roster.find(r=>r.no===no); ST.no=p?p.no:null; ST.name=p?p.name:''; GRES=null; saveSet(); whoView(); loadMe(); }
async function addPlayer(){ try{ const p=await run('addPlayer',$('nmIn').value); ST.roster.push(p); pickPlayer(p.no); SE.ok(); toast(p.name+'さん、よろしくね！'); return true; }catch(e){ toast(String(e)); return false; } }
function delPlayer(){ if(!ST.no) return toast('消す 人の 名前を えらんでね'); if(!confirm(ST.name+'さんの 記録・コイン・もちものを すべて 消します。もとに もどせません。よろしいですか？')) return;
  run('removePlayer',ST.no).then(()=>{ pickPlayer(null); refresh(); toast('消しました'); }).catch(e=>toast(String(e))); }
/* 記録の ひかえ（ファイルに 書き出す・もどす） */
async function dataOut(){ const u=URL.createObjectURL(new Blob([await run('exportText')],{type:'application/json'})), a=document.createElement('a'), d=new Date(); a.href=u; a.download='ugo_'+d.getFullYear()+('0'+(d.getMonth()+1)).slice(-2)+('0'+d.getDate()).slice(-2)+'.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(u),5000); }
async function dataIn(el){ const f=el.files[0]; el.value=''; if(!f) return; if(!confirm('いま この 端末に ある 記録は、ひかえの 中みに おきかわります。よろしいですか？')) return;
  try{ const n=await run('importText',await f.text()); pickPlayer(null); refresh(); toast(n+'人の 記録を もどしました'); }catch(e){ toast(String(e)); } }
function rankView(b){ if(!b) return; journeyView(b.all||0);
  $('rk').innerHTML=b.today.length?b.today.map((x,i)=>`<li><span>${i+1}. ${esc(x.name)}</span><b>${x.score}点（${x.m}m）</b></li>`).join(''):'<li class="muted">まだ 記録が ないよ</li>';
  $('rkTotal').textContent=`きょう この 端末で 走った きょり：${b.total}m（${b.runs}回）`; }

/* ==========================================================================
   カメラと 体の 読みとり
   ========================================================================== */
const MP_VER='0.10.14', MP_BASE='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@'+MP_VER;
let LM=null, stream=null, lastVT=-1, poseBusy=false;
const M={lift:[0,0],hipY:null,lm:null,ok:false,legs:false,lane:0,jumpUntil:0,squat:false,steps:[],stepCount:0,leg:[{up:false},{up:false}],bob:{dir:0,ext:null},vis:{}};
let base=null;
/* 見つける 人数：大なわ 4人、ペア 2人。ほかは 1番 大きく うつる 人を えらぶ ために 2人（かるい ときは 1人） */
let LMN=0, LMK=''; const lmKind=()=>ST.lite?'lite':'full'; const poseN=()=>ST.mode==='nawa'?4:ST.lite&&ST.mode!=='pair'?1:2;
async function startCam(){
  if(LM&&LMK!==lmKind()){ try{ LM.close(); }catch(e){} LM=null; }
  if(LM&&LMN!==poseN()){ try{ await LM.setOptions({numPoses:poseN()}); LMN=poseN(); }catch(e){} }
  if(!stream){
  try{ stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},frameRate:{ideal:30,min:15},facingMode:'user'},audio:false}); }
  catch(e){ const why=camWhy(e); toast('カメラが つかえません（'+why.short+'）'); $('suMsg').innerHTML='📷 カメラが つかえません：'+esc(why.kid)+'<br><span style="font-size:12px;opacity:.8">くわしい 情報：'+esc(why.info)+'</span>'; return false; }
  const v=$('vid'); v.srcObject=stream; await v.play().catch(()=>{}); }
  if(!LM){ $('suMsg').textContent='体を 読みとる じゅんびを しています…（はじめは 少し 時間が かかります）';
    try{ const mp=await import(MP_BASE+'/vision_bundle.mjs');
      const fs=await mp.FilesetResolver.forVisionTasks(MP_BASE+'/wasm');
      const opt=d=>({baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_'+lmKind()+'/float16/1/pose_landmarker_'+lmKind()+'.task',delegate:d},runningMode:'VIDEO',numPoses:poseN(),outputSegmentationMasks:!ST.lite});
      LMN=poseN(); LMK=lmKind(); try{ LM=await mp.PoseLandmarker.createFromOptions(fs,opt('GPU')); }catch(e){ LM=await mp.PoseLandmarker.createFromOptions(fs,opt('CPU')); }
    }catch(e){ toast('体を 読みとる しくみを よみこめませんでした'); $('suMsg').textContent='読みとりの じゅんびが できませんでした。ネットに つながって いるか たしかめてね'; return false; }
  }
  return true;
}
function camWhy(e){ const n=(e&&e.name)||String(e||''), fp=(()=>{ try{ return document.featurePolicy?String(document.featurePolicy.allowsFeature('camera')):'-'; }catch(x){ return '?'; } })();
  const kid={NotAllowedError:'カメラが ゆるされて いないよ。アドレスの よこの 🔒 から カメラを「きょか」に しよう',NotFoundError:'カメラが 見つからないよ',NotReadableError:'ほかの アプリ（Meetなど）が カメラを つかって いるよ。とじてから もう一度',SecurityError:'この 画面では カメラが つかえないよ'}[n]||'カメラを 開けなかったよ';
  return {short:n||'エラー',kid,info:[n,(e&&e.message)||'','許可設定:'+fp,'安全:'+window.isSecureContext,'場所:'+location.origin].join(' / ')}; }
function stopCam(){ if(stream){ stream.getTracks().forEach(t=>t.stop()); stream=null; } }
/* 33か所の うち つかう ところ（鏡うつしに するので xを 左右反転） */
function P(lm,i){ const p=lm[i]; return {x:1-p.x,y:p.y,v:p.visibility==null?1:p.visibility}; }
function body(lm){ if(ST.sit) return sitBody(lm); const n=P(lm,0),ls=P(lm,11),rs=P(lm,12),lh=P(lm,23),rh=P(lm,24),lk=P(lm,25),rk=P(lm,26),la=P(lm,27),ra=P(lm,28);
  const sh={x:(ls.x+rs.x)/2,y:(ls.y+rs.y)/2}, hip={x:(lh.x+rh.x)/2,y:(lh.y+rh.y)/2};
  return {n,sh,hip,sw:Math.abs(ls.x-rs.x),torso:Math.max(.05,hip.y-sh.y),k:[lk,rk],a:[la,ra],
    head:n.v>.5, top:ls.v>.5&&rs.v>.5&&lh.v>.5&&rh.v>.5, legs:lk.v>.5&&rk.v>.5&&la.v>.4&&ra.v>.4}; }
/* すわって いる とき：腰は 肩はばから 見当を つける（つくえで かくれて いても よい） */
function sitBody(lm){ const n=P(lm,0), ls=P(lm,11), rs=P(lm,12), sh={x:(ls.x+rs.x)/2,y:(ls.y+rs.y)/2}, sw=Math.abs(ls.x-rs.x), torso=Math.max(.05,sw*SMALL.width/SMALL.height*1.3), top=ls.v>.5&&rs.v>.5&&n.v>.4, z={x:sh.x,y:1.2,v:0};
  return {n,sh,hip:{x:sh.x,y:sh.y+torso},sw,torso,k:[z,z],a:[z,z],head:n.v>.5,top,legs:false}; }
/* 読みとった けっかを うけとる。2人 うつって いたら、いちばん 大きく うつって いる 人を えらぶ。
   点の 位置は 少し なめらかに して、一しゅんの 読みまちがいで はんのう しないように する */
let SMO=null, lumaAt=0, smoT=0;
/* ならし方：止まって いる ときは 強く（ぶれを おさえる）、速く 動く ときは 弱く（おくれない）。
   1秒 30コマで ためすと、止まった ときの ぶれが 前の 3分の2、ジャンプの 高さは ほぼ そのまま */
const OE_MIN=1.5, OE_BETA=20, OE_D=1, oeA=(fc,dt)=>1/(1+1/(2*Math.PI*fc*dt));
/* ペアモード用：1人ぶんの かんたんな 読みとり（立っている 高さを 自分で おぼえて、歩数・ジャンプ・しゃがみを 見る） */
function mkMini(){ return {n:0,hip0:null,sh0:null,kd:[null,null],up:[false,false],steps:[],jr:false,jumpUntil:0,squat:false,seen:0}; }
const PAIR={T:[mkMini(),mkMini()],n:0};
function miniStep(T,lm,t){ const b=body(lm); if(!b.top) return; T.seen=t; if(ST.sit) return sitMini(T,lm,b,t); const tor=Math.max(.05,b.torso);
  if(T.hip0==null||T.n<8){ T.n++; T.hip0=T.hip0==null?b.hip.y:T.hip0+(b.hip.y-T.hip0)*.3; T.sh0=T.sh0==null?b.sh.y:T.sh0+(b.sh.y-T.sh0)*.3; [0,1].forEach(i=>{ const d=b.k[i].y-b.hip.y; T.kd[i]=T.kd[i]==null?d:T.kd[i]+(d-T.kd[i])*.3; }); return; }
  const hipUp=(T.hip0-b.hip.y)/tor, shDown=(b.sh.y-T.sh0)/tor, jraw=hipUp>0.16, jn=jraw&&T.jr; T.jr=jraw;
  if(jn){ T.jumpUntil=t+650; T.jumpAt=t; } T.squat=!jn&&shDown>0.30;
  if(b.legs&&!jraw&&!T.squat&&shDown<0.15) [0,1].forEach(i=>{ const lift=(T.kd[i]-(b.k[i].y-b.hip.y))/tor; if(!T.up[i]&&lift>LIFT_UP){ T.up[i]=true; T.steps.push(t); if(G.on&&G.cd<=0) G.pairSteps=(G.pairSteps||0)+1; } else if(T.up[i]&&lift<LIFT_DOWN) T.up[i]=false; });
  while(T.steps.length&&t-T.steps[0]>2000) T.steps.shift();
  /* 前や うしろに 動いて 高さが ずれたまま 止まって いたら、そこを 立ち位置に しなおす */
  if(T.q==null||Math.abs(b.hip.y-T.q)/tor>.06){ T.q=b.hip.y; T.qt=t; } else if(t-T.qt>1000&&Math.abs(hipUp)>=.05){ T.hip0+=(b.hip.y-T.hip0)*.25; T.sh0+=(b.sh.y-T.sh0)*.25; [0,1].forEach(i=>T.kd[i]+=(b.k[i].y-b.hip.y-T.kd[i])*.25); return; }
  if(!jraw&&!T.squat&&Math.abs(hipUp)<0.08&&shDown<0.1){ T.hip0+=(b.hip.y-T.hip0)*.02; T.sh0+=(b.sh.y-T.sh0)*.02; } }
function pairOn(){ return G.on?G.mode==='pair':ST.mode==='pair'; }
function onPose(r){ const all=(r&&r.landmarks)||[], t=performance.now(); let best=-1, bs=0;
  all.forEach((lm,i)=>{ if(!lm||lm.length<29) return; const sw=Math.abs(lm[11].x-lm[12].x), th=Math.abs((lm[23].y+lm[24].y)/2-(lm[11].y+lm[12].y)/2), sc=sw+th; if(sc>bs){ bs=sc; best=i; } });
  M.people=all.length;
  if(ST.sit) all.forEach(lm=>{ for(let k=25;k<lm.length;k++) if(lm[k]) lm[k].visibility=0; });   /* 足は 見ない */
  if((G.on?G.mode:ST.mode)==='nawa') nawaPose(all,t);
  if(pairOn()){ const ok=all.filter(lm=>lm&&lm.length>=29).sort((a,b)=>a[23].x-b[23].x); PAIR.n=ok.length; if(ok.length>=2){ miniStep(PAIR.T[0],ok[0],t); miniStep(PAIR.T[1],ok[ok.length-1],t); } }
  if(best<0){ M.lm=null; M.ok=false; if(t-(M.seenAt||0)>600) SMO=null; return -1; }
  const raw=all[best]; tossPose(raw,t); plusPose(all,raw,t);
  const dt=Math.min(.2,Math.max(1/120,(t-smoT)/1000)); smoT=t;
  if(!SMO||SMO.length!==raw.length||Math.abs(SMO[ST.sit?11:23].x-raw[ST.sit?11:23].x)>0.25) SMO=raw.map(p=>({x:p.x,y:p.y,z:p.z,visibility:p.visibility,dx:0,dy:0}));
  else { const ad=oeA(OE_D,dt); for(let k=0;k<raw.length;k++){ const a=SMO[k], b=raw[k];
    a.dx+=((b.x-a.x)/dt-a.dx)*ad; a.dy+=((b.y-a.y)/dt-a.dy)*ad; const al=oeA(OE_MIN+OE_BETA*Math.hypot(a.dx,a.dy),dt);
    a.x+=(b.x-a.x)*al; a.y+=(b.y-a.y)*al; a.z=b.z; a.visibility=b.visibility; } }
  M.lm=SMO; const b=body(SMO); if(b.top) M.seenAt=t; readMotion(b); return best; }
/* ゲーム中に カメラから 体が 外れたか（1.5びょう いじょう 見えない） */
function camLost(){ return ST.ctrl==='cam'&&!!stream&&G.on&&G.cd<=0&&performance.now()-(M.seenAt||0)>1500; }
function poseTick(){
  const v=$('vid'); if(!LM||!stream||v.readyState<2||poseBusy) return;
  if(v.currentTime===lastVT) return; lastVT=v.currentTime; poseBusy=true;
  if(v.videoWidth&&Math.abs(SMALL.height-Math.round(320*v.videoHeight/v.videoWidth))>1){ SMALL.height=CUT.height=Math.round(320*v.videoHeight/v.videoWidth); }
  try{ SG.drawImage(v,0,0,SMALL.width,SMALL.height);
    LM.detectForVideo(ST.lite?SMALL:v,performance.now(),r=>{ const i=onPose(r);
      const mk=i>=0&&r.segmentationMasks&&r.segmentationMasks[i]; if(mk&&(ST.self||STATIC[G.mode])&&G.on) makeCut(mk,G.mode==='nawa'?r.segmentationMasks.filter((m,k)=>k!==i):null); }); }catch(e){}
  if(performance.now()-lumaAt>700){ lumaAt=performance.now(); try{ const d=SG.getImageData(0,0,SMALL.width,SMALL.height).data; let s=0,n=0; for(let k=0;k<d.length;k+=160){ s+=d[k]*.3+d[k+1]*.59+d[k+2]*.11; n++; } M.luma=s/n;
      /* うしろが まぶしい（まどを せなかに して いる）か：顔が 全体より ずっと 暗い（服の 色に まどわされない ように 顔で 見る） */
      const L=M.lm; M.backlit=false; if(L&&L[0]&&L[11]&&L[12]&&(L[0].visibility==null||L[0].visibility>.5)){ const W=SMALL.width,H=SMALL.height, r=Math.max(2,Math.abs(L[11].x-L[12].x)*W*.22), cx=L[0].x*W, cy=L[0].y*H; let b=0,c=0;
        for(let y=Math.max(0,cy-r|0);y<=Math.min(H-1,cy+r);y++) for(let x=Math.max(0,cx-r|0);x<=Math.min(W-1,cx+r);x++){ const k=(y*W+x)*4; b+=d[k]*.3+d[k+1]*.59+d[k+2]*.11; c++; } if(c>8){ M.faceLuma=b/c; M.backlit=M.luma>110&&M.faceLuma<M.luma*.45; } } }catch(e){} }
  poseBusy=false;
}
/* ---------- 自分の すがたを 切りぬく（体の 部分だけ のこす） ---------- */
const SMALL=document.createElement('canvas'); SMALL.width=320; SMALL.height=240;
const SG=SMALL.getContext('2d',{willReadFrequently:true});
const CUT=document.createElement('canvas'); CUT.width=320; CUT.height=240; const CG=CUT.getContext('2d');
let cutAt=0;
function makeCut(mask,more){ const a=mask.getAsFloat32Array(); (more||[]).forEach(q=>{ const b=q.getAsFloat32Array(); for(let i=0;i<a.length;i++) if(b[i]>a[i]) a[i]=b[i]; }); const img=SG.getImageData(0,0,SMALL.width,SMALL.height), d=img.data;
  const W=SMALL.width, H=SMALL.height, mw=mask.width||W, mh=mask.height||H, same=mw===W&&mh===H;   /* 大きな 映像で 読んだ ときは マスクを 小さく 合わせる */
  for(let y=0;y<H;y++){ const my=same?y:Math.min(mh-1,Math.floor((y+.5)*mh/H)); for(let x=0;x<W;x++){ const m=a[same?y*W+x:my*mw+Math.min(mw-1,Math.floor((x+.5)*mw/W))], i=y*W+x; d[i*4+3]=m>0.6?255:m>0.25?Math.round((m-0.25)/0.35*255):0; } }
  CG.putImageData(img,0,0); cutAt=performance.now(); }
/* じっと 立った ときの 位置を おぼえる */
let calib=[];
function calibrate(half){ const B=calib.slice(-12); if(B.length<6) return;
  const av=f=>B.reduce((s,b)=>s+f(b),0)/B.length;
  base={hipY:av(b=>b.hip.y),shY:av(b=>b.sh.y),cx:av(b=>b.hip.x),sw:Math.max(.06,av(b=>b.sw)),torso:av(b=>b.torso),legs:!half&&B.every(b=>b.legs),
    ankY:[av(b=>b.a[0].y),av(b=>b.a[1].y)],kneeD:[av(b=>b.k[0].y-b.hip.y),av(b=>b.k[1].y-b.hip.y)],nY:av(b=>b.n.y),sitX:av(b=>(b.sh.x+b.n.x)/2)}; SITA=mkArm(); M.sitUp=false;
  M.legs=base.legs; startGame(); }
function readMotion(b){
  const t=performance.now(); M.ok=b.top; if(b.top) M.hipY=b.hip.y; if(b.top) M.hipX=M.hipX==null?b.hip.x:M.hipX+(b.hip.x-M.hipX)*0.5;
  if(!base){ return; }
  if(!b.top) return;
  if(ST.sit) return sitMotion(b,t);
  const T=base.torso;
  /* 左右：腰の まん中が 立ち位置から 肩はば 0.7こ分 うごいたら となりの レーン（もどる ときは 0.4こ分） */
  const off=(b.hip.x-base.cx)/base.sw;
  if(M.lane===0){ if(off>0.7) M.lane=1; else if(off<-0.7) M.lane=-1; }
  else if(M.lane===1){ if(off<0.4) M.lane=0; }
  else if(M.lane===-1){ if(off>-0.4) M.lane=0; }
  /* ジャンプ：腰が 上がり、（足が 見えて いれば）両足首も 上がる */
  const hipUp=(base.hipY-b.hip.y)/T;
  const legsOK=base.legs&&b.legs, ankUp=legsOK?[0,1].map(i=>(base.ankY[i]-b.a[i].y)/T):null;
  /* 2コマ つづけて 上がって いたら ジャンプ（1コマだけの 読みまちがいは 数えない） */
  const jumpRaw=legsOK?(hipUp>0.14&&ankUp[0]>0.10&&ankUp[1]>0.10):hipUp>0.18, jumpNow=jumpRaw&&!!M.jr; M.jr=jumpRaw;
  if(jumpNow) M.jumpAt=t;
  { const ln=(b.sh.x-b.hip.x)/base.sw; M.lean=ln>(M.lean===1?.15:.3)?1:ln<(M.lean===-1?-.15:-.3)?-1:0; }   /* 上半身の かたむき（ボートこぎで つかう） */
  if(jumpNow&&t>M.jumpUntil-200){ if(t>M.jumpUntil) M.jumps=(M.jumps||0)+1; M.jumpUntil=t+520; }
  /* しゃがみ：肩が 体の 長さの 0.3こ分 下がる */
  const shDown=(b.sh.y-base.shY)/T;
  M.squat=!jumpNow&&shDown>0.30; M.shDown=jumpNow?0:shDown;
  /* 走る：ひざ（足首）が かわりばんこに 上がった 回数 */
  if(legsOK){ [0,1].forEach(i=>{ const kd=(b.k[i].y-b.hip.y)/T, lift=Math.max(base.kneeD[i]/T-kd,(base.ankY[i]-b.a[i].y)/T-Math.max(0,hipUp));
      M.lift[i]=lift; const L=M.leg[i]; if(!L.up&&lift>LIFT_UP){ L.up=true; if(!jumpNow&&!M.squat) addStep(t,i); } else if(L.up&&lift<LIFT_DOWN) L.up=false; }); }
  else { /* 足が うつらない ときは、肩の 上下の ゆれで 数える */
    const y=b.sh.y/T, B=M.bob; if(B.ext==null) B.ext=y;
    if(B.dir>=0){ if(y>B.ext) B.ext=y; else if(B.ext-y>0.025){ B.dir=-1; B.ext=y; if(!jumpNow&&!M.squat) addStep(t); } }
    else { if(y<B.ext) B.ext=y; else if(y-B.ext>0.025){ B.dir=1; B.ext=y; } } }
  /* じっと している ときに 立ち位置の 高さを 少しずつ あわせる（近づいた・はなれた に たいおう） */
  /* まん中に いる ときは、左右の 立ち位置と 体の 大きさも 少しずつ あわせる（立つ 場所が ずれても だいじょうぶ） */
  if(!jumpNow&&!M.squat&&M.lane===0&&Math.abs(hipUp)<0.08&&shDown<0.1){ base.cx+=(b.hip.x-base.cx)*0.004; base.sw+=(Math.max(.06,b.sw)-base.sw)*0.004; base.torso+=(b.torso-base.torso)*0.004; }
  if(!jumpNow&&!M.squat&&Math.abs(hipUp)<0.08){ base.hipY+=(b.hip.y-base.hipY)*0.02; base.shY+=(b.sh.y-base.shY)*0.02;
    if(legsOK&&!M.leg[0].up&&!M.leg[1].up&&Math.abs(b.a[0].y-b.a[1].y)<0.06*T) [0,1].forEach(i=>base.ankY[i]+=(b.a[i].y-base.ankY[i])*0.02); }
}
/* 足を 上げる めやす（体の 長さに たいする わりあい）と、いちばん 速く なる 歩数（1秒あたり） */
const LIFT_UP=0.07, LIFT_DOWN=0.035, FULL_CADENCE=1.7, BEAT_RATE=2.2;   /* ゆるめ：足を 少し 上げれば 1歩。1秒に 1.7歩で いちばん 速い */
const STEPFX=[]; let lastFoot=0;
function addStep(t,leg){ M.steps.push(t); M.stepCount++; while(M.steps.length&&t-M.steps[0]>1600) M.steps.shift();
  lastFoot=leg==null?1-lastFoot:leg; STEPFX.push({t,side:lastFoot}); try{ onStepRhythm(t); }catch(e){} if(STEPFX.length>8) STEPFX.shift(); if(G.on&&G.cd<=0) SE.step(); }
function cadence(){ const t=performance.now(); while(M.steps.length&&t-M.steps[0]>2000) M.steps.shift(); return M.steps.length/2.0; }
/* 骨の 線を かく */
const BONES=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28]];
function drawBones(cv,lm,col){ const g=cv.getContext('2d'), W=cv.width=cv.clientWidth, H=cv.height=cv.clientHeight; g.clearRect(0,0,W,H); if(!lm) return;
  g.lineWidth=Math.max(3,W/90); g.strokeStyle=col||'#4ade80'; g.lineCap='round';
  BONES.forEach(([a,b])=>{ const p=P(lm,a),q=P(lm,b); if(p.v<.4||q.v<.4) return; g.beginPath(); g.moveTo(p.x*W,p.y*H); g.lineTo(q.x*W,q.y*H); g.stroke(); });
  const n=P(lm,0); if(n.v>.4){ g.fillStyle=col||'#4ade80'; g.beginPath(); g.arc(n.x*W,n.y*H,W/40,0,7); g.fill(); } }

/* ---------- じゅんび画面 ---------- */
let suRAF=0, okSince=0, legLess=0;
/* 「きょうは おしまい」の あとに あそぶ ときは、ひとこと たしかめる */
const restOK=()=>!(ST.me&&ST.me.resting)||confirm('きょうは おしまいに したよ。いま あそぶと、つぎの 日の ＋'+ST.me.restCoin+'まいは もらえなく なるよ。あそびますか？');
async function toSetup(){
  if(!ST.no){ if(String($('nmIn').value).trim()){ if(!(await addPlayer())) return; } else { $('who').scrollIntoView({behavior:'smooth',block:'center'}); return toast('名前を えらぶか、書いてね'); } }
  if(!restOK()) return;
  try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); AC.resume(); }catch(e){}
  base=null;
  if(ST.ctrl!=='cam'){ startGame(); return; }
  camSetup(); }
async function camSetup(){ $('camBtn').style.display='none';
  go('setup'); document.querySelector('#setup .stage').prepend($('vid')); $('halfBtn').style.display='none'; $('suNote').textContent=TOSS[EVENG(ST.mode)]?'⚠️ うでを 大きく ふるよ。まわりの 人や 物から 2歩 いじょう はなれよう。手には 何も 持たないでね。':''; okSince=0; legLess=0; calib=[];
  if(!(await startCam())){ $('camBtn').style.display=''; return; }
  if(!$('setup').classList.contains('on')){ stopCam(); return; }   /* じゅんび中に もどった とき */
  $('suMsg').textContent=ST.sit?'いすに すわって、頭と りょう手が うつるように しよう（カメラから 1〜2m）':'カメラから 2mくらい はなれて、頭から 足まで うつるように 立とう'; $('ck3').style.display=ST.sit?'none':'';
  const loop=()=>{ if(!$('setup').classList.contains('on')){ return; } poseTick(); const lm=M.lm; drawBones($('suCv'),lm);
    const b=lm?body(lm):null, mid=b&&Math.abs(b.hip.x-.5)<(ST.sit?.2:.15);
    const near=b&&b.top&&(ST.sit?b.sw>.32||b.n.y<.15:b.sw>0.4||b.torso>0.42||b.n.y<0.03), far=b&&b.top&&(ST.sit?b.sw<.05:b.torso<0.1), dark=M.luma!=null&&M.luma<45, distOK=b&&b.top&&!near&&!far;
    $('ck1').className=b&&b.head?'ok':''; $('ck2').className=b&&b.top?'ok':''; $('ck3').className=b&&b.legs?'ok':''; $('ck4').className=mid?'ok':''; $('ck5').className=distOK?'ok':''; $('ck6').className=M.luma!=null&&!dark&&!M.backlit?'ok':'';
    const t=performance.now(), H5=calib.slice(-10), shake=b&&b.top&&H5.length>=6?(Math.max(...H5.map(q=>q.hip.y))-Math.min(...H5.map(q=>q.hip.y)))/Math.max(.05,b.torso):0,
      tip=dark?'💡 少し くらいよ。電気を つけると よく 読めるよ。':M.backlit?'🪟 うしろが まぶしいよ。まどを せなかに しない ほうが よく 読めるよ。':'';
    if(dark&&!(b&&b.top)){ okSince=0; $('suMsg').textContent='💡 へやが くらくて 見えにくいよ。電気を つけるか、明るい 場所に うつろう'; }
    else if(near){ okSince=0; $('suMsg').textContent=ST.sit?'📏 手を 上げた ときも うつるように、カメラから 少し はなれよう':'📏 近すぎるよ。もう少し うしろに 下がろう'; }
    else if(far){ okSince=0; $('suMsg').textContent='📏 遠すぎるよ。もう少し 前に 来よう'; }
    else if(!b&&t-(M.seenAt||0)>2500&&LM){ okSince=0; $('suMsg').textContent='体が 見つからないよ。'+(ST.sit?'カメラの 前に すわって、頭と かたが うつるように しよう':'カメラの 前に 立って、頭から 足まで うつるように しよう'); }
    else if(ST.mode==='nawa'){ const n=PAIR.n; if(n>=2&&b&&b.top&&n===NWN){ calib.push(b); if(calib.length>30) calib.shift(); if(!okSince) okSince=t; $('suMsg').textContent='いいね！ '+n+'人で はじめるよ。そのまま じっと して いてね…'; if(t-okSince>2200){ calibrate(!b.legs); return; } }
      else { NWN=Math.max(1,n); okSince=0; $('suMsg').textContent='🪢 2人〜4人で 横に ならぼう。みんなの '+(ST.sit?'頭と 手が':'頭から 足まで')+' うつるように しよう（いま '+n+'人 見えて いるよ）'; } }
    else if(ST.mode==='pair'){ if(PAIR.n>=2&&b&&b.top&&b.head){ calib.push(b); if(calib.length>30) calib.shift(); if(!okSince) okSince=t; $('suMsg').textContent='いいね！ 2人とも そのまま じっと して いてね…'; if(t-okSince>1500){ calibrate(!b.legs); return; } }
      else { okSince=0; $('suMsg').textContent='👫 2人で ならんで、2人とも '+(ST.sit?'頭と 手が うつるように すわろう':'頭から 足まで うつるように 立とう')+'（いま '+(PAIR.n||0)+'人 見えて いるよ）'; } }
    else if(b&&b.top&&b.head&&mid){ calib.push(b); if(calib.length>30) calib.shift();
      if(b.legs||ST.sit){ if(shake>.12){ okSince=0; $('suMsg').textContent=tip+'体が ゆれて いるよ。ぴたっと 止まろう'; } else { if(!okSince) okSince=t; $('suMsg').textContent=tip+(M.people>1?'（ほかの 人も うつって いるよ。大きく うつって いる 人を 見るね）':'')+'いいね！ そのまま じっと して いてね…'; if(t-okSince>(tip?2500:1500)){ calibrate(!!ST.sit); return; } } }
      else { okSince=0; legLess=legLess||t; $('suMsg').textContent='足まで うつるように、もう少し うしろに 下がろう'; if(t-legLess>5000) $('halfBtn').style.display=''; } }
    else { okSince=0; if(b&&b.top&&!mid) $('suMsg').textContent=ST.sit?'カメラの まん中に 来よう':'カメラの まん中に 立とう'; }
    suRAF=requestAnimationFrame(loop); };
  loop();
}

/* ==========================================================================
   ゲーム
   ========================================================================== */
const PR=2.2;          /* プレイヤーが いる 奥行き（m） */
const VIEW=70;         /* 見える 先の 長さ（m） */
const G={on:false,paused:false};
const KB={lane:0,jumpUntil:0,squat:false};
function newGame(){ PAIR.T=[mkMini(),mkMini()]; const mode=EVENG(ST.mode), dur=(mode==='side'?20:mode==='warmup'?90:ST.king&&mode==='boss'?120:ST.dur), hp=Math.round(({easy:10,normal:15,hard:20}[ST.diff]||15)*(ST.king&&mode==='boss'?1.8:1));
  Object.assign(G,{on:true,paused:false,cd:3.2,time:dur,dur,diff:ST.diff,subj:ST.mode==='calc'?(ST.subj||'san'):'san',ev:ST.mode==='event'?EVK():'',dist:0,speed:0,coins:0,hits:0,dodge:0,jumpOK:0,squatOK:0,objs:[],deco:[],next:22,nextDeco:0,
  px:0,jy:0,sq:0,inv:0,flash:0,msg:'',msgT:0,phase:0,stepStart:M.stepCount,lastSec:0,
  mode,cnt:0,clT:0,lost:false,tg:null,tgNext:0,cl:0,rp:{k:0,next:0,per:1500,combo:0,best:0},rw:'',bal:{hold:0,best:0,grace:0,paid:0},rv:{st:'rest',until:0,cmd:null},fl:{r:false,w:false,st:'rest',until:0,cmd:''},pj:M.jumps||0,pj0:M.jumps||0,combo:0,comboMax:0,comboCoin:0,comboT:0,cs:null,cf:0,miss:0,bossDodge:0,ba:{st:'idle',next:0},rk:{st:'idle',next:0},tgs:[],sqN:0,laneN:0,pl:null,pairSteps:0,slow:false,fpsT:0,fpsN:0,wu:{i:0,v:0,s0:M.stepCount,j0:M.jumps||0,ll:0},psq:false,quizQ:null,perfect:0,poses:0,fruits:0,side:0,caught:0,fr:[],frNext:0,pose:null,poseHold:0,prevLane:0,dar:{st:'go',until:0,lane:0},good:0,beat0:0,lastBeat:-1,beatT:0,gates:0,gate:null,nextGate:30,prevSq:false,prevJumps:M.jumps||0,banzaiT:0,
  bossHp0:hp,bossHp:hp,king:!!ST.king&&mode==='boss',uraK:uraNow(),boss:bossNow(),fever:0,feverN:0,feverCoin:0,cc:0,pst:petStage(),magT:0,guard:false,bossWin:false,bossHit:0,ghostM:ghostTarget(),ghostWin:false}); G.th0=performance.now(); KB.lane=0; M.lane=0; M.jumpUntil=0; M.squat=false; M.steps=[]; if(TOSS[mode]) tossInit(); plusInit(); }
function ghostTarget(){ if(ST.mode!=='ghost') return 0; const g=(ST.me&&ST.me.ghost)||{}, s=String(ST.dur), mine=(g.self||{})[s], top=(g.top||{})[s];
  if(mine){ G.ghostName='まえの 自分'; return mine; } if(top){ G.ghostName=top.name+'さん'; return top.m; } G.ghostName='ゴースト'; return Math.round(ST.dur*3); }
function startGame(){ cancelAnimationFrame(suRAF); go('game'); newGame(); $('over').className='';
  $('pip').style.display=ST.ctrl==='cam'?'':'none'; $('pip').style.visibility=HID(G.mode)?'hidden':'';   /* その場の ゲームは まん中に 大きく うつるので、小さい 方は かくす */
  if(ST.ctrl==='cam'){ const v=$('vid'); $('pip').prepend(v); }
  last=performance.now(); cancelAnimationFrame(raf); raf=requestAnimationFrame(frame); }
function input(){ const t=performance.now();
  if(G.mode==='pair'&&ST.ctrl==='cam'){ const a=PAIR.T, both=t-a[0].seen<900&&t-a[1].seen<900, c0=a[0].steps.length/2, c1=a[1].steps.length/2, cad=0.3*Math.max(c0,c1)+0.7*Math.min(c0,c1);   /* 2人とも 走らないと 速く ならない */
    return {run:both?Math.pow(clamp(cad/FULL_CADENCE,0,1),0.7):0,lane:0,jump:both&&t<a[0].jumpUntil&&t<a[1].jumpUntil,squat:both&&a[0].squat&&a[1].squat,pair:both}; }
  if(ST.ctrl==='cam') return {run:Math.pow(clamp(cadence()/FULL_CADENCE,0,1),0.7),lane:M.lane,jump:t<M.jumpUntil,squat:M.squat};
  return {run:0.85,lane:KB.lane,jump:t<KB.jumpUntil,squat:KB.squat}; }
/* ⚽ ボールよけ：自分は その場に 立ち、前から ボールが とんでくる。よけるのは 左右だけ。
   BALLD＝投げる 子までの きょり(m)、len＝とどくまでの 時間、gap＝つぎまでの 時間（びょう）、two＝2つ 同時の わりあい。だんだん 速く なる */
const BALLD=21, BALLS={easy:{len:3,gap:2.5,two:0},normal:{len:2.5,gap:1.9,two:.2},hard:{len:1.9,gap:1.45,two:.4}}, WINDUP=.6;
function ballStep(dt,I){ const B=BALLS[G.diff]||BALLS.normal, r=ramp(); G.bc=(G.bc||0)+dt;
  if(G.bc>=(G.bn||.3)&&G.time>B.len+WINDUP){ const me=Math.round(G.px), a=Math.random()<.75?me:pick([-1,0,1]), lanes=[a]; if(r>.25&&Math.random()<B.two) lanes.push(pick([-1,0,1].filter(l=>l!==a)));
    G.objs.push({t:'rock',ball:1,lanes,at:G.bc+WINDUP,len:B.len*(1-.25*r),z:G.dist+PR+BALLD}); G.bn=G.bc+B.gap*(1-.3*r); }
  G.objs.forEach(o=>{ if(o.ball){ o.u=(G.bc-o.at)/o.len; o.z=G.dist+PR+BALLD*(1-Math.max(0,o.u)); } }); }
function spawn(z){ const d=DIFFS[G.diff||ST.diff], r=Math.random();
  if(G.mode==='pair'){ G.objs.push(Math.random()<.5?{t:'hurdle',z}:{t:'bar',z}); coinLine(z+5,0,3); G.next=z+d.gap*1.5+4; return; }
  if(G.mode==='limbo'){ G.objs.push({t:'bar',z,hi:Math.random()<.5}); G.next=z+d.gap*(0.9+Math.random()*.4); return; }
  if(G.mode==='calc'){ const Q=quiz(); G.objs.push(Object.assign({t:'quiz',z:z+12},Q)); if(Math.random()<.7) coinLine(z+20,[-1,0,1][Math.floor(Math.random()*3)],3); G.next=z+36; return; }
  if(G.mode==='circuit'&&z>=G.nextGate){ const T=pick([{k:'squat',n:5,e:'🏋️',jp:'スクワット 5回'},{k:'jump',n:3,e:'🦘',jp:'ジャンプ 3回'},{k:'banzai',n:1,e:'🙌',jp:'バンザイ'},{k:'squat',n:3,e:'🏋️',jp:'スクワット 3回'}]);
    G.objs.push({t:'gate',z,task:T,c:0}); G.nextGate=z+40+Math.random()*15; G.next=z+d.gap; return; }
  if(r<d.pRock){ const n=d.two&&Math.random()<.45?2:1, lanes=[-1,0,1].sort(()=>Math.random()-.5).slice(0,n); G.objs.push({t:'rock',z,lanes});
    const free=[-1,0,1].filter(l=>!lanes.includes(l)); if(Math.random()<.6) coinLine(z+2.5,free[Math.floor(Math.random()*free.length)],3); }
  else if(r<d.pRock+d.pHurdle){ G.objs.push({t:'hurdle',z}); if(Math.random()<.4) coinLine(z,[-1,0,1][Math.floor(Math.random()*3)],1,1.4); }
  else G.objs.push({t:'bar',z});
  if(Math.random()<.45) coinLine(z+d.gap*.5,[-1,0,1][Math.floor(Math.random()*3)],4);
  G.next=z+d.gap*(0.8+Math.random()*0.5)*(G.mode==='boss'?0.8:1); }
const pick=a=>a[Math.floor(Math.random()*a.length)];
function coinLine(z,lane,n,h){ for(let i=0;i<n;i++) G.objs.push({t:'coin',z:z+i*1.8,lane,h:h||0}); }
let raf=0,last=0;
/* 時間は 本当に たった 時間で 数える。画面の うごきが おそい 端末でも 60びょうは 60びょう（1コマが 長い ときは、こまかく 分けて すすめる） */
function frame(now){ const real=Math.min(1,Math.max(0,(now-last)/1000)); if(G.on&&!G.paused&&G.cd<=0){ G.fpsT=(G.fpsT||0)+(now-last)/1000; G.fpsN=(G.fpsN||0)+1; if(G.fpsT>6){ if(G.fpsN/G.fpsT<18) G.slow=true; G.fpsT=0; G.fpsN=0; } } last=now; if(ST.ctrl==='cam') poseTick();
  if(G.on&&!G.paused){ const lost=camLost(); if(lost&&!G.lost){ G.lost=true; SE.hit(); } else if(!lost&&G.lost&&performance.now()-(M.seenAt||0)<300){ G.lost=false; say('おかえり！ つづけよう','#FFE08A'); } }
  if(G.on&&!G.paused&&!G.lost){ let rem=real; while(rem>1e-4&&G.on&&!G.paused){ const d=Math.min(0.05,rem); step(d); rem-=d; } } draw(); if(ST.ctrl==='cam') pipDraw(); raf=requestAnimationFrame(frame); }
function say(m,col){ G.msg=sitT(m); G.msgT=1.1; G.msgCol=col||'#fff'; }
function step(dt){ const I=input(), d=DIFFS[G.diff||ST.diff];
  if(G.mode==='pair'&&ST.ctrl==='cam'&&I.pair===false&&G.cd<=0&&G.msgT<=0) say('2人で カメラに うつってね','#fecaca');
  if(G.cd>0){ const before=Math.ceil(G.cd); G.cd-=dt; if(Math.ceil(G.cd)!==before&&G.cd>0&&G.cd<3.2) SE.tick(); if(G.cd<=0){ SE.go(); say('スタート！','#FFE08A'); } }
  else { G.time-=dt; const s=Math.ceil(G.time); if(s<=5&&s>0&&s!==G.lastSec){ G.lastSec=s; SE.tick(); } if(G.time<=0){ G.time=0; endGame(); return; } }
  const go_=G.cd<=0;
  if(go_&&!G.beat0) G.beat0=performance.now();
  /* 🎵 リズム：拍の 音 */
  if(G.mode==='rhythm'&&go_){ const P=1000/BEAT_RATE, k=Math.floor((performance.now()-G.beat0)/P); if(k!==G.lastBeat){ G.lastBeat=k; SE.beat(); G.beatT=performance.now(); } }
  /* 💪 サーキット：おだいゲート */
  const gate=G.objs.find(o=>o.t==='gate'&&!o.done&&o.z-G.dist<=PR+2.6);
  if(gate){ G.gate=gate; const T=gate.task;
    if(T.k==='squat'&&M.squat&&!G.prevSq) gate.c++;
    if(T.k==='jump'&&(M.jumps||0)>G.prevJumps) gate.c+=(M.jumps||0)-G.prevJumps;
    if(T.k==='banzai'){ G.banzaiT=banzai()?G.banzaiT+dt:0; if(G.banzaiT>0.7) gate.c=1; }
    if(gate.c>=T.n){ gate.done=true; G.gate=null; G.gates++; G.coins+=0; say('ゲート クリア！ 🎉','#FFE08A'); SE.ok(); }
  } else G.gate=null;
  G.prevSq=M.squat; G.prevJumps=M.jumps||0;
  if(go_) modeStep(dt,I);
  if(go_&&G.uraK==='gyaku') G.objs.forEach(o=>{ if(!o.done&&o.t!=='gate') o.z-=dt*.4*G.speed; });   /* ぎゃくそう：ものが むかって くる */
  if(go_&&G.mode==='dodge') ballStep(dt,I);
  const runV=G.mode==='dodge'?0:AUTO[G.mode]?0.6:(G.mode==='daruma'&&G.dar.st==='stop')?0:I.run;
  const target=go_&&!G.gate&&!STATIC[G.mode]?runV*d.vmax*(G.uraK?1.08:1)*(G.inv>0?0.45:1):0; G.speed+=(target-G.speed)*Math.min(1,dt*(target>G.speed?2.2:3.5));
  if(G.gate){ G.speed=0; G.dist=Math.min(G.dist,G.gate.z-PR-2.2); }
  if(TOSS[G.mode]) G.speed=G.th.v; else G.dist+=G.speed*dt;
  G.phase+=G.speed*dt*1.4+(I.run>0.1?dt*3:0);
  if(TOSS[G.mode]) tossStep(dt); else G.px+=(I.lane-G.px)*Math.min(1,dt*12);
  G.jy+=((I.jump?1:0)-G.jy)*Math.min(1,dt*14); G.sq+=((I.squat?1:0)-G.sq)*Math.min(1,dt*14);
  if(G.inv>0) G.inv-=dt; if(G.fever>0) G.fever-=dt; if(G.flash>0) G.flash-=dt; if(G.msgT>0) G.msgT-=dt;
  while(G.next<G.dist+VIEW){ if(STATIC[G.mode]||G.mode==='daruma'||G.mode==='dodge'){ G.next+=10; continue; } const z0=G.next; spawn(z0); if(RAMPROAD[G.mode]) G.next=z0+(G.next-z0)*(1-0.3*ramp()); }
  while(G.nextDeco<G.dist+VIEW){ const dl=THEME().deco; G.deco.push({z:G.nextDeco,side:Math.random()<.5?-1:1,e:dl[Math.floor(Math.random()*dl.length)]}); G.nextDeco+=3+Math.random()*4; }
  const lane=Math.round(G.px);
  G.objs.forEach(o=>{ if(o.done||o.t==='gate') return; const rel=o.z-G.dist; if(rel>PR) return; o.done=true;
    if(o.t==='coin'){ const near=G.pst>1&&!o.h&&Math.abs(o.lane-lane)===1&&performance.now()-G.magT>1800; if(near) G.magT=performance.now(); if(near||o.lane===lane&&(!o.h||I.jump)){ G.coins++; o.got=true; SE.coin(); } return; }
    if(o.t==='quiz'){ o.res=lane+1===o.ok; if(o.res){ G.cnt++; G.coins+=3; say('正かい！ ＋3','#FFE08A'); SE.go(); } else { G.hits++; G.flash=.35; G.speed*=.4; SE.hit(); say('答えは '+o.ans[o.ok]+' だよ','#fecaca'); } return; }
    let hit=false;
    if(o.t==='rock'){ hit=o.lanes.includes(lane)&&(!o.ball||o.lanes.includes(I.lane)); if(!hit){ G.dodge++; bossDmg(); if(o.ball){ if(G.dodge%2===0) G.coins++; say('よけた！','#FFE08A'); SE.ok(); } } }
    else if(o.t==='hurdle'){ hit=!I.jump; if(!hit){ G.jumpOK++; say('ナイスジャンプ！','#FFE08A'); SE.jump(); bossDmg(); } }
    else if(o.t==='bar'){ hit=o.hi?!(I.squat||(M.shDown||0)>0.13):!I.squat; if(!hit){ G.squatOK++; if(G.mode==='limbo'){ G.cnt++; G.coins++; } say(o.hi?'ナイス くぐり！':'ナイス しゃがみ！','#FFE08A'); SE.ok(); bossDmg(); } }
    if(hit){ if(G.inv>0){ return; } if(G.pst>2&&!G.guard){ G.guard=true; G.inv=1; o.hitT=1; SE.ok(); say('あいぼうが まもって くれた！','#a7f3d0'); return; } G.hits++; G.inv=1.0; G.flash=.35; G.speed*=.3; o.hitT=1; SE.hit();
      say(o.ball?'あたった！ つぎは 横へ！':o.t==='rock'?'よこに よけよう！':o.t==='hurdle'?'ジャンプ！':o.hi?'少し かがもう！':'しっかり しゃがもう！','#fecaca'); } });
  G.objs=G.objs.filter(o=>o.z-G.dist>-4); G.deco=G.deco.filter(o=>o.z-G.dist>-4);
  if(go_) comboStep();
  if(ST.ctrl==='cam'&&go_&&I.run<0.15&&G.speed<0.6&&G.msgT<=0&&!STATIC[G.mode]&&!AUTO[G.mode]&&!(G.mode==='daruma'&&G.dar.st==='stop')) say('その場で 走ろう！🏃','#fff');
}
/* ---------- 新しい モード ---------- */
const POSES=[{k:'T',e:'🤸',jp:'Tの字',how:'りょう手を 横に まっすぐ'},{k:'up',e:'🙌',jp:'バンザイ',how:'りょう手を 上に'},{k:'one',e:'🦩',jp:'かたあし',how:'かた足を 上げて 立つ（前でも うしろでも OK）'},
 {k:'plane',e:'✈️',jp:'ひこうき',how:'手を 横に して かた足'},{k:'frog',e:'🐸',jp:'カエル',how:'しゃがんで バンザイ'}];
function poseT(){ const L=M.lm; if(!L||!base) return false; const ls=P(L,11),rs=P(L,12),lw=P(L,15),rw=P(L,16); if(lw.v<.4||rw.v<.4) return false;
  const T=base.torso, sw=Math.abs(ls.x-rs.x); return Math.abs(lw.y-ls.y)<0.35*T&&Math.abs(rw.y-rs.y)<0.35*T&&Math.abs(lw.x-rw.x)>2.4*sw; }
/* かた足立ち：正面を 向いた ままでも わかるように、左右の 足を くらべて 見る。
   ①足首の 高さが ちがう ②ひざの 高さが ちがう ③かた方の 足首が うしろに かくれて 見えない — どれか 1つで OK */
function poseOne(){ const L=M.lm; if(!L||!base) return false; const T=base.torso, a=[P(L,27),P(L,28)], k=[P(L,25),P(L,26)], f=[P(L,31),P(L,32)];
  if((k[0].v<.3&&k[1].v<.3)||M.squat||performance.now()<M.jumpUntil-200) return false;
  const dA=(a[0].v>.2&&a[1].v>.2)?Math.abs(a[0].y-a[1].y)/T:0, dF=(f[0].v>.2&&f[1].v>.2)?Math.abs(f[0].y-f[1].y)/T:0, dK=(k[0].v>.3&&k[1].v>.3)?Math.abs(k[0].y-k[1].y)/T:0;
  const hid=(a[0].v<.2&&a[1].v>.5)||(a[1].v<.2&&a[0].v>.5);
  return dA>0.13||dF>0.15||dK>0.10||hid; }
function poseOK(k){ return k==='T'?poseT():k==='up'?banzai():k==='one'?poseOne():k==='plane'?poseT()&&poseOne():k==='frog'?M.squat&&banzai():moveOK(k); }
function nextPose(){ const pool=(ST.sit?POSES.filter(q=>q.k==='T'||q.k==='up').concat(SITPOSE):POSES).filter(q=>(base&&base.legs)||!['one','plane'].includes(q.k)).filter(q=>!G.pose||q.k!==G.pose.k); G.pose=Object.assign({t0:performance.now()},pick(pool)); G.poseHold=0; }
const FRUITS=['🍎','🍊','🍌','🍇','🍓','🍑','🍉','🍒'];
function hands(){ const L=M.lm; if(!L) return []; return [15,16,19,20].map(i=>P(L,i)).filter(q=>q.v>.3); }
/* ---------- さらに 新しい モード ---------- */
function handUp(i){ const L=M.lm; if(!L||!base) return false; const w=P(L,i), s=P(L,i===15?11:12); return w.v>.35&&w.y<s.y-0.1*base.torso; }
function handDown(i){ const L=M.lm; if(!L||!base) return false; const w=P(L,i), s=P(L,i===15?11:12); return w.v>.2&&w.y>s.y+0.35*base.torso; }
function limbPts(foot){ const L=M.lm; if(!L) return []; return (foot?[27,28,31,32]:[15,16,19,20]).map(i=>P(L,i)).filter(q=>q.v>.3); }
function newTarget(t){ const legs=base&&base.legs, foot=legs&&Math.random()<.4, side=Math.random()<.5?-1:1, T=base.torso, sw=base.sw;
  const x=clamp(base.cx+side*sw*(foot?1.4+Math.random()*.3:1.8+Math.random()*.5),.07,.93);
  const y=foot?clamp(base.hipY+(base.kneeD[0]+base.kneeD[1])/2*(0.8+Math.random()*.5),.2,.92):clamp(base.shY-T*(Math.random()*.8-.15),.08,.85);
  G.tg={x,y,foot,t0:t}; }
/* けいさんランの 問題：どの むずかしさも 1年生で ならう 計算だけ
   やさしい＝答えが 10までの たし算・ひき算／ふつう＝20までで くり上がり・くり下がりなし／むずかしい＝くり上がり・くり下がり、3つの 数、何十の 計算 */
let quizQ='';
function quiz(){ const d=G.diff||ST.diff, r=(a,b)=>a+Math.floor(Math.random()*(b-a+1)); let q,a;
  if(G.subj&&G.subj!=='san'&&(typeof MANABI!=="undefined")){ const Q=MANABI.make(G.subj,d,quizQ); quizQ=Q.q; return Q; }
  const add10=()=>{ const m=r(1,8),n=r(1,9-m); q=m+'＋'+n; a=m+n; }, sub10=()=>{ const m=r(3,10),n=r(1,m-1); q=m+'−'+n; a=m-n; };
  do { const k=r(0,3);
    if(d==='easy') k<2?add10():sub10();
    else if(d==='hard'){ if(k===0){ const m=r(2,9),n=r(11-m,9); q=m+'＋'+n; a=m+n; } else if(k===1){ const m=r(11,18),n=r(m-9,9); q=m+'−'+n; a=m-n; }
      else if(k===2){ const m=r(1,5),n=r(1,4),p=r(1,10-m-n); q=m+'＋'+n+'＋'+p; a=m+n+p; } else { const m=r(1,8),n=r(1,9-m); if(Math.random()<.5){ q=m*10+'＋'+n*10; a=(m+n)*10; } else { q=(m+n)*10+'−'+n*10; a=m*10; } } }
    else if(k===0) add10(); else if(k===1) sub10();
    else { const m=r(1,8),n=r(1,9-m); if(k===2){ q=(10+m)+'＋'+n; a=10+m+n; } else { q=(10+m+n)+'−'+n; a=10+m; } }
  } while(q===quizQ); quizQ=q;
  /* まちがいの 答えは 近い 数（何十の 計算は 10ずつ ちがう 数） */
  const st=d==='hard'&&/0[＋−]/.test(q)&&a%10===0&&!/^10−/.test(q)?10:1, set=new Set([a]); while(set.size<3){ const w=a+r(1,3)*st*(Math.random()<.5?-1:1); if(w>=0&&w<=100) set.add(w); }
  const ans=[...set]; for(let i=2;i>0;i--){ const j=r(0,i); [ans[i],ans[j]]=[ans[j],ans[i]]; } return {q,tx:q+' ＝ ？',ans,ok:ans.indexOf(a)}; }
const REV=[{k:'R',jp:'右！',e:'👉'},{k:'L',jp:'左！',e:'👈'},{k:'J',jp:'ジャンプ！',e:'⬆️'},{k:'S',jp:'しゃがめ！',e:'⬇️'}];
const WU=[{k:'banzai',n:5,e:'🙌',jp:'りょう手を 上に のばして 5びょう',u:'びょう'},{k:'step',n:20,e:'👣',jp:'その場で 足ぶみ 20歩',u:'歩'},{k:'squat',n:5,e:'🏋️',jp:'ゆっくり しゃがんで 立つ 5回',u:'回'},{k:'T',n:5,e:'🤸',jp:'りょう手を 横に のばして 5びょう',u:'びょう'},{k:'side',n:6,e:'↔️',jp:'左と 右に 大きく 動く 6回',u:'回'},{k:'jump',n:5,e:'🦘',jp:'かるく ジャンプ 5回',u:'回'}];
/* だんだん むずかしく：時間が たつほど、れんぞくで 成功するほど 0→1 に 上がる（ミスすると 下がる） */
const RAMPROAD={normal:1,ghost:1,dodge:1,limbo:1,boss:1}, RAMPED={ninja:1,keeper:1,dance:1,normal:1,ghost:1,dodge:1,limbo:1,boss:1,punch:1,flag:1,reverse:1,fruit:1,row:1,target:1};
function ramp(){ if(!G.on) return 0; const tf=clamp((G.dur-G.time)/Math.max(1,G.dur),0,1); return clamp(0.55*tf+0.45*Math.min(1,(G.combo||0)/8),0,1); }
/* コンボ：れんぞくで 成功した 数。5回ごとに ＋1まい。ミスで 0に もどる */
const NOCOMBO={num:1,far:1,dojo:1,climb:1,row:1,balance:1,warmup:1,side:1,practice:1};
function comboStep(){ const s=G.dodge+G.jumpOK+(G.mode==='limbo'?0:G.squatOK)+(TOSS[G.mode]?G.th.hit:G.cnt)+G.poses+G.fruits+(G.perfect||0)+(G.bossDodge||0), f=G.hits+(G.caught||0)+(G.miss||0);
  if(G.cs==null){ G.cs=s; G.cf=f; return; }
  if(f>G.cf) G.combo=0;
  else if(s>G.cs&&!NOCOMBO[G.mode]){ const b=G.combo; G.combo+=s-G.cs; G.comboMax=Math.max(G.comboMax,G.combo); G.comboT=performance.now(); if(Math.floor(G.combo/5)>Math.floor(b/5)){ G.coins++; G.comboCoin++; SE.coin(); } }
  if(G.combo>=10*(G.feverN+1)&&!NOCOMBO[G.mode]&&G.fever<=0){ G.fever=8; G.feverN=Math.floor(G.combo/10); SE.go(); say('フィーバー！！','#fde047'); }
  if(G.combo<10*G.feverN) G.feverN=Math.floor(G.combo/10);
  if(G.fever>0){ const d=G.coins-G.cc; if(d>0){ G.coins+=d; G.feverCoin+=d; } }   /* フィーバー：8びょうの 間、コインが 2ばい */
  G.cc=G.coins; G.cs=s; G.cf=f; }
/* パンチ＆キックの 的：ふつう・動く・2つ 同時・右手／左手 */
function newTargets(t){ const legs=base&&base.legs, r=ramp(), T=base.torso, sw=base.sw, life=3500-1400*r, out=[];
  const mkT=(side,foot,who)=>{ const x=clamp(base.cx+side*sw*(foot?1.4+Math.random()*.3:1.8+Math.random()*.5),.07,.93), y=foot?clamp(base.hipY+(base.kneeD[0]+base.kneeD[1])/2*(0.8+Math.random()*.5),.2,.92):clamp(base.shY-T*(Math.random()*.8-.15),.08,.85);
    return {x,x0:x,y,foot,who,t0:t,life,mv:!foot&&Math.random()<.15+.35*r?(.4+Math.random()*.4)*sw:0,ph:Math.random()*6}; };
  const k=Math.random();
  if(k<.12+.2*r){ out.push(mkT(-1,false,''),mkT(1,false,'')); }
  else if(legs&&k<.5) out.push(mkT(Math.random()<.5?-1:1,true,''));
  else { const side=Math.random()<.5?-1:1; out.push(mkT(side,false,Math.random()<.3?(side>0?'R':'L'):'')); }
  G.tgs=out; }
function modeStep2(dt,I,t){ const m=G.mode; if(!base){ return; } if(PLUS[m]) plusStep(dt,t);
  if(m==='warmup'){ const U=G.wu, q=WU[U.i]; if(q){
      if(q.k==='banzai'){ if(banzai()) U.v+=dt; } else if(q.k==='T'){ if(poseT()) U.v+=dt; } else if(q.k==='step') U.v=M.stepCount-U.s0; else if(q.k==='jump') U.v=(M.jumps||0)-U.j0;
      else if(q.k==='squat'){ if(M.squat&&!G.psq) U.v++; } else if(q.k==='side'){ if(M.lane!==0&&M.lane!==U.ll){ U.v++; U.ll=M.lane; } }
      if(U.v>=q.n){ U.i++; U.v=0; U.s0=M.stepCount; U.j0=M.jumps||0; U.ll=0; G.cnt++; G.coins+=2; SE.go(); say(U.i>=WU.length?'じゅんび かんりょう！':'できた！ つぎへ','#FFE08A'); if(U.i>=WU.length) G.time=Math.min(G.time,2.5); } } }
  if(m==='punch'){ if(!G.tgs||!G.tgs.length){ if(t>=G.tgNext) newTargets(t); }
    else { const L=M.lm; G.tgs.forEach(q=>{ if(q.got) return; if(q.mv) q.x=clamp(q.x0+Math.sin(t/450+q.ph)*q.mv,.05,.95);
        const ids=q.foot?[27,28,31,32]:q.who==='R'?[16,20]:q.who==='L'?[15,19]:[15,16,19,20], pts=L?ids.map(i=>P(L,i)).filter(h=>h.v>.3):[];
        if(pts.some(h=>Math.hypot((h.x-q.x)*1.33,h.y-q.y)<0.085)){ q.got=t; G.hitFx={x:q.x,y:q.y,t}; SE.coin(); } });
      const all=G.tgs.every(q=>q.got), dead=G.tgs.some(q=>!q.got&&t-q.t0>q.life);
      if(all){ const n=G.tgs.length, q=G.tgs[0]; G.cnt+=n; G.coins+=n>1?3:1; say(n>1?'ダブル！ ＋3':q.foot?'ナイス キック！':q.who?'ナイス！ '+(q.who==='R'?'右手':'左手'):'ナイス パンチ！','#FFE08A'); G.tgs=[]; G.tgNext=t+350-150*ramp(); }
      else if(dead){ G.miss=(G.miss||0)+1; G.tgs=[]; G.tgNext=t+300; } } }
  if(m==='climb'){ const need=G.cl, hand=handUp(need?15:16), leg=t-(G.clT||0)>250&&(base.legs?M.leg[need?1:0].up:!handUp(need?16:15));
    if(hand&&leg){ G.clT=t; G.cnt++; G.cl=1-need; SE.step(); if(G.cnt%4===0){ G.coins++; SE.coin(); } } }
  if(m==='rope'){ const R=G.rp; if(!R.next) R.next=t+R.per+600;
    if(t>=R.next+220){ const ok=(M.jumpAt||0)>R.next-480&&(M.jumpAt||0)<=R.next+220;
      if(ok){ G.cnt++; R.combo++; R.best=Math.max(R.best,R.combo); if(G.cnt%2===0) G.coins++; SE.ok(); if(R.combo%5===0) say(R.combo+'回 れんぞく！','#FFE08A'); }
      else { if(R.combo>=2) say('ひっかかった！','#fecaca'); R.combo=0; G.miss=(G.miss||0)+1; SE.hit(); }
      R.k++; R.per=Math.max(1050,1500-R.k*12); R.next+=R.per; } }
  if(m==='row'){ const up=handUp(15)&&handUp(16), dn=handDown(15)&&handDown(16);
    if(up) G.rw='up'; else if(dn&&G.rw==='up'){ G.rw='down'; G.cnt++; G.dist+=3; SE.step(); if(G.cnt%3===0){ G.coins++; SE.coin(); } }
    /* 川の 岩：右か 左から 来る。体を はんたいに かたむけて よける */
    const K=G.rk; if(!K.next) K.next=t+6000;
    if(K.st==='idle'){ if(t>K.next&&G.cnt>=2){ K.side=Math.random()<.5?-1:1; K.st='warn'; K.t0=t; K.len=3200-900*ramp(); SE.tick(); } }
    else if(t>K.t0+K.len){ const bl=M.lane||M.lean||0; if(bl===-K.side){ G.dodge++; G.coins+=2; say('岩を よけた！ ＋2','#FFE08A'); SE.ok(); } else { G.hits++; G.flash=.3; G.dist=Math.max(0,G.dist-6); SE.hit(); say('岩に ぶつかった！','#fecaca'); }
      K.st='idle'; K.next=t+5000+Math.random()*3000; } }
  if(m==='balance'){ const B=G.bal, one=base.legs?poseOne():poseT();
    if(one){ B.hold+=dt; B.grace=0.35; } else if(B.grace>0){ B.grace-=dt; } else { if(B.hold>1) say(B.hold.toFixed(1)+'びょう！ もう一回','#fff'); B.hold=0; B.paid=0; }
    if(B.hold>B.best) B.best=B.hold; const pay=Math.floor(B.hold/3); if(pay>B.paid){ B.paid=pay; G.coins++; SE.coin(); } G.cnt=Math.floor(B.best); }
  if(m==='reverse'){ const V=G.rv; if(!V.until) V.until=t+1500;
    if(V.st==='rest'){ if(t>V.until&&M.lane===0&&!M.squat&&t>M.jumpUntil){ let c; do{ c=pick(REV); }while(V.cmd&&c.k===V.cmd.k); V.cmd=c; V.st='go'; V.lim=3200-1300*ramp(); V.until=t+V.lim; V.j0=M.jumps||0; SE.tick(); } }
    else { const k=V.cmd.k, jmp=(M.jumps||0)>V.j0, opp=k==='R'?M.lane===-1:k==='L'?M.lane===1:k==='J'?M.squat:jmp, lit=k==='R'?M.lane===1:k==='L'?M.lane===-1:k==='J'?jmp:M.squat;
      if(opp){ G.cnt++; G.coins++; SE.go(); say('正かい！','#FFE08A'); V.st='rest'; V.until=t+1000; }
      else if(lit){ G.hits++; G.flash=.3; SE.hit(); say('つられた！ はんたいだよ','#fecaca'); V.st='rest'; V.until=t+1200; }
      else if(t>V.until){ G.miss=(G.miss||0)+1; SE.hit(); say('時間ぎれ！','#fecaca'); V.st='rest'; V.until=t+800; } } }
  if(m==='flag'){ const Fg=G.fl; if(!Fg.until) Fg.until=t+1800;
    if(Fg.st==='rest'){ if(t>Fg.until){ const f=Math.random()<.5?'r':'w', cur=Fg[f], trick=Math.random()<.3, col=f==='r'?'赤':'白';
        if(trick) Fg.cmd=col+' '+(cur?'さげないで':'あげないで'); else { Fg[f]=!cur; Fg.cmd=col+' '+(cur?'さげて':'あげて'); }
        Fg.st='go'; Fg.until=t+2300-800*ramp(); SE.tick(); } }
    else if(t>Fg.until){ const r=handUp(16), w=handUp(15);
      if(r===Fg.r&&w===Fg.w){ G.cnt++; G.coins++; SE.go(); say('正かい！','#FFE08A'); } else { G.hits++; G.flash=.3; SE.hit(); say('ざんねん！','#fecaca'); Fg.r=r; Fg.w=w; }
      Fg.st='rest'; Fg.until=t+700; } }
  if(M.squat&&!G.psq) G.sqN=(G.sqN||0)+1;
  if(M.lane!==G.pl){ if(G.pl!=null) G.laneN=(G.laneN||0)+1; G.pl=M.lane; }
  G.pj=M.jumps||0; G.psq=M.squat;
}
function modeStep(dt,I){ const t=performance.now(); modeStep2(dt,I,t);
  if(G.mode==='boss'&&!G.bossWin){ const A=G.ba; if(!A.next) A.next=t+5000;
    if(A.st==='idle'){ if(t>A.next){ A.k=pick(['fire','stomp','beam']); A.lane=Math.round(G.px); A.st='warn'; A.t0=t; A.len=1900-500*ramp(); A.ok=false; SE.tick(); } }
    else if(A.st==='warn'){ if(t>A.t0+A.len){ A.st='hit'; A.t1=t; A.ok=false; } }
    else { const lane=Math.round(G.px); if(A.k==='stomp'&&I.jump) A.ok=true; if(A.k==='beam'&&I.squat) A.ok=true; if(A.k==='fire') A.ok=lane!==A.lane;
      if(t>A.t1+450){ if(A.ok){ G.bossDodge++; G.coins++; say('かわした！ ＋1','#FFE08A'); SE.ok(); bossDmg(); }
        else if(G.inv<=0){ G.hits++; G.inv=1; G.flash=.35; G.speed*=.4; SE.hit(); say(A.k==='fire'?'ほのおに 当たった！':A.k==='stomp'?'ジャンプで かわそう！':'しゃがんで かわそう！','#fecaca'); }
        A.st='idle'; A.next=t+4500+Math.random()*3000-1500*ramp(); } } }
  if(G.mode==='pose'){ if(!G.pose) nextPose();
    if(poseOK(G.pose.k)){ G.poseHold+=dt; if(G.poseHold>=2){ G.poses++; G.coins+=2; SE.go(); say(G.pose.e+' できた！ ＋2','#FFE08A'); nextPose(); } } else G.poseHold=Math.max(0,G.poseHold-dt*2);
    if(G.pose&&t-G.pose.t0>15000){ say('つぎの ポーズ！','#fff'); nextPose(); } }
  if(G.mode==='fruit'){ G.frNext-=dt; if(G.frNext<=0&&G.fr.length<4){ const star=Math.random()<.12; G.fr.push({x:ST.sit&&base?clamp(base.cx+(Math.random()-.5)*base.sw*3.8,.08,.92):.12+Math.random()*.76,y:ST.sit&&base?clamp(base.shY+base.torso*(Math.random()*1.4-1.1),.08,.9):.08+Math.random()*.45,e:star?'⭐':G.ev&&EVS[G.ev].it?'@'+pick(EVS[G.ev].it):pick(FRUITS),pts:star?3:1,t0:t}); G.frNext=(.7+Math.random()*.5)*(1-.4*ramp()); }
    const H=hands(); G.fr.forEach(f=>{ if(f.got) return; if(H.some(h=>Math.hypot((h.x-f.x)*1.33,h.y-f.y)<0.075)){ f.got=t; G.fruits++; G.coins+=f.pts; SE.coin(); } });
    G.fr=G.fr.filter(f=>f.got?t-f.got<400:t-f.t0<3800); }
  if(G.mode==='side'){ if(M.lane!==G.prevLane){ G.side++; G.prevLane=M.lane; SE.step(); if(G.side%5===0) G.coins++; } }
  if(G.mode==='daruma') darumaStep(t);
}
/* まん中の 大きな わく（カメラの すがた） */
function stageBox(W,H){ const h=H*.8, w=Math.min(W*.7,h*4/3); return {x:(W-w)/2,y:H*.14,w,h:w*3/4}; }
function bonesIn(g,lm,B,col){ if(!lm) return; g.lineWidth=Math.max(4,B.w/90); g.strokeStyle=col; g.lineCap='round';
  BONES.forEach(([a,b])=>{ const p=P(lm,a),q=P(lm,b); if(p.v<.4||q.v<.4) return; g.beginPath(); g.moveTo(B.x+p.x*B.w,B.y+p.y*B.h); g.lineTo(B.x+q.x*B.w,B.y+q.y*B.h); g.stroke(); }); }
function drawStatic(g,W,H){ const B=stageBox(W,H), t=performance.now(), L3=D3?window.R3D.stage():'';
  g.fillStyle='rgba(15,23,42,.55)'; rr(g,B.x-8,B.y-8,B.w+16,B.h+16,24); g.fill();
  if(L3==='back'){ g.save(); if(G.mode==='climb'){ rr(g,B.x,B.y,B.w,B.h,18); g.clip(); } window.R3D.stageDraw(g,B); g.restore(); }
  if(performance.now()-cutAt<1500){ g.save(); g.translate(B.x+B.w,B.y); g.scale(-1,1); g.globalAlpha=.95; g.drawImage(CUT,0,0,CUT.width,CUT.height,0,0,B.w,B.h); g.restore(); g.globalAlpha=1; }
  if(G.mode!=='nawa') bonesIn(g,M.lm,B,'rgba(74,222,128,.8)');
  const front=()=>{ if(L3!=='front') return; g.save(); if(G.mode==='row'){ rr(g,B.x,B.y,B.w,B.h,18); g.clip(); } window.R3D.stageDraw(g,B); g.restore(); }; if(G.mode!=='pose'&&G.mode!=='punch') front(); try{ drawStatic2(g,W,H,B,t,L3); }catch(e){}
  if(G.mode==='punch'&&L3){ front(); (G.tgs||[]).forEach(q=>{ if(q.who&&!q.got) bigText(g,q.who==='R'?'右手':'左手',B.x+q.x*B.w,B.y+(q.y+.135)*B.h,B.h*.055,'#fff',q.who==='R'?'rgba(194,65,12,.95)':'rgba(21,128,61,.95)'); }); }
  if(G.mode==='side'&&base){ const T=Math.max(.06,base.sw*.55); [-1,0,1].forEach(k=>{ const x=B.x+(base.cx+k*T)*B.w; g.strokeStyle=k?'#fde047':'#fff'; g.lineWidth=k?8:5; g.setLineDash(k?[]:[14,10]); g.beginPath(); g.moveTo(x,B.y+B.h*.55); g.lineTo(x,B.y+B.h); g.stroke(); }); g.setLineDash([]);
    g.font=`bold ${H*.16}px Fredoka, sans-serif`; g.textAlign='center'; g.fillStyle='#fff'; g.strokeStyle='#085041'; g.lineWidth=H*.012; g.strokeText(G.side,W/2,B.y+H*.16); g.fillText(G.side,W/2,B.y+H*.16); }
  if(G.mode==='fruit'){ if(!L3) G.fr.forEach(f=>{ const x=B.x+f.x*B.w, y=B.y+f.y*B.h, age=(t-f.t0)/3800, sz=B.h*.11*(f.got?1+(t-f.got)/200:1);
      g.globalAlpha=f.got?Math.max(0,1-(t-f.got)/400):age>.8?(1-age)*5:1; emo(g,f.e,x,y+sz*.35,sz); }); g.globalAlpha=1;
    G.fr.forEach(f=>{ if(!f.got) return; const a=(t-f.got)/400; g.globalAlpha=Math.max(0,1-a*a); bigText(g,'＋'+f.pts,B.x+f.x*B.w,B.y+(f.y-.04-a*.07)*B.h,B.h*(f.pts>1?.11:.075),f.pts>1?'#fde047':'#fff'); }); g.globalAlpha=1;
    hands().forEach(h=>{ g.fillStyle='rgba(253,224,71,.55)'; g.beginPath(); g.arc(B.x+h.x*B.w,B.y+h.y*B.h,B.h*.035,0,7); g.fill(); }); }
  if(G.mode==='pose'&&G.pose){ const q=G.pose, cx=B.x+B.w*.14, cy=B.y+B.h*.2, r=B.h*.14;
    g.fillStyle='rgba(255,255,255,.92)'; rr(g,B.x+10,B.y+10,B.w*.56,B.h*.42,18); g.fill();
    if(!L3){ g.font=`${r*1.2}px serif`; g.textAlign='center'; g.fillStyle='#000'; g.fillText(q.e,cx,cy+r*.4); }
    g.strokeStyle='#e5e7eb'; g.lineWidth=10; g.beginPath(); g.arc(cx,cy,r*1.05,0,7); g.stroke(); g.strokeStyle='#22c55e'; g.beginPath(); g.arc(cx,cy,r*1.05,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,G.poseHold/2)); g.stroke();
    g.font=`bold ${B.h*.06}px "Kaisei Decol", serif`; g.textAlign='left'; g.fillStyle='#085041'; g.fillText(q.jp,B.x+B.w*.27,B.y+B.h*.17);
    g.font=`${B.h*.04}px "Klee One", sans-serif`; g.fillStyle='#374151'; { const w=q.how.split('（'); g.fillText(w[0],B.x+B.w*.27,B.y+B.h*.24,B.w*.28); if(w[1]) g.fillText('（'+w[1],B.x+B.w*.27,B.y+B.h*.3,B.w*.28); }
    g.fillText(poseOK(q.k)?'いいね！ そのまま…':'まねしてみよう',B.x+B.w*.27,B.y+B.h*.37); front(); }
}
function bigText(g,tx,x,y,size,fill,stroke){ tx=sitT(tx); g.font=`bold ${size}px "Kaisei Decol", "Klee One", serif`; g.textAlign='center'; g.lineWidth=size*.16; g.strokeStyle=stroke||'rgba(8,80,65,.95)'; g.strokeText(tx,x,y); g.fillStyle=fill||'#fff'; g.fillText(tx,x,y); }
function panel(g,B,lines,col){ if(ST.sit) lines=lines.map(q=>[sitT(q[0]),q[1]]); const w=B.w*.74, h=B.h*(0.06+0.085*lines.length), px=B.x+(B.w-w)/2, py=B.y+10; g.fillStyle=col||'rgba(255,255,255,.9)'; rr(g,px,py,w,h,18); g.fill();
  lines.forEach((ln,i)=>{ let fs=B.h*(i?0.05:0.075); g.font=`${i?'':'bold '}${fs}px "Kaisei Decol", "Klee One", serif`; const tw=g.measureText(ln[0]).width; if(tw>w*.94){ fs*=w*.94/tw; g.font=`${i?'':'bold '}${fs}px "Kaisei Decol", "Klee One", serif`; }
    g.textAlign='center'; g.fillStyle=ln[1]||'#085041'; g.fillText(ln[0],B.x+B.w/2,py+B.h*(0.085+0.085*i)); }); }
function drawStatic2(g,W,H,B,t,L3){ const m=G.mode, sx=x=>B.x+x*B.w, sy=y=>B.y+y*B.h, on=G.cd<=0; if(PLUS[m]) return plusDraw(g,B,t,L3);
  if(m==='warmup'&&on){ const U=G.wu, q=WU[U.i]; if(q){ panel(g,B,[[(L3?'':q.e+' ')+q.jp],[(q.u==='びょう'?U.v.toFixed(1):Math.floor(U.v))+' / '+q.n+q.u+'　（'+(U.i+1)+' / '+WU.length+'）','#b45309']]);
      const a=clamp(U.v/q.n,0,1), bw=B.w*.6, bx=B.x+B.w*.2, by=B.y+B.h*.3; g.fillStyle='rgba(255,255,255,.35)'; rr(g,bx,by,bw,14,7); g.fill(); if(a>0.02){ g.fillStyle='#fde047'; rr(g,bx,by,bw*a,14,7); g.fill(); } }
    else panel(g,B,[['🎉 じゅんび かんりょう！']]); }
  if(m==='punch'){ (G.tgs||[]).forEach(q=>{ const a=(t-q.t0)/q.life, r=B.h*.085*(1+.08*Math.sin(t/120)); g.globalAlpha=q.got?.25:a>.8?Math.max(0,(1-a)*5):1;
      if(L3){ g.globalAlpha=1; return; }
      g.fillStyle=q.foot?'rgba(147,197,253,.95)':q.who==='R'?'rgba(249,115,22,.95)':q.who==='L'?'rgba(34,197,94,.95)':'rgba(239,68,68,.9)'; g.beginPath(); g.arc(sx(q.x),sy(q.y),r,0,7); g.fill(); g.strokeStyle='#fff'; g.lineWidth=5; g.stroke();
      g.textAlign='center'; if(q.who){ g.fillStyle='#fff'; g.font=`bold ${r*.8}px "Klee One", sans-serif`; g.fillText(q.who==='R'?'右手':'左手',sx(q.x),sy(q.y)+r*.3); } else { emo(g,q.foot?'🦶':'✊',sx(q.x),sy(q.y)+r*.4,r*1.1); } g.globalAlpha=1; });
    if(!L3&&G.hitFx&&t-G.hitFx.t<350){ const a=(t-G.hitFx.t)/350; g.globalAlpha=1-a; emo(g,'💥',sx(G.hitFx.x),sy(G.hitFx.y)+B.h*.04,B.h*(.12+.1*a)); g.globalAlpha=1; }
    if(on) panel(g,B,[['✊ 赤は 手　🦶 青は 足　「右手」「左手」は その手で'],[G.cnt+'こ タッチ','#b45309']]); }
  if(m==='climb'&&on){ const need=G.cl; panel(g,B,[[need?'左手 と 右ひざ ⬆':'右手 と 左ひざ ⬆'],['🧗 '+(G.cnt*0.5).toFixed(1)+'m のぼった','#b45309']]);
    const bx=B.x+B.w-34, top=B.y+20, hh=B.h-40, pos=(G.cnt%40)/40; g.fillStyle='rgba(255,255,255,.25)'; rr(g,bx,top,18,hh,9); g.fill(); emo(g,'@tw_flag',bx+9,top+10,B.h*.07); emo(g,'@'+(EQ().chara||'chara_kid'),bx+9,top+hh*(1-pos),B.h*.075); }
  if(m==='rope'&&on){ const R=G.rp, ph=R.next?clamp(1-(R.next-t)/R.per,0,1.2):0, cx=B.x+B.w/2, footY=base?sy(Math.min(.97,base.legs?Math.max(base.ankY[0],base.ankY[1])+.03:.95)):B.y+B.h*.95;
    const ang=ph*Math.PI*2, ry=B.h*.4, handY=footY-ry, yy=handY+Math.cos(ang)*ry, front=Math.sin(ang)<0;
    if(!L3){ g.strokeStyle=front?'#fde047':'rgba(253,224,71,.45)'; g.lineWidth=front?9:5; g.lineCap='round'; g.beginPath(); g.moveTo(cx-B.w*.3,handY); g.quadraticCurveTo(cx,2*yy-handY,cx+B.w*.3,handY); g.stroke(); }
    const near=R.next-t; panel(g,B,[[near<350&&near>-200?'いま ジャンプ！':'なわを よく 見て…',near<350&&near>-200?'#dc2626':'#085041'],['🪢 '+G.cnt+'回　れんぞく '+R.combo+'回','#b45309']]); }
  if(m==='row'&&on){ const K=G.rk, warn=K.st==='warn', bl=M.lane||M.lean||0;
    if(warn) panel(g,B,[['🪨 '+(K.side>0?'右':'左')+'に 岩！ 体を '+(K.side>0?'左':'右')+'に かたむけよう','#dc2626'],[bl===-K.side?'その ちょうし！ そのまま…':(K.side>0?'⬅ 左へ':'右へ ➡'),'#b45309']]);
    else panel(g,B,[[G.rw==='up'?'下まで おろす ⬇':'りょう手を 上に ⬆'],['🚣 '+G.cnt+'回 こいだ（'+Math.floor(G.dist)+'m）','#b45309']]);
    const wy=B.y+B.h-30, cx=B.x+B.w/2; if(!L3){ g.fillStyle='rgba(56,189,248,.5)'; rr(g,B.x+8,wy,B.w-16,24,12); g.fill(); emo(g,'@gm_boat',cx+bl*B.w*.28,wy+12+Math.sin(t/300)*3,B.h*.11); }
    if(warn&&!L3){ const a=clamp((t-K.t0)/K.len,0,1), ry=B.y+B.h*.35+(wy+8-(B.y+B.h*.35))*a; const rs=B.h*(.06+.05*a); emo(g,'🪨',cx+K.side*B.w*.14,ry,rs); emo(g,'🪨',cx,ry,rs); } }
  if(m==='balance'&&on){ const Bl=G.bal; panel(g,B,[[base.legs?'🦩 かた足で 立とう':'🤸 りょう手を 横に（Tの字）'],['いま '+Bl.hold.toFixed(1)+'びょう　さいこう '+Bl.best.toFixed(1)+'びょう','#b45309']]);
    if(Bl.hold>0) bigText(g,Bl.hold.toFixed(1),B.x+B.w/2,B.y+B.h*.55,B.h*.2,'#fde047'); }
  if(m==='reverse'&&on){ const V=G.rv; if(V.st==='go'&&V.cmd){ panel(g,B,[['はんたいに うごこう！','#7c3aed']]); bigText(g,(L3?'':V.cmd.e+' ')+V.cmd.jp,B.x+B.w/2,B.y+B.h*(L3?.55:.42),B.h*(L3?.14:.17),'#fff','rgba(124,58,237,.95)'); if(L3){ g.save(); g.translate(0,B.h*.12); }
      const a=clamp((V.until-t)/(V.lim||3200),0,1); g.fillStyle='rgba(255,255,255,.3)'; rr(g,B.x+B.w*.2,B.y+B.h*.47,B.w*.6,12,6); g.fill(); g.fillStyle='#fde047'; rr(g,B.x+B.w*.2,B.y+B.h*.47,B.w*.6*a,12,6); g.fill(); if(L3) g.restore(); }
    else panel(g,B,[['まん中に 立って まとう'],['🚦 '+G.cnt+'回 正かい','#b45309']]); }
  if(m==='flag'){ const L=M.lm; if(L&&!L3){ [[16,'@gm_flagr'],[15,'@gm_flagw']].forEach(q=>{ const w=P(L,q[0]); if(w.v>.3) emo(g,q[1],sx(w.x),sy(w.y),B.h*.16); }); }
    if(on){ const Fg=G.fl; if(Fg.st==='go'){ const red=Fg.cmd[0]==='赤'; bigText(g,Fg.cmd,B.x+B.w/2,B.y+B.h*.2,B.h*.15,'#fff',red?'rgba(220,38,38,.95)':'rgba(30,41,59,.95)'); }
      else panel(g,B,[['🚩 赤＝右手　🏳️ 白＝左手'],['🎌 '+G.cnt+'回 正かい','#b45309']]); } }
  if(m==='practice'){ const I=input(), T=[['👣','走る',cadence()>0.4,(M.stepCount-G.stepStart)+'歩'],['◀','左',I.lane<0,''],['▶','右',I.lane>0,''],['⤴','ジャンプ',I.jump,(M.jumps||0)-G.pj0+'回'],['⤵','しゃがむ',I.squat,''],['🙌','バンザイ',banzai(),'']];
    const w=B.w/6-8; T.forEach((q,i)=>{ const px=B.x+4+i*(w+8), py=B.y+8; g.fillStyle=q[2]?'#22c55e':'rgba(255,255,255,.9)'; rr(g,px,py,w,B.h*.2,14); g.fill();
      g.textAlign='center'; g.fillStyle=q[2]?'#fff':'#085041'; g.font=`bold ${B.h*.07}px sans-serif`; g.fillText(q[0],px+w/2,py+B.h*.08); g.font=`${B.h*.038}px "Klee One", sans-serif`; g.fillText(q[1],px+w/2,py+B.h*.135); if(q[3]){ g.font=`${B.h*.034}px sans-serif`; g.fillText(q[3],px+w/2,py+B.h*.18); } });
    if(base){ const T2=base.torso, hy=sy(base.hipY+(base.kneeD[0]+base.kneeD[1])/2-LIFT_UP*T2); if(base.legs){ g.setLineDash([10,8]); g.strokeStyle='#fde047'; g.lineWidth=3; g.beginPath(); g.moveTo(B.x,hy); g.lineTo(B.x+B.w,hy); g.stroke(); g.setLineDash([]); g.font=`${B.h*.035}px sans-serif`; g.textAlign='left'; g.fillStyle='#fde047'; g.fillText('ひざを ここまで 上げると 1歩',B.x+8,hy-6); }
      [-0.7,0.7].forEach(k=>{ const lx=sx(base.cx+k*base.sw); g.setLineDash([6,8]); g.strokeStyle='rgba(255,255,255,.7)'; g.lineWidth=2; g.beginPath(); g.moveTo(lx,B.y+B.h*.25); g.lineTo(lx,B.y+B.h); g.stroke(); g.setLineDash([]); });
      g.font=`${B.h*.035}px sans-serif`; g.textAlign='center'; g.fillStyle='#fff'; g.fillText('この 線を こえると 左・右',sx(base.cx),B.y+B.h*.3); } }
}
/* 🎎 だるまさん：「だ・る・ま・さ・ん・が…こ・ろ・ん・だ」を 1文字ずつ 出す。beat＝1文字の 長さ(ms)、vr＝回ごとの はやさの ちがい。
   さいごの「だ」から grace の 間は 数えない。その あとも 足ぶみが need歩 つづいた ときだけ「うごいた」。体の ゆれ・左右の ずれは 見のがす。back＝もどる きょり(m) */
const DAR={easy:{beat:680,vr:.06,grace:1800,need:4,back:3},normal:{beat:560,vr:.14,grace:1500,need:3,back:5},hard:{beat:420,vr:.28,grace:1000,need:2,back:10}};
const DCH=[...'だるまさんがころんだ'], DAT=[0,1,2,3,4,5,6.8,7.8,8.8,9.8], DTONE=[440,440,440,392,440,440,523,523,587,659];   /* 「が」の あとは ひと呼吸 */
function darumaStep(t){ const D=G.dar, K=DAR[G.diff]||DAR.normal, steps=()=>M.stepCount+2*(M.jumps||0), go=()=>{ D.st='go'; D.since=t+350; D.beat=K.beat*(1+(Math.random()*2-1)*K.vr); D.n=0; D.until=D.since+DAT[9]*D.beat; };
  if(!D.until) go();
  if(D.st==='go'){ while(D.n<9&&t>=D.since+DAT[D.n]*D.beat){ beep([[DTONE[D.n],.1,'triangle']],.09); D.n++; D.nt=t; }
    if(t>=D.until){ D.st='stop'; D.n=10; D.nt=t; D.since=t; D.s0=null; D.sh=0; D.ng=0; D.until=t+K.grace+1600+Math.random()*500; beep([[DTONE[9],.22,'triangle']],.12); } return; }
  if(t-D.since<K.grace) return;
  if(D.ng){ if(t>D.until) go(); return; }   /* 見つかっても、止まる 時間は みんなと 同じ（走りつづけた ほうが とくに ならない ように） */
  if(D.s0==null) D.s0=steps(); const n=steps()-D.s0;
  if(n>=K.need){ G.caught++; G.dist=Math.max(0,G.dist-K.back); G.flash=.25; say('うごいた！ '+K.back+'m もどる','#fecaca'); SE.hit(); D.ng=1; D.until=Math.max(D.until,t+900); }
  else if(t>D.until){ D.ok=(D.ok||0)+1; G.coins++; say('ピタッ！ ＋1','#FFE08A'); SE.ok(); go(); }
  else if(n>D.sh){ D.sh=n; if(n>=K.need-1) say('ゆれてるよ… 足を 止めて！','#fde68a'); } }
/* 10文字の ますに 1つずつ 入って いく。「ころんだ」は 黄色→赤で、止まる ときが 先に 見える */
function drawDaruma(g,W,H){ const D=G.dar, t=performance.now(), K=DAR[G.diff]||DAR.normal, stop=D.st==='stop', wait=stop&&t-D.since<K.grace, near=!stop&&D.n>6, lf=stop?clamp((D.until-t)/(D.until-D.since),0,1):0;
  const tx=stop?D.ng?'見つかった！':wait?'ゆっくり 止まろう':'そのまま… ピタッ！':near?'そろそろ 止まるよ':'今の うちに 走ろう！';
  const tall=W<H, pw=Math.min(W*(tall?.94:.56),H*.88), px=(W-pw)/2, pad=pw*.025, gp=pw*.008, cw=(pw-pad*2-gp*9)/10, ch=cw*1.12, sb=cw*.66, ph=pad*2+ch+sb, py=H*(tall?.2:.155);
  g.fillStyle=stop?'rgba(220,38,38,.92)':near?'rgba(250,204,21,.95)':'rgba(255,255,255,.9)'; rr(g,px,py,pw,ph,18); g.fill(); g.textAlign='center';
  for(let i=0;i<10;i++){ const on=i<D.n, x=px+pad+i*(cw+gp), y=py+pad, kb=i>5, pop=on&&i===D.n-1?Math.max(0,1-(t-D.nt)/260):0, s=1+pop*.35;
    g.fillStyle=on?kb?(i===9?'#b91c1c':'#f97316'):'#0f766e':stop?'rgba(255,255,255,.3)':kb?'rgba(249,115,22,.22)':'rgba(15,118,110,.14)'; const w2=cw*s, h2=ch*s; rr(g,x+cw/2-w2/2,y+ch/2-h2/2,w2,h2,cw*.2); g.fill();
    g.font=`bold ${cw*.7*s}px "Kaisei Decol", serif`; g.fillStyle=on?'#fff':kb?'rgba(154,52,18,.5)':'rgba(8,80,65,.35)'; g.fillText(DCH[i],x+cw/2,y+ch/2+cw*.25*s); }
  const ty=py+pad+ch+sb*.82; g.font=`bold ${cw*.5}px "Klee One", sans-serif`; g.fillStyle=stop?'#fff':near?'#7c2d12':'#085041'; g.fillText(tx,px+pw/2,ty,pw*.9);
  if(stop&&!D.ng){ const bh=pad*.5, by=py+ph-bh*1.2, bw=pw-pad*2; g.fillStyle='rgba(255,255,255,.35)'; rr(g,px+pad,by,bw,bh,bh/2); g.fill(); g.fillStyle='#fff'; rr(g,px+pad,by,Math.max(bh,bw*lf),bh,bh/2); g.fill(); } }
function bossDmg(){ if(G.mode!=='boss'||G.bossWin) return; G.bossHp=Math.max(0,G.bossHp-(G.fever>0?2:1)); G.bossHit=0.4;
  if(!G.bossHp){ G.bossWin=true; say('ボスを たおした！ ⚔️','#FFE08A'); SE.go(); } }
function banzai(){ const L=M.lm; if(!L) return false; const n=L[0], a=L[15], b=L[16]; if(!n||!a||!b||a.visibility<.4||b.visibility<.4) return false; return a.y<n.y-0.03&&b.y<n.y-0.03; }
/* 🎵 リズム：1歩ごとに 拍との ずれを みる */
function onStepRhythm(t){ if(!G.on||G.mode!=='rhythm'||G.cd>0||!G.beat0) return; const P=1000/BEAT_RATE, ph=((t-G.beat0)%P+P)%P, off=Math.min(ph,P-ph);
  if(off<=110){ G.perfect++; G.rhy={t,txt:'Perfect!',c:'#fde047'}; } else if(off<=200){ G.good++; G.rhy={t,txt:'Good',c:'#bbf7d0'}; } }
/* ---------- かく ---------- */
function proj(rel,W,H){ if(D3) return window.R3D.proj(rel,W,H); const hy=H*.36, F=5.5, p=F/(Math.max(rel,-1.5)+F); return {p,y:hy+(H-hy)*p*0.98}; }
function laneX(l,p,W){ if(D3) return window.R3D.laneX(l,p,W); return W/2+l*W*0.24*p; }
function draw(){ const cv=$('cv'), LQ=ST.lite?.6:1, W=cv.width=Math.round(cv.clientWidth*LQ), H=cv.height=Math.round(cv.clientHeight*LQ), g=cv.getContext('2d'); const hy=H*.36;
  const T=Object.assign({},THEME(),G.uraK?{night:{sky:['#070b2e','#3d3a8f'],stars:true,cloud:null},rain:{sky:['#4b5b72','#a7b4c4'],cloud:'#8d99a8'},gyaku:{sky:['#5b1a6e','#ff8f6b']}}[G.uraK]:{}), D=G.dist||0, R3=window.R3D; D3=!!(R3&&R3.ready&&!R3.off); if(D3){ try{ R3.game(); }catch(e){ R3.fail(e); D3=false; } }
  if(D3){ const q=R3.me||{x:.5,y:.6}, f=proj(PR,W,H); G.me={x:q.x*W,y:q.y*H}; G.foot={x:laneX(G.px,f.p,W),y:f.y}; }
  else {
  /* 空 */
  const sky=g.createLinearGradient(0,0,0,hy); sky.addColorStop(0,T.sky[0]); sky.addColorStop(1,T.sky[1]); g.fillStyle=sky; g.fillRect(0,0,W,hy);
  if(T.stars){ g.fillStyle='#fff'; for(let i=0;i<60;i++){ const sx=(i*137.5%1)*W||((i*97)%W), x=(i*211)%W, y=(i*53)%Math.floor(hy*.95); g.globalAlpha=.4+.6*Math.abs(Math.sin(i+performance.now()/700)); g.fillRect(x,y,2,2); } g.globalAlpha=1; }
  if(T.city){ g.fillStyle=T.hill; for(let i=0;i<14;i++){ const bw=W/14, bh=H*(.06+((i*37)%7)/60); g.fillRect(i*bw,hy-bh,bw-3,bh); g.fillStyle='#fde047'; for(let k=0;k<3;k++) g.fillRect(i*bw+6+k*12,hy-bh+8,5,5); g.fillStyle=T.hill; } }
  else if(T.sea){ g.fillStyle=T.sea; g.fillRect(0,hy-H*.05,W,H*.05); g.fillStyle='rgba(255,255,255,.6)'; for(let i=0;i<10;i++){ const x=((i*W/10+D*8)%W); g.fillRect(x,hy-H*.03,W/20,2); } }
  else if(T.hill){ g.fillStyle=T.hill; g.beginPath(); g.moveTo(0,hy); for(let i=0;i<=8;i++){ g.lineTo(i*W/8,hy-(i%2?H*.07:H*.03)); } g.lineTo(W,hy); g.fill(); }
  if(T.cloud){ g.fillStyle=T.cloud; [[.2,.1],[.55,.06],[.8,.14]].forEach(([x,y],i)=>{ const ox=((x*W-D*0.6*(i+1))%(W+200)+W+200)%(W+200)-100; g.beginPath(); g.ellipse(ox,y*H,50,18,0,0,7); g.ellipse(ox+30,y*H-10,36,16,0,0,7); g.fill(); }); }
  if(EQ().course==='course_space'){ g.font=`${H*.12}px serif`; g.textAlign='center'; g.fillStyle='#000'; g.fillText('🪐',W*.82,hy*.55); g.font=`${H*.07}px serif`; g.fillText('🌍',W*.38,hy*.35); }
  /* 地面と 道 */
  g.fillStyle=T.ground; g.fillRect(0,hy,W,H-hy);
  if(T.starGround){ g.fillStyle='rgba(255,255,255,.7)'; for(let i=0;i<80;i++){ const x=(i*173)%W, y=hy+((i*61+D*20*(1+i%3))%(H-hy)); g.fillRect(x,y,2,2); } }
  const far=proj(VIEW,W,H);
  g.fillStyle=T.road; g.beginPath(); g.moveTo(laneX(-1.6,far.p,W),far.y); g.lineTo(laneX(1.6,far.p,W),far.y); g.lineTo(laneX(1.6,1.25,W),H); g.lineTo(laneX(-1.6,1.25,W),H); g.fill();
  /* しまもよう（すすんでいる 感じ） */
  for(let z=Math.floor((G.dist||0)/4)*4; z<(G.dist||0)+VIEW; z+=4){ const a=proj(z-(G.dist||0),W,H), b=proj(z+2-(G.dist||0),W,H); if(a.p>1.3) continue;
    g.fillStyle='rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(laneX(-1.6,a.p,W),a.y); g.lineTo(laneX(1.6,a.p,W),a.y); g.lineTo(laneX(1.6,b.p,W),b.y); g.lineTo(laneX(-1.6,b.p,W),b.y); g.fill(); }
  g.strokeStyle=T.line; g.lineWidth=3; [-0.5,0.5].forEach(l=>{ for(let z=Math.floor((G.dist||0)/3)*3; z<(G.dist||0)+VIEW; z+=3){ const a=proj(z-(G.dist||0),W,H), b=proj(z+1.4-(G.dist||0),W,H); if(a.p>1.3) continue; g.lineWidth=Math.max(1,5*a.p); g.beginPath(); g.moveTo(laneX(l,a.p,W),a.y); g.lineTo(laneX(l,b.p,W),b.y); g.stroke(); } });
  /* もの（遠い じゅんに） */
  const items=[]; (G.objs||[]).forEach(o=>{ if(!o.got) items.push(o); }); if(!ST.lite) (G.deco||[]).forEach(o=>items.push(Object.assign({t:'deco'},o)));
  items.sort((a,b)=>b.z-a.z);
  let playerDrawn=false;
  items.forEach(o=>{ const rel=o.z-G.dist; if(rel>VIEW) return; if(o.t!=='deco'&&rel<PR-0.6) return; if(!playerDrawn&&rel<PR){ if(!HID(G.mode)&&!(G.mode==='far'&&G.dist>.5)) drawMe(g,W,H); playerDrawn=true; } drawObj(g,o,rel,W,H); });
  if(!playerDrawn&&!HID(G.mode)&&!(G.mode==='far'&&G.dist>.5)) drawMe(g,W,H);
  if(G.mode==='ghost'&&G.on){ const gd=G.ghostM*Math.max(0,ST.dur-G.time)/ST.dur, rel=gd-G.dist+PR; if(rel>-1&&rel<VIEW){ const q=proj(rel,W,H), s2=W*0.11*q.p;
      g.globalAlpha=.6; emo(g,'@chara_ghost',laneX(0.5,q.p,W),q.y-s2*.2,s2*1.1); g.globalAlpha=1; } }
  }
  if(G.mode==='boss'){ const bx=W/2, by=H*.2, bs=H*.16; g.save(); if(G.bossHit>0){ g.translate((Math.random()-.5)*14,0); G.bossHit-=.016; }
    g.font=`${bs}px serif`; g.textAlign='center'; g.fillStyle='#000'; if(!D3) emo(g,G.bossWin?'💥':'@'+G.boss[0],bx,by+bs*.35,bs); g.restore();
    g.fillStyle='rgba(0,0,0,.45)'; rr(g,bx-W*.15,by+bs*.5,W*.3,H*.03,H*.015); g.fill(); g.fillStyle='#ef4444'; rr(g,bx-W*.15,by+bs*.5,W*.3*G.bossHp/G.bossHp0,H*.03,H*.015); g.fill(); }
  if(G.mode==='boss'&&G.on&&G.ba&&G.ba.st!=='idle'&&!G.bossWin){ const A=G.ba, tt=performance.now(), w=A.st==='warn', a=w?clamp((tt-A.t0)/A.len,0,1):1, pp=proj(PR,W,H);
    if(D3){} else if(A.k==='fire'){ const fr=proj(VIEW*.5,W,H); g.fillStyle=`rgba(239,68,68,${w?.18+.25*a:.6})`; g.beginPath(); g.moveTo(laneX(A.lane-.5,fr.p,W),fr.y); g.lineTo(laneX(A.lane+.5,fr.p,W),fr.y); g.lineTo(laneX(A.lane+.5,1.25,W),H); g.lineTo(laneX(A.lane-.5,1.25,W),H); g.fill();
      g.font=`${H*.08}px serif`; g.textAlign='center'; g.fillStyle='#000'; g.fillText('🔥',laneX(A.lane,pp.p,W),w?H*.28+(pp.y-H*.28)*a:pp.y); }
    else { const q=proj(w?VIEW*.6*(1-a)+PR:PR,W,H), s2=W*.11*q.p, yy=A.k==='stomp'?q.y:q.y-s2*1.15; g.strokeStyle=A.k==='stomp'?'#f59e0b':'#a855f7'; g.lineWidth=Math.max(4,s2*.2); g.lineCap='round'; g.beginPath(); g.moveTo(laneX(-1.6,q.p,W),yy); g.lineTo(laneX(1.6,q.p,W),yy); g.stroke(); }
    bigText(g,A.k==='fire'?'🔥 横に よけろ！':A.k==='stomp'?'⤴ ジャンプで かわせ！':'⤵ しゃがんで かわせ！',W/2,H*.5,H*.065,'#fff','rgba(220,38,38,.95)'); }
  if(TOSS[G.mode]) tossDraw(g,W,H); else if(STATIC[G.mode]) drawStatic(g,W,H);
  if(G.mode==='daruma'&&G.on&&G.cd<=0) drawDaruma(g,W,H);
  if(G.mode==='rhythm'&&G.on&&G.cd<=0){ const a=Math.max(0,1-(performance.now()-G.beatT)/300), cx=W/2, cy=H*.9; g.strokeStyle=`rgba(253,224,71,${.4+.6*a})`; g.lineWidth=6;
    g.beginPath(); g.arc(cx,cy,H*.04+a*H*.03,0,7); g.stroke(); emo(g,'@gm_note',cx,cy+H*.015,H*.045);
    if(G.rhy&&performance.now()-G.rhy.t<500){ g.font=`bold ${H*.05}px Fredoka, sans-serif`; g.fillStyle=G.rhy.c; g.strokeStyle='rgba(0,0,0,.5)'; g.lineWidth=4; g.strokeText(G.rhy.txt,cx,cy-H*.07); g.fillText(G.rhy.txt,cx,cy-H*.07); } }
  if(!ST.lite) fxDraw(g,W,H);
  if(!D3&&!ST.lite&&(T.snow||[12,1,2].includes(MONTH())&&!STATIC[G.mode])){ g.fillStyle='rgba(255,255,255,.9)'; for(let i=0;i<70;i++){ const x=((i*131+performance.now()*.02*(1+i%3))%W), y=((i*89+performance.now()*.05*(1+i%2))%H); g.beginPath(); g.arc(x,y,1.5+i%3,0,7); g.fill(); } }
  if(G.flash>0){ g.fillStyle=`rgba(239,68,68,${G.flash})`; g.fillRect(0,0,W,H); }
  hud(g,W,H);
}
function drawObj(g,o,rel,W,H){ const {p,y}=proj(rel,W,H), s=W*0.11*p; g.globalAlpha=1; g.fillStyle='#000';
  if(o.t==='deco'){ const x=laneX(o.side*2.6,p,W); g.font=`${s*1.4}px serif`; g.textAlign='center'; g.fillText(o.e,x,y); return; }
  if(o.t==='quiz'){ [-1,0,1].forEach((l,i)=>{ const qx=laneX(l,p,W), w=s*.95, h=s*.7; g.fillStyle=o.res!=null?(i===o.ok?'#22c55e':'rgba(100,116,139,.8)'):'rgba(37,99,235,.95)'; rr(g,qx-w/2,y-h*1.5,w,h,s*.12); g.fill();
      g.strokeStyle='#fff'; g.lineWidth=Math.max(1,s*.04); g.stroke(); g.fillStyle='#fff'; const at=String(o.ans[i]); g.font=`bold ${s*.36}px Fredoka, "Klee One", sans-serif`; { const aw=g.measureText(at).width; if(aw>w*.88) g.font=`bold ${s*.36*w*.88/aw}px Fredoka, "Klee One", sans-serif`; } g.textAlign='center'; g.fillText(at,qx,y-h*1.5+h*.68); }); return; }
  if(o.t==='gate'){ const x1=laneX(-1.5,p,W), x2=laneX(1.5,p,W), top=y-s*2.2; g.fillStyle='#7c3aed'; g.fillRect(x1,top,s*.12,s*2.2); g.fillRect(x2-s*.12,top,s*.12,s*2.2);
    g.fillStyle='rgba(124,58,237,.9)'; rr(g,x1,top,x2-x1,s*.55,s*.12); g.fill(); g.fillStyle='#fff'; g.font=`${s*.32}px "Klee One", sans-serif`; g.textAlign='center'; g.fillText(o.task.e+' '+o.task.jp,(x1+x2)/2,top+s*.38);
    g.fillStyle='rgba(167,139,250,.25)'; g.fillRect(x1+s*.12,top+s*.55,x2-x1-s*.24,s*1.65); return; }
  if(o.t==='coin'){ const x=laneX(o.lane,p,W); g.font=`${s*.55}px serif`; g.textAlign='center'; emo(g,/melon|takoyaki|cookie|dango/.test(EQ().coin)?'@'+EQ().coin:(IT[EQ().coin]||[0,'🪙'])[1],x,y-s*(.25+(o.h?o.h*.6:0))-Math.sin((G.dist+o.z)*2)*s*.05,s*.55); return; }
  if(o.t==='rock'){ o.lanes.forEach(l=>{ const x=laneX(l,p,W); g.fillStyle='rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(x,y,s*.45,s*.12,0,0,7); g.fill(); g.fillStyle='#000'; g.font=`${s*.95}px serif`; g.textAlign='center'; if(o.ball&&o.u<0) return; if(o.ball){ const q=proj(PR,W,H); g.fillStyle='rgba(239,68,68,.25)'; g.beginPath(); g.moveTo(laneX(l-.47,p,W),y); g.lineTo(laneX(l+.47,p,W),y); g.lineTo(laneX(l+.47,q.p,W),q.y); g.lineTo(laneX(l-.47,q.p,W),q.y); g.fill(); g.fillStyle='#000'; } g.fillText(o.ball?'⚽':THEME().rock,x,y-(o.ball?s*.35+Math.sin(Math.PI*clamp(o.u,0,1))*s*.5:0)); }); return; }
  if(o.t==='hurdle'){ const x1=laneX(-1.5,p,W), x2=laneX(1.5,p,W), h=s*.45, HD=THEME().hd; g.fillStyle=HD[0]; g.fillRect(x1,y-h,x2-x1,h*.45);
    g.save(); g.beginPath(); g.rect(x1,y-h,x2-x1,h*.45); g.clip(); g.fillStyle=HD[1]; for(let x=x1-h;x<x2;x+=h*.9){ g.beginPath(); g.moveTo(x,y-h); g.lineTo(x+h*.45,y-h); g.lineTo(x+h*.9,y-h*.55); g.lineTo(x+h*.45,y-h*.55); g.fill(); } g.restore();
    g.fillStyle='#374151'; g.fillRect(x1,y-h,s*.06,h); g.fillRect(x2-s*.06,y-h,s*.06,h); return; }
  if(o.t==='bar'){ const x1=laneX(-1.5,p,W), x2=laneX(1.5,p,W), ph=s*(o.hi?1.55:1.25), top=y-ph, bh=s*.28; const TT=THEME(); g.fillStyle=TT.post; g.fillRect(x1,top,s*.08,ph); g.fillRect(x2-s*.08,top,s*.08,ph);
    g.fillStyle=o.hi?'#f59e0b':TT.bar; g.fillRect(x1,top,x2-x1,bh); if(G.mode==='limbo'){ g.fillStyle='#fff'; g.font=`bold ${s*.2}px sans-serif`; g.textAlign='center'; g.fillText(o.hi?'少し かがむ':'しっかり しゃがむ',(x1+x2)/2,top+bh*.75); } g.fillStyle='#000'; g.font=`${s*.55}px serif`; g.textAlign='center'; for(let i=0;i<5;i++) g.fillText(G.mode==='dodge'?'🏐':TT.bug,x1+(x2-x1)*(i+.5)/5,top+bh+s*.45+Math.sin(G.dist*3+i)*s*.06); }
}
/* 自分の すがた（カメラで 切りぬいた 本物の 体。鏡のように 左右反転して かく） */
function drawMe(g,W,H){ if(G.mode==='pair'){ const px=G.px; G.px=px-.55; drawPlayer(g,W,H); G.px=px+.55; drawPlayer(g,W,H); G.px=px; return; }
  if(ST.lite||!(ST.ctrl==='cam'&&ST.self&&base&&performance.now()-cutAt<1500)) return drawPlayer(g,W,H);
  const {p,y}=proj(PR,W,H), x=laneX(G.px,p,W), T=base.torso;
  const top=Math.max(0,base.shY-1.5*T), foot=base.legs?Math.max(base.ankY[0],base.ankY[1]):Math.min(1,base.hipY+1.9*T), bot=Math.min(1,foot+0.2*T);
  const hN=bot-top, sh=hN*CUT.height, sw=sh*0.85, sx=(1-(M.hipX==null?base.cx:M.hipX))*CUT.width-sw/2, sy=top*CUT.height;
  const dh=H*0.42, dw=dh*sw/sh, dy=y-dh*((foot-top)/hN);
  g.fillStyle='rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x,y,dw*.28,dh*.04,0,0,7); g.fill();
  if(G.inv>0&&Math.floor(G.inv*12)%2) return;
  const eq=EQ(), au=auraCol(), mx=n=>x+dw/2-((n.x*CUT.width-sx)/sw)*dw, my=n=>dy+((n.y*CUT.height-sy)/sh)*dh, L=M.lm;
  G.me={x,y:dy+dh*.35}; G.foot={x,y};
  try{ if(eq.back&&L&&L[11]&&L[12]) backDraw(g,eq.back,(mx(L[11])+mx(L[12]))/2,(my(L[11])+my(L[12]))/2+dh*.08,dh*.5,true); }catch(e){}
  g.save(); g.translate(x,0); g.scale(-1,1); g.shadowColor=au||'rgba(255,255,255,.95)'; g.shadowBlur=au?Math.max(14,W/60):Math.max(6,W/160);
  g.drawImage(CUT,sx,sy,sw,sh,-dw/2,dy,dw,dh); if(au) g.drawImage(CUT,sx,sy,sw,sh,-dw/2,dy,dw,dh); g.restore();
  try{ if(L){ const le=L[2], re=L[5], ew=(le&&re)?Math.abs(mx(le)-mx(re)):dh*.04;
      if(eq.face&&IT[eq.face]&&le&&re&&L[0].visibility>.4){ g.font=`${Math.max(dh*.07,ew*3.2)}px serif`; g.textAlign='center'; g.fillStyle='#000'; if(DROPS.includes(eq.face)) emo(g,'@'+eq.face,(mx(le)+mx(re))/2,(my(le)+my(re))/2+ew*1.3,Math.max(dh*.08,ew*3.6)); else g.fillText(IT[eq.face][1],(mx(le)+mx(re))/2,(my(le)+my(re))/2+ew*1.1); }
      if(eq.hand&&DROPS.includes(eq.hand)&&L[16]&&L[16].visibility>.4) emo(g,'@'+eq.hand,mx(L[16]),my(L[16]),dh*.2); else if(eq.hand&&IT[eq.hand]&&L[16]&&L[16].visibility>.4){ g.font=`${dh*.13}px serif`; g.textAlign='center'; g.fillStyle='#000'; g.fillText(IT[eq.hand][1],mx(L[16]),my(L[16])); } }
    if(eq.jfx==='jfx_wing'&&G.jy>0.05) wings(g,x,dy+dh*.35,dh*.5,'#fff');
    petDraw(g,x-dw*.42,y,dh*.4); }catch(e){}
  const hat=EQ().hat; if(hat&&HATS[hat]&&M.lm){ const n=M.lm[0], le=M.lm[7], re=M.lm[8]; if(n&&n.visibility>.4){
    const hx=x+dw/2-((n.x*CUT.width-sx)/sw)*dw, ny=dy+((n.y*CUT.height-sy)/sh)*dh, ew=Math.abs(((le&&re)?(le.x-re.x):.06)*CUT.width/sw*dw);
    const hs=Math.max(dh*.07,ew*2.6); hatDraw(g,hat,hx,ny-hs*.75,hs); } } }
/* ---------- きせかえの 絵 ---------- */
const SHOEP={shoe_sneaker:'👟',shoe_boots:'🥾',shoe_ballet:'🩰',shoe_roller:'🛼',shoe_bolt:'⚡',shoe_climb:'⛰️',shoe_gold:'👟',shoe_fin:'🐟',shoe_geta:'🩴',shoe_robo:'🥾'};
const SHOEC={shoe_sneaker:'#ef4444',shoe_boots:'#92400e',shoe_ballet:'#f9a8d4',shoe_roller:'#06b6d4',shoe_bolt:'#facc15',shoe_climb:'#65a30d',shoe_gold:'#ffc52e',shoe_fin:'#1fa8c9',shoe_geta:'#f6c9a0',shoe_robo:'#9fb2c8'};
const AURA={aura_firefly:'rgba(190,242,60,.95)',aura_gold:'rgba(250,204,21,.95)',aura_fire:'rgba(249,115,22,.95)',aura_team:'rgba(34,197,94,.95)',aura_boss:'rgba(168,85,247,.95)',aura_star:'rgba(125,211,252,.95)',aura_king:'rgba(244,63,94,.95)'};
function auraCol(){ const sk=EQ().skin, a=G.on&&G.fever>0?'aura_rainbow':EQ().aura||D3&&!(ST.ctrl==='cam'&&ST.self)?EQ().aura:(sk==='skin_gold'?'aura_gold':sk==='skin_rainbow'?'aura_rainbow':''); if(!a||ST.lite) return ''; if(a==='aura_mirror') return `hsl(${[330,190,50,270,130][Math.floor(performance.now()/280)%5]},95%,68%)`; if(a==='aura_galaxy') return `hsl(${Math.floor(265+55*Math.sin(performance.now()/700))},95%,68%)`; if(a==='aura_rainbow') return `hsl(${Math.floor(performance.now()/12)%360},95%,60%)`; return AURA[a]||''; }
const CHARA={chara_kid:{},
 chara_dog:{fur:'#c68a4e',ear:'dog',tail:'dog',dark:'#8b5a2b'},chara_cat:{fur:'#9ca3af',ear:'cat',tail:'cat',dark:'#6b7280'},chara_frog:{fur:'#4ade80',ear:'frog',gait:'hop',dark:'#16a34a'},
 chara_rabbit:{fur:'#f8fafc',ear:'rabbit',tail:'pom',gait:'hop',dark:'#fbcfe8'},chara_fox:{fur:'#ea580c',ear:'cat',tail:'fox',dark:'#7c2d12'},chara_panda:{fur:'#f8fafc',ear:'panda',limb:'#111827',tail:'pom',dark:'#111827'},
 chara_penguin:{fur:'#1f2937',gait:'waddle',feet:'#f59e0b',suit:'#1f2937',dark:'#111827'},
 chara_ninja:{suit:'#1f2937',hood:'#1f2937',band:'#ef4444'},chara_robot:{suit:'#94a3b8',hood:'#cbd5e1',box:1,ant:'#ef4444'},chara_wizard:{suit:'#6d28d9',robe:1,what:'#6d28d9'},
 chara_astro:{suit:'#f1f5f9',hood:'#f8fafc',ring:'#94a3b8',pack:'#94a3b8',big:1.12},chara_hero:{suit:'#2563eb',cape:'#ef4444',band:'#facc15'},chara_knight:{suit:'#9ca3af',hood:'#9ca3af',plume:'#ef4444',sword:1},
 chara_dino:{fur:'#16a34a',suit:'#16a34a',spike:'#f59e0b',tail:'dino',dark:'#166534'},chara_dragon:{fur:'#dc2626',suit:'#dc2626',spike:'#facc15',tail:'dino',wing:'#f97316',dark:'#7f1d1d'},
 chara_lion:{fur:'#f4b64e',mane:'#b8571d',tail:'cat',dark:'#a9501c'},chara_koala:{fur:'#9db0c4',ear:'big',dark:'#ffd3de'},chara_elephant:{fur:'#86aee0',ear:'big',eb:1.5,tail:'cat',dark:'#ffb9cc'},chara_shark:{fur:'#5a8cc0',fin:'#3d6a9c',tail:'dino',dark:'#3d6a9c'},
 chara_fire:{suit:'#ee5a2a',pack:'#ffd23f',hat2:'hat_helmet'},chara_patissier:{suit:'#fffaf2',leg:'#ff9fc0',hat2:'hat_chef',hair:'#8a4a2c'},chara_soccer:{suit:'#e6392f',leg:'#2f4f9e'},chara_tantei:{suit:'#c79a5e',leg:'#6b4a33',cape:'#a87840',hood:'#c79a5e'},
 chara_mermaid:{suit:'#2cc4b2',limb:'#f6c9a0',leg:'#2cc4b2',feet:'#7ff0dc',hair:'#ff6f7f',long:1},chara_captain:{suit:'#a3243a',leg:'#2b3040',hat2:'hat_pirate'},chara_tengu:{suit:'#f6f1e4',leg:'#34436f',wing:'#252a3d',hood:'#f7f4ee',feet:'#8b5a2b'},chara_snowqueen:{suit:'#a9dcff',cape:'#7cc4f8',hat2:'hat_crown',hair:'#f3ecd2',long:1},
 chara_ghost:{ghost:1},chara_alien:{fur:'#86efac',suit:'#7c3aed',ant:'#86efac',big:1.3,dark:'#16a34a'}};
function tri(g,x1,y1,x2,y2,x3,y3){ g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.lineTo(x3,y3); g.closePath(); g.fill(); }
function wings(g,x,y,s,col){ const f=Math.sin(performance.now()/90)*.25; g.fillStyle=col; [-1,1].forEach(d=>{ g.save(); g.translate(x+d*s*.22,y); g.rotate(d*(.5+f)); g.beginPath(); g.ellipse(d*s*.26,-s*.1,s*.34,s*.14,0,0,7); g.fill(); g.beginPath(); g.ellipse(d*s*.22,s*.04,s*.26,s*.1,d*.3,0,7); g.fill(); g.restore(); }); }
/* ぼうし（コックぼうと ねこみみは 絵で かく） */
function hatDraw(g,id,x,y,hs){ if(id==='hat_chef'){ g.fillStyle='#fff'; g.strokeStyle='#cbd5e1'; g.lineWidth=Math.max(1,hs*.04); [-.28,0,.28].forEach((d,i)=>{ g.beginPath(); g.arc(x+d*hs,y-hs*(i===1?.42:.3),hs*.26,0,7); g.fill(); g.stroke(); }); rr(g,x-hs*.38,y-hs*.25,hs*.76,hs*.36,hs*.06); g.fill(); g.stroke(); return; }
  if(id==='hat_cat'){ g.fillStyle='#374151'; tri(g,x-hs*.48,y+hs*.12,x-hs*.38,y-hs*.42,x-hs*.08,y-hs*.05); tri(g,x+hs*.48,y+hs*.12,x+hs*.38,y-hs*.42,x+hs*.08,y-hs*.05); g.fillStyle='#f9a8d4'; tri(g,x-hs*.4,y+hs*.02,x-hs*.36,y-hs*.26,x-hs*.2,y-hs*.04); tri(g,x+hs*.4,y+hs*.02,x+hs*.36,y-hs*.26,x+hs*.2,y-hs*.04); return; }
  if(!HATS[id]) return; if(DROPS.includes(id)){ emo(g,'@'+id,x,y+hs*.12,hs*1.15); return; } g.font=`${hs}px serif`; g.textAlign='center'; g.fillStyle='#000'; g.fillText(HATS[id][1],x,y); }
/* せなかの もの。self=true は「自分の すがた」の うしろに かく */
function backDraw(g,id,x,y,s,self){ const t=performance.now(); if(id==='back_koi'){ emo(g,'@'+id,x+s*.3,y-s*.35,s*1.2); return; } if(DROPS.includes(id)){ emo(g,'@'+id,x,y+s*.35,s*(self?1.5:1.05)); return; }
  if(id==='back_cape'){ const w=Math.sin(t/180)*s*.06; g.fillStyle='#dc2626'; g.beginPath(); g.moveTo(x-s*.24,y-s*.2); g.lineTo(x+s*.24,y-s*.2); g.lineTo(x+s*.36+w,y+s*.5); g.lineTo(x-s*.36+w,y+s*.5); g.closePath(); g.fill(); return; }
  if(id==='back_wing'){ wings(g,x,y,s*(self?1.25:1),'#fff'); return; }
  if(id==='back_balloon'){ const bx=x+s*.42+Math.sin(t/500)*s*.05, by=y-s*.95; g.strokeStyle='#64748b'; g.lineWidth=Math.max(1,s*.015); g.beginPath(); g.moveTo(x+s*.1,y-s*.1); g.lineTo(bx,by+s*.12); g.stroke(); g.font=`${s*.42}px serif`; g.textAlign='center'; g.fillStyle='#000'; g.fillText('🎈',bx,by+s*.12); return; }
  if(id==='back_rocket'){ g.font=`${s*(self?.7:.5)}px serif`; g.textAlign='center'; g.fillStyle='#000'; if(self){ [-1,1].forEach(d=>g.fillText('🚀',x+d*s*.42,y+s*.2)); } else g.fillText('🚀',x,y+s*.16); if(G.on&&G.speed>0.8){ g.font=`${s*.26}px serif`; g.fillText('🔥',x+(self?-s*.42:0),y+s*.48); if(self) g.fillText('🔥',x+s*.42,y+s*.48); } return; }
  if(id==='back_bag'){ if(self) return; g.font=`${s*.5}px serif`; g.textAlign='center'; g.fillStyle='#000'; g.fillText('🎒',x,y+s*.16); } }
/* あいぼう（あそぶほど 大きく なる） */
/* 2Dの 画面で もちものを かさねる 場所（blender/icons.py が 計算した もの）：[大きさ, あたまxy, くびxy, せなかxy]／もちものは [大きさ, つけねxy] */
const PICON={"pet_chick":[1.612,0.014,-0.286,0.166,0.228,-0.127,-0.09],"pet_turtle":[1.362,0.23,-0.162,0.182,0.105,-0.039,-0.282],"pet_puppy":[1.621,0.092,-0.383,0.128,0.06,-0.114,-0.186],"pet_robo":[1.591,0.0,-0.256,0.112,0.139,-0.133,-0.136],"pet_flamingo":[0.981,0.102,-0.448,0.089,-0.026,-0.036,-0.136],"pet_unicorn":[1.112,0.115,-0.313,0.14,-0.01,-0.026,-0.103],"pet_drake":[1.22,0.099,-0.323,0.163,0.112,-0.018,-0.014],"pet_star":[1.587,-0.002,-0.402,0.137,0.083,-0.092,-0.046],"pet_chick_2":[1.607,0.042,-0.283,0.194,0.228,-0.099,-0.088],"pet_chick_3":[1.092,0.091,-0.067,0.194,0.281,-0.005,0.066],"pet_turtle_2":[1.362,0.23,-0.069,0.182,0.198,-0.039,-0.189],"pet_turtle_3":[1.034,0.199,0.109,0.163,0.311,-0.005,0.017],"pet_puppy_2":[1.36,0.108,-0.247,0.138,0.124,-0.065,-0.082],"pet_puppy_3":[1.07,0.131,-0.096,0.155,0.196,-0.005,0.034],"pet_robo_2":[1.464,-0.007,-0.202,0.096,0.161,-0.129,-0.092],"pet_robo_3":[1.092,0.086,-0.035,0.163,0.236,-0.005,0.047],"pet_flamingo_2":[0.916,0.167,-0.388,0.155,0.006,0.038,-0.096],"pet_flamingo_3":[0.861,0.117,-0.337,0.106,0.033,-0.004,-0.063],"pet_unicorn_2":[1.112,0.115,-0.313,0.14,-0.01,-0.026,-0.103],"pet_unicorn_3":[0.951,0.117,-0.201,0.138,0.058,-0.004,-0.021],"pet_drake_2":[0.979,0.09,-0.188,0.142,0.16,-0.004,0.059],"pet_drake_3":[0.979,0.09,-0.188,0.142,0.16,-0.004,0.059],"pet_star_2":[1.056,-0.009,-0.287,0.084,0.036,-0.069,-0.05],"pet_star_3":[0.974,0.034,-0.229,0.119,0.069,-0.021,-0.01],"pet_hamster":[1.601,-0.02,-0.349,0.127,0.081,-0.167,-0.112],"pet_kitten":[1.373,-0.002,-0.281,0.041,0.16,-0.152,-0.069],"pet_owl":[1.45,0.022,-0.37,0.15,0.024,-0.105,-0.144],"pet_kraken":[1.443,-0.006,-0.425,0.12,0.015,-0.114,-0.192],"pet_ufo":[1.424,0.0,-0.269,0.125,0.166,-0.087,-0.106],"pet_yuki":[1.221,-0.008,-0.394,0.11,0.139,-0.094,0.014],"pet_hamster_2":[1.601,-0.035,-0.349,0.113,0.081,-0.182,-0.112],"pet_hamster_3":[1.092,0.096,-0.105,0.196,0.189,-0.005,0.057],"pet_kitten_2":[1.355,0.106,-0.272,0.148,0.163,-0.042,-0.063],"pet_kitten_3":[1.086,0.114,-0.126,0.148,0.222,-0.005,0.041],"pet_owl_2":[1.417,0.035,-0.35,0.159,0.034,-0.089,-0.13],"pet_owl_3":[1.048,0.087,-0.139,0.179,0.145,-0.005,0.024],"pet_kraken_2":[1.209,-0.062,-0.324,0.043,0.045,-0.153,-0.129],"pet_kraken_3":[0.996,0.029,-0.153,0.117,0.151,-0.045,0.008],"pet_ufo_2":[1.167,0.0,-0.277,0.102,0.08,-0.072,-0.143],"pet_ufo_3":[0.971,0.041,-0.123,0.126,0.173,-0.019,-0.012],"pet_yuki_2":[1.182,-0.0,-0.396,0.114,0.119,-0.083,-0.001],"pet_yuki_3":[1.076,0.071,-0.319,0.175,0.15,-0.005,0.04],"phead_ribbon":[3.136,0.0,0.105],"phead_party":[2.748,0.0,0.314],"phead_flower":[2.683,-0.004,0.002],"phead_phones":[2.302,-0.014,-0.149],"phead_halo":[3.287,0.0,0.447],"pneck_bell":[4.996,-0.011,0.021],"pneck_tie":[4.784,-0.042,0.118],"pneck_scarf":[2.915,-0.001,-0.03],"pneck_medal":[4.224,-0.022,0.059],"pback_bag":[3.215,-0.113,0.028],"pback_cape":[2.497,-0.108,-0.1],"pback_prop":[1.968,-0.043,0.166],"pback_rocket":[2.113,-0.065,-0.104],"pside_butterfly":[4.379,0.0,0.057],"pside_bubble":[3.572,-0.082,0.12],"pside_drone":[2.806,0.0,0.058],"pside_spirit":[3.832,-0.001,-0.09],"pet_chick_4":[0.908,0.045,-0.061,0.13,0.228,-0.035,0.05],"pet_chick_5":[0.809,0.067,-0.002,0.144,0.256,-0.004,0.097],"pet_chick_6":[0.674,0.056,0.034,0.12,0.248,-0.003,0.115],"pet_chick_7":[0.655,0.055,0.021,0.116,0.23,-0.003,0.101],"pet_turtle_4":[0.938,0.176,0.117,0.143,0.301,-0.009,0.034],"pet_turtle_5":[0.809,0.156,0.153,0.128,0.312,-0.004,0.082],"pet_turtle_6":[0.674,0.13,0.163,0.106,0.295,-0.003,0.103],"pet_turtle_7":[0.655,0.126,0.159,0.103,0.287,-0.003,0.101],"pet_puppy_4":[0.912,0.097,-0.09,0.117,0.159,-0.019,0.02],"pet_puppy_5":[0.808,0.099,-0.028,0.117,0.193,-0.004,0.07],"pet_puppy_6":[0.674,0.083,0.012,0.097,0.196,-0.003,0.094],"pet_puppy_7":[0.655,0.08,0.021,0.095,0.2,-0.003,0.101],"pet_robo_4":[0.919,0.047,-0.045,0.112,0.184,-0.029,0.024],"pet_robo_5":[0.809,0.064,0.013,0.121,0.214,-0.004,0.074],"pet_robo_6":[0.674,0.053,0.046,0.1,0.213,-0.003,0.097],"pet_robo_7":[0.655,0.052,0.052,0.098,0.214,-0.003,0.101],"pet_flamingo_4":[0.753,0.08,-0.303,0.07,0.02,-0.025,-0.064],"pet_flamingo_5":[0.681,0.093,-0.23,0.084,0.063,-0.003,-0.013],"pet_flamingo_6":[0.632,0.086,-0.181,0.078,0.091,-0.003,0.02],"pet_flamingo_7":[0.6,0.082,-0.149,0.074,0.11,-0.003,0.043],"pet_unicorn_4":[0.847,0.089,-0.174,0.108,0.057,-0.018,-0.014],"pet_unicorn_5":[0.757,0.093,-0.107,0.109,0.1,-0.003,0.037],"pet_unicorn_6":[0.674,0.083,-0.06,0.097,0.124,-0.003,0.067],"pet_unicorn_7":[0.655,0.08,-0.033,0.095,0.146,-0.003,0.091],"pet_drake_4":[0.92,0.06,-0.197,0.108,0.13,-0.029,0.035],"pet_drake_5":[0.809,0.075,-0.121,0.117,0.167,-0.004,0.084],"pet_drake_6":[0.674,0.062,-0.066,0.097,0.174,-0.003,0.105],"pet_drake_7":[0.655,0.06,-0.065,0.095,0.168,-0.003,0.101],"pet_star_4":[0.88,0.024,-0.194,0.101,0.075,-0.026,0.004],"pet_star_5":[0.783,0.041,-0.122,0.11,0.118,-0.003,0.054],"pet_star_6":[0.674,0.035,-0.07,0.095,0.136,-0.003,0.081],"pet_star_7":[0.655,0.034,-0.046,0.092,0.154,-0.003,0.101],"pet_hamster_4":[0.917,0.054,-0.078,0.138,0.168,-0.031,0.058],"pet_hamster_5":[0.809,0.071,-0.017,0.145,0.201,-0.004,0.103],"pet_hamster_6":[0.674,0.059,0.021,0.121,0.202,-0.003,0.121],"pet_hamster_7":[0.655,0.057,0.004,0.118,0.18,-0.003,0.101],"pet_kitten_4":[0.908,0.065,-0.102,0.093,0.189,-0.035,0.038],"pet_kitten_5":[0.809,0.085,-0.039,0.11,0.221,-0.004,0.086],"pet_kitten_6":[0.674,0.071,0.003,0.092,0.219,-0.003,0.107],"pet_kitten_7":[0.655,0.069,-0.0,0.089,0.21,-0.003,0.101],"pet_owl_4":[0.885,0.032,-0.115,0.11,0.125,-0.045,0.023],"pet_owl_5":[0.809,0.067,-0.053,0.138,0.167,-0.004,0.073],"pet_owl_6":[0.674,0.056,-0.009,0.115,0.174,-0.003,0.096],"pet_owl_7":[0.655,0.055,-0.001,0.112,0.177,-0.003,0.101],"pet_kraken_4":[0.919,0.039,-0.124,0.12,0.156,-0.029,0.024],"pet_kraken_5":[0.809,0.057,-0.057,0.128,0.19,-0.004,0.074],"pet_kraken_6":[0.674,0.047,-0.013,0.106,0.193,-0.003,0.097],"pet_kraken_7":[0.655,0.046,-0.005,0.103,0.195,-0.003,0.101],"pet_ufo_4":[0.909,0.037,-0.086,0.116,0.191,-0.019,0.018],"pet_ufo_5":[0.806,0.046,-0.024,0.117,0.222,-0.004,0.069],"pet_ufo_6":[0.674,0.038,0.015,0.097,0.221,-0.003,0.092],"pet_ufo_7":[0.655,0.037,0.025,0.095,0.226,-0.003,0.101],"pet_yuki_4":[0.892,0.02,-0.247,0.106,0.142,-0.042,0.051],"pet_yuki_5":[0.809,0.053,-0.172,0.131,0.181,-0.004,0.098],"pet_yuki_6":[0.674,0.044,-0.108,0.109,0.186,-0.003,0.117],"pet_yuki_7":[0.655,0.043,-0.118,0.106,0.168,-0.003,0.101],"phead_santa":[2.577,0.0,0.248],"pside_snow":[5.378,0.0,0.0],"phead_sakura":[3.016,-0.054,0.138],"pside_petal":[5.458,0.003,0.037],"phead_straw":[2.427,0.0,0.033],"pneck_ukiwa":[2.3,0.0,-0.0],"phead_acorn":[3.16,0.0,0.179],"pside_leaf":[5.484,-0.12,0.145],"pside_moon":[5.176,-0.051,0.001]};
function petDraw(g,x,y,s){ const id=EQ().pet; if(!id||!IT[id]) return; const lv=petStage(), ico=GROW.petIcon(id,lv), A=PICON[ico]||[1.5,0,-.3,.1,.1,-.1,-.1], q=EQ(), now=performance.now();
  const W=Math.min(1.15,1.25*(.62+Math.min(lv,3)*.12+Math.max(0,lv-3)*.04)/A[0])*s, hop=G.on&&G.speed>0.5?Math.abs(Math.sin(G.phase*1.3))*W*.17:Math.abs(Math.sin(now/400))*W*.04, cy=y-hop-W*.44, im=(n,cx,c,w)=>emo(g,'@'+n,cx,c+w/1.25*.36,w/1.25);
  const gear=(k,ax,ay,m)=>{ const n=q[k], B=n&&PICON[n]; if(!B) return; const w=W*A[0]/B[0]*m; im(n,x+W*ax-w*B[1],cy+W*ay-w*B[2],w); };
  g.fillStyle='rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(x,y,W*.22,W*.055,0,0,7); g.fill(); gear('pback',A[5]-.06,A[6],1.25); im(ico,x,cy,W); gear('pneck',A[3],A[4],1.1); gear('phead',A[1],A[2],1.15); gear('pside',-.4,-.3+Math.sin(now/350)*.04,1.1); }
/* とくぎの すすみぐあい（0〜1）と、金色・にじ色の 2D用の 色 */
const tokuT=now=>{ if(!G.on||G.jy<.04){ G.jt0=0; return 0; } if(!G.jt0) G.jt0=now; return Math.min(1,(now-G.jt0)/600); };
function skinC(C,sk){ if(!sk) return C; const h=performance.now()/14, f=d=>sk==='skin_gold'?['#ffd23f','#e0a11b','#fff0a8'][d]:`hsl(${(h+d*50)%360},85%,${[66,50,82][d]}%)`, o=Object.assign({},C); ['fur','suit','limb','leg','feet','dark','mane','fin','hair'].forEach((k,i)=>{ if(typeof o[k]==='string'&&o[k][0]==='#') o[k]=f(k==='dark'||k==='limb'?1:k==='mane'||k==='feet'?2:0); }); if(!o.suit) o.suit=f(0); if(!o.limb) o.limb=f(1); return o; }
/* キャラクター（うしろ すがた）。どうぶつ・なりきり・レアキャラは CHARA で 形が かわる */
function drawPlayer(g,W,H){ const {p,y}=proj(PR,W,H), s=W*0.11*p, x=laneX(G.px,p,W), eq=EQ(), now=performance.now(), C=skinC(CHARA[eq.chara]||{},eq.skin), tk=toku()[1], tp=tokuT(now), tu=Math.sin(Math.PI*tp);
  const sq=G.sq, ph=G.phase, blink=G.inv>0&&Math.floor(G.inv*12)%2, mov=G.on&&G.speed>0.5;
  const hop=C.gait==='hop'&&mov?Math.abs(Math.sin(ph))*s*.16:0, fl=C.ghost?s*.2+Math.sin(now/300)*s*.05:0, jump=G.jy*s*1.1+hop+fl+tu*s*({high:.7,float:.35,fly:.2}[tk]||0);
  g.fillStyle='rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x,y,s*.38*(1-G.jy*.3),s*.1,0,0,7); g.fill(); G.foot={x,y};
  G.petX=G.petX==null?G.px:G.petX+(G.px-G.petX)*.08; try{ petDraw(g,laneX(G.petX,p,W)-s*.62,y,s); }catch(e){}
  if(blink) return;
  const by=y-jump, hh=s*(1-sq*.38), skin='#f2c79b', au=auraCol();
  g.save();
  if(C.gait==='waddle'&&mov){ g.translate(x,by); g.rotate(Math.sin(ph)*.13); g.translate(-x,-by); }
  if(eq.jfx==='jfx_spring'&&G.jy>.05) emo(g,'@jfx_spring',x,y-s*.1,s*.5);
  if(tp>0&&tp<1){ const my=by-hh*.5; if(tk==='flip'){ g.translate(x,my); g.rotate(tp*Math.PI*2); g.translate(-x,-my); } if(tk==='spin'){ g.translate(x,0); g.scale(Math.cos(tp*Math.PI*2)||.01,1); g.translate(-x,0); } if(tk==='fly'){ g.translate(x,my); g.scale(1,1-.4*tu); g.translate(-x,-my); } if(tk==='float'){ g.translate(x,by); g.rotate(Math.sin(tp*9)*.22); g.translate(-x,-by); } if(tk==='grow'||tk==='stomp'){ const q=1+tu*(tk==='grow'?.55:.2); g.translate(x,by); g.scale(q,q); g.translate(-x,-by); } }
  if(eq.jfx==='jfx_spin'&&G.jy>0.03){ g.translate(x,0); g.scale(Math.cos(G.jy*Math.PI),1); g.translate(-x,0); }
  if(au){ g.shadowColor=au; g.shadowBlur=Math.max(10,s*.25); }
  if(eq.jfx==='jfx_wing'&&G.jy>0.05) wings(g,x,by-hh*.62,s,'#fff');
  if(C.wing) wings(g,x,by-hh*.62,s*.95,C.wing);
  G.me={x,y:by-hh*.6};
  if(C.ghost){ /* おばけ：足が なくて ふわふわ */
    g.fillStyle='rgba(255,255,255,.93)'; g.beginPath(); g.arc(x,by-hh*.85,s*.3,Math.PI,0); const n=5, w=s*.6/n, yb=by-hh*.2; g.lineTo(x+s*.3,yb);
    for(let i=0;i<n;i++){ const xx=x+s*.3-w*(i+.5); g.quadraticCurveTo(xx+w*.25,yb+s*.12+Math.sin(now/200+i)*s*.03,xx,yb); g.quadraticCurveTo(xx-w*.25,yb-s*.06,xx-w*.5,yb); } g.closePath(); g.fill();
    g.strokeStyle='rgba(255,255,255,.93)'; g.lineWidth=s*.09; g.lineCap='round'; const a=Math.sin(now/250)*s*.06; g.beginPath(); g.moveTo(x-s*.28,by-hh*.75); g.lineTo(x-s*.42,by-hh*.6+a); g.stroke(); g.beginPath(); g.moveTo(x+s*.28,by-hh*.75); g.lineTo(x+s*.42,by-hh*.6-a); g.stroke();
  } else {
    /* 足と くつ */
    const l1=Math.sin(ph)*s*.16*(1-sq), l2=-l1, legC=C.leg||C.limb||(C.suit||'#1e3a8a'), shoe=C.feet||SHOEC[eq.shoe]||'#f8fafc';
    if(!C.robe){ g.fillStyle=legC; g.fillRect(x-s*.17,by-hh*.42+Math.min(0,l1),s*.13,hh*.42-Math.abs(l1)*.3); g.fillRect(x+s*.04,by-hh*.42+Math.min(0,l2),s*.13,hh*.42-Math.abs(l2)*.3); }
    g.fillStyle=shoe; g.fillRect(x-s*.19,by-s*.06+Math.min(0,l1)*.5,s*.17,s*.07); g.fillRect(x+s*.02,by-s*.06+Math.min(0,l2)*.5,s*.17,s*.07);
    if(eq.shoe==='shoe_roller'){ g.fillStyle='#111827'; [-.16,-.06,.05,.15].forEach(d=>{ g.beginPath(); g.arc(x+d*s,by+s*.015,s*.022,0,7); g.fill(); }); }
    if(eq.shoe==='shoe_bolt'&&mov){ g.font=`${s*.16}px serif`; g.textAlign='center'; g.fillStyle='#000'; g.fillText('⚡',x-s*.28,by); g.fillText('⚡',x+s*.28,by); }
    /* 体 */
    if(C.suit) g.fillStyle=C.suit; else { const col=COLORS[eq.color]||COLORS.color_green; if(col[1]==='rainbow'){ const gr=g.createLinearGradient(x-s*.24,0,x+s*.24,0); ['#ef4444','#f59e0b','#eab308','#22c55e','#3b82f6','#8b5cf6'].forEach((c,i)=>gr.addColorStop(i/5,c)); g.fillStyle=gr; } else g.fillStyle=col[1]; }
    if(C.robe){ g.beginPath(); g.moveTo(x-s*.2,by-hh*.86); g.lineTo(x+s*.2,by-hh*.86); g.lineTo(x+s*.32,by-s*.05); g.lineTo(x-s*.32,by-s*.05); g.closePath(); g.fill(); g.fillStyle='#facc15'; for(let i=0;i<3;i++){ g.font=`${s*.1}px serif`; g.textAlign='center'; g.fillText('★',x+(i-1)*s*.14,by-hh*(.3+((i*7)%3)*.14)); } }
    else { rr(g,x-s*.24,by-hh*.86,s*.48,hh*.48,C.box?s*.03:s*.1); g.fill(); }
    if(!C.suit){ g.fillStyle='#fff'; g.font=`${s*.2}px Fredoka, sans-serif`; g.textAlign='center'; g.fillText('4',x,by-hh*.56); }
    if(C.box){ g.fillStyle='#475569'; g.fillRect(x-s*.12,by-hh*.74,s*.24,hh*.2); g.fillStyle='#22d3ee'; g.fillRect(x-s*.08,by-hh*.7,s*.06,s*.05); g.fillStyle='#f87171'; g.fillRect(x+s*.02,by-hh*.7,s*.06,s*.05); }
    /* うで */
    g.strokeStyle=C.limb||C.suit||C.fur||skin; g.lineWidth=s*.09; g.lineCap='round'; const a=Math.sin(ph)*s*.14;
    g.beginPath(); g.moveTo(x-s*.24,by-hh*.8); g.lineTo(x-s*.34,by-hh*.55+a); g.stroke(); g.beginPath(); g.moveTo(x+s*.24,by-hh*.8); g.lineTo(x+s*.34,by-hh*.55-a); g.stroke();
    if(eq.hand&&DROPS.includes(eq.hand)) emo(g,'@'+eq.hand,x+s*.42,by-hh*.46-a,s*.42); else if(eq.hand&&IT[eq.hand]){ g.font=`${s*.26}px serif`; g.textAlign='center'; g.fillStyle='#000'; g.fillText(IT[eq.hand][1],x+s*.4,by-hh*.5-a); }
    /* しっぽ・せなか */
    const wag=Math.sin(now/120)*s*.05, tc=C.fur||'#000';
    if(C.tail==='dog'){ g.strokeStyle=tc; g.lineWidth=s*.07; g.beginPath(); g.moveTo(x,by-hh*.42); g.quadraticCurveTo(x+s*.12+wag,by-hh*.55,x+s*.1+wag*2,by-hh*.68); g.stroke(); }
    if(C.tail==='cat'){ g.strokeStyle=tc; g.lineWidth=s*.05; g.beginPath(); g.moveTo(x,by-hh*.4); g.bezierCurveTo(x+s*.3,by-hh*.38,x+s*.22+wag,by-hh*.7,x+s*.34+wag,by-hh*.8); g.stroke(); }
    if(C.tail==='pom'){ g.fillStyle=C.ear==='panda'?'#111827':'#fff'; g.beginPath(); g.arc(x,by-hh*.42,s*.07,0,7); g.fill(); }
    if(C.tail==='fox'){ g.fillStyle=tc; g.beginPath(); g.ellipse(x+s*.16+wag,by-hh*.5,s*.1,s*.22,.5,0,7); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.ellipse(x+s*.25+wag*1.3,by-hh*.5-s*.15,s*.06,s*.08,.5,0,7); g.fill(); }
    if(C.tail==='dino'){ g.fillStyle=tc; tri(g,x-s*.1,by-hh*.44,x+s*.1,by-hh*.44,x+wag*2,by-s*.02); }
    if(C.spike){ g.fillStyle=C.spike; for(let i=0;i<3;i++){ const yy=by-hh*(.82-i*.13); tri(g,x-s*.05,yy,x+s*.05,yy,x,yy-s*.09); } }
    if(C.pack){ g.fillStyle=C.pack; rr(g,x-s*.15,by-hh*.82,s*.3,hh*.34,s*.04); g.fill(); g.fillStyle='#ef4444'; g.fillRect(x-s*.03,by-hh*.76,s*.06,s*.04); }
    if(C.sword){ g.strokeStyle='#e5e7eb'; g.lineWidth=s*.05; g.beginPath(); g.moveTo(x-s*.2,by-hh*.45); g.lineTo(x+s*.22,by-hh*1.0); g.stroke(); g.strokeStyle='#92400e'; g.lineWidth=s*.07; g.beginPath(); g.moveTo(x+s*.14,by-hh*.98); g.lineTo(x+s*.28,by-hh*.9); g.stroke(); }
    if(C.cape&&eq.back!=='back_cape'){ const w=Math.sin(now/180)*s*.04; g.fillStyle=C.cape; g.beginPath(); g.moveTo(x-s*.22,by-hh*.86); g.lineTo(x+s*.22,by-hh*.86); g.lineTo(x+s*.3+w,by-hh*.3); g.lineTo(x-s*.3+w,by-hh*.3); g.closePath(); g.fill(); }
  }
  try{ if(eq.back) backDraw(g,eq.back,x,by-hh*.78,s,false); }catch(e){}
  /* 頭 */
  const hr=s*.17*(C.big||1), hy=by-hh*.98-(hr-s*.17), hc=C.ghost?'rgba(255,255,255,0)':(C.hood||C.fur||skin), dk=C.dark||'#2b2118';
  if(!C.ghost){
    if(C.long){ g.fillStyle=C.hair; rr(g,x-hr*1.05,hy-hr*.2,hr*2.1,hr*2.6,hr*.6); g.fill(); }
    if(C.mane){ g.fillStyle=C.mane; for(let i=0;i<10;i++){ g.beginPath(); g.arc(x+Math.cos(i*Math.PI/5)*hr*.95,hy+Math.sin(i*Math.PI/5)*hr*.95,hr*.45,0,7); g.fill(); } }
    if(C.fin){ g.fillStyle=C.fin; tri(g,x-hr*.5,hy-hr*.7,x+hr*.5,hy-hr*.7,x+hr*.2,hy-hr*2); }
    if(C.ear==='big') [-1,1].forEach(d=>{ const b=C.eb||1; g.fillStyle=C.fur; g.beginPath(); g.ellipse(x+d*hr*1.15,hy-hr*(b>1?.1:.5),hr*.5*b,hr*.5*b,0,0,7); g.fill(); g.fillStyle=dk; g.beginPath(); g.ellipse(x+d*hr*1.2,hy-hr*(b>1?.1:.5),hr*.3*b,hr*.3*b,0,0,7); g.fill(); });
    if(C.ear==='dog'){ g.fillStyle=dk; [-1,1].forEach(d=>{ g.beginPath(); g.ellipse(x+d*hr*.95,hy+hr*.15,hr*.3,hr*.6,d*.2,0,7); g.fill(); }); }
    if(C.ear==='cat'){ g.fillStyle=C.fur; [-1,1].forEach(d=>tri(g,x+d*hr*.95,hy-hr*.3,x+d*hr*.75,hy-hr*1.45,x+d*hr*.15,hy-hr*.8)); g.fillStyle=dk; [-1,1].forEach(d=>tri(g,x+d*hr*.8,hy-hr*.6,x+d*hr*.72,hy-hr*1.2,x+d*hr*.4,hy-hr*.85)); }
    if(C.ear==='rabbit'){ [-1,1].forEach(d=>{ g.fillStyle=C.fur; g.beginPath(); g.ellipse(x+d*hr*.45,hy-hr*1.5,hr*.26,hr*.85,d*.12,0,7); g.fill(); g.fillStyle=dk; g.beginPath(); g.ellipse(x+d*hr*.45,hy-hr*1.5,hr*.11,hr*.6,d*.12,0,7); g.fill(); }); }
    if(C.ear==='panda'){ g.fillStyle='#111827'; [-1,1].forEach(d=>{ g.beginPath(); g.arc(x+d*hr*.75,hy-hr*.8,hr*.36,0,7); g.fill(); }); }
    if(C.ear==='frog'){ g.fillStyle=C.fur; [-1,1].forEach(d=>{ g.beginPath(); g.arc(x+d*hr*.55,hy-hr*.85,hr*.36,0,7); g.fill(); }); }
    g.fillStyle=hc; if(C.box){ rr(g,x-hr*1.05,hy-hr,hr*2.1,hr*1.9,hr*.2); g.fill(); } else { g.beginPath(); g.arc(x,hy,hr,0,7); g.fill(); }
    if(!C.fur&&!C.hood){ g.fillStyle=C.hair||'#2b2118'; g.beginPath(); g.arc(x,hy-s*.02,hr,Math.PI*1.05,Math.PI*1.95+.9); g.fill(); g.beginPath(); g.ellipse(x,hy-s*.04,hr,hr*.76,0,Math.PI,0); g.fill(); }
    if(C.ring){ g.strokeStyle=C.ring; g.lineWidth=s*.035; g.beginPath(); g.arc(x,hy,hr,0,7); g.stroke(); }
    if(C.band){ g.strokeStyle=C.band; g.lineWidth=s*.05; g.beginPath(); g.moveTo(x-hr*.95,hy-hr*.25); g.lineTo(x+hr*.95,hy-hr*.25); g.stroke(); const f=Math.sin(now/150)*s*.04; g.lineWidth=s*.035; g.beginPath(); g.moveTo(x,hy-hr*.25); g.lineTo(x+s*.16,hy+f); g.moveTo(x,hy-hr*.25); g.lineTo(x+s*.2,hy+s*.08-f); g.stroke(); }
    if(C.ant){ g.strokeStyle='#64748b'; g.lineWidth=s*.025; [-1,1].forEach(d=>{ if(C.box&&d<0) return; const ax=x+(C.box?0:d*hr*.5), ay=hy-hr*(C.box?1:.85); g.beginPath(); g.moveTo(ax,ay); g.lineTo(ax+(C.box?0:d*hr*.25),ay-hr*.6); g.stroke(); g.fillStyle=C.ant; g.beginPath(); g.arc(ax+(C.box?0:d*hr*.25),ay-hr*.65,s*.035,0,7); g.fill(); }); }
    if(C.plume){ g.fillStyle=C.plume; g.beginPath(); g.ellipse(x,hy-hr*1.15,hr*.2,hr*.5,0,0,7); g.fill(); }
    if(C.spike){ g.fillStyle=C.spike; [-.5,0,.5].forEach(d=>tri(g,x+d*hr-s*.04,hy-hr*.8,x+d*hr+s*.04,hy-hr*.8,x+d*hr,hy-hr*1.35)); }
    if(C.what&&!eq.hat){ g.fillStyle=C.what; tri(g,x-hr*1.0,hy-hr*.5,x+hr*1.0,hy-hr*.5,x+hr*.2,hy-hr*2.5); g.beginPath(); g.ellipse(x,hy-hr*.5,hr*1.5,hr*.3,0,0,7); g.fill(); g.fillStyle='#facc15'; g.font=`${s*.12}px serif`; g.textAlign='center'; g.fillText('★',x+hr*.05,hy-hr*1.1); }
  }
  g.shadowBlur=0;
  const hat=eq.hat||C.hat2; if(hat&&HATS[hat]) hatDraw(g,hat,x,hy-hr*.75,s*.42);
  if(eq.face&&IT[eq.face]){ g.font=`${s*.22}px serif`; g.textAlign='center'; g.fillStyle='#000'; if(DROPS.includes(eq.face)) emo(g,'@'+eq.face,x,hy+hr*.5,s*.3); else g.fillText(IT[eq.face][1],x,hy+hr*.35); }
  g.restore();
}
/* エフェクト（走ると 体から 出る） */
const FXP=[];
function fxDraw(g,W,H){ const fx=EQ().fx, me=G.me; if(fx&&FXS[fx]&&me&&G.on&&G.speed>0.8&&Math.random()<0.5){
    const e=fx==='fx_rainbow'?['🌈','✨','⭐'][Math.floor(Math.random()*3)]:FXS[fx][1]; FXP.push({x:me.x+(Math.random()-.5)*W*.06,y:me.y+(Math.random()-.3)*H*.08,vx:(Math.random()-.5)*1.5,vy:1.5+Math.random()*2,l:1,e,s:H*(.03+Math.random()*.02)}); }
  try{ const q=EQ(), ft=G.foot;
    const kk=kumi(), R=Math.random;
    if(kk&&me&&(G.cd>0?R()<.16:G.on&&G.speed>.8&&R()<.2)) FXP.push({x:me.x+(R()-.5)*W*.16,y:me.y+(R()-.3)*H*.16,vx:(R()-.5)*2.4,vy:.4-R()*2.2,l:1,e:kk[2][R()<.6?0:1],s:H*(.028+R()*.02)});
    if(me&&G.on&&G.jy>.08&&!(ST.ctrl==='cam'&&ST.self)&&R()<.28){ const t=toku(); FXP.push({x:me.x+(R()-.5)*W*.17,y:me.y+(R()-.4)*H*.18,vx:(R()-.5)*3,vy:(R()-.3)*3,l:1,e:t[2][R()<.6?0:1],s:H*(.032+R()*.02)}); }
    if(me&&G.on&&G.jy>.08){ const jf={jfx_dolphin:D3?0:['@jfx_dolphin','💧'],jfx_oodama:D3?0:['🎆','✨','🌟'],jfx_firework:['✨','🌟','💥'],jfx_thunder:['⚡'],jfx_balloon:D3?0:['🎈']}[q.jfx]; if(jf&&R()<.3) FXP.push({x:me.x+(R()-.5)*W*.2,y:me.y-H*.06+(R()-.5)*H*.2,vx:(R()-.5)*2,vy:q.jfx==='jfx_balloon'?-2:1,l:1,e:jf[Math.floor(R()*jf.length)],s:(q.jfx==='jfx_dolphin'?Math.min(H,W*.8):H)*(.04+R()*.03),gr:q.jfx==='jfx_firework'?1.03:0}); }
    if(q.trail&&IT[q.trail]&&!(D3&&/rainbow|foot|milky|dino/.test(q.trail))&&ft&&G.on&&G.speed>0.8&&Math.random()<0.22) FXP.push({x:ft.x+(Math.random()-.5)*W*.05,y:ft.y,vx:(Math.random()-.5)*.6,vy:2.2+Math.random()*1.5,l:1,e:q.trail==='trail_milky'?'⭐':q.trail==='trail_dino'?'@trail_dino':IT[q.trail][1],s:H*.03,gr:1.012});
    if(q.jfx==='jfx_star'&&me&&G.on&&G.jy>0.08&&Math.random()<0.6) FXP.push({x:me.x+(Math.random()-.5)*W*.09,y:me.y+(Math.random()-.2)*H*.1,vx:(Math.random()-.5)*2,vy:1+Math.random()*2,l:1,e:['💫','✨','⭐'][Math.floor(Math.random()*3)],s:H*.035});
  }catch(e){}
  for(let i=FXP.length-1;i>=0;i--){ const f=FXP[i]; f.x+=f.vx; f.y+=f.vy; f.l-=.025; if(f.gr) f.s*=f.gr; if(f.l<=0){ FXP.splice(i,1); continue; }
    g.globalAlpha=f.l; emo(g,f.e,f.x,f.y,f.s); }
  g.globalAlpha=1; }
function rr(g,x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }
function hud(g,W,H){ if(!G.on&&!G.done) return; const f=Math.max(16,W/45);
  g.textAlign='left'; g.font=`${f*1.3}px Fredoka, sans-serif`;
  const box=(x,txt,c)=>{ g.fillStyle='rgba(0,0,0,.45)'; const w=etw(g,txt)+f*1.2; rr(g,x,f*.6,w,f*2,f*.6); g.fill(); g.fillStyle=c||'#fff'; etx(g,txt,x+f*.6,f*2.05); return x+w+f*.5; };
  let x=f*.6; x=G.mode==='num'?box(x,`${Math.min(3,G.pz.nm.list.length+1)} / 3回目`):box(x,`⏱ ${Math.ceil(G.time)}`,G.time<=10?'#fca5a5':'#fff'); if(!TOSS[G.mode]&&G.mode!=='dodge'&&G.mode!=='num') x=box(x,`🏁 ${Math.floor(G.dist)}m`); { x=box(x,`🪙 ${G.coins}`,'#FFE08A'); } if(G.hits) box(x,`💥 ${G.hits}`,'#fecaca');
  /* 走りメーター */
  const I=input(), mw=W*.22, mx=f*.6, my=f*3.2; if(!STATIC[G.mode]&&G.mode!=='dodge'){ g.fillStyle='rgba(0,0,0,.45)'; rr(g,mx,my,mw+f*1.6,f*1.5,f*.5); g.fill();
  g.fillStyle='#fff'; g.font=`${f*.9}px "Klee One", sans-serif`; etx(g,'🏃',mx+f*.3,my+f*1.1); g.fillStyle='rgba(255,255,255,.25)'; rr(g,mx+f*1.4,my+f*.4,mw,f*.7,f*.35); g.fill();
  const sp=clamp(G.speed/DIFFS[ST.diff].vmax,0,1); g.fillStyle=sp>.7?'#4ade80':sp>.35?'#facc15':'#f87171'; rr(g,mx+f*1.4,my+f*.4,Math.max(f*.7,mw*sp),f*.7,f*.35); g.fill();
  if(G.cd<=0){ const r=I.run, lab=r<0.15?['とまってるよ','#fca5a5']:r<0.45?['ゆっくり','#fde68a']:r<0.8?['いいね！','#bbf7d0']:['はやい！🔥','#86efac'];
    g.font=`${f*1.1}px "Klee One", sans-serif`; const lw=etw(g,lab[0])+f*1.2, lx=mx+mw+f*2.1; g.fillStyle='rgba(0,0,0,.45)'; rr(g,lx,my,lw,f*1.5,f*.5); g.fill(); g.fillStyle=lab[1]; etx(g,lab[0],lx+f*.6,my+f*1.12); } }
  /* 足あと（1歩 数えるたびに 出る） */
  const now=performance.now(), pp=proj(PR,W,H), px=laneX(G.px,pp.p,W);
  STEPFX.forEach(s=>{ const a=(now-s.t)/700; if(a>1) return; g.globalAlpha=1-a; emo(g,'@'+(SHOEP[EQ().shoe]?EQ().shoe:'trail_foot'),px+(s.side?1:-1)*W*.07,pp.y-H*.02-a*H*.08,H*.06); }); g.globalAlpha=1; g.textAlign='left';
  /* モードの 表示（右下） */
  if(G.cd<=0){ let mt=''; if(G.mode==='ghost'&&G.ghostM){ const gd=G.ghostM*Math.max(0,ST.dur-G.time)/ST.dur, df=Math.round(G.dist-gd); mt=`👻 ${G.ghostName||''} ${df>=0?'より '+df+'m 前！':'まで あと '+(-df)+'m'}`; }
    else if(G.mode==='pose') mt=`🧘 ポーズ ${G.poses}こ`; else if(G.mode==='fruit') mt=`${G.ev?EVS[G.ev].nm.split(' ')[0]:'🍎'} ${G.fruits}こ`; else if(G.mode==='side') mt=`↔️ ${G.side}回`; else if(G.mode==='daruma') mt=`🎎 ピタッ ${G.dar.ok||0}回`+(G.caught?`　✕ ${G.caught}回`:''); else if(G.mode==='dodge') mt=`⚽ ${G.dodge}回 よけた`;
    else if(G.mode==='num') mt=G.pz.nm.best?`🔟 さいこう ${nmT(G.pz.nm.best)}びょう`:'🔟 10まで いそげ！'; else if(G.mode==='ninja') mt=`🥷 ${G.cnt}こ せいこう`; else if(G.mode==='nawa') mt=`🪢 ${G.pz.nw.n}人で ${G.cnt}回`; else if(G.mode==='keeper') mt=`🧤 ${G.cnt}こ 止めた`; else if(G.mode==='dance') mt=`💃 ${G.cnt}こ まね できた`;
    else if(G.mode==='target') mt=`🎯 ${G.cnt}点（${G.th.hit}こ 当たり）`; else if(G.mode==='far') mt=`☄️ さいこう ${G.th.best}m`; else if(G.mode==='dojo') mt=`🥋 ○ ${G.cnt}こ　ゴールド ${G.th.gold}回`;
    else if(G.mode==='warmup') mt=`🤸 ${G.cnt} / ${WU.length}`; else if(G.mode==='pair') mt='👫 ペア';
    else if(G.mode==='punch') mt=`🥊 ${G.cnt}こ`; else if(G.mode==='climb') mt=`🧗 ${(G.cnt*.5).toFixed(1)}m`; else if(G.mode==='rope') mt=`🪢 ${G.cnt}回`; else if(G.mode==='row') mt=`🚣 ${G.cnt}回`; else if(G.mode==='balance') mt=`🦩 さいこう ${G.bal.best.toFixed(1)}びょう`;
    else if(G.mode==='limbo') mt=`🌊 ${G.cnt}本 くぐった`; else if(G.mode==='calc') mt=`🔢 正かい ${G.cnt}問`; else if(G.mode==='reverse') mt=`🚦 ${G.cnt}回`; else if(G.mode==='flag') mt=`🎌 ${G.cnt}回`; else if(G.mode==='practice') mt='🔰 れんしゅう中（コインは 入らないよ）';
    else if(G.mode==='rhythm') mt=`🎵 Perfect ${G.perfect}　Good ${G.good}`; else if(G.mode==='circuit') mt=`💪 ゲート ${G.gates}こ クリア`; else if(G.mode==='boss') mt=G.bossWin?'⚔️ ボスを たおした！':`🐲 ${G.boss[1]} のこり ${G.bossHp}`;
    if(mt){ g.font=`${f*1.1}px "Klee One", sans-serif`; const mk=mdDraw(g,G.mode,-999,-999,9); if(mk) mt='　　'+mt.slice(mt.indexOf(' ')+1); const w2=etw(g,mt)+f*1.2; g.fillStyle='rgba(0,0,0,.5)'; rr(g,W-w2-f*.6,H-f*2.4,w2,f*1.6,f*.6); g.fill(); g.fillStyle='#fff'; g.textAlign='left'; etx(g,mt,W-w2,H-f*1.3); if(mk) mdDraw(g,G.mode,W-w2+f*.85,H-f*1.75,f*3); } }
  if(G.gate){ const T=G.gate.task; g.textAlign='center'; g.font=`bold ${H*.09}px "Kaisei Decol", "Klee One", serif`; g.lineWidth=H*.012; g.strokeStyle='rgba(76,29,149,.9)';
    const tx=`${T.e} ${sitT(T.jp)}　${Math.min(G.gate.c,T.n)} / ${T.n}`; etx(g,tx,W/2,H*.32,0,1); g.fillStyle='#fff'; etx(g,tx,W/2,H*.32); g.textAlign='left'; }
  if(G.mode==='calc'&&G.cd<=0){ const Q=G.objs.find(o=>o.t==='quiz'&&!o.done); if(Q){ g.textAlign='center'; const tx=Q.tx||Q.q+' ＝ ？'; let fs=H*.085; g.font=`bold ${fs}px Fredoka, "Klee One", sans-serif`; { const pp=$('pip'), pr=pp&&pp.offsetParent?pp.getBoundingClientRect():null, lim=pr&&pr.top<innerHeight*.3&&pr.bottom<innerHeight*.5?Math.max(W*.42,(pr.left/innerWidth*W-W/2)*2-W*.04):W*.86, w0=etw(g,tx); if(w0>lim){ fs*=lim/w0; g.font=`bold ${fs}px Fredoka, "Klee One", sans-serif`; } } const tw=etw(g,tx)+H*.06; g.fillStyle='rgba(255,255,255,.95)'; rr(g,W/2-tw/2,H*.13,tw,H*.12,H*.03); g.fill(); g.fillStyle='#1d4ed8'; etx(g,tx,W/2,H*.215); g.textAlign='left'; } }
  if(G.on&&G.cd<=0){ const lv=RAMPED[G.mode]?1+Math.floor(ramp()*4.999):0, cb=G.combo>=2&&!NOCOMBO[G.mode], pop=cb?1+Math.max(0,1-(performance.now()-G.comboT)/250)*.35:1;
    if(cb||lv){ const c3=cb&&wdOK, tx=(cb&&!c3?'🔥 '+G.combo+' れんぞく':'')+(cb&&!c3&&lv?'　':'')+(lv?'⚡ レベル'+lv:''); g.font=`bold ${f*.95*(c3?1:pop)}px "Klee One", sans-serif`; g.textAlign='left'; const tw=etw(g,tx); g.fillStyle=cb&&!c3&&G.combo>=5?'rgba(220,38,38,.85)':'rgba(15,23,42,.6)'; const Bx=STATIC[G.mode]&&!TOSS[G.mode]?stageBox(W,H):null, ly=!Bx?H*.2:W<H?Bx.y+Bx.h+8+f*.5:f*.8, lx=Bx&&W>=H?W-tw-f*1.5:f*.5;   /* わくの ある ゲームでは、文字に 重ならない ところ（右上・たて長なら わくの 下） */
      const p2=c3?1:pop; if(tx){ rr(g,lx,ly,tw+f,f*1.6*p2,f*.8); g.fill(); g.fillStyle='#fff'; etx(g,tx,lx+f*.5,ly+f*1.13*p2); } if(c3){ const R2=Bx&&W>=H; comboDraw(g,G.combo,R2?W-f*.5:f*.5,ly+(tx?f*1.7:0)+f*1.35,f*2.5*pop,R2); } } }
  if(G.on&&G.fever>0){ const a=G.fever/8, hue=Math.floor(performance.now()/6)%360, gw=Math.max(W,H)*.05; g.save(); g.lineWidth=gw; g.strokeStyle=`hsla(${hue},95%,62%,.55)`; g.strokeRect(0,0,W,H); g.lineWidth=gw*.4; g.strokeStyle=`hsla(${(hue+70)%360},95%,70%,.8)`; g.strokeRect(0,0,W,H); g.restore();
    const fw=W*.34, fx=W/2-fw/2, fy=H*.885; g.textAlign='center'; g.font=`bold ${f*1.5}px Fredoka, "Klee One", sans-serif`; g.lineWidth=f*.3; g.strokeStyle='rgba(30,10,60,.85)'; const tx='FEVER!　コイン 2ばい'; g.strokeText(tx,W/2,fy); g.fillStyle=`hsl(${hue},95%,75%)`; etx(g,tx,W/2,fy); g.fillStyle='rgba(0,0,0,.45)'; rr(g,fx,fy+f*.5,fw,f*.6,f*.3); g.fill(); g.fillStyle=`hsl(${hue},95%,62%)`; rr(g,fx,fy+f*.5,Math.max(f*.6,fw*a),f*.6,f*.3); g.fill(); g.textAlign='left'; }
  /* すわって あそぶ：動かし方の めやす */
  if(ST.sit&&G.on&&!STATIC[G.mode]){ g.font=`${f*.85}px "Klee One", sans-serif`; g.textAlign='left'; const tx=G.mode==='dodge'?'💺 よける＝体を 左右に かたむける':G.mode==='daruma'?'💺 走る＝うでを ふる　止まる＝うでを 止める':'💺 走る＝うでを ふる　とぶ＝手を 上　しゃがむ＝かがむ　よける＝かたむく', sw2=Math.min(etw(g,tx),W-f*2.4), hy=H-f*2-70*W/$('cv').clientWidth; g.fillStyle='rgba(0,0,0,.45)'; rr(g,f*.6,hy,sw2+f,f*1.5,f*.5); g.fill(); g.fillStyle='#fff'; etx(g,tx,f*1.1,hy+f*1.05,sw2); }
  /* カウントダウン・メッセージ */
  g.textAlign='center';
  const kk=G.cd>0&&!STATIC[G.mode]&&!ST.lite?kumi():null, cx=kk?Math.min(W*.5+H*.36,W-H*.09):W/2;   /* おそろいの きめポーズを 文字で かくさない */
  if(G.cd>0){ if(kk) bigText(g,'おそろい！ '+kk[0],W/2,H*.2,Math.min(H*.055,W*.058),'#fff','rgba(234,88,12,.92)'); }
  if(G.cd>0){ g.font=`${H*(G.cd>3.2?.16:.25)}px Fredoka, sans-serif`; g.fillStyle='#fff'; g.strokeStyle='#085041'; g.lineWidth=H*.015; const t=String(Math.ceil(G.cd)); if(!wdDraw(g,'c'+t,cx,H*.42,H*(G.cd>3.2?.26:.36)*(1+.35*Math.max(0,(G.cd%1)-.75)/.25))){ g.strokeText(t,cx,H*.5); g.fillText(t,cx,H*.5); }
    g.font=`${f*1.4}px "Klee One", sans-serif`; const sub=sitT(({num:'数字を さがす じゅんび！',ninja:'しゅぎょうの じゅんび！',nawa:'👫 みんなで よこに ならぼう！',keeper:'ゴールを まもる じゅんび！',dance:'おどる じゅんび！',target:'投げる じゅんび！ 手には 何も 持たないでね',far:'思いきり 投げる じゅんび！',dojo:'お手本を よく 見よう！',pose:'ポーズの じゅんび！',fruit:'手を うごかす じゅんび！',side:'まん中の 線に 立とう！',daruma:'だるまさんが ころんだ！',dodge:'よける じゅんび！',punch:'的を タッチする じゅんび！',climb:'手と ひざを 上げる じゅんび！',rope:'ジャンプの じゅんび！',row:'りょう手を 上げる じゅんび！',balance:'かた足で 立つ じゅんび！',limbo:'くぐる じゅんび！',calc:'答えの 道へ よけよう！',reverse:'はんたいに うごくよ！',flag:'りょう手を 下げて まとう！',practice:'いろいろ うごいて みよう！',warmup:'お手本の とおりに うごこう！',pair:'👫 2人で いっしょに 走ろう！'})[G.mode]||'その場で 走る じゅんび！');
    g.strokeText(sub,W/2,H*(kk?.9:.62)); g.fillText(sub,W/2,H*(kk?.9:.62)); }
  else if(G.msgT>0){ g.font=`${f*2.2}px "Kaisei Decol", "Klee One", serif`; g.lineWidth=f*.35; g.strokeStyle='rgba(8,80,65,.9)'; { const my=H*(TOSS[G.mode]?(W<H?.335:.26):STATIC[G.mode]?.78:G.mode==='calc'||G.mode==='daruma'?.4:.3); if(!WSAY[G.msg]||!wdDraw(g,WSAY[G.msg],W/2,my-f*.7,f*(WSAY[G.msg]==='jump'?4.6:6.6)*(1+Math.max(0,G.msgT-.9)*1.6),W*.86)){ g.strokeText(G.msg,W/2,my); g.fillStyle=G.msgCol; g.fillText(G.msg,W/2,my); } } }
  if(G.lost){ g.fillStyle='rgba(15,23,42,.78)'; g.fillRect(0,0,W,H); g.textAlign='center'; g.fillStyle='#fff'; g.font=`bold ${H*.09}px "Kaisei Decol", "Klee One", serif`; g.fillText('📷 カメラに もどって きてね',W/2,H*.45);
    g.font=`${H*.045}px "Klee One", sans-serif`; g.fillText('体が うつると、つづきから はじまるよ（時間は 止まって いるよ）',W/2,H*.56); g.textAlign='left'; }
}
function pipDraw(){ const I=input(); drawBones($('pipCv'),M.lm,I.jump?'#facc15':I.squat?'#60a5fa':'#4ade80');
  if(base&&base.legs&&M.lm&&M.hipY!=null&&!TOSS[G.mode]&&G.mode!=="dodge"){ const cv=$('pipCv'), g=cv.getContext('2d'), W=cv.width, H=cv.height, T=base.torso;
    const ly=(M.hipY+(base.kneeD[0]+base.kneeD[1])/2-LIFT_UP*T)*H, up=M.leg[0].up||M.leg[1].up;
    g.setLineDash(up?[]:[8,6]); g.strokeStyle=up?'#4ade80':'#facc15'; g.lineWidth=up?6:3; g.beginPath(); g.moveTo(0,ly); g.lineTo(W,ly); g.stroke(); g.setLineDash([]);
    g.font=`bold ${Math.max(11,W/16)}px sans-serif`; g.fillStyle=up?'#4ade80':'#facc15'; g.textAlign='left'; g.fillText(up?'👣 OK!':'ひざを ここまで',6,ly-6); }
  { const cv=$('pipCv'), g=cv.getContext('2d'), W=cv.width, tx=!M.lm?'':I.jump?'⤴ ジャンプ！':I.squat?'⤵ しゃがみ！':I.lane<0?'◀ 左':I.lane>0?'右 ▶':'';
    if(tx){ g.font=`bold ${Math.max(14,W/9)}px sans-serif`; g.textAlign='center'; g.lineWidth=4; g.strokeStyle='rgba(0,0,0,.7)'; g.strokeText(tx,W/2,W/8+4); g.fillStyle=I.jump?'#facc15':I.squat?'#60a5fa':'#fff'; g.fillText(tx,W/2,W/8+4); } }
  $('pipTag').textContent=G.mode==='nawa'?'👥 '+PAIR.n+'人 見えて いるよ':G.mode==='pair'?(PAIR.n>=2?'👫 2人を 見て いるよ':'👫 2人で うつってね'):M.lm&&M.people>1?'👥 大きく うつって いる 人を 見て いるよ':!M.lm?'うつって いないよ':I.jump?'⤴ ジャンプ':I.squat?'⤵ しゃがみ':I.lane<0?'◀ 左':I.lane>0?'右 ▶':'まん中'; }

/* ---------- キーボード・タッチ ---------- */
function act(k,down){ const t=performance.now();
  if(k==='L'&&down) KB.lane=Math.max(-1,KB.lane-1); if(k==='R'&&down) KB.lane=Math.min(1,KB.lane+1);
  if(k==='J'&&down) KB.jumpUntil=t+600; if(k==='S') KB.squat=down; }
addEventListener('keydown',e=>{ if(e.key==='Escape') pauseGame(); });
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&G.on&&!G.paused) pauseGame(); });

function pauseGame(){ if(!G.on) return; G.paused=true; $('over').className='on';
  $('overBody').innerHTML=`<h2>${wh('pause','pause','⏸ ひと休み')}</h2><p>息を ととのえよう。</p><div class="row" style="justify-content:center"><button class="btn" onclick="resume()">▶ つづける</button><button class="btn g" onclick="quit()">やめる</button></div>`; }
function resume(){ $('over').className=''; G.paused=false; last=performance.now(); }
function quit(){ goalStop(); G.on=false; ST.king=false; $('over').className=''; cancelAnimationFrame(raf); cancelAnimationFrame(suRAF); stopCam(); M.lm=null;
  go('home'); refresh(); }

/* ---------- けっか ---------- */
function modeLine(res){ if(PLUS[G.mode]) return plusLine(); if(G.mode==='ghost') return `<p style="font-size:20px">👻 ${res.ghostWin?'ゴーストに 勝った！ ＋10まい':'ゴーストに おしかった！（'+(G.ghostName||'')+' '+G.ghostM+'m）'}</p>`;
  if(G.mode==='rhythm') return `<p style="font-size:20px">🎵 Perfect ${G.perfect}回・Good ${G.good}回</p>`; if(G.mode==='circuit') return `<p style="font-size:20px">💪 おだいゲート ${G.gates}こ クリア！</p>`;
  if(G.mode==='boss') return `<p style="font-size:20px">${G.bossWin?`⚔️ ${G.boss[1]}を たおした！ ＋${G.king?50:20}まい`:'🐲 '+G.boss[1]+'の のこり '+G.bossHp+'。おしい！'}</p>`;
  const C=G.cnt, big=s=>`<p style="font-size:22px">${s}</p>`;
  if(G.mode==='target') return big(`🎯 <b>${C}点</b>！（${G.th.n}回 投げて ${G.th.hit}こ 当たり）`); if(G.mode==='far') return big(`☄️ さいこう <b>${G.th.best}m</b>！（${G.th.list.map(d=>d+'m').join('・')||'0回'}）`)+'<p class="muted">きょりは ゲーム用の めやす。本当の ボール投げの 記録とは ちがうよ。</p>'; if(G.mode==='dojo') return big(`🥋 ○を <b>${C}こ</b>、ゴールドボール <b>${G.th.gold}回</b>！`);
  if(G.mode==='warmup') return big(C>=WU.length?'🤸 じゅんびうんどう <b>ぜんぶ できた！</b>':`🤸 じゅんびうんどう <b>${C} / ${WU.length}</b> できた`); if(G.mode==='pair') return big(`👫 2人で <b>${res.m}m</b> 走った！（2人の 歩数：${G.pairSteps||0}歩）`);
  if(G.mode==='punch') return big(`🥊 的を <b>${C}こ</b> タッチ！`); if(G.mode==='climb') return big(`🧗 かべを <b>${(C*.5).toFixed(1)}m</b> のぼった！`);
  if(G.mode==='rope') return big(`🪢 なわとび <b>${C}回</b>（れんぞく さいこう ${G.rp.best}回）`); if(G.mode==='row') return big(`🚣 <b>${C}回</b> こいで ${res.m}m すすんだ！`);
  if(G.mode==='balance') return big(`🦩 さいこう <b>${G.bal.best.toFixed(1)}びょう</b> がまん できた！`); if(G.mode==='limbo') return big(`🌊 バーを <b>${C}本</b> くぐった！`);
  if(G.mode==='calc') return big(`📚 ${((typeof MANABI!=="undefined")&&(MANABI.SUBJ.find(x=>x[0]===(G.subj||'san'))||[])[2])||'さんすう'} <b>${C}問</b> 正かい！`); if(G.mode==='reverse') return big(`🚦 はんたいゲーム <b>${C}回</b> 正かい！`); if(G.mode==='flag') return big(`🎌 はたあげ <b>${C}回</b> 正かい！`);
  if(G.mode==='pose') return `<p style="font-size:20px">🧘 まねっこポーズ ${G.poses}こ できた！</p>`; if(G.mode==='fruit') return `<p style="font-size:20px">${G.ev?EVS[G.ev].nm:'🍎 フルーツ'} ${G.fruits}こ ゲット！</p>`;
  if(G.mode==='side') return `<p style="font-size:24px">↔️ はんぷく横とび <b>${G.side}回</b>（20びょう）</p>`;
  if(G.mode==='daruma') return `<p style="font-size:20px">🎎 ${G.caught?'見つかった：'+G.caught+'回':'1回も 見つからなかった！ すごい！'}　ピタッ ${G.dar.ok||0}回${!G.caught&&res.m>=50?' ＋5まい':''}</p>`; return ''; }
async function endGame(){ if(G.mode==='num') G.dur=Math.max(10,Math.round(G.pz.c/1000)); G.on=false; G.done=true; SE.end();
  const res={m:TOSS[G.mode]?0:Math.floor(G.dist),coin:G.coins,dodge:G.dodge,jump:G.jumpOK,squat:G.squatOK,hit:G.hits,steps:Math.max(0,M.stepCount-G.stepStart),sec:G.dur,diff:G.diff,cnt:G.cnt,poses:G.poses,fruits:G.fruits,side:G.side,caught:G.caught,ctrl:ST.ctrl,course:EQ().course.replace('course_',''),mode:G.mode,ev:G.ev||undefined,perfect:G.perfect,ghostWin:G.mode==='ghost'&&G.ghostM>0&&G.dist>G.ghostM,bossWin:G.bossWin,gates:G.gates,ura:!!G.uraK,king:G.king};
  res.act=Math.round((res.steps+4*Math.max(0,(M.jumps||0)-(G.pj0||0))+4*(G.sqN||0)+(TOSS[G.mode]?6*G.th.n:(G.mode==='nawa'||G.mode==='keeper'||G.mode==='ninja'?4:2)*(G.cnt||0))+2*(G.fruits||0)+5*(G.poses||0)+2*(G.laneN||0)+(G.pairSteps||0))*60/Math.max(10,G.dur));
  { const CNTM={ninja:'こ',nawa:'回',keeper:'こ',dance:'こ',target:'点',far:'m',dojo:'こ',punch:'こ',climb:'回',rope:'回',row:'回',limbo:'本',calc:'問',reverse:'回',flag:'回',warmup:'こ',balance:'びょう',dodge:'回'}; res.unit=CNTM[G.mode]||(G.mode==='pose'?'こ':G.mode==='fruit'?'こ':G.mode==='side'?'回':'m');
    res.val=G.mode==='dodge'?G.dodge:CNTM[G.mode]?G.cnt:G.mode==='pose'?G.poses:G.mode==='fruit'?G.fruits:G.mode==='side'?G.side:res.m; res.combo=G.comboMax||0; }
  if(G.mode==='num'){ res.tm=Math.round(G.pz.nm.best/10); res.df=({easy:1,normal:2,hard:3}[G.diff]||2)+(ST.sit?3:0); res.val=0; }   /* tm＝タイム（100分の1びょう）、df＝むずかしさ（すわりは べつの 記録） */
  res.score=Math.max(0,res.m+res.coin*10-res.hit*20);
  $('over').className='on'; if(G.mode!=='practice'&&EQ().goal) goalFx(EQ().goal);
  const body=(extra)=>`${TOSS[G.mode]?tossResult(res):PLUS[G.mode]||G.mode==='dodge'?plusResult(res):`<h2>${wh('goal','goal','🏁 ゴール！')}</h2><div style="font-family:Fredoka;font-size:64px;color:#F59E0B" class="pop">${res.score}点</div>
   <div class="legend" style="grid-template-columns:repeat(3,1fr);margin:10px 0">
    <div><div class="e">🏁</div><b>${res.m} m</b><span class="muted">走った きょり</span></div><div><div class="e">${icE("🪙")}</div><b>${res.coin}まい</b><span class="muted">コイン</span></div>
    <div><div class="e">👣</div><b>${ST.ctrl==='cam'?res.steps+'歩':'—'}</b><span class="muted">その場 走り</span></div>
    <div><div class="e">${icE(THEME().rock)}</div><b>${res.dodge}回</b><span class="muted">よけた</span></div><div><div class="e">🚧</div><b>${res.jump}回</b><span class="muted">ジャンプ 成功</span></div><div><div class="e">${icE(THEME().bug)}</div><b>${res.squat}回</b><span class="muted">しゃがみ 成功</span></div></div>
   <p>${res.hit?`ぶつかった：${res.hit}回`:'ノーミス！ すごい！🎉'}</p>`}${modeLine(res)}${ST.ctrl==='cam'?`<p>💓 うんどうの 強さ：<b>${res.act<35?'かるい':res.act<80?'ふつう':'しっかり'}</b>${G.slow&&!ST.lite?'　<span class="muted">（うごきが おもい ときは、じゅんびの「⚡ うごき」を「かるい」に して みよう）</span>':''}</p>`:''}${extra||'<p class="muted">記録を ほぞん中…</p>'}
   <div class="row" style="justify-content:center"><button class="btn o" onclick="again()">もう一回 ▶</button><button class="btn g" onclick="quit()">おわる</button></div>`;
  if(G.mode==='practice'){ $('overBody').innerHTML=`<h2>${wh('prac','goal','🔰 れんしゅう おわり')}</h2><p style="font-size:20px">👣 ${res.steps}歩　⤴ ジャンプ ${(M.jumps||0)-G.pj0}回</p><p class="muted">うまく 読みとられない ときは、頭から 足まで うつる 場所に 立って、へやを 明るく して みよう。</p>
    <div class="row" style="justify-content:center"><button class="btn o" onclick="again()">もう一回 ▶</button><button class="btn g" onclick="quit()">おわる</button></div>`; return; }
  try{ const r=await run('saveRun',ST.no,res); rankView(r.board); ST.me=r.me; shopView(); chips(); meView();
    const parts=[`とった ${res.coin}`].concat(r.exBonus?[`💓 うんどう ${r.exBonus}`]:[],Math.floor(res.m/50)?[`きょり ${Math.floor(res.m/50)}`]:[],r.modeBonus?[`モード ${r.modeBonus}`]:[],r.dayBonus?[`きょう はじめて ${r.dayBonus}`]:[],r.firstBonus?[`きょう はじめての ゲーム ${r.firstBonus}`]:[],r.restBonus?[`🍵 休けいの ごほうび ${r.restBonus}`]:[],r.missionBonus?[`ミッション ${r.missionBonus}`]:[],r.growBonus?[`⭐ ぼうけん ${r.growBonus}`]:[]);
    const earn=growNews(r.news)+`<p style="font-size:20px">🪙 <b>${r.earn}まい</b> ゲット！<span class="muted">（${parts.join('＋')}）</span>${r.me?`<br><span class="muted">いま もっている コイン：${r.me.coins}まい${r.me.streak?`　🔥 ${r.me.streak}日 れんぞく`:''}</span>`:''}</p>`
      +(G.comboMax>=3?`<p>🔥 さいこう <b>${G.comboMax}れんぞく</b>${G.comboCoin?`（コンボで ＋${G.comboCoin}まい）`:''}${G.feverCoin?`（フィーバーで ＋${G.feverCoin}まい）`:''}</p>`:'')
      +(G.mode==='num'?nmRank(r,res):r.prevBest>0&&G.mode!=='practice'?(res.val>r.prevBest?`<p class="pop" style="font-size:20px">📈 前の さいこう ${r.prevBest}${res.unit} → きょう <b>${res.val}${res.unit}</b>（＋${res.val-r.prevBest}${res.unit}）</p>`:res.val===r.prevBest?`<p>📈 前の さいこうと 同じ <b>${res.val}${res.unit}</b>！</p>`:`<p class="muted">📈 この モードの さいこう ${r.prevBest}${res.unit} まで、あと ${r.prevBest-res.val}${res.unit}</p>`):(res.val>0?`<p class="muted">📈 この モードの はじめての 記録：${res.val}${res.unit}</p>`:''))
      +((r.newItems||[]).filter(id=>ALLIDS().includes(id)).length?`<div class="pop wget">${wh('geti','gift','🎁 ごほうび ゲット！')}</div><p style="font-size:20px;margin-top:0">${r.newItems.filter(id=>ALLIDS().includes(id)).map(id=>itemFace(id)[0]+' '+itemFace(id)[1]).join('、')}（ショップで つけられるよ）</p>`:'')
      +((r.newBadges||[]).length?ttlGet(r.newBadges):'');
    $('overBody').innerHTML=body(earn+(G.mode==='num'?'':r.newBest?`<div class="pop wget">${wh('best','rank','🎉 自分の 最高記録 こうしん！')}</div>`:`<p class="muted">自分の 最高記録：${r.best}点</p>`)+restMsg()); }
  catch(e){ $('overBody').innerHTML=body('<p style="color:#b45309">⚠️ '+esc(e)+'</p>'); }
}
function again(){ if(ST.ctrl==='cam'&&stream&&base&&!restOK()) return; goalStop(); $('over').className=''; if(ST.ctrl==='cam'&&stream&&base){ startGame(); } else toSetup(); }

/* ---------- はじまり ---------- */
function refresh(){ run('getInit').then(r=>{ ST.roster=r.roster; ST.month=r.month; ST.box=r.box; if(ST.no&&!ST.roster.find(x=>x.no===ST.no)){ ST.no=null; ST.name=''; } seasonView(); whoView(); rankView(r.board); loadMe(); }).catch(e=>toast(String(e))); }
refresh();


