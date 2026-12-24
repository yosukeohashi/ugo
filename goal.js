/* ゴールの おいわい：ゲームが おわった ときの えんしゅつ（紙ふぶき・くす玉・ふうせん・クジャク・大トロフィー）。
   けっかの 画面の 手前に 数びょうだけ かく（おす じゃまは しない）。絵は blender/goalpics.py → goal.webp */
const GOALP=['kusuL','kusuR','peacock','trophy','bal0','bal1','bal2','bal3'], GLI=new Image(); GLI.src='goal.webp?v=f229e9a7';
const GLC=['#ff5a6a','#ffd23f','#5fc8ff','#7be88f','#c79aff','#ff9fd0'], GLT={goal_confetti:3.4,goal_kusudama:4.2,goal_balloon:4.6,goal_peacock:4,goal_trophy:4.4};
let glR=0;
function goalStop(){ cancelAnimationFrame(glR); glR=0; const c=$('goalCv'); if(c) c.style.display='none'; }
function goalFx(id){ const T=GLT[id], c=$('goalCv'); if(!T||!c) return; goalStop();
  const W=innerWidth, H=innerHeight, k=Math.min(2,devicePixelRatio||1), g=c.getContext('2d'), U=Math.min(W,H), still=matchMedia('(prefers-reduced-motion: reduce)').matches, n=ST.lite?.4:1, R=(a,b)=>a+Math.random()*(b-a), P=[]; c.width=W*k; c.height=H*k; c.style.display='block';
  const pic=(q,x,y,s,r,sx)=>{ if(!GLI.naturalWidth) return; const i=GOALP.indexOf(q), w=GLI.naturalWidth/4; g.save(); g.translate(x,y); g.rotate(r||0); g.scale(sx==null?1:sx,1); g.drawImage(GLI,i%4*w,Math.floor(i/4)*w,w,w,-s/2,-s/2,s,s); g.restore(); };
  const bit=(x,y,vx,vy,gold)=>P.push({x,y,vx,vy,w:U*R(.012,.024),c:gold?['#ffd23f','#fff0a8','#ffb01f'][Math.floor(R(0,3))]:GLC[Math.floor(R(0,6))],a:R(0,6),v:R(-7,7),p:R(0,6)});
  const burst=(x,y,m,sp,gold)=>{ for(let i=0;i<m*n;i++){ const a=R(0,6.283), v=R(.2,1)*sp*U; bit(x,y,Math.cos(a)*v,Math.sin(a)*v-U*.25,gold); } };
  const out=t=>1-Math.pow(1-Math.min(1,Math.max(0,t)),3);
  const B=[...Array(Math.round(16*Math.max(.6,n)))].map((_,i)=>({x:(i+.5)/16/Math.max(.6,n)+R(-.03,.03),d:R(0,1.3),s:R(.17,.28),q:'bal'+i%4,v:R(.85,1.25),p:R(0,6)})), S=[...Array(14)].map(()=>[R(-.5,.5),R(-.5,.35),R(0,6)]);
  const say_=(y,a)=>{ g.save(); g.globalAlpha*=a; g.font=`900 ${U*.085}px "Zen Maru Gothic","Hiragino Maru Gothic ProN",sans-serif`; g.textAlign='center'; g.lineJoin='round'; g.lineWidth=U*.022; g.strokeStyle='#fff'; g.strokeText('おめでとう！',W/2,y); g.fillStyle='#e8453c'; g.fillText('おめでとう！',W/2,y); g.restore(); };
  let t0=0, last=0, ev=0;
  if(id==='goal_confetti'&&!still) for(const d of [0,1]) for(let i=0;i<85*n;i++){ const a=R(.95,1.45), v=R(.75,1.75)*U; bit(d?W:0,H*.92,(d?-1:1)*Math.cos(a)*v*(W>H?1.5:.8),-Math.sin(a)*v*(H>W?1.45:1.05)); }
  const draw=now=>{ if(!t0){ t0=last=now; } const t=(now-t0)/1000, dt=Math.min(.05,(now-last)/1000); last=now; if(t>T) return goalStop(); glR=requestAnimationFrame(draw);
    g.setTransform(k,0,0,k,0,0); g.clearRect(0,0,W,H); g.globalAlpha=Math.min(1,(T-t)/.6)*(still?Math.min(1,t/.5):1); const q=still?9:t;
    if(id==='goal_kusudama'){ const y=H*.2*out(q/.5)-U*.16*(1-out(q/.5)), op=out((q-.9)/.5), s=U*.34; if(!still&&q>.9&&!ev){ ev=1; burst(W/2,y,150,.75); }
      g.strokeStyle='#fff'; g.lineWidth=U*.006; g.beginPath(); g.moveTo(W/2,-9); g.lineTo(W/2,y-s*.42); g.stroke();
      if(op>0){ const h=op*U*.3; GLC.slice(0,5).forEach((c2,i)=>{ g.fillStyle=c2; const x=W/2+(i-2)*U*.055; g.beginPath(); for(let j=0;j<=12;j++) g.lineTo(x-U*.014+Math.sin(j*.7+q*4+i)*U*.008,y+h*j/12); for(let j=12;j>=0;j--) g.lineTo(x+U*.014+Math.sin(j*.7+q*4+i)*U*.008,y+h*j/12); g.fill(); }); }
      for(const d of [-1,1]){ g.save(); g.translate(W/2,y-s*.42); g.rotate(-d*op*.75); pic(d<0?'kusuL':'kusuR',d*s*.19,s*.42,s,0); g.restore(); }
      if(op>0) say_(y+U*.42,op); }
    if(id==='goal_balloon') B.forEach(b=>{ const u=still?.5:(q-b.d)*b.v/2.7; if(u<0) return; const s=b.s*U; pic(b.q,b.x*W+Math.sin(q*1.7+b.p)*U*.03,still?H*(.2+.6*((b.p*7)%1)):H+s-(H+s*2)*u,s,Math.sin(q*1.7+b.p)*.12); });
    if(id==='goal_peacock'){ const o=out(q/.7), s=U*.95, y=H-s*.36*o+s*.1*(1-o)+(still?0:Math.sin(q*5)*U*.004); g.save(); g.translate(W/2,y+s*.35); g.scale(.25+.75*out((q-.25)/.7),o); pic('peacock',0,-s*.35,s*1.15,still?0:Math.sin(q*3)*.025); g.restore();
      S.forEach(a=>{ const w=Math.max(0,Math.sin(q*4+a[2])); star5(W/2+a[0]*s*1.1,y-s*.05+a[1]*s*.8,U*.022*w*o,'#fff6b0'); }); if(!still&&q>.8&&!ev){ ev=1; burst(W/2,H*.62,60,.7); } }
    if(id==='goal_trophy'){ const y=H*.3-(H*.3+U*.3)*Math.pow(1-Math.min(1,q/.6),2)-(q>.6&&q<.95?Math.sin((q-.6)/.35*3.14)*U*.035:0), s=U*.5, r=out((q-.6)/.4); if(r>0){ g.save(); g.translate(W/2,y); g.rotate(q*.4); g.globalAlpha*=.55*r; for(let i=0;i<14;i++){ const a=i*Math.PI/7, L=U*.52*r, l=g.createRadialGradient(0,0,0,0,0,L); l.addColorStop(0,'#fff3a0'); l.addColorStop(1,'rgba(255,210,60,0)'); g.fillStyle=l; g.beginPath(); g.moveTo(0,0); g.lineTo(Math.cos(a-.11)*L,Math.sin(a-.11)*L); g.lineTo(Math.cos(a+.11)*L,Math.sin(a+.11)*L); g.fill(); } g.restore(); }
      if(!still&&q>.6&&!ev){ ev=1; burst(W/2,y,150,.85,true); } pic('trophy',W/2,y,s,q>.6&&!still?Math.sin(q*3)*.03:0); S.slice(0,8).forEach(a=>star5(W/2+a[0]*s,y+a[1]*s,U*.024*Math.max(0,Math.sin(q*5+a[2]))*r,'#ffffff')); if(r>0) say_(y+s*.66,r); }
    if(id==='goal_confetti'&&still) S.forEach((a,i)=>{ g.fillStyle=GLC[i%6]; g.fillRect(W*(.5+a[0]),H*(.5+a[1]),U*.03,U*.018); });
    P.forEach(p=>{ p.vy+=U*1.15*dt; p.vx*=1-1.1*dt; if(p.vy>U*.42) p.vy+=(U*.42-p.vy)*Math.min(1,dt*5); p.x+=p.vx*dt+Math.sin(t*4+p.p)*U*.0012; p.y+=p.vy*dt; p.a+=p.v*dt; g.save(); g.translate(p.x,p.y); g.rotate(p.a); g.scale(1,Math.cos(t*7+p.p)); g.fillStyle=p.c; g.fillRect(-p.w/2,-p.w*.32,p.w,p.w*.64); g.restore(); });
    g.globalAlpha=1; };
  const star5=(x,y,r,c2)=>{ if(r<.5) return; g.fillStyle=c2; g.beginPath(); for(let i=0;i<8;i++){ const a=i*Math.PI/4, q=i%2?r*.28:r; g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q); } g.fill(); };
  beep(id==='goal_trophy'?[[523,.12,'triangle'],[523,.12,'triangle'],[784,.14,'triangle'],[1047,.4,'triangle']]:[[784,.09,'triangle'],[988,.09,'triangle'],[1175,.2,'triangle']],.07); glR=requestAnimationFrame(draw); }
