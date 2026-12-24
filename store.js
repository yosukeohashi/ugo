/* ==========================================================================
   ウゴ！：記録の ほぞん（この 端末の ブラウザの 中だけ）
   ・サーバーは 使わない。名前も 記録も localStorage に おくだけで、どこにも 送信しない。
   ・しなものの ねだん（PRICE・SEASON・REWARD）は app.js に ある ものを つかう。
   ========================================================================== */
const STORE=(()=>{
  const KEY='rrr_data_v1', MAXP=40;
  const DAY_BONUS=5, MISSION_BONUS=30, GACHA_COST=30;
  /* 2026-12-24 からの コインの ルール：1日の 上限は なし。
     FIRST＝その日 はじめて あそぶ ゲーム（1しゅるいごと）、REST＝15分 いじょう あそんだ 日に「きょうは おしまい」を おして 休むと、つぎに あそんだ 日に もらえる。
     d.nc＝この端末で 新しい ルールが はじまった 時こく。それより 前の 記録は 前の ルール（1日 OLD_CAPまいまで）で 数えるので、もっている コインは きゅうに かわらない */
  const FIRST=10, REST=30, OLD_CAP=300, POL=[0,100,200], BOX=[[5000,'hanabi'],[10000,'aurora'],[20000,'okashi']];
  const SLOTS=['course','hat','color','fx','chara','pet','shoe','back','face','hand','trail','jfx','goal','coin','snd','aura','skin','phead','pneck','pback','pside'];
  const FREE={course_field:1,color_green:1,chara_kid:1,snd_game:1};
  /* 今週の ミッション（1人ずつ。週ごとに じゅんばんに かわる） */
  const MISSIONS=[
    {k:'jump',e:'🚧',jp:'ジャンプ せいこう',goal:30,u:'回'},{k:'m',e:'🏁',jp:'走る きょり',goal:1000,u:'m'},{k:'squat',e:'🐝',jp:'しゃがみ せいこう',goal:30,u:'回'},
    {k:'days',e:'📅',jp:'ちがう 日に 走る',goal:3,u:'日'},{k:'dodge',e:'🪨',jp:'よけた かず',goal:40,u:'回'},{k:'steps',e:'👣',jp:'その場走りの 歩数',goal:1000,u:'歩'}];

  /* ---------- 日づけ ---------- */
  const z=n=>('0'+n).slice(-2);
  const ymd=d=>d.getFullYear()+'/'+z(d.getMonth()+1)+'/'+z(d.getDate());
  const dayOf=t=>ymd(new Date(t)), today=()=>ymd(new Date()), month=()=>new Date().getMonth()+1;
  const dateOf=s=>{ const a=s.split('/').map(Number); return new Date(a[0],a[1]-1,a[2]); };
  const weekOf=s=>{ const d=dateOf(s); d.setDate(d.getDate()-(d.getDay()+6)%7); return ymd(d); };   /* その 週の 月曜日 */

  /* ---------- よみ書き ---------- */
  const num=(v,mx)=>Math.max(0,Math.min(mx,Math.floor(Number(v)||0)));
  const known=id=>typeof id==='string'&&ALLIDS().includes(id);
  const slotOf=id=>String(id).split('_')[0];
  const cleanEq=e=>{ const o={}; SLOTS.forEach(s=>{ if(e&&known(e[s])&&slotOf(e[s])===s) o[s]=e[s]; }); return o; };
  /* みがいた もの：id → [みがいた だんかい 1〜2, いま 見せる だんかい 0〜2] */
  const cleanPol=o=>{ const q={}; if(o&&typeof o==='object') Object.keys(o).forEach(id=>{ const a=o[id], l=Array.isArray(a)?num(a[0],2):0; if(l&&known(id)&&polOK(id)) q[id]=[l,num(a[1],l)]; }); return q; };
  /* ファイルから よみこんだ ものも 通すので、形が 正しい ものだけを のこす */
  function clean(d){ const out={v:1,players:[],log:[]}, seen={}; if(d&&Number(d.nc)>0&&Number(d.nc)<4e12) out.nc=Number(d.nc);
    { const b=d&&d.box||{}, n=num(b.n,1e9); out.box={n,home:BOX.some(x=>x[1]===b.home&&n>=x[0])?b.home:''}; }
    ((d&&Array.isArray(d.players))?d.players:[]).slice(0,MAXP).forEach(p=>{ const no=num(p&&p.no,1e6), name=String((p&&p.name)||'').trim().slice(0,12); if(!no||!name||seen[no]) return; seen[no]=1;
      const items=[...new Set(Array.isArray(p.items)?p.items.filter(known):[])], S=Array.isArray(p.sets)?p.sets:[];
      out.players.push({no,name,spent:num(p.spent,1e9),items,equip:cleanEq(p.equip),sets:[0,1,2].map(i=>S[i]?cleanEq(S[i]):null),gacha:String(p.gacha||'').slice(0,10),
        rests:[...new Set((Array.isArray(p.rests)?p.rests:[]).map(Number).filter(t=>t>0&&t<4e12))].sort((a,b)=>a-b).slice(-500),pol:cleanPol(p.pol)}); });
    const N=['m','coin','hit','dodge','jump','squat','steps','sec','bonus','perfect','gates','val','cnt','poses','fruits','side','caught','combo','tm','df'];
    ((d&&Array.isArray(d.log))?d.log:[]).forEach(r=>{ if(!r||!seen[r.no]||!(Number(r.t)>0)||!(Number(r.t)<4e12)) return; const q={t:Number(r.t),no:Number(r.no),mode:String(r.mode||'normal').replace(/[^a-z]/g,'').slice(0,10),course:String(r.course||'field').replace(/[^a-z]/g,'').slice(0,12)};
      N.forEach(k=>{ const v=num(r[k],99999); if(v) q[k]=v; }); if(r.ghostWin) q.ghostWin=1; if(r.bossWin) q.bossWin=1; if(r.ura) q.ura=1; if(r.king) q.king=1; if(known(r.pet)&&slotOf(r.pet)==='pet') q.pet=r.pet; if(['yuki','haru','natsu','aki'].includes(r.ev)) q.ev=r.ev; out.log.push(q); });
    out.log.sort((a,b)=>a.t-b.t); return out; }
  const load=()=>{ let d=null; try{ d=JSON.parse(localStorage.getItem(KEY)||'null'); }catch(e){} const c=clean(d); if(!c.nc){ c.nc=c.log.length?Math.max(Date.now(),c.log[c.log.length-1].t+1):1; try{ localStorage.setItem(KEY,JSON.stringify(c)); }catch(e){} } return c; };
  const save=d=>{ try{ localStorage.setItem(KEY,JSON.stringify(d)); }catch(e){ throw new Error('この 端末に ほぞん できませんでした（ブラウザの あきが ないか、ほぞんが きんしされて います）'); } };
  const player=(d,no)=>{ const p=d.players.find(x=>x.no===Number(no)); if(!p) throw new Error('名前を えらんでね'); return p; };

  /* ---------- 1人ぶんの まとめ ---------- */
  function streak(days){ const D=[...days].sort(); if(!D.length) return {now:0,max:0};
    const next=s=>{ const d=dateOf(s); do{ d.setDate(d.getDate()+1); }while(d.getDay()===0||d.getDay()===6); return ymd(d); };   /* 土日は とばして 数える */
    let max=1,run=1; for(let i=1;i<D.length;i++){ const wk=dateOf(D[i]).getDay()%6===0, y=dateOf(D[i-1]); y.setDate(y.getDate()+1); run=(D[i]===next(D[i-1])||(wk&&D[i]<=next(D[i-1]))||ymd(y)===D[i])?run+1:1; if(run>max) max=run; }
    return {now:next(D[D.length-1])>=today()?run:0,max}; }
  function missionOf(w){ const i=Math.round(dateOf(w).getTime()/(7*86400000)); return MISSIONS[((i%MISSIONS.length)+MISSIONS.length)%MISSIONS.length]; }
  function sum(D0,no){ const log=D0.log, nc=D0.nc||0, rests=(D0.players.find(p=>p.no===no)||{}).rests||[], k={runs:0,m:0,coin:0,earn:0,jump:0,squat:0,dodge:0,steps:0,nomiss:0,ghostWin:0,bossWin:0,rhythmMax:0,gates:0,poses:0,fruits:0,sideMax:0,darumaOK:0,pair:0,
      dm:{},courses:{},best:0,bestBySec:{},mc:{},mb:{},balBest:0,g:GROW.start()}, W={}, DE={}, FM={}, RS={}; k.first=0; k.rest=0; k.rn={}; let EN=0;
    log.forEach(r=>{ if(r.no!==no) return; const v=n=>r[n]||0, d=dayOf(r.t), w=weekOf(d), md=r.mode, sec=String(v('sec')||60), m=v('m');
      k.runs++; if(!r.ev) k.rn[md]=(k.rn[md]||0)+1; ['m','coin','jump','squat','dodge','steps','gates','poses','fruits'].forEach(n=>k[n]+=v(n));
      const got=v('coin')+Math.floor(m/50)+v('bonus'); if(r.t<nc) DE[d]=(DE[d]||0)+got; else { EN+=got; const fk=d+'|'+(r.ev?'event':md); if(got>0&&!FM[fk]){ FM[fk]=1; k.first++; } } (RS[d]||(RS[d]=[])).push([r.t,v('sec')]); GROW.add(k.g,r,d); if(m>=100&&!v('hit')) k.nomiss++; if(r.ghostWin) k.ghostWin++; if(r.bossWin) k.bossWin++;
      k.rhythmMax=Math.max(k.rhythmMax,v('perfect')); k.sideMax=Math.max(k.sideMax,v('side')); if(md==='daruma'&&m>=50&&!v('caught')) k.darumaOK++; if(md==='pair') k.pair++;
      if(v('cnt')) k.mc[md]=(k.mc[md]||0)+v('cnt'); if(md==='balance') k.balBest=Math.max(k.balBest,v('cnt')); if(md==='num'&&v('tm')){ const q='num_'+v('df'); k.mb[q]=Math.min(k.mb[q]||1e9,v('tm')); }   /* すうじタッチは はやい ほうが 上 */
      { const vl=md==='num'?0:md==='dodge'?v('dodge'):v('val'); if(vl) k.mb[md+'_'+sec]=Math.max(k.mb[md+'_'+sec]||0,vl); }   /* ボールよけは よけた 回数で くらべる */
      const D=k.dm[d]||(k.dm[d]={m:0,steps:0,n:0}); D.m+=m; D.steps+=v('steps'); D.n++; k.courses[r.course]=1;
      k.best=Math.max(k.best,m+v('coin')*10-v('hit')*20); k.bestBySec[sec]=Math.max(k.bestBySec[sec]||0,m);
      const q=W[w]||(W[w]={m:0,jump:0,squat:0,dodge:0,steps:0,set:{}}); ['m','jump','squat','dodge','steps'].forEach(n=>q[n]+=v(n)); q.set[d]=1; });
    const now=w=>{ const M=missionOf(w), q=W[w]; return !q?0:M.k==='days'?Object.keys(q.set).length:q[M.k]; };
    const st=streak(Object.keys(k.dm)), tw=weekOf(today()), M=missionOf(tw);
    k.streak=st.now; k.maxStreak=st.max; k.days=Object.keys(k.dm).length; k.misN=Object.keys(W).filter(w=>now(w)>=missionOf(w).goal).length;
    k.mission=Object.assign({},M,{now:now(tw),done:now(tw)>=M.goal}); GROW.fin(k.g,k.m,today()); k.earn=EN+Object.values(DE).reduce((a,n)=>a+Math.min(n,OLD_CAP),0);
    /* 休けいの ごほうび：15分 あそんだ あとに おして、その日は もう あそばず、べつの 日に また あそんだら */
    const days=Object.keys(RS), ok=t=>{ const d=dayOf(t), L=RS[d]||[]; return !L.some(x=>x[0]>t)&&L.reduce((a,x)=>a+x[1],0)>=GROW.REST_SEC; }, last=days.length?days.reduce((a,b)=>a>b?a:b):'';
    k.rest=new Set(rests.filter(t=>ok(t)&&last>dayOf(t)).map(dayOf)).size; k.resting=rests.some(t=>dayOf(t)===today()&&ok(t)); k.restWait=rests.some(t=>ok(t)&&last<=dayOf(t));
    k.played=Object.keys(FM).filter(x=>x.startsWith(today()+'|')).map(x=>x.split('|')[1]);
    k.earned=k.earn+k.days*DAY_BONUS+k.misN*MISSION_BONUS+k.g.bonus+k.first*FIRST+k.rest*REST; return k; }
  function badges(k,n){ return [
    ['🦘','ジャンプ名人','ジャンプ せいこう 100回',k.jump>=100],['🧘','しゃがみ名人','しゃがみ せいこう 100回',k.squat>=100],['💨','よけ名人','よけた かず 100回',k.dodge>=100],
    ['✨','ノーミスランナー','100m いじょう ぶつからずに ゴール',k.nomiss>=1],['🏃','ロングランナー','合計 3000m 走る',k.m>=3000],['🔥','コツコツランナー','5日 れんぞくで 走る',k.maxStreak>=5],
    ['👻','ゴーストハンター','ゴーストに 勝つ',k.ghostWin>=1],['🎵','リズムマスター','リズムで パーフェクト 30回（1回で）',k.rhythmMax>=30],['💪','サーキット名人','おだいゲートを 20こ クリア',k.gates>=20],
    ['⚔️','ボスハンター','ボスを たおす',k.bossWin>=1],['🚀','うちゅう とうたつ','うちゅうコースで 走る',!!k.courses.space],['↔️','はんぷく横とび名人','はんぷく横とび 40回（20秒で）',k.sideMax>=40],
    ['🧘','ポーズ名人','まねっこポーズ 合計 30こ',k.poses>=30],['🍎','フルーツ名人','フルーツ 合計 100こ',k.fruits>=100],['🎎','だるまマスター','だるまさんで 1回も 見つからずに 50m',k.darumaOK>=1],
    ['👫','なかよしランナー','ペアモードで 走る',k.pair>=1],['📖','コレクター','アイテムを 10こ あつめる',n>=10],['📚','アイテムはかせ','アイテムを 30こ あつめる',n>=30],['👑','ずかんマスター','アイテムを 60こ あつめる',n>=60]
    ].concat(GROW.badges(k.g)).map(b=>({e:b[0],nm:b[1],how:b[2],got:!!b[3]})); }
  /* コインでは かえない ごほうび（app.js の REWARD と そろえる） */
  function rewards(k){ const c=k.mc, R={chara_dino:k.maxStreak>=3,chara_dragon:k.bossWin>=1,chara_ghost:k.ghostWin>=3,chara_alien:!!k.courses.space,pet_flamingo:k.balBest>=10,shoe_climb:c.climb>=100,
      face_mask:c.reverse>=30,face_glasses:c.calc>=30,hand_flag:c.flag>=30,hand_goldrope:c.rope>=100,hand_glove:c.punch>=100,hand_oar:c.row>=100,trail_wave:c.limbo>=30,
      aura_team:k.pair>=5,aura_boss:k.bossWin>=5,fx_classstar:k.misN>=1,
      face_number:k.rn.num>=10,hand_hanamaru:c.calc>=50,back_scroll:k.rn.ninja>=10,aura_mirror:k.rn.dance>=10,hand_keeper:c.keeper>=100,hand_megaphone:MART.every(m=>m==='practice'||k.rn[m])}; return Object.keys(R).filter(id=>R[id]).concat(GROW.rewards(k.g)); }
  const owned=(p,k)=>{ const a=[...new Set(p.items.concat(rewards(k)))]; return a.concat(skinGot(a)); };   /* skinGot＝図鑑の 完成ごほうび */

  const boxOf=d=>({n:d.box.n,home:d.box.home,steps:BOX.map(b=>b.slice())});
  function me(d,no){ const p=player(d,no), k=sum(d,p.no), items=owned(p,k), top={}, hist=[];
    d.players.forEach(q=>d.log.forEach(r=>{ if(r.no!==q.no) return; const s=String(r.sec||60), m=r.m||0; if(m&&(!top[s]||m>top[s].m)) top[s]={name:q.name,m}; }));
    for(let i=13;i>=0;i--){ const t=new Date(); t.setDate(t.getDate()-i); const s=ymd(t); hist.push(Object.assign({d:s.slice(5)},k.dm[s]||{m:0,steps:0,n:0})); }
    return {coins:Math.max(0,k.earned-p.spent),items,equip:Object.assign({course:'course_field',color:'color_green',chara:'chara_kid',snd:'snd_game'},p.equip),petLv:GROW.stage(k.g.pet[p.equip.pet]||0),grow:GROW.slim(k.g),runs:k.runs,played:k.played,resting:k.resting,restWait:k.restWait,first:FIRST,restCoin:REST,pol:p.pol,polCost:POL,box:boxOf(d),
      gachaOK:p.gacha!==today(),gachaCost:GACHA_COST,sets:p.sets,hist,sideMax:k.sideMax,streak:k.streak,badges:badges(k,items.length),ghost:{self:k.bestBySec,top},best:k.best,mission:k.mission}; }
  function board(d){ const td=today(), by={}; let total=0,runs=0,all=0;
    d.log.forEach(r=>{ const m=r.m||0; all+=m; if(dayOf(r.t)!==td) return; total+=m; runs++; const s=Math.max(0,m+(r.coin||0)*10-(r.hit||0)*20); if(!by[r.no]||s>by[r.no].score) by[r.no]={no:r.no,name:(d.players.find(p=>p.no===r.no)||{}).name||'',m,score:s}; });
    return {today:Object.values(by).sort((a,b)=>b.score-a.score).slice(0,10),total,runs,all}; }
  function numTop(d,df){ const by={}; d.log.forEach(r=>{ if(r.mode==='num'&&r.tm&&r.df===df) by[r.no]=Math.min(by[r.no]||1e9,r.tm); }); return d.players.filter(p=>by[p.no]).map(p=>({no:p.no,name:p.name,tm:by[p.no]})).sort((a,b)=>a.tm-b.tm).slice(0,5); }
  const roster=d=>d.players.map(p=>({no:p.no,name:p.name}));

  /* ---------- 画面から よぶ もの ---------- */
  return {
    getInit(){ const d=load(); return {box:boxOf(d),roster:roster(d),board:board(d),month:month()}; },
    getMe(no){ return me(load(),no); },
    addPlayer(name){ const d=load(); name=String(name||'').trim().slice(0,12); if(!name) throw new Error('名前を 書いてね'); if(d.players.some(p=>p.name===name)) throw new Error('その 名前は もう あるよ'); if(d.players.length>=MAXP) throw new Error('とうろく できるのは '+MAXP+'人までだよ');
      const no=d.players.reduce((a,p)=>Math.max(a,p.no),0)+1; d.players.push({no,name,spent:0,items:[],equip:{},sets:[null,null,null],gacha:'',rests:[],pol:{}}); save(d); return {no,name}; },
    removePlayer(no){ const d=load(); player(d,no); d.players=d.players.filter(p=>p.no!==Number(no)); d.log=d.log.filter(r=>r.no!==Number(no)); save(d); return true; },
    saveRun(no,r){ const d=load(), p=player(d,no), k0=sum(d,p.no), b0=badges(k0,owned(p,k0).length), w0=rewards(k0), mode=String(r.mode||'normal');
      const sec=num(r.sec,300), m=Math.min(num(r.m,3000),sec*10+20), steps=num(r.steps,9999), perfect=Math.min(num(r.perfect,999),steps);
      const q={t:Date.now(),no:p.no,mode,course:r.course||'field',m,sec,steps,perfect,coin:num(r.coin,999),hit:num(r.hit,999),dodge:num(r.dodge,999),jump:num(r.jump,999),squat:num(r.squat,999),val:num(r.val,9999),cnt:num(r.cnt,999),
        gates:mode==='circuit'?num(r.gates,30):0,poses:mode==='pose'?num(r.poses,60):0,fruits:mode==='fruit'?num(r.fruits,200):0,side:mode==='side'?num(r.side,80):0,caught:mode==='daruma'?num(r.caught,99):0,combo:num(r.combo,999),ghostWin:!!r.ghostWin&&mode==='ghost',bossWin:!!r.bossWin&&mode==='boss',tm:mode==='num'?num(r.tm,99999):0,df:mode==='num'?num(r.df,6):0,ura:!!r.ura,king:!!r.king&&mode==='boss'};
      if(p.equip.pet) q.pet=p.equip.pet;
      if(['yuki','haru','natsu','aki'].includes(r.ev)&&(mode==='target'||mode==='fruit')) q.ev=r.ev;   /* 季節の イベント */
      const modeBonus=(mode==='rhythm'?Math.min(20,Math.floor(perfect/5)):0)+(q.ghostWin?10:0)+(q.bossWin?(q.king?50:20):0)+(q.ura&&m>=50?5:0)+Math.min(30,q.gates*5)+(mode==='daruma'&&m>=50&&!q.caught?5:0)+(mode==='side'?Math.min(10,Math.floor(q.side/5)):0);
      /* うんどうコイン：体を うごかした 回数 8回ごとに 1まい ＋ 強さの ボーナス。まいすうの 上限は なし（act の 300は カメラの 読みまちがいを ふせぐ ため） */
      const act=Math.min(num(r.act,999),300), exBonus=Math.floor(act*sec/60/8)+(act>=80?5:act>=35?2:0);
      q.bonus=modeBonus+exBonus; d.log.push(q); save(d);
      const d1=load(), k1=sum(d1,p.no), score=Math.max(0,m+q.coin*10-q.hit*20);
      return {score,best:k1.best,newBest:score>k0.best,earn:k1.earned-k0.earned,modeBonus,exBonus,dayBonus:(k1.days-k0.days)*DAY_BONUS,missionBonus:(k1.misN-k0.misN)*MISSION_BONUS,firstBonus:(k1.first-k0.first)*FIRST,restBonus:(k1.rest-k0.rest)*REST,val:q.val,prevBest:k0.mb[mode+'_'+(mode==='num'?q.df:sec)]||0,numTop:mode==='num'?numTop(d1,q.df):null,
        board:board(d1),me:me(d1,p.no),newBadges:badges(k1,owned(p,k1).length).filter((b,i)=>b.got&&!b0[i].got),newItems:rewards(k1).filter(id=>!w0.includes(id)&&!p.items.includes(id)).concat(owned(p,k1).filter(id=>slotOf(id)==='skin'&&!owned(p,k0).includes(id))),growBonus:k1.g.bonus-k0.g.bonus,news:GROW.diff(k0.g,k1.g)}; },
    buyItem(no,id){ const d=load(), p=player(d,no); if(!(PRICE[id]>0)) throw new Error('その しなものは ないよ'); if(!inSeason(id)) throw new Error('いまは かえない しなものだよ（きかんげんてい）'); if(owned(p,sum(d,p.no)).includes(id)) throw new Error('もう もって いるよ');
      const left=sum(d,p.no).earned-p.spent; if(left<PRICE[id]) throw new Error('コインが たりないよ（あと '+(PRICE[id]-left)+'まい）');
      p.spent+=PRICE[id]; p.items.push(id); p.equip[slotOf(id)]=id; save(d); return me(d,no); },
    equipItem(no,slot,id){ const d=load(), p=player(d,no); if(!SLOTS.includes(slot)) throw new Error('slot'); if(id&&(slotOf(id)!==slot||(!FREE[id]&&!owned(p,sum(d,p.no)).includes(id)))) throw new Error('まだ もって いないよ');
      if(id) p.equip[slot]=id; else delete p.equip[slot]; save(d); return me(d,no); },
    /* ガチャ：1日 1回。もって いる ものが 出たら コインが 20まい もどる */
    gacha(no){ const d=load(), p=player(d,no); if(p.gacha===today()) throw new Error('ガチャは 1日 1回だよ。また あした！'); const left=sum(d,p.no).earned-p.spent; if(left<GACHA_COST) throw new Error('コインが たりないよ（あと '+(GACHA_COST-left)+'まい）');
      const own=owned(p,sum(d,p.no)), pool=Object.keys(PRICE).filter(id=>PRICE[id]>0&&PRICE[id]<=200&&inSeason(id)), fresh=pool.filter(id=>!own.includes(id)), from=fresh.length&&Math.random()<.8?fresh:pool, got=from[Math.floor(Math.random()*from.length)], dup=own.includes(got);
      p.spent+=dup?GACHA_COST-20:GACHA_COST; if(!dup) p.items.push(got); p.gacha=today(); save(d); return {got,dup,me:me(d,no)}; },
    /* みがく：1だんめ キラキラ（100まい）→ 2だんめ にじ色（200まい）。みがいた あとは 見た目を いつでも えらべる */
    polish(no,id){ const d=load(), p=player(d,no), k=sum(d,p.no); if(!known(id)||!polOK(id)) throw new Error('これは みがけないよ'); if(!FREE[id]&&!owned(p,k).includes(id)) throw new Error('まだ もって いないよ');
      const l=(p.pol[id]||[0])[0]; if(l>=2) throw new Error('もう いちばん ピカピカだよ'); const c=POL[l+1], left=k.earned-p.spent; if(left<c) throw new Error('コインが たりないよ（あと '+(c-left)+'まい）');
      p.spent+=c; p.pol[id]=[l+1,l+1]; save(d); return me(d,no); },
    polishShow(no,id,v){ const d=load(), p=player(d,no), q=p.pol[id]; if(!q||!(v>=0&&v<=q[0])) throw new Error('まだ みがいて いないよ'); q[1]=Math.floor(v); save(d); return me(d,no); },
    /* みんなの ちょきん箱：だれが いくら 入れたかは のこさない（くらべっこに しない） */
    boxGive(no,n){ const d=load(), p=player(d,no); n=Math.floor(Number(n)||0); if(!(n>=1&&n<=1000)) throw new Error('まいすうが ちがうよ'); const left=sum(d,p.no).earned-p.spent; if(left<n) throw new Error('コインが たりないよ（あと '+(n-left)+'まい）');
      const a=d.box.n; p.spent+=n; d.box.n+=n; const open=BOX.filter(b=>a<b[0]&&d.box.n>=b[0]).map(b=>b[1]); if(open.length) d.box.home=open[open.length-1]; save(d); return {open,me:me(d,no)}; },
    boxHome(k){ const d=load(); if(k&&!BOX.some(b=>b[1]===k&&d.box.n>=b[0])) throw new Error('まだ ひらいて いないよ'); d.box.home=k||''; save(d); return boxOf(d); },
    /* きょうは おしまい：15分 いじょう あそんだ 日だけ */
    rest(no){ const d=load(), p=player(d,no), t0=today(); if(d.log.reduce((a,r)=>a+(r.no===p.no&&dayOf(r.t)===t0?r.sec||0:0),0)<GROW.REST_SEC) throw new Error('15分 あそんだら おせるよ'); p.rests=p.rests.filter(t=>dayOf(t)!==t0).concat(Date.now()+1); save(d); return me(d,no); },
    outfitSave(no,i){ const d=load(), p=player(d,no); p.sets[i]=cleanEq(p.equip); save(d); return me(d,no); },
    outfitLoad(no,i){ const d=load(), p=player(d,no), e=p.sets[i]; if(!e) throw new Error('まだ ほぞん して いないよ'); const own=owned(p,sum(d,p.no)); p.equip={}; SLOTS.forEach(s=>{ if(e[s]&&(FREE[e[s]]||own.includes(e[s]))) p.equip[s]=e[s]; }); save(d); return me(d,no); },
    exportText(){ return JSON.stringify(Object.assign({app:'ugo'},load())); },
    importText(s){ let d=null; try{ d=JSON.parse(s); }catch(e){} if(!d||d.app!=='ugo') throw new Error('ウゴ！の ひかえファイルでは ないよ'); const c=clean(d); if(!c.nc) c.nc=Date.now(); save(c); return c.players.length; }
  };
})();
