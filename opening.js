/* オープニング動画（宣伝動画「30のうごき」）
   ・その端末で 1日の さいしょの 1回だけ 自動で 流す（ホームの「🎬 オープニング」で いつでも 見られる）
   ・横の画面は 横の動画、たての画面は たての動画
   ・音つきの 自動再生は ブラウザが ゆるさないので、さいしょは 音なし。「🔊 音を出す」で 鳴る
   ・うごきを へらす せってい（prefers-reduced-motion）の 端末では 自動で 流さない（はやい カットと 1コマの 光が あるため） */
(function(){
  const KEY='ugo_op_day';
  const SRC={h:'opening/opening-h.mp4?v=29404e97',v:'opening/opening-v.mp4?v=9c7ac6c0'};
  const POSTER={h:'opening/opening-h.webp?v=ac258bc4',v:'opening/opening-v.webp?v=9814e9d4'};
  const box=document.getElementById('opening'); if(!box) return;
  const vid=document.getElementById('opVid'), snd=document.getElementById('opSound'), skip=document.getElementById('opSkip'), big=document.getElementById('opPlay');
  const today=()=>{ const d=new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); };
  let open=false;
  function setSound(on){ vid.muted=!on; snd.textContent=on?'🔇 音を消す':'🔊 音を出す'; }
  function close(){
    if(!open) return; open=false;
    box.classList.add('out');
    setTimeout(()=>{ box.hidden=true; box.classList.remove('out'); vid.pause(); vid.removeAttribute('src'); vid.load(); document.documentElement.classList.remove('opOn'); },450);
  }
  function start(withSound){
    big.hidden=true; setSound(!!withSound);
    const p=vid.play(); if(p&&p.catch) p.catch(()=>{ setSound(false); vid.play().catch(()=>{ big.hidden=false; }); });
  }
  window.opOpen=function(byHand){
    if(open) return; open=true;
    const k=matchMedia('(orientation: portrait)').matches?'v':'h';
    vid.poster=POSTER[k]; vid.src=SRC[k]; vid.currentTime=0;
    box.hidden=false; document.documentElement.classList.add('opOn');
    start(byHand);   // ボタンで ひらいた ときは 音つきで はじめる（タップの あとなので ゆるされる）
  };
  vid.addEventListener('ended',close);
  vid.addEventListener('error',close);   // 読めなければ すぐ ゲームへ
  skip.onclick=close;
  snd.onclick=()=>setSound(vid.muted);
  big.onclick=()=>start(true);
  document.addEventListener('keydown',e=>{ if(open&&(e.key==='Escape'||e.key==='Enter'||e.key===' ')){ e.preventDefault(); close(); } });
  // 自動で 流すか
  let seen=null; try{ seen=localStorage.getItem(KEY); }catch(e){}
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(seen!==today() && !calm && !/[?&]noop\b/.test(location.search)){
    try{ localStorage.setItem(KEY,today()); }catch(e){}
    window.opOpen(false);
  }
})();
