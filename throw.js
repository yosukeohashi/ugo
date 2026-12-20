/* ==========================================================================
   投げる うごきの 読みとり（カメラの 体の 点から「かまえる → ふりぬく」を 見つける）
   ・うでの 速さは「体の 長さ（かた〜こし）の 何ばい／秒」で はかる（体の 大きさや 立つ 場所に よらない）
   ・速い うでは ぶれて 見えなく なるので、1コマの 速さでは なく、0.1びょう いじょうの 間の へいきんで 見る
   ・右手でも 左手でも よい。どちらで 投げたかは 自動で わかる
   ========================================================================== */
const THROW=(()=>{
  const IDS={R:{s:12,e:14,w:16,a:28,o:'L',d:1},L:{s:11,e:13,w:15,a:27,o:'R',d:-1}};   /* 鏡うつしなので、右手は 画面の 右 */
  const MIN_V=3, MAX_V=14, KEEP=2400, WAIT=500, AFTER=360;
  const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
  let buf=[], C={R:null,L:null}, relT=-1e9, wait=null, pend=[], api;
  const reset=()=>{ buf=[]; C={R:null,L:null}; relT=-1e9; wait=null; pend=[]; api.cock=''; };
  function sample(lm,t,T,asp){ const q=i=>{ const p=lm[i]; return {x:(1-p.x)*asp/T,y:p.y/T,z:(p.z||0)*asp/T,v:p.visibility==null?1:p.visibility}; }, o={t};
    ['R','L'].forEach(k=>{ const I=IDS[k]; o[k]={s:q(I.s),e:q(I.e),w:q(I.w),a:q(I.a)}; }); o.sw=Math.abs(o.R.s.x-o.L.s.x); o.mx=(o.R.s.x+o.L.s.x)/2; return o; }
  /* 手首の 速さ：0.1びょう いじょう さかのぼった 道のり ÷ 時間 */
  function speed(k){ let d=0, n=buf.length-1, i=n, last=buf[n]; while(i>0&&last.t-buf[i].t<100){ const a=buf[i-1][k].w, b=buf[i][k].w; d+=Math.hypot(a.x-b.x,a.y-b.y); i--; } const dt=(last.t-buf[i].t)/1000; return dt>0?d/dt:0; }
  /* 投げ方の 4つの ポイント（○＝true、×＝false、足が うつって いない＝null） */
  function form(R){ const I=IDS[R.hand], o=I.o, pre=buf.filter(b=>b.t>=R.from&&b.t<=R.t), post=buf.filter(b=>b.t>=R.t), near=buf.filter(b=>b.t>=Math.max(R.from,R.t-1100)&&b.t<=R.t+220);
    let m=null; pre.forEach(b=>{ if(b.t>R.t-1300&&(!m||b.sw<m.sw)) m=b; });
    const side=!!m&&m.sw<=R.sw0*.7&&m[R.hand].s.z-m[o].s.z>-.12;
    const move=k=>{ const a=near.filter(b=>b[k].a.v>.4); if(a.length<3||a.length<near.length*.5) return null; const r=f=>{ const L=a.map(f); return Math.max(...L)-Math.min(...L); }; return Math.hypot(r(b=>b[k].a.x),r(b=>b[k].a.y)); };
    const mo=move(o), ms=move(R.hand), step=mo==null?null:mo>=.2&&mo>=(ms||0)*.75;
    const thru=post.some(b=>{ const w=b[R.hand].w; return w.y>b[R.hand].s.y+.5&&I.d*(w.x-b.mx)<.16; });
    return [side,R.el>=-.14,step,thru]; }
  function feed(lm,t,base,asp){ const ev=[]; if(!lm||!base) return ev; const b=sample(lm,t,Math.max(.05,base.torso),asp||4/3); if(buf.length&&t<=buf[buf.length-1].t) return ev;
    /* 見えにくい 手首は、前の 場所の ままに しておく */
    buf.push(b); while(buf.length&&t-buf[0].t>KEEP) buf.shift();
    const sw0=base.sw*(asp||4/3)/Math.max(.05,base.torso);
    if(wait&&t>=wait.t+AFTER){ ev.push({k:'form',hand:wait.hand,form:form(wait),v:wait.v}); wait=null; }
    if(t-relT<WAIT){ C.R=C.L=null; pend=[]; api.cock=''; return ev; }
    ['R','L'].forEach(k=>{ const p=b[k]; if(p.w.v<.25) return; const up=p.w.y<p.s.y-.02&&p.e.y<p.s.y+.5; let c=C[k];
      if(up){ if(!c) c=C[k]={t0:t,n:0,el:-9,hi:-9}; c.n++; c.last=t; c.el=Math.max(c.el,p.s.y-p.e.y); c.hi=Math.max(c.hi,p.s.y-p.w.y); return; }
      if(!c) return; if(t-c.last>600){ C[k]=null; return; }
      if(p.w.y>p.s.y+.28){ const v=speed(k), ok=c.last-c.t0>=90&&c.n>=2&&v>=MIN_V; C[k]=null; if(ok) pend.push({k,t,v,c}); } });
    /* 前に のばした 反対の 手も いっしょに 下がるので、少し まってから「高く かまえて いた ほう・あとから ふった ほう」を 投げた 手に する */
    pend.forEach(q=>{ if(t-q.t<130) q.v=Math.max(q.v,speed(q.k)); });
    if(pend.length){ const f=pend[0], other=IDS[f.k].o; if(t-f.t>=(C[other]&&C[other].n>1?260:60)){ const sc=q=>q.c.hi+q.v*.04+(q===f?0:.15), q=pend.slice().sort((x,y)=>sc(y)-sc(x))[0], o=IDS[q.k].o;
        let h=-9; buf.forEach(x=>{ if(x.t>q.t-900&&x.t<q.t-60&&x[o].w.v>.3) h=Math.max(h,x[o].s.y-x[o].w.y); });
        const R={t:q.t,hand:q.k,v:Math.min(q.v,16),power:lim((q.v-MIN_V)/(MAX_V-MIN_V),0,1),ang:15+30*lim((h+.3)/.9,0,1),el:q.c.el,from:Math.max(relT+200,q.c.t0-900),sw0};
        relT=t; wait=R; pend=[]; C={R:null,L:null}; api.hand=q.k; ev.push({k:'throw',hand:q.k,v:R.v,power:R.power,ang:R.ang}); } }
    const a=['R','L'].filter(k=>C[k]&&C[k].last===t&&t-C[k].t0>=90); api.cock=a.length>1?(b.R.w.y-b.R.s.y<b.L.w.y-b.L.s.y?'R':'L'):a[0]||''; if(api.cock&&t-relT<WAIT) api.cock=''; return ev; }
  api={reset,feed,cock:'',hand:'R',since:()=>relT}; return api;
})();
if(typeof module!=='undefined') module.exports=THROW;
