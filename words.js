/* 立体の 文字（words.webp）と 見出しの かざり（wicons.webp）。どちらも Blender で えがいた もの。
   下の 表は blender/pack_words.py が 書きかえる。WT＝ID:[よこの 位置, だん, はば, 文字] */
const WT={"clear":[0,0,966,"ミッション たっせい！"],"title":[0,1,921,"わたしの しょうごう"],"rank":[0,2,921,"きょうの ランキング"],"best":[0,3,919,"最高記録 こうしん！"],"gett":[0,4,888,"しょうごう ゲット！"],"trip":[0,5,842,"みんなで 日本たび"],"cam":[0,6,827,"カメラの じゅんび"],"prac":[0,7,827,"れんしゅう おわり"],"map":[0,8,825,"ウゴ！の ぼうけん"],"mission":[0,9,811,"今週の ミッション"],"geti":[0,10,809,"ごほうび ゲット！"],"jump":[0,11,773,"ナイスジャンプ！"],"who":[0,12,748,"だれが あそぶ？"],"mode":[0,13,748,"なにで あそぶ？"],"rec":[0,14,748,"わたしの きろく"],"data":[833,6,654,"記録の ひかえ"],"num":[894,4,602,"すうじタッチ"],"fever":[848,5,600,"フィーバー！"],"start":[972,0,506,"スタート！"],"go":[927,1,506,"スタート！"],"ren":[927,2,506,"れんぞく！"],"pause":[925,3,430,"ひと休み"],"prep":[833,7,415,"じゅんび"],"goal":[831,8,413,"ゴール！"],"end":[817,9,413,"おわり！"],"shop":[815,10,399,"ショップ"],"c1":[1254,7,144,"1"],"c2":[1250,8,144,"2"],"c3":[1236,9,144,"3"],"c4":[1220,10,144,"4"],"c5":[779,11,144,"5"],"k0":[929,11,144,"0"],"k1":[1079,11,144,"1"],"k2":[1229,11,144,"2"],"k3":[754,12,144,"3"],"k4":[904,12,144,"4"],"k5":[1054,12,144,"5"],"k6":[1204,12,144,"6"],"k7":[1354,12,144,"7"],"k8":[754,13,144,"8"],"k9":[904,13,144,"9"]}, WS=[1500,144,15], WI=["n1","n2","n3","map","shop","title","rec","rank","trip","mission","data","cam","pause","goal","gift"], WIC=5;
let wdOK=false; const WDI=new Image(), WII=new Image();
/* 文字の 絵。絵が 読めて いない ときは ふつうの 文字を 出す */
const wd=(k,alt)=>{ const q=WT[k], [X,H,R]=WS; return !wdOK||!q?(alt||(q?q[3]:'')):`<span class="wd" role="img" aria-label="${q[3]}" style="--r:${(q[2]/H).toFixed(4)};--x:${(-q[0]/H).toFixed(4)};--y:${-q[1]};--s:${(X/H).toFixed(4)}"></span>`; };
const wi=(k,alt)=>{ const i=WI.indexOf(k); return !wdOK||i<0?(alt||''):`<i class="wi" aria-hidden="true" style="background-position:${i%WIC*100/(WIC-1)}% ${Math.floor(i/WIC)*100/(Math.ceil(WI.length/WIC)-1)}%"></i>`; };
/* 見出し（かざり＋文字） */
const wh=(k,ic,alt)=>wdOK?`<span class="wh">${ic?wi(ic):''}${wd(k)}</span>`:alt;
/* ゲームの 画面（キャンバス）に かく。かけたら true */
function wdDraw(g,k,x,y,h,max){ const q=WT[k], [,H]=WS; if(!wdOK||!q) return false; let w=q[2]*h/H; if(max&&w>max){ h*=max/w; w=max; } g.drawImage(WDI,q[0],q[1]*H,q[2],H,x-w/2,y-h/2,w,h); return true; }
/* ゲーム中の かけ声 → 文字の 絵 */
const WSAY={'スタート！':'go','ナイスジャンプ！':'jump','フィーバー！！':'fever'};
/* ページの 見出しを 入れかえる：data-w="文字 かざり"。中の #streak などは のこす */
function wdPage(){ document.querySelectorAll('[data-w]').forEach(e=>{ const [k,ic]=e.dataset.w.split(' '), keep=[...e.children]; e.innerHTML=wh(k,ic); keep.forEach(c=>e.appendChild(c)); });
  document.querySelectorAll('[data-wi]').forEach(e=>{ e.innerHTML=wi(e.dataset.wi); e.classList.add('on'); }); }
Promise.all([[WDI,'words.webp?v=198c0574'],[WII,'wicons.webp?v=6e843adb']].map(([m,u])=>new Promise((r,j)=>{ m.onload=r; m.onerror=j; m.src=u; }))).then(()=>{ wdOK=true; wdPage(); try{ meView(); }catch(e){} },()=>{});
