/* ゲームの あんない：Blender で えがいた 絵（modes.webp）・しゅるい分け・えらんだ ゲームの くわしい 説明。
   ゲームを ふやす とき → MART の さいごに ID、MCAT の どこか 1つ、MTAG に 1行（絵は blender/modeicons.py） */
const MART='normal ghost rhythm circuit boss dodge daruma pose fruit side punch climb rope row balance limbo calc reverse flag practice pair warmup target far dojo ninja nawa keeper dance num'.split(' ');
const mart=k=>{ if(k==='event') k='ev_'+EVK(); if(/^ev_/.test(k)) return `<i class="mart evart" style="background-position:${['yuki','haru','natsu','aki'].indexOf(k.slice(3))*100/3}% 0"></i>`; const i=MART.indexOf(k), r=Math.ceil(MART.length/6); return i<0?'':`<i class="mart" style="background-position:${i%6*20}% ${Math.floor(i/6)*100/(r-1)}%"></i>`; };
const MCAT=[['all','🌈 ぜんぶ',MART],['run','🏃 走る・よける','normal ghost boss rhythm circuit calc daruma dodge limbo'.split(' ')],['touch','✋ ねらって タッチ','num fruit punch keeper ninja'.split(' ')],['throw','☄️ 投げる','target far dojo'.split(' ')],
 ['train','💪 体を きたえる','rope side balance climb row'.split(' ')],['copy','👀 見て うごく','pose dance flag reverse warmup practice'.split(' ')],['team','👫 みんなで','pair nawa'.split(' ')]];
/* うごきの 大きさ（1〜3）・おもに つかう ところ・人数 */
const MTAG={normal:[3,'ぜんしん'],ghost:[3,'ぜんしん'],rhythm:[2,'足'],circuit:[3,'ぜんしん'],boss:[3,'ぜんしん'],dodge:[2,'足'],daruma:[2,'足'],pose:[1,'ぜんしん'],fruit:[2,'うで'],side:[3,'足'],punch:[3,'うでと 足'],climb:[2,'うでと 足'],rope:[3,'足'],row:[2,'うで'],balance:[1,'足'],limbo:[2,'足と こし'],calc:[2,'足と 頭'],reverse:[2,'ぜんしんと 頭'],flag:[1,'うでと 頭'],practice:[1,'ぜんしん'],pair:[3,'ぜんしん','2人'],warmup:[1,'ぜんしん'],target:[2,'うで'],far:[2,'うで'],dojo:[1,'うで'],ninja:[3,'ぜんしん'],nawa:[3,'足','2〜4人'],keeper:[2,'うで'],dance:[2,'ぜんしん'],num:[2,'うでと 目']};
const MCI={throw:'throw',copy:'copy',team:'team',touch:'hand',train:'dumb',run:'run'};
let mCat='all', mCols=0;
/* きょうの おすすめ：日づけで きまる 3つ（どの 端末でも 同じ） */
const mPick=(()=>{ const d=new Date(); let s=d.getFullYear()*372+d.getMonth()*31+d.getDate(); const L=MART.filter(k=>!['practice','pair','nawa','warmup'].includes(k)), o=[]; while(o.length<3){ s=(Math.imul(s,1103515245)+12345)&0x7fffffff; const k=L[(s>>8)%L.length]; if(!o.includes(k)) o.push(k); } return o; })();
const mName=k=>MODES[k][0].split(' ').slice(1).join(' ');
const mkey=k=>k==='event'?'ev_'+EVK():k;
function mCard(k){ const u=MODEUI[k]||['#10b981',''], g=ST.me&&ST.me.grow, r=g&&g.rk?g.rk[mkey(k)]||0:0, on=ST.mode===k;
  return `<button class="mode ${on?'on':''}" data-k="${k}" aria-pressed="${on}" style="--mc:${u[0]}" onclick="mSel('${k}')">${k==='event'?'<em class="mrec mev">⏳ きかんげんてい</em>':mPick.includes(k)?'<em class="mrec">⭐ きょうの おすすめ</em>':''}${k!=='practice'&&ST.me&&ST.me.played&&!ST.me.played.includes(k)?`<em class="mfst">🪙＋${ST.me.first}</em>`:''}${r?`<em class="mmed">${rkE(r)}</em>`:''}<span class="me">${mart(k)}</span><b${/[^ ]{8}/.test(mName(k))?' class="lg"':''}>${mName(k)}</b><small>${u[1]}</small></button>`; }
function mDetail(){ const k=ST.mode, u=MODEUI[k], t=MTAG[k]||[2,''], g=ST.me&&ST.me.grow, q=GROW.MEDAL[mkey(k)], r=g&&g.rk?g.rk[mkey(k)]||0:0, v=g&&g.md?g.md[mkey(k)]||0:0, nx=q&&q[1][r];
  const med=!g||!q?'':`<p class="mgoal">${v?`いま ${v}${q[2].replace(' いない','')}　`:''}${nx?`つぎの メダル ${rkE(r+1)} ${nx}${q[2]}`:rkE(4)+' メダル ぜんぶ ゲット！'}</p>`;
  return `<div class="mdet" style="--mc:${u[0]}"><span class="me">${mart(k)}</span><div class="mtx"><h3>${mName(k)}</h3><p>${MODES[k][1]}</p>${k==='event'?`<p class="mgoal">🎁 銅メダルで あいぼうの「${IT[EV().rew][0]}」が もらえるよ</p>`:''}<div class="mtags"><span>うごき <b>${'●'.repeat(t[0])}<i>${'●'.repeat(3-t[0])}</i></b></span><span>つかう ところ <b>${t[1]}</b></span><span>人数 <b>${t[2]||'1人'}</b></span></div>${med}<button class="mgo" onclick="toSetup()">▶ これで あそぶ</button></div></div>`; }
function menuView(){ const box=$('cMode'); if(!box) return; if(ST.mode==='event') mCat='all'; let L=MCAT.find(c=>c[0]===mCat)[2]; if(!L.includes(ST.mode)&&ST.mode!=='event'){ mCat='all'; L=MART; } if(mCat==='all') L=['event'].concat(L);
  $('mTabs').innerHTML=MCAT.map(c=>`<button class="chip ${mCat===c[0]?'on':''}" onclick="mTab('${c[0]}')">${MCI[c[0]]&&ui(MCI[c[0]])?ui(MCI[c[0]])+c[1].slice(c[1].indexOf(' ')):c[1]} <small>${c[2].length}</small></button>`).join('')+'<button class="chip mrnd" onclick="mRand()">🎲 おまかせ</button>';
  const H=L.map(mCard), n=Math.max(1,mCols||getComputedStyle(box).gridTemplateColumns.split(' ').length), i=L.indexOf(ST.mode);
  H.splice(Math.min(H.length,(Math.floor(i/n)+1)*n),0,mDetail()); box.innerHTML=H.join(''); }
/* えらんだ カードが 画面の 同じ ところに のこる ように する */
function mSel(k,go){ const card=()=>document.querySelector(`.mode[data-k="${k}"]`), top=()=>card()?card().getBoundingClientRect().top:null, y=top(), H=$('home');
  ST.mode=k; ST.king=false; saveSet(); chips(); SE.tick(); const z=top(); if(y!==null&&z!==null&&!go) H.scrollTop+=z-y;
  const d=document.querySelector('.mdet').getBoundingClientRect(), low=innerHeight-150;
  if(go) H.scrollBy({top:d.top-innerHeight*.25,behavior:'smooth'}); else if(d.bottom>low) H.scrollBy({top:Math.min(d.bottom-low,top()-16),behavior:'smooth'});
  if(card()&&!go) card().focus({preventScroll:true}); }
function mTab(c){ mCat=c; const L=MCAT.find(x=>x[0]===c)[2]; if(!L.includes(ST.mode)){ ST.mode=L[0]; ST.king=false; saveSet(); } chips(); SE.tick(); }
function mRand(){ const L=MART.filter(k=>k!==ST.mode&&!['practice','pair','nawa'].includes(k)), k=L[Math.floor(Math.random()*L.length)]; mCat='all'; mSel(k,true); toast(`🎲 ${mName(k)} に きまり！`); }
/* はばが かわって 1れつの 数が かわったら、説明の 場所も なおす */
addEventListener('DOMContentLoaded',()=>{ const b=$('cMode'); if(b&&window.ResizeObserver) new ResizeObserver(()=>{ if(!b.clientWidth) return; const n=getComputedStyle(b).gridTemplateColumns.split(' ').length; if(n!==mCols){ mCols=n; menuView(); } }).observe(b); });
