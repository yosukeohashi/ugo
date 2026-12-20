/* 画面の 絵（どれも Blender で えがいた もの）
   ui.webp＝小さな 絵、places.webp＝コースの 島・日本たびの 名所・うごきかた、gacha.webp＝ガチャの きかいと カプセル。
   下の 表は blender/pack_ui.py が 書きかえる。文字の 中の 絵文字は、ここの EMU で 絵に おきかわる（絵が よめない ときは 絵文字の まま） */
const UIN=["aura_boss","aura_fire","aura_gold","aura_king","aura_rainbow","aura_star","aura_team","ball","bolt","bubble","bulb","chair","chest","chesto","clock","color_black","color_blue","color_gold","color_green","color_pink","color_purple","color_rainbow","color_red","color_yellow","copy","cracker","d1","d2","d3","dice","down","dumb","eyes","feather","flag","fx_classstar","fx_fire","fx_firework","fx_heart","fx_koi","fx_leaf","fx_note","fx_rainbow","fx_snow","fx_sparkle","gacha","hand","jfx_balloon","jfx_spin","jfx_star","jfx_thunder","jfx_wing","jump","kumi","lock","m1","m2","m3","m4","ques","run","sets","shoe_ballet","shoe_bolt","shoe_boots","shoe_climb","shoe_roller","shoe_sneaker","sit","skin_gold","skin_rainbow","snd_bird","snd_drum","snd_game","snd_space","stand","taiso","team","throw","trail_drop","trail_foot","trail_paw","trail_petal","trail_wave","trash","up","wave","zukan"], PLN=["course_candy","course_castle","course_dino","course_field","course_future","course_king","course_night","course_sea","course_snow","course_space","course_undersea","course_volcano","course_xmas","mv_dodge","mv_jump","mv_run","mv_squat","t0","t1","t10","t11","t12","t2","t3","t4","t5","t6","t7","t8","t9"];
const UIC=10, UIP=128, PLC=6, MDC=6;
const EMU={'🔒':'lock','❓':'ques','🥉':'m1','🥈':'m2','🥇':'m3','⏱':'clock','💪':'dumb','💺':'chair','🪶':'feather','🧍':'stand','⚡':'bolt','🎲':'dice','✋':'hand','👋':'wave','🙌':'taiso','👀':'eyes','👫':'team','🏃':'run','🏁':'flag','🎵':'fx_note','✨':'fx_sparkle','🌟':'fr_star','❄':'fx_snow','💓':'fx_heart','💖':'fx_heart','🎉':'cracker','🌈':'fx_rainbow','💡':'bulb','👣':'trail_foot','🐾':'trail_paw','💧':'trail_drop','💦':'trail_drop','🌊':'trail_wave','🌀':'jfx_spin','💫':'jfx_star','🥁':'snd_drum','🎮':'snd_game','🎰':'gacha','📖':'zukan','👯':'kumi','👗':'sets','👕':'color_red','🗑':'trash','⬇':'down','⬆':'up','🎆':'fx_firework','🍁':'fx_leaf','🎏':'fx_koi','🌸':'trail_petal','🎖':'fx_classstar','👟':'shoe_sneaker','⚽':'ball','🧘':'taiso','🤸':'taiso','💃':'copy','🦘':'jump','💨':'run','🙂':'chara_kid','🧒':'chara_kid',
 '🏅':'w:title','🏆':'w:rank','📈':'w:rec','🛍':'w:shop','🗺':'w:map','🗾':'w:trip','📅':'w:mission','💾':'w:data','📷':'w:cam','⏸':'w:pause',
 '🐥':'pet_chick','🐣':'pet_chick','🐤':'pet_chick','🎀':'phead_ribbon','🎩':'hat_tophat','🕶':'face_sun','🎒':'back_bag','🪄':'hand_wand','👑':'hat_crown','🎈':'back_balloon','👻':'chara_ghost','🥷':'chara_ninja','🎎':'gm_daruma','🦩':'pet_flamingo','🎯':'tw_board','🧤':'gm_kglove','🥊':'tg_glove','🚣':'gm_boat','🎌':'gm_flagr','🦋':'back_butterfly','🚀':'back_rocket','👹':'hat_oni','🐸':'hat_frog','🌕':'hat_moon','🌙':'hat_moon','🎃':'hat_pumpkin','🎄':'xmastree','🌳':'tree','🌴':'palm','🏯':'castle','🌋':'volcano','🪐':'planet','🦖':'bronto','🦁':'chara_lion','🚒':'chara_fire','🦸':'chara_hero'};
let uiOK=false; const UII=new Image(), MDI=new Image();
const sprite=(c,i,n,p)=>`<i class="${c}" aria-hidden="true" style="background-position:${i%p*100/(p-1)}% ${Math.floor(i/p)*100/(Math.ceil(n/p)-1)}%"></i>`;
/* 小さな 絵。なければ icons.webp の 絵、それも なければ '' */
const ui=n=>{ if(n.slice(0,2)==='w:') return wi(n.slice(2)); const i=uiOK?UIN.indexOf(n):-1; return i<0?ic(n):sprite('ui',i,UIN.length,UIC); };
/* 大きな 絵（島・名所・うごきかた） */
const pl=(n,alt)=>{ const i=PLN.indexOf(n); return i<0||!uiOK?(alt||''):sprite('pl',i,PLN.length,PLC); };
/* メダル 1〜4 */
const rkE=r=>(r&&ui('m'+r))||GROW.RANK[r][0];
const UNM=(a,b)=>ui(a)||b;

/* ---------- 文字の 中の 絵文字 → 絵 ---------- */
const emName=e=>EMU[e]||EMU[e.replace('\uFE0F','')]||(typeof E2M!=='undefined'&&(E2M[e]||E2M[e.replace('\uFE0F','')]))||'';
let emRe=null; const emRx=()=>emRe||(emRe=new RegExp('(?:'+[...new Set(Object.keys(EMU).concat(Object.keys(E2M)).map(k=>k.replace('\uFE0F','')))].sort((a,b)=>b.length-a.length).join('|')+')\uFE0F?(?!\u200D)','gu'));
function swapEmo(root){ const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT), hit=[], t1=t=>{ const p=t.parentNode; if(p&&!/^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE)$/.test(p.nodeName)&&t.data.search(emRx())>=0) hit.push(t); };
  if(root.nodeType===3) t1(root); else while(w.nextNode()) t1(w.currentNode);
  hit.forEach(t=>{ const f=document.createDocumentFragment(); let i=0, n=0; t.data.replace(emRx(),(e,at)=>{ const h=ui(emName(e)); if(!h) return e; if(at>i) f.append(t.data.slice(i,at)); f.append(document.createRange().createContextualFragment(h)); i=at+e.length; n++; return e; }); if(!n) return; if(i<t.data.length) f.append(t.data.slice(i)); t.replaceWith(f); }); }
/* ---------- ゲームの 画面（キャンバス） ---------- */
function uiDraw(g,n,x,y,w){ if(!n) return false; let im=UII, i=uiOK?UIN.indexOf(n):-1, c=UIC, p=UIP;
  if(n.slice(0,2)==='w:'){ im=WII; i=wdOK?WI.indexOf(n.slice(2)):-1; c=WIC; p=WII.naturalWidth/WIC; } else if(i<0){ im=ICI; i=ICI.naturalWidth?ICN.indexOf(n):-1; c=ICC; p=ICP; }
  if(i<0) return false; g.drawImage(im,i%c*p,Math.floor(i/c)*p,p,p,x-w/2,y-w/2,w,w); return true; }
/* 絵文字まじりの 文字を かく（fillText と 同じ つかい方）。etw＝はば */
const emSeg=s=>{ const o=[]; let i=0; String(s).replace(emRx(),(e,at)=>{ if(at>i) o.push([s.slice(i,at)]); o.push([e,emName(e)]); i=at+e.length; return e; }); if(i<s.length) o.push([s.slice(i)]); return o; };
const fpx=g=>parseFloat((g.font.match(/([\d.]+)px/)||[0,16])[1]);
const etw=(g,s)=>{ s=String(s); if(s.search(emRx())<0) return g.measureText(s).width; const z=fpx(g)*1.22; return emSeg(s).reduce((a,q)=>a+(q[1]?z:g.measureText(q[0]).width),0); };
function etx(g,s,x,y,max,line){ s=String(s); const put=(t,a,b,m)=>line?g.strokeText(t,a,b):m?g.fillText(t,a,b,m):g.fillText(t,a,b); if(s.search(emRx())<0) return put(s,x,y,max);
  const z=fpx(g), w=etw(g,s), al=g.textAlign, k=max&&w>max?max/w:1; g.save(); g.translate(x,y); g.scale(k,1); let cx=al==='center'?-w/2:al==='right'||al==='end'?-w:0; g.textAlign='left';
  emSeg(s).forEach(q=>{ if(q[1]){ if(!line&&!uiDraw(g,q[1],cx+z*.61,-z*.35,z*1.2)) g.fillText(q[0],cx,0); cx+=z*1.22; } else { put(q[0],cx,0); cx+=g.measureText(q[0]).width; } }); g.restore(); }
/* ゲームの マーク（modes.webp） */
function mdDraw(g,k,x,y,w){ if(!MDI.src) MDI.src='modes.webp?v=c063525d'; const i=MART.indexOf(k); if(i<0||!MDI.naturalWidth) return false; const p=MDI.naturalWidth/MDC, h=p*.83333; g.drawImage(MDI,i%MDC*p,Math.floor(i/MDC)*h,p,h,x-w/2,y-w*.41667,w,w*.83333); return true; }
/* 「12 れんぞく！」を 立体の 文字で かく。はばを かえす（だめな ときは 0） */
function comboDraw(g,n,x,y,h,right){ if(!wdOK||!WT.ren) return 0; const L=String(n).split('').map(c=>['k'+c,h]).concat([['ren',h*.78]]), W1=q=>WT[q[0]][2]/WS[1]*q[1]*(q[0]==='ren'?1:.74), w=h*.95+L.reduce((a,q)=>a+W1(q),0); let cx=right?x-w:x;
  uiDraw(g,'ob_fire',cx+h*.45,y,h*.85); cx+=h*.9; L.forEach(q=>{ const a=W1(q); wdDraw(g,q[0],cx+a/2,y+(q[0]==='ren'?h*.06:0),q[1]); cx+=a; }); return w; }

/* ---------- ぼうけんマップ：島を じゅんばんに つなぐ ---------- */
function gmapLay(){ const M=document.querySelector('.gmap'); if(!M||!M.clientWidth) return; const N=[...M.querySelectorAll('.gnode')], n=getComputedStyle(M).gridTemplateColumns.split(' ').length;
  N.forEach((e,i)=>{ const r=Math.floor(i/n), c=i%n; e.style.order=r*n+(r%2?n-1-c:c); e.style.gridColumn=r%2?String(n-c):String(c+1); e.style.gridRow=String(r+1); });
  let s=M.querySelector('svg'); if(!s){ M.insertAdjacentHTML('afterbegin','<svg class="gpath" aria-hidden="true"><path/><path/></svg>'); s=M.querySelector('svg'); }
  const P=N.map(e=>[e.offsetLeft+e.offsetWidth/2,e.offsetTop+e.offsetWidth*.62]); s.setAttribute('width',M.clientWidth); s.setAttribute('height',M.scrollHeight);
  const d=k=>P.slice(0,k).map((p,i)=>{ if(!i) return `M${p}`; const a=P[i-1], v=Math.abs(p[1]-a[1])>60&&Math.abs(p[0]-a[0])<60; return v?`C${a[0]+(a[0]>M.clientWidth/2?46:-46)},${a[1]+20} ${p[0]+(p[0]>M.clientWidth/2?46:-46)},${p[1]-20} ${p}`:`Q${(a[0]+p[0])/2},${(a[1]+p[1])/2+26} ${p}`; }).join(' ');
  const last=N.reduce((a,e,i)=>e.classList.contains('lock')?a:i+1,1), [p0,p1]=s.querySelectorAll('path'); p0.setAttribute('d',d(N.length)); p1.setAttribute('d',d(last)); }

/* ---------- ガチャの えんしゅつ ---------- */
let GOV=null; const gwait=ms=>new Promise(r=>setTimeout(r,ms));
const gmHtml=()=>'<div class="gmc"><i class="gkn"></i></div>';
function govClose(){ if(GOV){ GOV.remove(); GOV=null; } }
async function gachaShow(id,dup,where){ govClose(); const still=matchMedia('(prefers-reduced-motion:reduce)').matches||ST.lite, [f,nm]=itemFace(id), o=GOV=document.createElement('div'); o.className='gov'; o.setAttribute('role','dialog'); o.setAttribute('aria-label','ガチャ');
  o.innerHTML=`<div class="gst2">${gmHtml()}<div class="gcap" style="--hu:${Math.floor(Math.random()*12)*30}deg"><b class="gray"></b><i class="gcb"></i><div class="gitem">${f}</div><i class="gct"></i></div><div class="gout"><p><b>${nm}</b> が 出た！</p><small>${dup?'もう もって いたので、コインが 20まい もどったよ。':where}</small><button class="btn o" onclick="govClose()">やった！</button></div></div>`;
  document.body.appendChild(o); const on=c=>o.classList.add(c);
  if(!still){ await gwait(250); on('turn'); for(let i=0;i<6;i++){ SE.tick(); await gwait(190); } on('drop'); await gwait(520); SE.hit(); await gwait(420); on('come'); await gwait(650); on('wob'); for(let i=0;i<3;i++){ SE.beat(); await gwait(300); } }
  else on('come'); if(GOV!==o) return; on('open'); SE.go(); const b=o.querySelector('button'); b.focus({preventScroll:true}); }
addEventListener('keydown',e=>{ if(e.key==='Escape'&&GOV&&GOV.classList.contains('open')) govClose(); });

/* ---------- はじまり ---------- */
function plPage(){ document.querySelectorAll('[data-pl]').forEach(e=>{ const h=pl(e.dataset.pl); if(h) e.innerHTML=h; }); }
addEventListener('DOMContentLoaded',()=>{
  /* 大きな 絵は、近くまで 見に きた ときに よみこむ */
  const see=()=>document.body.classList.add('plon'), how=document.querySelector('details.how'); if(how) how.addEventListener('toggle',see);
  if(window.IntersectionObserver){ const io=new IntersectionObserver(L=>{ if(L.some(x=>x.isIntersecting)){ see(); io.disconnect(); } },{root:$('home'),rootMargin:'900px 0px'}); ['grow','route','shop'].forEach(k=>$(k)&&io.observe($(k))); } else see();
  if(window.ResizeObserver) new ResizeObserver(()=>gmapLay()).observe($('growBody'));
  const start=()=>{ swapEmo(document.body); new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{ if(n.isConnected&&(n.nodeType===3||n.nodeType===1)) swapEmo(n); }))).observe(document.body,{childList:true,subtree:true}); };
  UII.onload=()=>{ uiOK=true; plPage(); try{ shopView(); chips(); meView(); refresh(); }catch(e){} start(); }; UII.onerror=start; UII.src='ui.webp?v=1cf2430e'; });
