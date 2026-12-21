/* ==========================================================================
   投げる ゲーム（まとあてスロー・ウゴ！遠投・投げ方道場）
   ・うごきの 読みとりは throw.js。ここは ルールと、画面の 文字・メーター
   ・3Dの 的や ボールは scene3d.js の toss() が G.th を 見て えがく
   ・きょりや 速さは ゲーム用の めやす（本当の ボール投げの 記録とは ちがう）
   ========================================================================== */
const TOSS={target:1,far:1,dojo:1};
const HID=m=>!!STATIC[m]&&!TOSS[m];   /* キャラクターが 出ない モードか */
/* 的：おくゆき(m)・点・まん中の 高さ(m)・コイン */
const TGK={can:{z:9,pt:1,h:.6,c:1,nm:'かん'},balloon:{z:14,pt:2,h:3.3,c:1,nm:'ふうせん'},board:{z:17,pt:2,h:1.55,c:1,nm:'まと'},star:{z:26,pt:3,h:2.9,c:2,nm:'スター'}};
const FARM=[[10,'🐕','犬小屋'],[25,'🏠','おうち'],[45,'🏯','おしろ'],[65,'🌋','火山'],[85,'🚀','ロケット'],[100,'🪐','わくせい']];
const FORM=[['🧍','横を 向く','反対の かたを 前に 向けて かまえよう'],['💪','ひじを 上げる','ひじを かたの 高さまで 上げよう'],['👣','ふみ出す','反対の 足を 前に ふみ出そう'],['🌪️','ふりぬく','さいごまで 大きく ふりぬこう']];
const tossX=(l,z)=>l*(1+.045*z);      /* 道 1本を 1と した 横の 場所（おくほど 広がる） */
function tossInit(){ THROW.reset();
  G.th={aim:0,n:0,hit:0,best:0,list:[],balls:[],tg:[],next:0,st:'ready',t:0,from:performance.now(),form:null,formT:0,gold:0,les:0,ok:0,tr:0,v:0,rel:-1e9,hand:'R',power:0,fx:[],ang:0,pass:0,cock:0};
  if(G.mode==='far') G.time=G.dur=90; }
const tossReach=p=>(13+21*Math.pow(p,.75))*({easy:1.3,hard:.92}[G.diff]||1);
/* 遠投の きょり：うでの 速さ と 投げる 角度（反対の 手を ななめ上に のばす ほど 高く とぶ）から 決める */
const tossDist=e=>Math.min(120,Math.round((4+.38*Math.min(e.v,16)**2)*(.7+.3*clamp((e.ang-15)/30,0,1))));
function tossPose(raw,t){ if(!G.on||G.paused||!TOSS[G.mode]||!G.th||!base) return;
  THROW.feed(raw,t,base,SMALL.width/SMALL.height).forEach(e=>{ if(G.cd<=0) tossEvent(e); }); }
function tossEvent(e){ const T=G.th, t=performance.now();
  if(e.k==='form'){ if(T.want) tossForm(e.form,t); return; }
  if(G.mode==='far'&&(T.st!=='ready'||T.n>=3)) return;
  T.n++; T.rel=t; T.hand=e.hand; T.power=e.power; T.ang=e.ang; T.want=true; SE.jump();
  const b={t0:t,x0:G.px+(e.hand==='R'?.35:-.35),h0:2.1,gold:false}; T.balls.push(b);
  if(G.mode==='target'){ const R=tossReach(e.power), near=T.tg.filter(q=>!q.got&&t>q.t0&&Math.abs(q.l-T.aim)<.55), q=near.filter(x=>TGK[x.k].z<=R).sort((a,c)=>TGK[c.k].pt-TGK[a.k].pt)[0];
    if(q){ const K=TGK[q.k]; q.got=1; Object.assign(b,{q,z1:K.z,h1:K.h,arc:.6+K.z*.05,dur:.28+K.z/42}); }
    else { const z=near.length?Math.max(6,Math.min(R,TGK[near[0].k].z-2)):Math.min(R,30); Object.assign(b,{x1:tossX(T.aim,z),z1:z,h1:.17,arc:1.2+z*.05,dur:.35+z/42,miss:near.length?'weak':'side'}); } }
  if(G.mode==='dojo') Object.assign(b,{x1:0,z1:13,h1:1.95,arc:1.2,dur:.62,dojo:1});
  if(G.mode==='far'){ const d=tossDist(e); T.st='fly'; T.d=d; T.pass=0; Object.assign(b,{x1:0,z1:d,h1:.17,arc:Math.min(8,1.5+d*.1*(e.ang/30)),dur:.9+d/26,far:1}); } }
/* 投げ方の ○× */
function tossForm(f,t){ const T=G.th; T.want=false; T.form=f; T.formT=t; if(G.mode!=='dojo') return;
  const n=f.filter(x=>x===true).length, all=f.every(x=>x!==false)&&n>=3; G.cnt+=n; if(n>=3) G.coins++;
  if(all){ T.gold++; G.coins+=T.gold===1?5:1; const b=T.balls[T.balls.length-1]; if(b) b.gold=true; say('ひっさつ ゴールドボール！！','#fde047'); SE.go(); }
  if(T.les<4){ const r=f[T.les]; T.tr++;
    if(r!==false){ T.ok++; if(!all){ say(FORM[T.les][1]+' ○！','#FFE08A'); SE.ok(); } } else if(!all) say(FORM[T.les][2],'#fecaca');
    if(T.ok>=2||T.tr>=6){ T.les++; if(T.les===2&&!(base&&base.legs)) T.les++; T.ok=T.tr=0; } }
  else if(!all){ const i=f.findIndex(x=>x===false); say(i<0?'いいね！':FORM[i][2],i<0?'#FFE08A':'#fecaca'); } }
function tossSpawn(t){ const T=G.th, r=ramp(), used=T.tg.filter(q=>!q.got).map(q=>Math.round(q.l0)), free=[-1,0,1].filter(l=>!used.includes(l)); if(!free.length) return;
  const c=Math.random(), k=c<.34-.12*r?'can':c<.56?'balloon':c<.84?'board':'star', l0=pick(free);
  T.tg.push({k,l:l0,l0,t0:t+150,life:11000-4000*r,mv:k==='balloon'?.45:k!=='can'&&Math.random()<r*.7?.35:0,ph:Math.random()*6}); }
function tossStep(dt){ const T=G.th, t=performance.now(); if(!T) return;
  const want=G.mode!=='target'?0:base&&M.hipX!=null?clamp((M.hipX-base.cx)/(base.sw*1.1),-1.1,1.1):KB.lane;
  T.aim+=(want-T.aim)*Math.min(1,dt*(THROW.cock?1.5:8)); G.px=T.aim*.85;
  T.cock+=((THROW.cock?1:0)-T.cock)*Math.min(1,dt*12); if(THROW.cock) T.hand=THROW.cock;
  if(G.cd>0) return; if(!T.go){ T.go=1; T.from=t; }
  if(G.mode==='target'){ if(t>T.next&&T.tg.filter(q=>!q.got).length<3){ tossSpawn(t); T.next=t+(T.tg.length<3?350:900); }
    T.tg.forEach(q=>{ if(q.mv&&!q.got) q.l=clamp(q.l0+Math.sin(t/1300+q.ph)*q.mv,-1.15,1.15); });
    T.tg=T.tg.filter(q=>q.dead?t-q.dead<900:q.got||t-q.t0<q.life); }
  T.balls.forEach(b=>{ const a=(t-b.t0)/1000/b.dur, q=b.q; b.a=clamp(a,0,1); const x1=q?tossX(q.l,b.z1):b.x1; b.x=b.x0+(x1-b.x0)*b.a; b.z=b.z1*b.a; b.h=b.h0+(b.h1-b.h0)*b.a+b.arc*4*b.a*(1-b.a);
    if(a<1||b.end) return; b.end=t;
    if(q){ const K=TGK[q.k], m=G.diff==='hard'&&q.mv?1:0; q.dead=t; T.hit++; G.cnt+=K.pt+m; G.coins+=K.c; T.pop={t,x:x1,z:b.z1,h:b.h1,s:'＋'+(K.pt+m)}; T.fx.push({x:x1,h:b.h1,z:b.z1,n:22}); SE.coin(); say(K.pt>2?'すごい！ スターに 当たった！':(K.pt>1?'ナイス！ ＋':'ヒット！ ＋')+(K.pt+m),'#FFE08A'); }
    else if(b.miss){ G.miss=(G.miss||0)+1; SE.tick(); say(b.miss==='weak'?'もっと 強く ふってみよう！':'的の 正めんに うごいて 投げよう','#fecaca'); }
    else if(b.dojo){ T.hitT=t; T.fx.push({x:0,h:1.95,z:13,n:b.gold?50:12}); SE.coin(); }
    else if(b.far){ const nb=T.d>T.best; T.st='land'; T.t=t; T.list.push(T.d); T.best=Math.max(T.best,T.d); G.cnt=T.best; G.coins+=clamp(Math.floor(T.d/8),1,12); T.fx.push({x:0,h:.3,z:T.d,n:30}); SE.go(); say(T.d+'m！'+(nb&&T.list.length>1?' 記録 こうしん！':''),'#FFE08A'); } });
  T.balls=T.balls.filter(b=>!b.end||(b.far?T.st==='land':t-b.end<(b.miss?500:60)));
  if(G.mode==='far'){ const b=T.balls.find(x=>x.far), d0=G.dist;
    if(b&&b.a!=null){ G.dist=Math.max(0,b.z-13); const p=FARM[T.pass]; if(p&&b.z>p[0]){ T.pass++; if(T.st==='fly') say(p[1]+' '+p[2]+'を こえた！','#fff'); } }
    T.v=dt>0?Math.min(9,(G.dist-d0)/dt):0;
    if(T.st==='land'&&t-T.t>2300){ T.st='ready'; T.from=t; T.balls=[]; T.v=0; G.dist=0; G.deco=[]; G.nextDeco=0; G.next=0; if(T.list.length>=3) G.time=Math.min(G.time,.05); } } }

/* ---------- 画面の 文字と メーター ---------- */
function tossPt(l,z,h,W,H){ const q=proj(z-(G.mode==='far'?G.dist:0)+PR,W,H), s=q.p*W*.24/1.7; return {x:laneX(l,q.p,W),y:q.y-h*s,s}; }
/* 2Dの お手本（ぼうの 人）：うで・反対の うで・ふみ出す 足 */
const TFIG=[[.1,.62,.16,.35,-.16,.62,-.12,0],[.42,.95,.34,1.28,-.46,.95,-.2,.16],[.3,1.15,.4,1.45,-.3,.6,-.34,0],[-.02,.62,-.22,.42,-.26,.6,-.34,0],[.1,.62,.16,.35,-.16,.62,-.12,0]];
function tossFigure(g,x,y,s,u,hand){ const i=Math.min(3,Math.floor(u)), f=u-i, k=TFIG[i].map((v,j)=>v+(TFIG[i+1][j]-v)*f), d=hand==='L'?-1:1, X=a=>x+a*d*s, Y=b=>y-b*s;
  const ln=(...p)=>{ g.beginPath(); p.forEach((q,j)=>j?g.lineTo(X(q[0]),Y(q[1])):g.moveTo(X(q[0]),Y(q[1]))); g.stroke(); };
  g.strokeStyle='#fff'; g.lineWidth=s*.11; g.lineCap=g.lineJoin='round'; ln([0,.5],[0,.95]); ln([0,.5],[.16,0]); ln([0,.5],[k[6],k[7]]); ln([0,.95],[k[4],k[5]]);
  g.strokeStyle='#fde047'; ln([0,.95],[k[0],k[1]],[k[2],k[3]]); g.fillStyle='#fff'; g.beginPath(); g.arc(x,Y(1.18),s*.16,0,7); g.fill(); }
/* お手本の すすみぐあい：0 立つ → 1 かまえ → 3 ふりぬき → 4 立つ */
const tossDemoU=t=>{ const c=(t/1000)%3; return c<.9?c/.9:c<1.35?1:c<1.75?1+(c-1.35)/.4*2:c<2.2?3:c<2.7?3+(c-2.2)/.5:4; };
function tossDraw(g,W,H){ const T=G.th, t=performance.now(); if(!T) return; const f=Math.max(13,Math.min(W/45,H/26)), on=G.cd<=0, tall=W<H, KF='"Klee One", sans-serif', far=G.mode==='far', dj=G.mode==='dojo';
  const tag=(s,x,y,fs,bg,fg)=>{ g.font=`bold ${fs}px ${KF}`; let w=g.measureText(s).width; if(w>W*.9){ fs*=W*.9/w; w=W*.9; g.font=`bold ${fs}px ${KF}`; } w+=fs*.9; g.textAlign='center'; g.fillStyle=bg; rr(g,x-w/2,y-fs*.8,w,fs*1.5,fs*.6); g.fill(); g.fillStyle=fg||'#fff'; g.fillText(s,x,y+fs*.32); };
  if(G.mode==='target'){
    for(let i=0;i<9;i++){ const z=2+i*2.7, p=tossPt(tossX(T.aim,z),z,.04,W,H); g.globalAlpha=.85-.07*i; g.fillStyle=THROW.cock?'#fde047':'#fff'; g.beginPath(); g.ellipse(p.x,p.y,p.s*.16,p.s*.07,0,0,7); g.fill(); } g.globalAlpha=1;
    T.tg.slice().sort((a,b)=>TGK[b.k].z-TGK[a.k].z).forEach(q=>{ if(q.dead||t<q.t0) return; const K=TGK[q.k], p=tossPt(tossX(q.l,K.z),K.z,0,W,H), top={can:1.5,balloon:4.4,board:2.75,star:4.4}[q.k], me=Math.abs(q.l-T.aim)<.55;
      if(!D3){ const h={can:.6,balloon:2.9,board:1.1,star:1.9}[q.k], w={can:1.25,balloon:2.3,board:2.5,star:4}[q.k]; emo(g,'@'+TSKIN(q.k),p.x,p.y-p.s*h+p.s*w/1.25*.36,p.s*w/1.25); }
      if(on) tag(K.pt+'点',p.x,p.y-p.s*top-f*.5,f*(me?1.1:.85),me?'#f97316':'rgba(15,23,42,.65)'); }); }
  if(dj&&!D3){ const p=tossPt(0,13,0,W,H), w=p.s*2.9; emo(g,'@tw_board',p.x,p.y-p.s*1.3+w/1.25*.36,w/1.25); }
  if(far) for(let m=10;m<=120;m+=10){ const r=m-G.dist+PR; if(r<1||r>62) continue; const p=tossPt(1.45,m,0,W,H), w=p.s*2.5; if(!D3) emo(g,'@tw_flag',p.x,p.y-p.s*1.2+w/1.25*.36,w/1.25); if(r<27) tag(m+'m',p.x,p.y-p.s*2.75,Math.max(10,p.s*.55),m<=T.best?'#f59e0b':'rgba(13,118,110,.9)'); }
  if(!D3){ if(far) FARM.forEach((q,i)=>{ const r=q[0]-G.dist+PR; if(r<1||r>60) return; const p=tossPt(i%2?2.6:-2.6,q[0],0,W,H); g.font=`${p.s*3}px serif`; g.textAlign='center'; g.fillStyle='#000'; g.fillText(q[1],p.x,p.y); });
    T.balls.forEach(b=>{ if(b.a==null) return; const p=tossPt(b.x,b.z,b.h,W,H), q=tossPt(b.x,b.z,0,W,H); g.fillStyle='rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(q.x,q.y,q.s*.2,q.s*.07,0,0,7); g.fill(); emo(g,b.gold?'@tw_gold':'@tw_ball',p.x,p.y+p.s*.15,Math.max(14,p.s*(b.gold?1:.55))); }); }
  if(T.pop&&t-T.pop.t<800){ const a=(t-T.pop.t)/800, p=tossPt(T.pop.x,T.pop.z,T.pop.h+a*1.5,W,H); g.globalAlpha=1-a*a; bigText(g,T.pop.s,p.x,p.y,f*2.4,'#fde047','rgba(194,65,12,.95)'); g.globalAlpha=1; }
  if(!on) return;
  /* 力の メーター */
  if(T.n&&t-T.rel<2200&&!dj){ const w=Math.min(W*.5,f*15), x=W/2-w/2, y=H*.88; g.fillStyle='rgba(15,23,42,.65)'; rr(g,x-f,y-f*1.6,w+f*2,f*2.7,f*.7); g.fill(); g.fillStyle='rgba(255,255,255,.25)'; rr(g,x,y,w,f*.6,f*.3); g.fill();
    const a=Math.max(.06,T.power*Math.min(1,(t-T.rel)/250)); g.fillStyle=T.power>.66?'#f97316':T.power>.33?'#facc15':'#4ade80'; rr(g,x,y,w*a,f*.6,f*.3); g.fill();
    g.fillStyle='#fff'; g.font=`bold ${f}px ${KF}`; g.textAlign='center'; g.fillText((T.hand==='R'?'右手':'左手')+'の パワー'+(far?'　上むき '+Math.round(T.ang)+'°':''),W/2,y-f*.4); }
  /* 遠投：3回の 記録 */
  if(far){ const w=f*5.2, x0=W/2-w*1.5, y=tall?H*.1:f*.6; for(let i=0;i<3;i++){ const d=T.list[i], cur=i===T.list.length; g.fillStyle=d&&d===T.best?'#f59e0b':cur?'rgba(255,255,255,.95)':'rgba(15,23,42,.6)'; rr(g,x0+i*w+3,y,w-6,f*2.6,f*.6); g.fill();
      g.textAlign='center'; g.fillStyle=cur?'#085041':'#fff'; g.font=`${f*.8}px ${KF}`; g.fillText((i+1)+'回目',x0+(i+.5)*w,y+f*.95); g.font=`bold ${f*1.15}px ${KF}`; g.fillText(d?d+'m':cur?'なげよう':'―',x0+(i+.5)*w,y+f*2.15); } }
  /* 投げ方の ○× */
  if(dj||(far&&T.form&&t-T.formT<4200)){ const fr=t-T.formT<2600||far?T.form:null, cols=tall?2:1, pw=tall?W*.46:Math.min(W*.27,f*13), ph=f*2.5, x0=f*.6, y0=tall?H*.17:H*.31;
    if(dj){ const s=T.les<4?'れんしゅう '+(T.les+1)+'：'+FORM[T.les][1]+'（あと '+Math.max(1,2-T.ok)+'回）':'しあげ：4つ ぜんぶ ○で ひっさつ ボール！'; tag(s,W/2,tall?H*.12:H*.15,f*1.2,'rgba(255,255,255,.95)','#085041'); }
    FORM.forEach((q,i)=>{ const x=x0+(i%cols)*(pw+f*.4), y=y0+Math.floor(i/cols)*(ph+f*.4), r=fr?fr[i]:undefined, now=dj&&T.les===i, no=i===2&&!(base&&base.legs); g.fillStyle=r===true?'#15803d':r===false?'#dc2626':now?'#fff6df':'rgba(15,23,42,.62)'; rr(g,x,y,pw,ph,f*.7); g.fill(); if(now){ g.strokeStyle='#f59e0b'; g.lineWidth=4; g.stroke(); }
      g.textAlign='left'; g.fillStyle=r==null&&now?'#7c4a03':'#fff'; g.font=`bold ${f*1.1}px ${KF}`; g.fillText((i+1)+' '+q[1],x+f*.6,y+f*1.65); g.textAlign='right'; g.font=`bold ${f*1.5}px ${KF}`; g.fillText(r===true?'○':r===false?'×':no?'―':'',x+pw-f*.5,y+f*1.8); });
    if(dj){ const dx=W*(tall?.82:.84), dy=H*(tall?.66:.7); if(!D3){ g.fillStyle='rgba(15,23,42,.55)'; rr(g,dx-H*.12,dy-H*.28,H*.24,H*.3,f); g.fill(); tossFigure(g,dx,dy,H*.16,tossDemoU(t),T.hand); } const q=T.demo2d; tag('お手本',D3&&q?q.x*W:dx,D3&&q?q.y*H+f*1.2:dy+f*1.4,f,'#b45309'); } }
  /* ヒント */
  const idle=t-Math.max(T.from,T.rel);
  if(THROW.cock) tag('かまえ OK！ ふりぬこう',W/2,H*.8,f*1.15,'#b45309');
  else if(idle>(T.n?7000:1200)&&G.msgT<=0&&T.st==='ready') tag(far?'反対の 手を ななめ上に のばして、思いきり ふろう':'手を 頭の 後ろに 上げて、前に ビュッと ふりぬこう',W/2,H*.8,f*1.15,'rgba(15,23,42,.78)'); }
/* けっかの 画面（投げる ゲーム用） */
function tossResult(res){ const T=G.th, c=(e,v,n)=>`<div><div class="e">${e}</div><b>${v}</b><span class="muted">${n}</span></div>`, two=G.mode==='target'?c('🎯',T.hit+'こ','当たり'):G.mode==='far'?c('☄️',T.best+'m','さいこう'):c('🌟',T.gold+'回','ゴールドボール');
  return `<h2>${wh('end','goal','🏁 おわり！')}</h2><div style="font-family:Fredoka;font-size:64px;color:#F59E0B" class="pop">${G.mode==='dojo'?'○ ':''}${G.cnt}${{target:'点',far:'m',dojo:'こ'}[G.mode]}</div>
   <div class="legend" style="grid-template-columns:repeat(3,1fr);margin:10px 0">${c('💪',T.n+'回','投げた')}${two}${c(icE('🪙'),res.coin+'まい','コイン')}</div>`; }
