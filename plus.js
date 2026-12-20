/* ==========================================================================
   ウゴ！  にんじゃの しゅぎょう・エア大なわ・ゴールキーパー・ダンスコピー と、すわって あそぶ モード
   ・時間は G.pz.c（ゲームが すすんだ ミリ秒）で 数える。ひと休みの 間は すすまない
   ・場所は カメラの わくの 左上を 0、右下を 1 と する
   ・3Dの ものは scene3d.js の SG3 が えがき、ここの 絵は 文字と 2Dの ときの 絵
   ========================================================================== */
const PLUS={num:1,ninja:1,nawa:1,keeper:1,dance:1};
const camAsp=()=>SMALL.width/Math.max(1,SMALL.height);

/* ---------- すわって あそぶ：腕と 上半身だけの 読みとり ----------
   走る＝うでを ふる、ジャンプ＝手を 頭より 上に、しゃがむ＝前に かがむ、よける＝体を かたむける。
   腰や 足は 見ない（つくえや 車いすで かくれても だいじょうぶ）。かた手だけでも あそべる */
const mkArm=()=>[{d:0,e:null,m:-1e9},{d:0,e:null,m:-1e9}];
let SITA=mkArm();
/* うでの 上げ下げ。むきが かわった ときに 1回。もう かた方が 動いて いない ときは、下げる 動きも 数える */
function armSwing(S,L,t,T,cb){ [15,16].forEach((k,i)=>{ const w=P(L,k), A=S[i], O=S[1-i]; if(w.v<.35) return; const y=w.y/T; if(A.e==null){ A.e=y; return; }
    if(A.d>=0){ if(y>A.e) A.e=y; else if(A.e-y>.28){ A.d=-1; A.e=y; A.m=t; cb(i); } }
    else if(y<A.e) A.e=y; else if(y-A.e>.28){ A.d=1; A.e=y; A.m=t; if(t-O.m>2500) cb(i); } }); }
const overHead=(L,T)=>{ const n=P(L,0); return [15,16].some(i=>{ const w=P(L,i); return w.v>.35&&w.y<n.y-.15*T; }); };
function sitMotion(b,t){ const T=base.torso, L=M.lm, x=(b.sh.x+b.n.x)/2, off=(x-base.sitX)/base.sw, rawUp=overHead(L,T), up=rawUp&&!!M.jr; M.jr=rawUp;
  if(M.lane===0){ if(off>.42) M.lane=1; else if(off<-.42) M.lane=-1; } else if(M.lane*off<.22) M.lane=0;
  M.lean=M.lane;
  if(up&&!M.sitUp){ M.jumps=(M.jumps||0)+1; M.jumpAt=t; M.jumpUntil=t+620; } M.sitUp=up;
  const dn=Math.max((b.n.y-base.nY)/T,(b.sh.y-base.shY)/T*1.4); M.squat=!rawUp&&dn>.26; M.shDown=rawUp?0:dn;
  armSwing(SITA,L,t,T,i=>{ if(!rawUp&&!M.squat) addStep(t,i); });
  if(!rawUp&&!M.squat&&M.lane===0&&Math.abs(dn)<.1){ base.nY+=(b.n.y-base.nY)*.02; base.shY+=(b.sh.y-base.shY)*.02; base.sitX+=(x-base.sitX)*.004; base.sw+=(Math.max(.06,b.sw)-base.sw)*.004; base.torso+=(b.torso-base.torso)*.004; } }
/* 2人〜4人の とき（1人ずつ） */
function sitMini(T,lm,b,t){ T.arm=T.arm||mkArm(); const tor=Math.max(.05,b.torso), raw=overHead(lm,tor), up=raw&&T.jr; T.jr=raw;
  if(up&&!T.up2){ T.jumpUntil=t+650; T.jumpAt=t; } T.up2=up;
  if(T.hip0==null) T.hip0=b.n.y; const dn=(b.n.y-T.hip0)/tor; T.squat=!raw&&dn>.26; if(!raw&&Math.abs(dn)<.1) T.hip0+=(b.n.y-T.hip0)*.02;
  armSwing(T.arm,lm,t,tor,()=>{ if(raw||T.squat) return; T.steps.push(t); if(G.on&&G.cd<=0) G.pairSteps=(G.pairSteps||0)+1; }); while(T.steps.length&&t-T.steps[0]>2000) T.steps.shift(); }
/* 画面の ことばを すわって いる 人に 合わせる */
const SITW=[[/その場で 走る じゅんび/,'うでを ふる じゅんび'],[/その場で 走ろう/,'うでを ふろう'],[/2人で いっしょに 走ろう/,'2人で いっしょに うでを ふろう'],[/その場で 足ぶみ 20歩/,'うでを 大きく ふる 20回'],[/ゆっくり しゃがんで 立つ/,'ゆっくり 前に かがんで もどる'],[/左と 右に 大きく 動く/,'体を 左右に かたむける'],[/かるく ジャンプ/,'手を 上に 上げる'],
  [/いま ジャンプ！/,'いま 手を 上に！'],[/ジャンプで かわせ/,'手を 上げて かわせ'],[/ジャンプで かわそう/,'手を 上げて かわそう'],[/^ジャンプ！$/,'手を 上に！'],[/ジャンプの じゅんび/,'手を 上げる じゅんび'],[/ジャンプ (\d)回/,'手を 上に $1回'],[/しっかり しゃがもう/,'しっかり 前に かがもう'],[/しゃがんで/,'前に かがんで'],[/しゃがめ！/,'前に かがめ！'],[/スクワット/,'前に かがむ'],
  [/(横に よけろ|よこに よけよう|よこに よけろ)/,'体を かたむけて よけよう'],[/まん中に 立って/,'まっすぐ すわって'],[/まん中の 線に 立とう/,'まっすぐ すわろう'],[/かた足で 立つ じゅんび/,'りょう手を 広げる じゅんび'],[/手と ひざを/,'手を'],[/(左|右)手 と (左|右)ひざ/,'$1手'],[/　🦶 青は 足/,'']];
const sitT=s=>{ if(!ST.sit||typeof s!=='string') return s; SITW.forEach(q=>{ s=s.replace(q[0],q[1]); }); return s; };

/* ---------- 上半身の ポーズ（ダンスコピーと、すわって あそぶ まねっこポーズ） ----------
   f＝お手本の 絵の うで [右ひじ, 右手, 左ひじ, 左手]（画面の 右が 右手） */
const DMV={
  up:{e:'🙌',jp:'バンザイ',f:[.17,-.46,.2,-.72,-.17,-.46,-.2,-.72]}, T:{e:'🤸',jp:'よこに ひらく',f:[.26,-.29,.46,-.29,-.26,-.29,-.46,-.29]},
  rUp:{e:'🙋',jp:'右手を 上',f:[.17,-.46,.2,-.72,-.17,-.12,-.18,.1]}, lUp:{e:'🙋',jp:'左手を 上',f:[.17,-.12,.18,.1,-.17,-.46,-.2,-.72]},
  maru:{e:'🙆',jp:'頭の 上で まる',f:[.28,-.5,.04,-.72,-.28,-.5,-.04,-.72]}, cross:{e:'🙅',jp:'むねの 前で ばつ',f:[.2,-.1,-.13,-.22,-.2,-.1,.13,-.22]},
  muscle:{e:'💪',jp:'りょううでで 力こぶ',f:[.26,-.28,.28,-.5,-.26,-.28,-.28,-.5]}, squat:{e:'🏋️',jp:'しゃがむ',f:[.2,-.18,.2,-.02,-.2,-.18,-.2,-.02],low:1},
  R:{e:'👉',jp:'右へ うごく',f:[.22,-.2,.36,-.1,-.2,-.2,-.3,-.08],x:1}, L:{e:'👈',jp:'左へ うごく',f:[.2,-.2,.3,-.08,-.22,-.2,-.36,-.1],x:-1}};
function moveOK(k){ const L=M.lm; if(!L||!base) return false; if(k==='squat') return M.squat; if(k==='R') return M.lane===1; if(k==='L') return M.lane===-1; if(k==='T') return poseT();
  const T=base.torso, n=P(L,0), l=P(L,15), r=P(L,16), el=P(L,13), er=P(L,14), sl=P(L,11), sr=P(L,12); if(l.v<.35||r.v<.35) return false;
  const hi=w=>w.y<n.y-.03, lo=(w,s)=>w.y>s.y+.3*T;
  if(k==='up') return hi(l)&&hi(r); if(k==='rUp') return hi(r)&&lo(l,sl); if(k==='lUp') return hi(l)&&lo(r,sr); if(k==='maru') return hi(l)&&hi(r)&&Math.abs(r.x-l.x)<base.sw*.95;
  if(k==='cross') return r.x<l.x&&[l,r].every(w=>w.y>sl.y-.15*T&&w.y<sl.y+.95*T);
  if(k==='muscle') return [[l,el,sl,-1],[r,er,sr,1]].every(([w,e,s,d])=>Math.abs(e.y-s.y)<.38*T&&w.y<e.y-.22*T&&(w.x-s.x)*d>base.sw*.05&&(e.x-s.x)*d>base.sw*.25);
  return false; }
const SITPOSE=['rUp','lUp','maru','cross','muscle'].map(k=>({k,e:DMV[k].e,jp:DMV[k].jp,how:{rUp:'右手だけ 上に まっすぐ',lUp:'左手だけ 上に まっすぐ',maru:'りょう手で 大きな まるを 作る',cross:'むねの 前で うでを 重ねる',muscle:'ひじを 横に 上げて 手を 上に'}[k]}));
/* お手本の 人の 絵 */
function dmFig(g,k,x,y,s,col){ const q=DMV[k], f=q.f, dy=q.low?.14:0, dx=(q.x||0)*.1, X=v=>x+(v+dx)*s, Y=v=>y+(v+dy)*s; g.save(); g.strokeStyle=g.fillStyle=col; g.lineWidth=s*.085; g.lineCap=g.lineJoin='round';
  const ln=p=>{ g.beginPath(); p.forEach((a,i)=>i?g.lineTo(X(a[0]),Y(a[1])):g.moveTo(X(a[0]),Y(a[1]))); g.stroke(); };
  ln([[0,-.3],[0,.04]]); ln([[.1,-.3],[f[0],f[1]],[f[2],f[3]]]); ln([[-.1,-.3],[f[4],f[5]],[f[6],f[7]]]); ln([[-.1,-.3],[.1,-.3]]);
  if(q.low){ ln([[0,.04],[.2,.1],[.14,.28]]); ln([[0,.04],[-.2,.1],[-.14,.28]]); } else if(q.x){ ln([[0,.04],[.2*q.x,.42]]); ln([[0,.04],[-.06*q.x,.42]]); } else { ln([[0,.04],[.11,.42]]); ln([[0,.04],[-.11,.42]]); }
  g.beginPath(); g.arc(X(0),Y(-.46),s*.1,0,7); g.fill(); g.restore(); }

/* ---------- はじめ ---------- */
let NWN=2;
function plusInit(){ const n=clamp(PAIR.n>=2?PAIR.n:NWN,2,4); G.pz={c:0,
   nj:{st:'rest',until:900,bag:[],k:'',ok:false,ev:null,maki:0,sn:0},
   nw:{n,P:[...Array(n)].map((_,i)=>Object.assign(mkMini(),{x:(i+.5)/n,jumpAt:0})),hold:0,res:null,best:0},
   kp:{balls:[],next:900,n:0,shot:0,last:0,rep:0},
   dn:{bt:-4,ph:-1,seq:[],hit:[],half:-99,full:0,pf:0,fx:null},
   nm:{st:'rdy',u:350,k:1,tm:0,x:.5,y:.5,age:0,list:[],best:0,fx:null,px:.5,py:.3}}; if(G.mode==='num') G.time=G.dur=180; if(PLUS[G.mode]) THROW.reset(); }
/* 33か所の 点が とどくたび */
function plusPose(all,raw,t){ if(G.on&&G.mode==='ninja'&&raw&&base&&!G.paused) THROW.feed(raw,t,base,camAsp()).forEach(e=>{ if(e.k==='throw') G.pz.nj.ev={t,hand:e.hand,power:e.power}; }); }
/* 大なわ：うつって いる 人を 左から 数え、前の 場所に いちばん 近い 人と むすびつける */
const shX=lm=>(lm[11].x+lm[12].x)/2, shW=lm=>Math.abs(lm[11].x-lm[12].x);
function peopleOf(all){ const out=[]; all.filter(lm=>lm&&lm.length>=29&&(lm[11].visibility==null||lm[11].visibility>.4)).sort((a,b)=>shW(b)-shW(a)).forEach(lm=>{ if(shW(lm)>.015&&!out.some(q=>Math.abs(shX(q)-shX(lm))<.045)) out.push(lm); }); return out.slice(0,4).sort((a,b)=>shX(b)-shX(a)); }   /* 鏡うつしなので、xの 大きい 人が 画面の 左 */
function nawaPose(all,t){ const C=peopleOf(all); PAIR.n=C.length; if(!G.on||G.mode!=='nawa') return; const Q=G.pz.nw.P, pr=[];
  Q.forEach((p,i)=>C.forEach((lm,j)=>pr.push([Math.abs(p.x-(1-shX(lm))),i,j]))); pr.sort((a,b)=>a[0]-b[0]); const ui={}, uj={};
  pr.forEach(([d,i,j])=>{ if(ui[i]||uj[j]||(d>.22&&t-Q[i].seen<900)) return; ui[i]=uj[j]=1; const p=Q[i], lm=C[j]; miniStep(p,lm,t); p.x=1-shX(lm); p.lm=lm; const n=P(lm,0); p.hx=n.x; p.hy=n.y-.12*Math.max(.5,shW(lm)/.12); }); }

/* ---------- すすめる ---------- */
function plusStep(dt,t){ const Z=G.pz; Z.c+=dt*1000; ({num:nmStep,ninja:njStep,nawa:nwStep,keeper:kpStep,dance:dnStep})[G.mode](Z,dt,t); }
const DK=()=>({easy:1.2,normal:1,hard:.85})[G.diff]||1;

/* 🥷 にんじゃの しゅぎょう */
const NJ={throw:{e:'@gm_shuri',jp:'手うらけんを 投げろ！',sit:'手うらけんを 投げろ！',sub:'うでを 上げて、前に ふりぬこう'},squat:{e:'@gm_ya',jp:'矢が くる！ しゃがめ！',sit:'矢が くる！ 前に かがめ！',sub:'来る まで ひくく がまん'},
  jump:{e:'@gm_log',jp:'丸太だ！ とびこえろ！',sit:'丸太だ！ 手を 上に！',sub:'足もとに 来たら いまだ！'},sneak:{e:'👣',jp:'しのび足…',sit:'しのび足… そーっと うでを ふろう',sub:'ゆっくり すすもう。いそぐと 犬が 起きるよ'}};
const NJRANK=[[0,'見ならい にんじゃ'],[5,'下っぱ にんじゃ'],[10,'一人前の にんじゃ'],[15,'すご腕 にんじゃ'],[22,'でんせつの にんじゃ']];
const njRank=n=>NJRANK.filter(r=>n>=r[0]).pop()[1];
function njStep(Z,dt,t){ const N=Z.nj, c=Z.c, r=ramp();
  if(N.st==='rest'){ if(c<N.until) return; if(!N.bag.length){ N.bag=['throw','squat','jump'].concat(base.legs||ST.sit?['sneak']:['throw']).sort(()=>Math.random()-.5); if(N.bag[0]===N.k) N.bag.push(N.bag.shift()); }
    N.k=N.bag.shift(); N.st='go'; N.t0=c; N.len=({throw:5200-1400*r,squat:2700-1000*r,jump:2700-1000*r,sneak:9000-1500*r})[N.k]*DK(); N.ok=false; N.ev=null; N.s0=M.stepCount; N.j0=M.jumps||0; N.good=0; N.bad=0; N.sAt=-1e9; N.need=r>.5?5:4; N.side=Math.random()<.5?-1:1; SE.tick(); return; }
  if(N.st==='go'){ const u=c-N.t0; let end=0;   /* 1＝できた、-1＝しっぱい */
    if(N.k==='throw'){ if(N.ev){ N.hand=N.ev.hand; end=1; } else if(u>N.len) end=-1; }
    else if(N.k==='squat'){ if(u>N.len-120&&M.squat) N.ok=true; if(u>N.len+170) end=N.ok?1:-1; }
    else if(N.k==='jump'){ if(u>N.len+200) end=t-(M.jumpAt||0)<720?1:-1; }
    else { const d=M.stepCount-N.s0; if(d>0){ N.s0=M.stepCount; if(c-N.sAt<360||d>1){ N.bad++; if(N.bad<2) say('しーっ！ ゆっくり…','#fde68a'); } else N.good++; N.sAt=c; } if((M.jumps||0)>N.j0&&!ST.sit) N.bad=2; if(N.good>=N.need) end=1; else if(N.bad>=2||u>N.len) end=-1; }
    if(end){ N.st='end'; N.res=end; N.t1=c; N.until=c+(N.k==='throw'?1000:800);
      if(end>0){ G.cnt++; G.coins++; SE.go(); if(G.cnt%5===0){ N.maki++; G.coins+=3; say('まきもの ゲット！ ＋3','#fde047'); } else say({throw:'めいちゅう！',squat:'かわした！',jump:'とびこえた！',sneak:'見つからなかった！'}[N.k],'#FFE08A'); }
      else { G.miss=(G.miss||0)+1; G.flash=.25; SE.hit(); say({throw:'時間ぎれ！',squat:'矢が かすった！',jump:'丸太に 当たった！',sneak:N.bad>=2?'犬が 起きちゃった！':'時間ぎれ！'}[N.k],'#fecaca'); } }
    return; }
  if(c>N.until){ N.st='rest'; N.until=c+500-250*r; } }

/* 🪢 エア大なわ（なわの 動きは G.rp。3Dは なわとびと 同じ なわ） */
function nwStep(Z,dt,t){ const W=Z.nw, R=G.rp, seen=W.P.filter(p=>t-p.seen<900); if(!R.next) R.next=t+R.per+900; if(t-(R.lt||t)>400) R.next+=t-R.lt; R.lt=t;
  if(seen.length<W.n){ W.hold+=dt; R.next+=dt*1000; W.miss=W.n-seen.length; if(W.hold>5&&seen.length>=2){ W.P=seen; W.n=seen.length; W.hold=0; say(W.n+'人で つづけよう！','#fff'); } return; }
  W.hold=0; W.miss=0; if(t<R.next+230) return;
  const ok=W.P.map(p=>p.jumpAt>R.next-500&&p.jumpAt<=R.next+230), all=ok.every(x=>x); W.res=ok; W.resT=t;
  if(all){ G.cnt++; R.combo++; R.best=Math.max(R.best,R.combo); W.best=R.best; G.coins++; SE.ok(); say(R.combo>1?(R.combo%5===0?W.n+'人 ぴったり！ ':'')+R.combo+'回 れんぞく！':'そろった！','#FFE08A'); }
  else { const n=ok.filter(x=>!x).length; say(n===W.n?'なわを よく 見て！':'おしい！ あと '+n+'人','#fecaca'); R.combo=0; G.miss=(G.miss||0)+1; SE.hit(); }
  R.k++; R.per=Math.max(1150,1750*DK()-R.k*14); R.next+=R.per; }

/* 🧤 ゴールキーパー */
const kpAt=(b,c)=>{ const a=(c-b.t0)/b.len, p=(1/(1+6*Math.max(0,1-a))-1/7)/(6/7); return {a,p,x:b.x0+(b.x-b.x0)*p,y:.4+(b.y-.4)*p-Math.sin(Math.min(1,a)*Math.PI)*.1,s:.14+.86*p}; };
function kpTouch(x,y){ const L=M.lm; if(!L||!base) return false; const D=(a,b)=>Math.hypot((a.x-b.x)*4/3,a.y-b.y), q={x,y};
  if([15,16,19,20].some(i=>{ const w=P(L,i); return w.v>.3&&D(w,q)<.115; })) return true;
  if([[13,15],[14,16]].some(([i,j])=>{ const a=P(L,i), b=P(L,j); if(a.v<.4||b.v<.4) return false; const dx=(b.x-a.x)*4/3, dy=b.y-a.y, u=clamp(((x-a.x)*4/3*dx+(y-a.y)*dy)/(dx*dx+dy*dy+1e-6),0,1); return Math.hypot((x-a.x)*4/3-dx*u,y-a.y-dy*u)<.08; })) return true;
  const l=P(L,11), r=P(L,12), lo=Math.min(l.x,r.x), hi=Math.max(l.x,r.x); return x>lo&&x<hi&&y>(l.y+r.y)/2-.1*base.torso&&y<(l.y+r.y)/2+base.torso; }
function kpStep(Z,dt,t){ const K=Z.kp, c=Z.c, r=ramp();
  if(c>=K.next&&!K.balls.some(b=>!b.end)){ const T=base.torso, sw=base.sw, far=ST.sit?[1,1.8]:[1.4,2.6], lowY=ST.sit?.15:base.legs?.95:.5, len=(2300-950*r)*DK(), two=K.n>=3&&K.n%4===3;
    const mk=(d,y)=>({x:clamp(base.cx+d*sw*(two?1.3+Math.random()*.3:far[0]+Math.random()*(far[1]-far[0])),.07,.93),y:clamp(base.shY+T*(y==null?-1+Math.random()*(1+lowY):y),.32,.88),x0:.5+(Math.random()-.5)*.14,t0:c,len,id:++K.shot,gold:!two&&Math.random()<.15});
    let s=Math.random()<.5?-1:1; if(s===K.last&&K.rep>1) s=-s; K.rep=s===K.last?K.rep+1:1; K.last=s; const y=-.5+Math.random()*.6; K.balls=two?[mk(-1,y),mk(1,y)]:[mk(s)]; K.n++; K.two=two; SE.tick(); }
  K.balls.forEach(b=>{ if(b.end) return; const u=c-b.t0-b.len; if(u>-170&&kpTouch(b.x,b.y)) b.hit=1; if(u>=0&&b.hit||u>150){ b.end=c; b.ok=!!b.hit;
      if(b.ok){ G.cnt++; G.coins+=b.gold?3:1; SE.ok(); G.hitFx={x:b.x,y:b.y,t}; if(!K.two) say(b.gold?'金の ボールを 止めた！ ＋3':'ナイス セーブ！','#FFE08A'); } else { G.miss=(G.miss||0)+1; SE.hit(); say('ゴール！ つぎは 止めよう','#fecaca'); } } });
  if(K.balls.length&&K.balls.every(b=>b.end)&&!K.paid){ K.paid=1; K.next=c+900-350*r; if(K.two&&K.balls.every(b=>b.ok)){ G.coins+=2; SE.go(); say('ダブル セーブ！ ＋2','#fde047'); } }
  if(K.balls.some(b=>!b.end)) K.paid=0; }

/* 💃 ダンスコピー：お手本 4はく → まね 4はく */
function tone(f,d,ty,v,f2,w){ try{ if(!AC) return; const t=AC.currentTime+(w||0), o=AC.createOscillator(), g=AC.createGain(); o.type=ty; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0008,t+d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+d); }catch(e){} }
const CHORD=[[262,330,392],[220,262,330],[175,220,262],[196,247,294]], LEAD=[523,587,659,784,880,784,659,587];
function dnSound(h,copy){ const b=Math.floor(h/2), q=CHORD[((Math.floor(b/4)%4)+4)%4]; if(h%2){ tone(7000,.03,'square',.012); tone(q[1]*2,.09,'triangle',.035); tone(q[2]*2,.09,'triangle',.03); return; }
  tone(140,.16,'sine',.2,45); if(b%2) tone(1900,.05,'square',.02,900); tone(q[0]/2,.26,'triangle',.11); tone(LEAD[((b*3)%8+8)%8],.2,copy?'square':'triangle',copy?.035:.06); }
function dnSeq(n){ const legs=base.legs||ST.sit, pool=['up','T','rUp','lUp','maru','cross','muscle'].concat(legs?['squat','R','L']:[]), out=[]; while(out.length<n){ const k=pick(pool), p=out[out.length-1]; if(k!==p&&!(p==='maru'&&k==='up')&&!(p==='up'&&k==='maru')) out.push(k); } return out; }
function dnStep(Z,dt,t){ const D=Z.dn, bpm=({easy:82,normal:94,hard:106})[G.diff]||94, r=ramp(), was=D.bt; if(D.bt<0||Math.floor((was+dt*bpm/60*(1+.14*(D.r||0)))/8)!==Math.floor(was/8)) D.r=r;
  D.bt+=dt*bpm/60*(1+.14*(D.r||0)); const bt=D.bt, h=Math.floor(bt*2); if(h!==D.half){ D.half=h; dnSound(h,bt>=0&&bt%8>=4); }
  if(bt<0) return; const ph=Math.floor(bt/8), pos=bt-ph*8;
  if(ph!==D.ph){ dnClose(D); D.ph=ph; D.n=G.diff==='hard'||D.r>.5?4:2; D.len=4/D.n; D.seq=dnSeq(D.n); D.hit=D.seq.map(()=>0); D.done=false; }
  D.pos=pos; D.copy=pos>=4; D.i=Math.min(D.n-1,Math.floor((pos%4)/D.len)); if(!D.copy) return;
  const q=pos-4; for(let i=0;i<D.n;i++){ if(D.hit[i]) continue; const u=q-i*D.len; if(u<.12) continue;
    if(u<D.len+.4){ if(moveOK(D.seq[i])){ const pf=u<.5*D.len+.25; D.hit[i]=pf?2:1; G.cnt++; G.coins+=G.cnt%2; if(pf) D.pf++; D.fx={t,pf,i}; SE.ok(); } } else { D.hit[i]=-1; G.miss=(G.miss||0)+1; } }
  if(!D.done&&D.hit.every(x=>x>0)){ D.done=true; D.full++; G.coins+=2; say('カンペキ！ ＋2','#fde047'); } }
function dnClose(D){ if(D.ph<0) return; D.hit.forEach((x,i)=>{ if(!x){ D.hit[i]=-1; G.miss=(G.miss||0)+1; } }); }

/* 🔟 すうじタッチ：1〜10が 1つずつ、どこに 出るか わからない。3回 やって、いちばん はやい タイムが 記録。
   r＝タッチの 大きさ（わくの 高さ＝1）、w＝体から どれだけ はなれて 出るか、d＝どこまで 下に 出るか（体の 長さ＝1）。
   NMH＝手を 止めて いる 時間(ms)。手を ふり回して いる だけでは とれない ように する */
const NMK={easy:{r:.105,w:1,d:1.1},normal:{r:.088,w:1.35,d:1.35},hard:{r:.072,w:1.8,d:1.75}}, NMH=150, NMC=['#ef4444','#f97316','#eab308','#22c55e','#14b8a6','#0ea5e9','#3b82f6','#8b5cf6','#d946ef','#f43f5e'];
const nmT=ms=>(Math.round(ms/10)/100).toFixed(2), nmK=()=>NMK[G.diff]||NMK.normal, nmD=(ax,ay,bx,by)=>Math.hypot((ax-bx)*4/3,ay-by);
/* 手や 前の 数字から はなれた、手の とどく 場所に 出す（手の 上に いきなり 出ない ように） */
function nmPlace(N){ const K=nmK(), T=base.torso, sw=base.sw, rx=Math.max(.13,(sw*.5+T*K.w*.75)*(ST.sit?.85:1)), y0=Math.max(.27,base.shY-T*K.w*.9), y1=Math.min(.86,base.shY+T*(ST.sit?.75:K.d)), H=hands(); let b=null, bs=-9;
  for(let i=0;i<40;i++){ const x=clamp(base.cx+(Math.random()*2-1)*rx,.09,.91), y=y0+Math.random()*Math.max(.1,y1-y0), dp=nmD(x,y,N.px,N.py), dh=Math.min(9,...H.map(h=>nmD(x,y,h.x,h.y))), face=nmD(x,y,base.cx,base.shY-T*.45)<.1, s=Math.min(dp-.24,dh-K.r-.12)-(face?.3:0); if(s>bs){ bs=s; b=[x,y]; } if(s>=0) break; }
  N.x=b[0]; N.y=b[1]; N.age=0; N.hold=0; }
function nmStep(Z,dt){ const N=Z.nm, ms=dt*1000; if(N.st==='fin'){ N.u-=ms; if(N.u<=0) G.time=0; return; }
  if(N.st==='rdy'){ const a=Math.ceil(N.u/1000); N.u-=ms; if(N.list.length&&Math.ceil(N.u/1000)!==a&&N.u>0&&N.u<3000) SE.tick(); if(N.u<=0){ N.st='go'; N.k=1; N.tm=0; N.px=base.cx; N.py=base.shY; nmPlace(N); if(N.list.length) SE.go(); } return; }
  N.tm+=ms; N.age+=ms; const r=nmK().r; N.hold=hands().some(h=>nmD(h.x,h.y,N.x,N.y)<r)?N.hold+ms:0; if(N.hold<NMH) return;
  G.cnt++; N.fx={k:N.k,x:N.x,y:N.y,c:Z.c}; N.px=N.x; N.py=N.y; beep([[440*Math.pow(2,[0,2,4,5,7,9,11,12,14,16][N.k-1]/12),.12,'triangle']],.12);
  if(N.k<10){ N.k++; nmPlace(N); return; }
  const top=!N.best||N.tm<N.best; N.list.push(N.tm); if(top) N.best=N.tm; N.top=top&&N.list.length>1; G.coins+=5; SE.go(); N.k=11; if(N.list.length<3){ N.st='rdy'; N.u=5000; } else { N.st='fin'; N.u=2200; } }
/* けっか画面の ならび（同じ むずかしさ どうしで くらべる） */
function nmRank(r,res){ const nm=DIFFS[G.diff].jp+(ST.sit?'・すわって':''); if(!res.tm) return ''; const f=c=>(c/100).toFixed(2), p=r.prevBest, L=r.numTop||[];
  return (!p?`<p class="muted">📈 はじめての 記録：${f(res.tm)}びょう</p>`:res.tm<p?`<p class="pop" style="font-size:22px">🎉 自分の 最高記録！ ${f(p)} → <b>${f(res.tm)}びょう</b>（${f(p-res.tm)}びょう はやい）</p>`:`<p class="muted">📈 自分の 最高記録：${f(p)}びょう</p>`)
    +(L.length?`<p style="margin:8px 0 2px"><b>🏆 はやい 人 ランキング（${nm}）</b></p><div style="display:inline-block;text-align:left;font-size:18px">${L.map((q,i)=>`<div${q.no===ST.no?' style="color:#b45309;font-weight:bold"':''}>${['🥇','🥈','🥉'][i]||'　'+(i+1)+'.'} ${esc(q.name)}　${f(q.tm)}びょう</div>`).join('')}</div>`:''); }

/* ---------- かく（文字・2Dの 絵） ---------- */
function bar(g,B,y,a,col){ const bw=B.w*.6, bx=B.x+B.w*.2; a=clamp(a,0,1); g.fillStyle='rgba(255,255,255,.35)'; rr(g,bx,y,bw,12,6); g.fill(); if(a>.02){ g.fillStyle=col||'#fde047'; rr(g,bx,y,bw*a,12,6); g.fill(); } }
function plusDraw(g,B,t,L3){ const Z=G.pz, m=G.mode, sx=x=>B.x+x*B.w, sy=y=>B.y+y*B.h, on=G.cd<=0, c=Z.c;
  if(m==='num'&&on){ const N=Z.nm, h=B.h*.12, x0=B.x+B.w*.02, w=B.w*.96, y0=B.y+8, cw=w*.7/10, go=N.st==='go';
    g.fillStyle='rgba(255,255,255,.93)'; rr(g,x0,y0,w,h,18); g.fill(); g.textAlign='center';
    for(let i=1;i<=10;i++){ const x=x0+cw*(i-.4), y=y0+h/2, ok=i<N.k, now=go&&i===N.k, r=Math.min(cw*.44,h*.4)*(now?1.1+.06*Math.sin(t/120):1); g.fillStyle=ok?NMC[i-1]:now?'#fef08a':'#e2e8f0'; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); if(now){ g.strokeStyle='#ca8a04'; g.lineWidth=3; g.stroke(); } g.font=`bold ${r*1.1}px Fredoka, sans-serif`; g.fillStyle=ok?'#fff':now?'#854d0e':'#94a3b8'; g.fillText(i,x,y+r*.4); }
    g.font=`bold ${h*.52}px Fredoka, sans-serif`; g.fillStyle='#0e7490'; g.fillText(nmT(N.tm),x0+w*.855,y0+h*.69,w*.25);
    if(go&&!L3){ const x=sx(N.x), y=sy(N.y), r=B.h*nmK().r*Math.min(1,N.age/140+.2); g.fillStyle=NMC[N.k-1]; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); g.strokeStyle='#fff'; g.lineWidth=6; g.stroke(); g.font=`bold ${r*1.25}px Fredoka, sans-serif`; g.fillStyle='#fff'; g.fillText(N.k,x,y+r*.44); }
    if(go&&N.age>2500){ const a=(N.age%900)/900; g.globalAlpha=1-a; g.strokeStyle='#fde047'; g.lineWidth=6; g.beginPath(); g.arc(sx(N.x),sy(N.y),B.h*(nmK().r+.16*a),0,7); g.stroke(); g.globalAlpha=1; }   /* なかなか 見つからない ときは 波で 知らせる */
    hands().forEach(q=>{ g.fillStyle='rgba(253,224,71,.6)'; g.beginPath(); g.arc(sx(q.x),sy(q.y),B.h*.03,0,7); g.fill(); });
    if(!go&&N.list.length){ const last=N.list[N.list.length-1], S=Math.ceil(N.u/1000), cx=B.x+B.w/2, fin=N.st==='fin', cd=!fin&&S<=3; g.fillStyle='rgba(15,23,42,.6)'; rr(g,B.x+B.w*.14,B.y+B.h*.28,B.w*.72,B.h*.46,24); g.fill();
      bigText(g,cd?(N.list.length+1)+'回目 いくよ！':N.top?'記録 こうしん！':N.list.length+'回目の タイム',cx,B.y+B.h*.4,B.h*.075,'#fde047','rgba(15,23,42,.9)'); bigText(g,cd?S:nmT(last)+' びょう',cx,B.y+B.h*(cd?.63:.58),B.h*(cd?.2:.15),'#fff','rgba(14,116,144,.95)');
      if(!cd) bigText(g,fin?'さいこう '+nmT(N.best)+' びょう':'手を 下ろして ひと休み',cx,B.y+B.h*.69,B.h*.05,'#cffafe','rgba(15,23,42,.9)'); } }
  if(m==='ninja'&&on){ const N=Z.nj, q=NJ[N.k], go=N.st==='go';
    if(!go) panel(g,B,[[N.st==='end'?(N.res>0?'おみごと！':'つぎが あるさ！'):'つぎの しゅぎょう…'],['🥷 '+G.cnt+'こ せいこう　'+njRank(G.cnt),'#b45309']]);
    else { panel(g,B,[[ST.sit?q.sit:q.jp,{throw:'#1d4ed8',squat:'#dc2626',jump:'#b45309',sneak:'#6d28d9'}[N.k]],[N.k==='sneak'?'👣 '+N.good+' / '+N.need+'　'+q.sub:ST.sit&&N.k==='squat'?'頭を さげて かわそう':q.sub,'#374151']]); bar(g,B,B.y+B.h*.265,1-(c-N.t0)/N.len); }
    if(!L3&&N.k){ const a=clamp((c-N.t0)/N.len,0,1.15), e=N.st==='end'?(c-N.t1)/800:0;
      if(N.k==='throw'){ emo(g,'@gm_dummy',sx(.84),sy(.74),B.h*(N.st==='end'&&N.res>0?.24+.04*Math.sin(e*20):.24)); if(N.st==='end'&&N.res>0) emo(g,'@gm_shuri',sx(.5+.34*Math.min(1,e*2.5)),sy(.5+.1*Math.min(1,e*2.5)),B.h*.1); }
      else if(N.k==='squat'&&base) emo(g,'@gm_ya',sx(.5-N.side*(1.05-1.05*a)),sy(base.shY-base.torso*.45),B.h*.14); else if(N.k==='jump'&&base) emo(g,'@gm_log',sx(.5+N.side*(1.05-1.05*a)),sy(.92),B.h*.17); else if(N.k==='sneak') emo(g,N.bad>1?'🐕':'🐶',sx(.87),sy(.9),B.h*.15); }
    if(N.k==='sneak'&&N.st!=='rest'&&N.bad<2) bigText(g,'Z z z',sx(.87),sy(.6+Math.sin(t/500)*.01),B.h*.06,'#dbeafe'); }
  if(m==='nawa'){ const W=Z.nw, R=G.rp, n=R.next-t, near=n<350&&n>-200, COL=['#ef4444','#3b82f6','#f59e0b','#22c55e'];
    W.P.forEach((p,i)=>{ if(t-p.seen>900||p.hx==null) return; if(p.lm) bonesIn(g,p.lm,B,COL[i]); const x=sx(p.hx), y=Math.max(B.y+B.h*.3,sy(p.hy)); g.fillStyle=COL[i]; g.beginPath(); g.arc(x,y,B.h*.04,0,7); g.fill(); g.strokeStyle='#fff'; g.lineWidth=4; g.stroke(); g.font=`bold ${B.h*.05}px Fredoka, sans-serif`; g.textAlign='center'; g.fillStyle='#fff'; g.fillText(i+1,x,y+B.h*.018);
      if(W.res&&t-W.resT<650&&W.res[i]!=null) bigText(g,W.res[i]?'○':'×',x,y-B.h*.05,B.h*.11,W.res[i]?'#4ade80':'#f87171'); });
    if(on) panel(g,B,[[W.miss?'あと '+W.miss+'人 うつって いないよ':near?(ST.sit?'いま 手を 上に！':'せーの ジャンプ！'):W.n+'人で そろえよう…',near||W.miss?'#dc2626':'#085041'],['🪢 '+G.cnt+'回 そろった　れんぞく '+R.combo+'回','#b45309']]);
    if(!L3&&on){ const ph=clamp(1-n/R.per,0,1.2), ang=ph*Math.PI*2, ry=B.h*.4, hy=B.y+B.h*.94-ry, yy=hy+Math.cos(ang)*ry, f=Math.sin(ang)<0; g.strokeStyle=f?'#fde047':'rgba(253,224,71,.45)'; g.lineWidth=f?10:5; g.lineCap='round'; g.beginPath(); g.moveTo(B.x+B.w*.04,hy); g.quadraticCurveTo(B.x+B.w/2,2*yy-hy,B.x+B.w*.96,hy); g.stroke(); } }
  if(m==='keeper'){ const K=Z.kp; K.balls.forEach(b=>{ const q=kpAt(b,c), x=sx(b.x), y=sy(b.y); if(!b.end){ const R=B.h*.095*(1+1.1*Math.max(0,1-q.a)); g.lineWidth=5; g.strokeStyle=b.gold?'rgba(253,224,71,.95)':'rgba(255,255,255,.9)'; g.setLineDash([12,9]); g.beginPath(); g.arc(x,y,B.h*.095,0,7); g.stroke(); g.setLineDash([]); g.strokeStyle=q.a>.75?'#ef4444':'#fde047'; g.beginPath(); g.arc(x,y,R,0,7); g.stroke(); if(!L3) emo(g,'@ob_ball',sx(q.x),sy(q.y)+B.h*.055*q.s,B.h*.17*q.s); }
        else if(c-b.end<500){ const u=(c-b.end)/500; g.globalAlpha=1-u; if(b.ok) bigText(g,b.gold?'＋3':'＋1',x,y-B.h*(.06+.08*u),B.h*.1,'#fde047'); else bigText(g,'×',x,y+B.h*.04,B.h*.12,'#f87171'); if(!L3) emo(g,b.ok?'💥':'@ob_ball',x,y+B.h*.04,B.h*.12); g.globalAlpha=1; } });
    if(!L3) [15,16].forEach(i=>{ const w=M.lm&&P(M.lm,i); if(w&&w.v>.3) emo(g,'@gm_kglove',sx(w.x),sy(w.y)+B.h*.03,B.h*.13); });
    if(on) panel(g,B,[[K.two&&K.balls.some(b=>!b.end)?'りょう手を 広げて 2つ 止めろ！':'わの 中に 手を のばして 止めろ！',K.two?'#dc2626':'#085041'],['🧤 '+G.cnt+'こ 止めた　ゴール された '+(G.miss||0)+'こ','#b45309']]); }
  if(m==='dance'){ const D=Z.dn; if(!on) return; if(D.ph<0){ panel(g,B,[['お手本を 見てから まねしよう'],['🎵 '+Math.max(1,Math.ceil(-D.bt))+' …','#b45309']]); return; }
    const n=D.n, cw=B.w*(n>2?.17:.2), x0=B.x+B.w/2-(n*cw+(n-1)*B.w*.015)/2, y0=B.y+B.h*.135, ch=B.h*.25, hide=G.diff==='hard'&&D.copy;
    g.fillStyle=D.copy?'rgba(220,38,38,.94)':'rgba(29,78,216,.94)'; rr(g,B.x+B.w*.27,B.y+8,B.w*.46,B.h*.1,16); g.fill(); g.font=`bold ${B.h*.062}px "Kaisei Decol", "Klee One", serif`; g.textAlign='center'; g.fillStyle='#fff'; g.fillText(D.copy?'まねしよう！':'お手本を 見てね',B.x+B.w/2,B.y+8+B.h*.072);
    D.seq.forEach((k,i)=>{ const x=x0+i*(cw+B.w*.015), now=i===D.i, hs=D.hit[i], see=!hide||hs||false, show=D.copy||i<=D.i; g.globalAlpha=show?1:.35; g.fillStyle=hs>0?'#bbf7d0':hs<0?'#fecaca':now?'#fef9c3':'rgba(255,255,255,.9)'; rr(g,x,y0,cw,ch,14); g.fill(); if(now){ g.strokeStyle=D.copy?'#ef4444':'#2563eb'; g.lineWidth=6; g.stroke(); }
      if(show&&see){ dmFig(g,k,x+cw/2,y0+ch*.5,ch*.62,hs>0?'#15803d':'#1e293b'); g.globalAlpha=1; g.fillStyle='#1e293b'; let fs=ch*.15; const nm=ST.sit?({squat:'前に かがむ',R:'右へ かたむく',L:'左へ かたむく'}[k]||DMV[k].jp):DMV[k].jp; g.font=`bold ${fs}px "Klee One", sans-serif`; const tw=g.measureText(nm).width; if(tw>cw*.94) g.font=`bold ${fs*cw*.94/tw}px "Klee One", sans-serif`; g.fillText(nm,x+cw/2,y0+ch*.95); }
      else { g.fillStyle='#64748b'; g.font=`bold ${ch*.5}px Fredoka, sans-serif`; g.fillText('？',x+cw/2,y0+ch*.65); } g.globalAlpha=1; });
    const b=Math.floor(D.pos%4); for(let i=0;i<4;i++){ g.fillStyle=i===b?'#fde047':'rgba(255,255,255,.5)'; g.beginPath(); g.arc(B.x+B.w/2+(i-1.5)*B.w*.05,y0+ch+B.h*.035,B.h*(i===b?.018:.011),0,7); g.fill(); }
    if(D.fx&&t-D.fx.t<600){ const u=(t-D.fx.t)/600; g.globalAlpha=1-u*u; bigText(g,D.fx.pf?'ピッタリ！':'いいね！',B.x+B.w/2,B.y+B.h*(.56-.05*u),B.h*.09,D.fx.pf?'#fde047':'#bbf7d0'); g.globalAlpha=1; }
    if(!L3&&!D.copy){ g.fillStyle='rgba(255,255,255,.85)'; rr(g,B.x+12,B.y+B.h*.5,B.w*.24,B.h*.47,18); g.fill(); dmFig(g,D.seq[D.i],B.x+12+B.w*.12,B.y+B.h*.79,B.h*.28,'#1d4ed8'); } } }

/* ---------- けっか ---------- */
function plusLine(){ const Z=G.pz, b=s=>`<p style="font-size:22px">${s}</p>`; return {num:()=>Z.nm.list.length?`<p style="font-size:20px">${Z.nm.list.map((v,i)=>`${i+1}回目 <b>${nmT(v)}</b>`).join('　')}</p>`:'<p>10まで タッチ できると タイムが のこるよ。</p>',ninja:()=>b(`🥷 しゅぎょう <b>${G.cnt}こ</b> せいこう！ きみは「<b>${njRank(G.cnt)}</b>」`)+(Z.nj.maki?b(`📜 まきもの ${Z.nj.maki}本`):''),nawa:()=>b(`🪢 ${Z.nw.n}人で <b>${G.cnt}回</b> そろった！（れんぞく さいこう ${Z.nw.best}回）`),
   keeper:()=>b(`🧤 ボールを <b>${G.cnt}こ</b> 止めた！（ゴール された ${G.miss||0}こ）`),dance:()=>b(`💃 <b>${G.cnt}こ</b> まね できた！（ピッタリ ${Z.dn.pf}こ・カンペキ ${Z.dn.full}回）`)}[G.mode](); }
function plusResult(res){ if(G.mode==='num') return `<h2>${wh('num','goal','🔟 すうじタッチ')}</h2><div style="font-family:Fredoka;font-size:64px;color:#0891b2" class="pop">${res.tm?(res.tm/100).toFixed(2)+'<span style="font-size:.45em"> びょう</span>':'—'}</div>`; const ms=G.mode==='dodge'?G.hits:G.miss||0, U={ninja:['🥷','せいこう'],nawa:['🪢','そろった'],keeper:['🧤','止めた'],dance:['💃','まね できた'],dodge:['⚽','よけた']}[G.mode], box=(e,v,t)=>`<div><div class="e">${e}</div><b>${v}</b><span class="muted">${t}</span></div>`;
  return `<h2>${wh('end','goal','🏁 おわり！')}</h2><div style="font-family:Fredoka;font-size:64px;color:#F59E0B" class="pop">${res.val}${res.unit}</div><div class="legend" style="grid-template-columns:repeat(3,1fr);margin:10px 0">${box(U[0],res.val+res.unit,U[1])}${box('🔥',(G.comboMax||0)+'回','さいこう れんぞく')}${box(icE('🪙'),res.coin+'まい','コイン')}</div><p>${ms?`${G.mode==='dodge'?'あたった':'おしかった'}：${ms}回`:res.val?'ノーミス！ すごい！🎉':'つぎは できるよ！'}</p>`; }
