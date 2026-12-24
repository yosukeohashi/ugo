/* ==========================================================================
   ウゴ！  3Dの 画面（three.js）
   ・形は すべて Blender で つくった もの（models/*.glb）
   ・app.js の G（ゲームの じょうたい）を 見て えがくだけ。ルールや 点数には さわらない
   ・3Dが つかえない 端末では、app.js の 2Dの 画面に 自動で もどる
   ========================================================================== */
import * as T3 from './vendor/three.js';
const K=0.0011, LW=1.7, CH=1.25;      /* 地面の まるみ・道 1本の はば・キャラの 大きさ */
/* 遠くほど 地面が さがって 見えるように する（全部の 材質に きく） */
T3.ShaderChunk.project_vertex=`
vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
vec4 bendP = modelMatrix * mvPosition; float bendZ = max( 0.0, - bendP.z ); bendP.y -= ${K.toFixed(5)} * bendZ * bendZ;
mvPosition = viewMatrix * bendP;
gl_Position = projectionMatrix * mvPosition;`;
T3.ShaderChunk.worldpos_vertex=T3.ShaderChunk.worldpos_vertex.replace('worldPosition = modelMatrix * worldPosition;',`worldPosition = modelMatrix * worldPosition; { float bz = max( 0.0, - worldPosition.z ); worldPosition.y -= ${K.toFixed(5)} * bz * bz; }`);

const R={ready:false,off:false}; window.R3D=R;
const V=(x,y,z)=>new T3.Vector3(x,y,z), col=c=>new T3.Color(c), rnd=(a,b)=>a+Math.random()*(b-a), lerp=(a,b,t)=>a+(b-a)*t;
const hash=n=>{ const s=Math.sin(n*127.1+11.7)*43758.5453; return s-Math.floor(s); };
const MD={};            /* 名前 → 形 */
let rd,scene,cam,sun,hemi,env,cv,world=null,theme='',tNow=0,softTex,dotTex;
const MAT={};

/* ---------- よみこみ ---------- */
function mats(){ const C={vertexColors:true};
  MAT.k_m=new T3.MeshLambertMaterial(C); MAT.k_g=new T3.MeshStandardMaterial({...C,roughness:.32,metalness:0,envMap:env,envMapIntensity:.55}); MAT.k_x=new T3.MeshStandardMaterial({...C,roughness:.28,metalness:.75,envMap:env,envMapIntensity:1.25});
  MAT.k_e=new T3.MeshBasicMaterial({...C}); MAT.k_t=new T3.MeshLambertMaterial({...C,transparent:true,opacity:.6,depthWrite:false}); MAT.dark=new T3.MeshLambertMaterial({color:'#1f2430'}); MAT.pole=new T3.MeshLambertMaterial({color:'#f8fafc'}); }
/* 金色・にじ色の すがた：もとの 色の 明るさを のこして ぬりかえる */
const SKT={value:0}, SKM={}; function skinMat(k,m){ if(m===MAT.k_e) return m; const t=m===MAT.k_t, ki=k==='kira', id=k+(t?'t':''), el=k[0]==='#'&&col(k); if(SKM[id]) return SKM[id]; const g=k==='skin_gold', q=new T3.MeshStandardMaterial({vertexColors:true,roughness:g?.26:.2,metalness:g?.55:.25,envMap:env,envMapIntensity:g?1.3:1,transparent:t,opacity:t?.7:1,depthWrite:!t});
  q.onBeforeCompile=s=>{ s.uniforms.uT=SKT; s.fragmentShader='uniform float uT;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n float lu=pow(dot(diffuseColor.rgb,vec3(.3,.59,.11)),.55);\n'+(ki?'float gl=pow(max(0.,sin(vViewPosition.x*2.2+vViewPosition.y*3.2-uT*3.)),14.); diffuseColor.rgb=min(vec3(1.),diffuseColor.rgb*1.25)+vec3(1.,.93,.7)*gl*.65;':g?'diffuseColor.rgb=mix(vec3(.10,.035,.0),vec3(.92,.47,.035),smoothstep(.12,.75,lu))+vec3(.0,.10,.12)*smoothstep(.8,1.,lu);':el?`vec3 ec=vec3(${el.r.toFixed(3)},${el.g.toFixed(3)},${el.b.toFixed(3)}); diffuseColor.rgb=mix(vec3(.02,.015,.04),mix(ec,vec3(1.),smoothstep(.86,1.,lu)*.5),smoothstep(.15,.7,lu));`:'vec3 rb=.46+.44*cos(6.2832*(vec3(0.,.33,.67)-vViewPosition.y*.45+vViewPosition.x*.2+uT*.35)); diffuseColor.rgb=mix(vec3(.04,.03,.12),rb,smoothstep(.12,.7,lu));')); }; q.customProgramCacheKey=()=>'skin'+id; return SKM[id]=q; }
/* みがいた もの：1＝キラキラ（もとの 色の まま 光が ながれる）、2＝にじ色 */
const POLK=['','kira','skin_rainbow'], polish=(o,id)=>{ const l=polV(id); return l?swap(o,m=>skinMat(POLK[l],m)):o; };
let mdv=0;   /* 素材を 読みこんだ 回数（あとから 来た ものに 着せかえ なおす 目じるし） */
async function load(){
  const L=new T3.GLTFLoader(); L.setMeshoptDecoder(T3.MeshoptDecoder);
  const MV={"bosses":"ee338cb3","chars":"5c60830a","extra":"62d23213","items3":"110a4044","lux":"01d549f8","pets":"734c958e","props":"dc6bbdfe","stages":"b3c5349c","world":"3aba9b11"};   /* 形の ファイルの 番号（stamp.py が 書く） */
  const put=gs=>(mdv++,gs).forEach(g=>[...g.scene.children].forEach(o=>{ MD[o.name]=o; o.traverse(m=>{ if(m.isMesh) m.material=MAT[m.material.name]||MAT.k_m; }); o.removeFromParent(); })), get=a=>Promise.all(a.map(n=>L.loadAsync('models/'+n+'.glb'+(MV[n]?'?v='+MV[n]:'')))).then(put);
  await get(['chars','props','world']); get(['stages']).catch(e=>console.warn('はいけいの よみこみに しっぱい',e)).then(()=>get(['extra'])).then(()=>get(['pets'])).then(()=>get(['bosses'])).then(()=>get(['lux'])).then(()=>get(['items3'])).catch(e=>console.warn('あいぼう・ボスの よみこみに しっぱい',e)); }   /* あいぼうと ボスは あとから よむ */
const copy=(n,shadow)=>{ const s=MD[n]; if(!s) return new T3.Group(); const o=s.clone(true); if(shadow) o.traverse(m=>{ if(m.isMesh) m.castShadow=true; }); return o; };
const swap=(o,f)=>{ const c=new Map(); o.traverse(m=>{ if(m.isMesh){ if(!c.has(m.material)) c.set(m.material,f(m.material)); m.material=c.get(m.material); } }); return o; };
const part=(o,n)=>{ let r=null; o.traverse(x=>{ if(!r&&x.name&&x.name.endsWith('__'+n)) r=x; }); return r; };
const tint=(o,c)=>o&&swap(o,m=>{ const k=m.clone(); k.color=col(c); return k; });
const tex=(w,h,f,rep)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'),w,h); const t=new T3.CanvasTexture(c); t.colorSpace=T3.SRGBColorSpace; if(rep) t.wrapS=t.wrapT=T3.RepeatWrapping; return t; };

/* ---------- コースごとの けしき ---------- */
const DAY={sun:['#fff4dc',2.5],hemi:['#eaf6ff','#b8c99a',1.75]};
const LOOK={
 course_field:{near:['tree','tree2','bush','tulip','sunflower','fence','tree','tulip','pine'],far:['house','tree','school','tree2','pine','tree','house'],back:['hill','hill','hill'],grass:'#8ddb74',dot:'daisy'},
 course_sea:{near:['palm','parasol','shells','palm2','sandcastle','shells'],far:['palm','palm2','palm','parasol'],farL:['sailboat'],dot:'pebble',dotC:'#fff3d8',water:1,hemi:['#eaf8ff','#ffe9b8',1.9]},
 course_snow:{near:['snowpine','ob_snowman','icerock','snowpine','snowpine'],far:['cabin','snowpine','igloo','snowpine','snowpine'],back:['peak','peak','peak'],dot:'pebble',dotC:'#ffffff',hemi:['#f2f7ff','#c9d8f2',1.9],sun:['#fff6e8',2.0]},
 course_night:{near:['lamp','bush','lamp','ob_car','lamp'],far:['bldg1','bldg2','shop','bldg3','bldg1'],back:['bldg1','bldg3','bldg2','tower'],dot:'pebble',dotC:'#64748b',sun:['#b9c6ff',1.5],hemi:['#8fa2f0','#3a3560',2.0],fly:['bug_bat',4]},
 course_xmas:{near:['xmastree','candycane','ob_gift','reindeer','ob_snowman','xmastree'],far:['cabin','xmastree','snowpine','cabin','xmastree'],back:['peak','peak'],dot:'pebble',dotC:'#ffffff',sun:['#ffe3c2',1.9],hemi:['#cfdcff','#b9c2e8',1.9]},
 course_space:{near:['crystal','moonrock','crystal','satellite','moonrock'],far:['planet','spacerocket','crystal','earth','moonrock'],lift:{planet:5,earth:6,satellite:3.2},dot:'pebble',dotC:'#8b7fd0',glow:1,sky:['planet','earth'],sun:['#d9d4ff',2.2],hemi:['#a9a4ff','#4a3a9a',2.0],fly:['bug_ufo',3]},
 course_volcano:{near:['lavarock','ob_fire','bones','deadtree','lavarock'],far:['volcano','deadtree','lavarock','volcano'],back:['volcano','peak','volcano'],backC:'#6a4a44',dot:'pebble',dotC:'#8a7a72',sun:['#ffc49a',2.2],hemi:['#ffb48a','#6a4038',1.8],ember:1,glow:1},
 course_castle:{near:['sakura','stonelamp','bush','sakura','torii','ob_lantern'],far:['sakura','castle','pine','sakura','tree'],back:['castle','hill','hill'],grass:'#9fd58a',dot:'daisy',petal:1,sun:['#ffefcf',2.4],hemi:['#fff3e2','#c2d1a4',1.8],fly:['bug_eagle',2]},
 course_candy:{near:['lollipop','cupcake','candycane','cookie','icecream','lollipop'],far:['cake','icecream','cupcake','ob_donut','lollipop'],back:['hill','cupcake','hill','icecream'],dot:'pebble',dotC:'#ff9fc6',sun:['#fff0f5',2.3],hemi:['#fff4fb','#ffd7c2',1.9]},
 course_undersea:{near:['coral','seaweed','clam','seaweed','coral'],far:['seaweed','shipwreck','coral','jelly','seaweed'],lift:{jelly:3},back:['hill','hill'],dot:'pebble',dotC:'#7fd0d8',sun:['#c9fbff',1.9],hemi:['#9df0ff','#2a7a94',2.0],fly:['bug_fish',9],bubble:1},
 course_future:{near:['holo','lamp','holo','ob_robot','lamp'],far:['fut1','fut2','fut3','fut1','fut2'],back:['fut1','fut3','fut2'],dot:'pebble',dotC:'#4d5aa8',glow:1,sun:['#e0c9ff',1.9],hemi:['#c79aff','#3a3f8a',2.0],fly:['bug_ufo',5]},
 course_dino:{near:['fern','jungletree','ob_egg','palm2','fern','bush'],far:['bronto','jungletree','palm','volcano','jungletree'],back:['volcano','hill','hill'],grass:'#86c53f',dot:'daisy',sun:['#ffe9c2',2.4],hemi:['#fff0d8','#a9b870',1.8],fly:['bug_eagle',3]}};
const SIZE={aki:1.4,aki2:1.3,tree:1.25,tree2:1.2,pine:1.15,bush:.9,tulip:1.5,sunflower:1.2,house:1.6,school:1.7,palm:1.3,palm2:1.3,parasol:1.2,shells:1.6,sandcastle:1.1,sailboat:1.8,snowpine:1.25,ob_snowman:1.4,icerock:1.2,cabin:1.5,igloo:1.5,lamp:1.3,ob_car:1.5,bldg1:1.7,bldg2:1.8,bldg3:1.6,shop:1.5,tower:2,xmastree:1.25,candycane:1.2,ob_gift:1.3,reindeer:1.1,crystal:1.5,moonrock:1.2,satellite:1.2,planet:1.7,earth:1.5,spacerocket:1.6,lavarock:1.3,ob_fire:1.3,bones:1.4,deadtree:1.3,volcano:1.5,sakura:1.4,stonelamp:1.1,torii:1.3,castle:1.5,ob_lantern:1.2,lollipop:1.4,cupcake:1.4,cookie:1.4,icecream:1.3,cake:1.8,ob_donut:2.6,coral:1.5,seaweed:1.5,clam:1.3,jelly:1.4,shipwreck:1.8,holo:1.2,ob_robot:1.3,fut1:1.7,fut2:1.8,fut3:1.7,fern:1.4,jungletree:1.4,ob_egg:1.2,bronto:1.2};
const ROCKS={'🪨':'rock','🦀':'crab','⛄':'snowman','🚗':'car','🎁':'gift','☄️':'meteor','🔥':'fire','🏮':'lantern','🍩':'donut','🐙':'octopus','🤖':'robot','🥚':'egg'};
const BUGS={'🐝':'bee','🐟':'fish','🐧':'penguin','🦇':'bat','🔔':'bell','🛸':'ufo','🦅':'eagle','🍬':'candy'};
const BIG=/castle|volcano|school|bldg|fut|bronto|house|cake|shipwreck|planet/, FACE=/house|school|bldg|shop|cabin|igloo|castle|cake|fence|torii|reindeer|clam|bg_|cookie|lollipop|ob_|bones|jelly|cupcake|tower/, SWAY=/jelly|satellite|holo|planet|earth/;
const horizon=d=>3.4-.122*Math.abs(d);

function strip(g){ g.traverse(o=>{ if(o.userData.own){ o.geometry&&o.geometry.dispose(); [].concat(o.material||[]).forEach(m=>{ m.map&&m.map!==dotTex&&m.map.dispose(); m.dispose(); }); } }); g.removeFromParent(); }
const plane=(w,len,z0,x)=>{ const p=new T3.PlaneGeometry(w,len,1,64); p.rotateX(-Math.PI/2); p.translate(x||0,0,z0-len/2); return p; };
/* うらコース：夜・雨・ぎゃくそう で けしきを かえる */
const URAT={night:{sky:['#070b2e','#3d3a8f'],stars:true,cloud:null},rain:{sky:['#4b5b72','#a7b4c4'],cloud:'#8d99a8'},gyaku:{sky:['#5b1a6e','#ff8f6b'],cloud:'#ffc4a8'}}, URAL={night:{sun:['#b9c6ff',1.35],hemi:['#8fa2f0','#3f3a70',1.75]},rain:{sun:['#dfe8f5',1.2],hemi:['#c3cfdf','#6f7d78',1.7]},gyaku:{sun:['#ffb08a',2.2],hemi:['#ffc0d0','#8a4a80',1.7]}}; let uraK='';
/* ホームの「のはら」だけ、月に 合わせて 季節の けしきに する */
const SEAS={haru:[{sky:['#8fd8ff','#ffeaf4'],hill:'#a8d98f',ground:'#93db7a'},{near:['sakura','tulip','tulip','bush','sakura','tulip','fence'],far:['sakura','house','sakura','tree','school','sakura'],grass:'#9be27f',petal:1,sun:['#fff3e4',2.4]}],
 natsu:[{sky:['#2fb0f5','#d5f4ff'],hill:'#4fb56a',ground:'#6fd058'},{near:['sunflower','tree','sunflower','bush','parasol','sunflower','tree2'],far:['tree','house','tree2','tree','school','pine'],grass:'#76d95c',sun:['#fff6da',2.8]}],
 aki:[{sky:['#8cc4ea','#ffe9cf'],hill:'#d99a4e',ground:'#b9cf6e'},{near:['aki','aki2','bush','aki','fence','pine','aki2'],far:['aki','house','aki2','aki','school','pine'],grass:'#bfd56f',petal:1,petalC:'#f0702a',sun:['#ffe2b8',2.5]}],
 fuyu:[{sky:['#9cc4ee','#f3f8ff'],hill:'#eef4fb',ground:'#f4f8fd'},{near:['snowpine','ob_snowman','fence','snowpine','icerock','snowpine'],far:['cabin','snowpine','house','snowpine','igloo','snowpine'],back:['peak','hill','peak'],grass:null,dot:'pebble',dotC:'#ffffff',hemi:['#f2f7ff','#c9d8f2',1.9],sun:['#fff6e8',2.1]}]};
/* みんなの ちょきん箱で ひらく、とくべつな ホーム */
Object.assign(SEAS,{hanabi:[{sky:['#0b1440','#4a3f8f'],hill:'#26346b',ground:'#4f8a5c',stars:true,cloud:null},{near:['stonelamp','ob_lantern','bush','stonelamp','sunflower','ob_lantern'],far:['castle','pine','tree','house','pine'],grass:'#5c9a63',sun:['#ffd9b0',1.7],hemi:['#9fb0ff','#4a4a78',1.9]}],
 aurora:[{sky:['#06122e','#1f5d7a'],hill:'#c9dcf2',ground:'#e6f0fb',stars:true,cloud:null},{near:['snowpine','ob_snowman','icerock','snowpine','snowpine'],far:['cabin','snowpine','igloo','snowpine'],back:['peak','peak','peak'],grass:null,dot:'pebble',dotC:'#ffffff',sun:['#c9e6ff',1.6],hemi:['#a8d8ff','#5a78a8',1.9]}],
 okashi:[Object.assign({},THEMES.course_candy),Object.assign({},LOOK.course_candy)]});
let hbT=0; function homeFx(dt){ if(hmK==='hanabi'&&dt&&!ST.lite&&(hbT-=dt)<0){ hbT=rnd(.7,1.5); const C=[['#ff5a5a','#ffd23f'],['#5fe0ff','#ffffff'],['#d48cff','#ff9ad5'],['#7be88f','#fff3a0']][Math.floor(Math.random()*4)], sd=(Math.random()<.5?-1:1)*rnd(5,15), x=-16.8+.44*sd, y=rnd(8,13), z=6.8+.9*sd, n=34; for(let i=0;i<n;i++){ const a=i/n*6.283, s=i%2?4.6:2.7; puff(x,y,z,1,C[i%2],{s:.01,u:.01,g:1.2,r:.4,t:1.5}); const p=pt[pt.length-1]; p.vx=Math.cos(a)*s*.44; p.vy=Math.sin(a)*s+.4; p.vz=Math.cos(a)*s*.9-DEMO.speed; } }
  if(world.auro) world.auro.children.forEach((m,i)=>{ m.material.opacity=.5+.25*Math.sin(tNow*.7+i*1.9); m.material.map.offset.x=tNow*.012*(i%2?1:-1); }); }
function auroraMake(g){ const A=world.auro=new T3.Group(); [['#4dffb0',-46,17,0],['#5fd0ff',-54,21,1.5],['#c58cff',-62,25,3]].forEach(([c,z,y,ph])=>{ const q=new T3.PlaneGeometry(120,15,60,1), p=q.attributes.position; for(let i=0;i<p.count;i++) p.setZ(i,Math.sin(p.getX(i)*.09+ph)*6); const m=new T3.Mesh(q,new T3.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false,side:T3.DoubleSide,blending:T3.AdditiveBlending,map:tex(256,128,(k,W,H)=>{ for(let x=0;x<W;x++){ const h=.55+.25*Math.sin(x/W*12.566)+.2*Math.sin(x/W*31.416+1), d=k.createLinearGradient(0,H*(1-h),0,H); d.addColorStop(0,'rgba(0,0,0,0)'); d.addColorStop(.75,c); d.addColorStop(1,'rgba(0,0,0,0)'); k.fillStyle=d; k.fillRect(x,0,1,H); } },true)})); m.userData.own=1; m.position.set(0,y,z); A.add(m); }); A.position.set(6.6,0,-4.6); A.rotation.y=2.03; g.add(A); }   /* ホームの カメラ（よこむき）の 正面の 空 */
const seasK=()=>['fuyu','fuyu','haru','haru','haru','natsu','natsu','natsu','aki','aki','aki','fuyu'][MONTH()-1];
const akiT=(k,n,c)=>{ if(!MD[k]) MD[k]=swap(copy(n),m=>{ const q=m.clone(); q.color.setRGB(...c); return q; }); };
let stK='', hmK=''; function buildWorld(id,ura,sg,hm){ hmK=hm||''; uraK=ura||''; if(world) strip(world.g); clearNodes(); theme=id; stK=sg?sg.k:''; const X=sg&&!sg.mix?sg.s:null, T=Object.assign({},THEMES[id],URAT[uraK],X&&{snow:false,starGround:false,stars:false,cloud:null},X&&X.T), Q=X?Object.assign({dot:X.run?'pebble':null},X.Q):Object.assign({},LOOK[id]||LOOK.course_field,URAL[uraK]), g=new T3.Group(); scene.add(g);
  if(hmK){ const q=SEAS[hmK]; Object.assign(T,q[0]); Object.assign(Q,q[1]); if(hmK==='fuyu'&&MONTH()===12) Q.near=['xmastree','ob_snowman','snowpine','ob_gift','snowpine','candycane']; if(hmK==='aki'){ akiT('aki','sakura',[1,.36,.1]); akiT('aki2','sakura',[1.08,.82,.1]); } }
  if(stK==='ev_aki'){ akiT('aki','sakura',[1,.36,.1]); akiT('aki2','sakura',[1.08,.82,.1]); }
  if(sg&&sg.mix){ const a=sg.s.Q; Q.near=Q.near.flatMap((n,i)=>[n,a.near[i%a.near.length]]); Q.far=Q.far.flatMap((n,i)=>i%2?[n]:[n,a.far[(i/2)%a.far.length]]); }
  world={g,T,Q,X,miss:!!sg&&!MD.bg_ring,set:[],lite:!!ST.lite,slots:new Map(),fly:[],clouds:[]}; if(hmK==='aurora') auroraMake(g);
  const S=Q.sun||DAY.sun, H=Q.hemi||DAY.hemi; sun.color.set(S[0]); sun.intensity=S[1]; hemi.color.set(H[0]); hemi.groundColor.set(H[1]); hemi.intensity=H[2]*1.34;
  if(scene.background) scene.background.dispose(); scene.background=tex(4,256,(c,w,h)=>{ const q=c.createLinearGradient(0,0,0,h*.42); q.addColorStop(0,T.sky[0]); q.addColorStop(1,T.sky[1]); c.fillStyle=q; c.fillRect(0,0,w,h); });
  scene.fog.color.set(T.sky[1]); const own=m=>{ m.userData.own=1; g.add(m); return m; };
  /* 地面 */
  const gt=tex(256,256,(c,w,h)=>{ c.fillStyle=Q.grass||T.ground; c.fillRect(0,0,w,h); for(let i=0;i<90;i++){ c.globalAlpha=T.starGround?.8:.07; c.fillStyle=T.starGround?(i%3?'#8b7fd0':'#fff'):i%2?'#000':'#fff'; const r=T.starGround?rnd(.5,1.6):rnd(6,26), x=rnd(0,w), y=rnd(0,h); [[0,0],[w,0],[-w,0],[0,h],[0,-h]].forEach(d=>{ c.beginPath(); c.ellipse(x+d[0],y+d[1],r,r*.6,0,0,7); c.fill(); }); } c.globalAlpha=1; },true); gt.repeat.set(12,10); const fs=X&&X.fs; if(fs){ gt.dispose(); }
  const ft=fs?tex(1024,1024,(c,w,h)=>{ c.setTransform(w/fs,0,0,h/fs,w/2,h*(1-6/fs)); X.floor(c,fs); },true):gt; if(fs){ ft.repeat.set(192/fs,160/fs); ft.offset.x=.5-96/fs; ft.anisotropy=8; }
  const gr=own(new T3.Mesh(plane(192,160,30),new T3.MeshLambertMaterial({map:ft}))); gr.position.y=-.05; gr.receiveShadow=true; world.gt=ft; world.gs=fs||16; world.go=fs?-24/fs:0; if(X) stageSet(X,own,g);
  /* 道 */
  const rt=tex(512,1024,(c,w,h)=>{ c.fillStyle=T.road; c.fillRect(0,0,w,h); c.fillStyle='rgba(255,255,255,.13)'; c.fillRect(0,0,w,h/4); c.fillRect(0,h/2,w,h/4); for(let i=0;i<260;i++){ c.fillStyle=i%2?'rgba(0,0,0,.05)':'rgba(255,255,255,.07)'; c.beginPath(); c.ellipse(rnd(10,w-10),rnd(10,h-10),rnd(2,9),rnd(2,7),0,0,7); c.fill(); }
      c.fillStyle=T.line; [-.5,.5].forEach(l=>{ const x=w/2+l*LW/5.6*w; for(let k=0;k<4;k++){ c.beginPath(); rr(c,x-7,k*h/4+20,14,h/8,7); c.fill(); } }); },true); rt.anisotropy=8; rt.repeat.set(1,20);
  const noRoad=X&&!X.run&&!X.road; const road=own(new T3.Mesh(plane(5.6,160,30),T.starGround?new T3.MeshBasicMaterial({map:rt}):new T3.MeshLambertMaterial({map:rt}))); road.position.y=.01; road.receiveShadow=true; road.visible=!noRoad; world.rt=rt;
  /* 道の ふち */
  const ct=tex(32,128,(c,w,h)=>{ c.fillStyle=T.hd[0]; c.fillRect(0,0,w,h); c.fillStyle=T.hd[1]; c.fillRect(0,0,w,h/2); },true); ct.repeat.set(1,40); world.ct=ct;
  [-1,1].forEach(d=>{ const len=160, p=new T3.BoxGeometry(.24,.2,len,1,1,64); p.translate(0,0,30-len/2); const uv=p.attributes.uv, po=p.attributes.position; for(let i=0;i<uv.count;i++) uv.setXY(i,.5,(30-po.getZ(i))/len); const m=own(new T3.Mesh(p,Q.glow?new T3.MeshBasicMaterial({map:ct}):new T3.MeshLambertMaterial({map:ct}))); m.position.set(d*2.92,.03,0); m.receiveShadow=true; m.visible=!noRoad; });
  /* 海（左がわ） */
  if(Q.water){ const wt=tex(256,256,(c,w,h)=>{ c.fillStyle='#29b3ee'; c.fillRect(0,0,w,h); c.strokeStyle='rgba(255,255,255,.55)'; c.lineWidth=4; c.lineCap='round'; for(let i=0;i<16;i++){ const x=rnd(20,w-60), y=rnd(8,h-8); c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+15,y-9,x+30,y); c.quadraticCurveTo(x+42,y+7,x+54,y); c.stroke(); } },true); wt.repeat.set(8,16); own(new T3.Mesh(plane(90,160,30,-57),new T3.MeshLambertMaterial({map:wt}))); world.wt=wt;
    const f=own(new T3.Mesh(plane(1.1,160,30,-12),new T3.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75}))); f.position.y=.02; world.foam=f; }
  /* 草・花・小石（たくさん ならべる） */
  world.tiles=new T3.Group(); g.add(world.tiles); const N=ST.lite?50:150;
  const put=(name,color,n,smin,smax)=>{ const src=[]; MD[name].updateMatrixWorld(true); MD[name].traverse(m=>{ if(m.isMesh) src.push(m); }); const o=new T3.Object3D();
    src.forEach(s=>{ const im=new T3.InstancedMesh(s.geometry,color?tintMat(s.material,color):s.material,n*3); for(let i=0;i<n;i++){ const x=(hash(i+3)<.5?-1:1)*(3.4+Math.pow(hash(i*1.7+9),1.6)*19), z=hash(i*2.3+5)*48, sc=smin+hash(i*3.1)*(smax-smin); for(let k=0;k<3;k++){ o.position.set(Q.water&&x<-11?-x:x,-.04,-130+z+k*48); o.rotation.y=hash(i*5.3)*6.28; o.scale.setScalar(sc); o.updateMatrix(); im.setMatrixAt(i*3+k,o.matrix.clone().multiply(s.matrixWorld)); } } im.frustumCulled=false; world.tiles.add(im); }); };
  if(Q.grass) put('tuft',Q.grass,N,1,1.9); if(Q.dot) put(Q.dot,Q.dotC,Math.round(N*.4),Q.dot==='daisy'?1.1:.8,1.9);
  /* 遠くの 山や 町 */
  if(Q.back) for(let i=0;i<26;i++){ const a=lerp(-2.75,2.75,i/25), nm=Q.back[Math.floor(hash(i+2)*Q.back.length)], hill=nm==='hill'||nm==='peak', d=hill?92:80, o=swap(copy(nm),m=>backMat(m,nm==='hill'?T.hill:nm==='peak'?(Q.backC||'#ffffff'):null,T.sky[1],.3)), x=Math.sin(a)*d, z=-Math.cos(a)*d;
    const s=nm==='hill'?rnd(20,32):nm==='peak'?rnd(17,27):nm==='castle'?4.2:nm==='volcano'?rnd(5,7):nm==='tower'?3.6:nm==='cupcake'||nm==='icecream'?rnd(6,8):rnd(2.8,4.4); o.scale.set(s,s*(nm==='hill'?.75:1),s); o.position.set(x,(z<0?lerp(0,horizon(d),Math.min(1,-z/40))+K*z*z:0)-1.2,z); o.rotation.y=hill||nm==='volcano'?hash(i)*6:-a; g.add(o); }
  if(Q.sky) Q.sky.forEach((nm,i)=>{ const o=swap(copy(nm),m=>backMat(m,null,T.sky[1],0)), z=-85; o.scale.setScalar(i?7:11); o.position.set(i?-34:40,K*z*z+(i?24:17),z); o.userData.spin=.05; g.add(o); world.clouds.push([o,0]); });
  if(T.cloud) for(let i=0;i<9;i++){ const a=lerp(-2.3,2.3,(i+.5)/9), o=swap(copy('cloud'),m=>backMat(m,T.cloud,T.sky[1],.12,1)), z=-Math.cos(a)*88; o.scale.setScalar(rnd(4,7.5)); o.position.set(Math.sin(a)*88,(z<0?K*z*z:0)+rnd(13,27),z); o.rotation.y=-a; g.add(o); world.clouds.push([o,rnd(.3,.8)]); }
  if(T.stars){ const p=[]; for(let i=0;i<420;i++){ const a=rnd(0,6.283), e=rnd(.04,1.3), z=-Math.cos(a)*Math.cos(e)*150; p.push(Math.sin(a)*Math.cos(e)*150,Math.sin(e)*150+(z<0?K*z*z:0),z); } const b=new T3.BufferGeometry(); b.setAttribute('position',new T3.BufferAttribute(new Float32Array(p),3)); const m=own(new T3.Points(b,new T3.PointsMaterial({size:4,sizeAttenuation:false,map:dotTex,transparent:true,depthWrite:false,fog:false,color:'#fff'}))); m.frustumCulled=false; world.stars=m; }
  /* 空を とぶもの・およぐもの */
  if(Q.fly&&!ST.lite) for(let i=0;i<Q.fly[1];i++){ const o=copy(Q.fly[0]), fish=Q.fly[0]==='bug_fish'; o.scale.setScalar(fish?2:2.6); g.add(o); world.fly.push({o,x:rnd(-14,14),y:fish?rnd(1.5,6):rnd(6,10),z:rnd(-45,-10),v:rnd(1,2.4)*(i%2?1:-1),p:rnd(0,6)}); }
  /* 雪・あわ・火の粉・花びら */
  const snow=T.snow||[12,1,2].includes(MONTH())&&!T.starGround&&!(X&&!X.run), kind=uraK==='rain'?'rain':Q.bubble?'bubble':Q.ember?'ember':Q.petal?'petal':snow?'snow':'';
  if(kind&&!ST.lite){ const n=kind==='rain'?420:kind==='bubble'?120:kind==='snow'?300:130, p=new Float32Array(n*3); for(let i=0;i<n;i++){ p[i*3]=rnd(-15,15); p[i*3+1]=rnd(0,11); p[i*3+2]=rnd(-34,6); } const b=new T3.BufferGeometry(); b.setAttribute('position',new T3.BufferAttribute(p,3)); const m=own(new T3.Points(b,new T3.PointsMaterial({size:{bubble:.16,ember:.11,petal:.17,snow:.13,rain:.95}[kind],map:kind==='rain'?tex(64,64,(c,w,h)=>{ c.clearRect(0,0,w,h); const q=c.createLinearGradient(0,0,0,h); q.addColorStop(0,'rgba(255,255,255,0)'); q.addColorStop(1,'rgba(255,255,255,1)'); c.fillStyle=q; c.fillRect(w/2-1.5,0,3,h); }):dotTex,transparent:true,depthWrite:false,opacity:kind==='bubble'||kind==='rain'?.55:.95,color:{bubble:'#dffcff',ember:'#ffb347',petal:Q.petalC||'#ffc2d8',snow:'#ffffff',rain:'#d8ecff'}[kind]}))); m.frustumCulled=false; world.air={m,p,n,kind}; } }
const tintC=new Map(); function tintMat(m,c){ const k=m.uuid+c; if(!tintC.has(k)){ const q=m.clone(); q.color=col(c); tintC.set(k,q); } return tintC.get(k); }
const backC=new Map(); function backMat(m,c,sky,w,lit){ const k=m.uuid+c+sky+w; if(!backC.has(k)){ const q=m.clone(), s=col(sky); q.fog=false; if(c){ q.color=col(c).lerp(s,w); if(lit) q.emissive=q.color.clone().multiplyScalar(.3); } else if(q.emissive){ q.color.multiplyScalar(1-w); q.emissive=s.clone().multiplyScalar(w); } backC.set(k,q); } return backC.get(k); }

/* ---------- つかいまわし（プール） ---------- */
const pool=new Map(), live=new Map();
function take(key,make){ const p=pool.get(key); const n=p&&p.length?p.pop():make(); n.userData.key=key; n.visible=true; n.position.set(0,0,0); n.rotation.set(0,0,0); scene.add(n); return n; }
function give(n){ n.visible=false; n.removeFromParent(); const k=n.userData.key; if(!pool.has(k)) pool.set(k,[]); pool.get(k).push(n); }
function clearNodes(){ live.forEach(n=>n.removeFromParent()); live.clear(); pool.clear(); if(world) world.slots.forEach(n=>n&&n.removeFromParent()); }
/* 道ばたの ものを、すすんだ きょりで 決まる 場所に おく */
function plant(i,side,kind,gap,home){ const Q=world.Q, h=hash(i*2.17+side*31.3+kind*57), L=kind?(side<0&&Q.farL)||Q.far:Q.near; if(!kind&&h>.8&&!home) return null;
  const nm=L[Math.floor(hash(i*3.71+side*7.9+kind*13)*L.length)], n=take('deco:'+nm,()=>copy(nm,!kind)), U=n.userData; n.scale.setScalar((SIZE[nm]||1)*(.88+hash(i*9.1+side)*.28));
  const x=kind?11+h*9+(BIG.test(nm)?2.5:0):nm==='torii'||nm==='fence'?4.9:4.4+h*2.1; n.position.x=side*(Q.water&&side<0?(kind?20+h*16:Math.min(x,7.5)):x);
  U.y=-.04+((Q.lift&&Q.lift[nm])||0); U.z=i*gap+hash(i*4.4+side)*gap*.5; U.sw=SWAY.test(nm); n.rotation.y=nm==='bronto'?-side*1.9:nm==='lamp'?(side>0?3.14:0):nm==='fence'?1.5708:FACE.test(nm)?-side*(.75+h*.3):h*6.28; return n; }
/* ゲームごとの はいけい：かべと、決まった 場所に おく もの（site/stages.js） */
function stageSet(X,own,g){ const W=X.wall; if(W){ const t=tex(512,1024,(c,w,h)=>{ c.setTransform(w/W.ws,0,0,-h/W.h,w/2,h); W.paint(c); },true); t.repeat.set(96/W.ws,1); t.offset.x=.5-48/W.ws; t.anisotropy=8; const p=new T3.PlaneGeometry(96,W.h); p.translate(0,W.h/2,W.z); own(new T3.Mesh(p,new T3.MeshBasicMaterial({map:t,fog:false}))); }
  if(X.Q.bank) [-1,1].forEach(d=>{ const p=plane(40,160,30,0), b=own(new T3.Mesh(p,new T3.MeshLambertMaterial({color:X.Q.bank}))); b.userData.bank=d; b.position.y=.28; b.rotation.z=d*.02; world.set.push({o:b,u:d,z:-9,bank:1,s:1,y:.1,x0:20}); });
  (X.set||[]).forEach(([n,u,z,ry,s,y,q],i)=>{ if(!MD[n]||ST.lite&&z<-15&&i%2) return; const o=n==='cloud'?swap(copy(n),m=>backMat(m,'#ffffff','#ffffff',0,1)):copy(n,z>-9); o.rotation.y=ry||0; g.add(o); world.set.push(Object.assign({o,u,z,s:s||1,y:y||0,ry:ry||0},q)); }); world.sk=''; }
function stageFit(){ const t=Math.tan(cam.fov*Math.PI/360)*cam.aspect, k=t.toFixed(3); if(k!==world.sk){ world.sk=k; const f=Math.min(1.2,Math.max(.72,t/.62)); world.set.forEach(q=>{ const d=7.6-q.z; if(q.bank){ q.o.position.x=q.u*(t*(7.6+9)*.72+20); return; } if(q.fit){ q.o.position.set(0,q.y-.05,q.z); const w=q.o.name==='bg_ring'?t*14*.86/9.3:t*d*1.02/9; q.o.scale.set(w,q.s,q.s); return; } const s=q.s*f; q.o.scale.setScalar(s); q.o.position.set(q.u*t*d,q.y*f-.05,q.z); }); }
  world.set.forEach(q=>{ if(q.bob) q.o.position.y=q.y-.05+Math.sin(tNow*1.5+q.z*3+q.u)*q.bob; if(q.spin) q.o.rotation.y=tNow*q.spin; if(q.rz){ q.o.rotation.set(0,q.ry,0); q.o.rotateZ(tNow*q.rz); } }); }
function scenery(dist,home){ const S=world.slots, seen=new Set(), lite=ST.lite||qual>=2;
  const row=(gap,far,kind)=>{ const a=Math.floor((dist-(kind?14:8))/gap), b=Math.ceil((dist+far)/gap); for(let i=a;i<=b;i++) for(const side of [-1,1]){ if(home&&side>0) continue; if(lite&&kind&&i%2) continue; const id=kind+':'+i+':'+side; seen.add(id); let n=S.get(id); if(n===undefined){ n=plant(i,side,kind,gap,home); S.set(id,n); }
      if(n){ const U=n.userData; n.position.z=dist-U.z; n.position.y=U.y; if(U.sw){ n.position.y+=Math.sin(tNow*1.3+U.z)*.25; n.rotation.y+=.006; } } } };
  if(world.Q.near) row(3.4,home?30:lite?50:72,0); if(world.Q.far) row(5.2,home?34:lite?52:78,1);
  S.forEach((n,id)=>{ if(!seen.has(id)){ if(n) give(n); S.delete(id); } });
  world.gt.offset.y=world.go+(dist+(world.Q.flow?tNow*world.Q.flow:0))/world.gs%1; world.rt.offset.y=dist/8%1; world.ct.offset.y=dist/4%1; world.tiles.position.z=dist%48; if(world.wt){ world.wt.offset.y=dist/10%1; world.wt.offset.x=Math.sin(tNow*.35)*.05; world.foam.position.x=Math.sin(tNow*.8)*.5; } }
function air(dt,v){ world.clouds.forEach(([o,s])=>{ o.position.x+=s*dt; if(o.position.x>100) o.position.x=-100; if(o.userData.spin) o.rotation.y+=o.userData.spin*dt; });
  if(world.stars) world.stars.material.opacity=.75+.25*Math.sin(tNow*2.4);
  world.fly.forEach(f=>{ f.x+=f.v*dt; f.z+=v*dt*.35; if(f.x>20) f.x=-20; if(f.x<-20) f.x=20; if(f.z>4) f.z=-48; f.o.position.set(f.x,f.y+Math.sin(tNow*1.7+f.p)*.5,f.z); f.o.rotation.y=(f.v>0?1.2:-1.2)+Math.sin(tNow*3+f.p)*.15; f.o.rotation.z=Math.sin(tNow*(world.Q.fly[0]==='bug_bat'?14:2)+f.p)*.14; });
  const A=world.air; if(A){ const p=A.p, k=A.kind, vy={bubble:1.1,ember:1.0,petal:-.75,snow:-1.5,rain:-13}[k]; for(let i=0;i<A.n;i++){ p[i*3]+=Math.sin(tNow*1.1+i)*dt*(k==='petal'?.9:.4); p[i*3+1]+=vy*dt*(.7+(i%5)*.15); p[i*3+2]+=v*dt; if(p[i*3+1]<0) p[i*3+1]+=11; if(p[i*3+1]>11) p[i*3+1]-=11; if(p[i*3+2]>6) p[i*3+2]-=40; } A.m.geometry.attributes.position.needsUpdate=true; } }

/* ---------- キャラクター ---------- */
const PN=['body','shirt','head','armL','foreL','legL','shinL','footL','armR','foreR','legR','shinR','footR','tail','cape','wingL','wingR','cap'];
let wg=null, pg=null; const wheelG=()=>wg||(wg=new T3.CylinderGeometry(.045,.045,.13,12).rotateZ(Math.PI/2)), poleG=()=>pg||(pg=new T3.CylinderGeometry(.05,.05,.95,8));
function makeChar(eq,alt){ const id=MD[eq.chara]?eq.chara:'chara_kid', root=new T3.Group(), o=copy(id,true), P={}; root.add(o); PN.forEach(n=>P[n]=part(o,n));
  const U=root.userData={P,id,o,amp:0,ph:0,jfx:eq.jfx}, gh=id==='chara_ghost'; const at=(p,n,x,y,z,s)=>{ if(!p||!MD[n]) return null; const q=copy(n,true); if(!alt) polish(q,n); q.position.set(x,y,z); if(s) q.scale.setScalar(s); p.add(q); return q; };
  const sk=!alt&&MAT.k_m&&/^skin_/.test(eq.skin||'')?eq.skin:''; if(sk) swap(o,m=>skinMat(sk,m)); else if(!alt) polish(o,id);
  if(id==='chara_kid'&&!sk&&(alt||polV(id)<2)){ const c=(COLORS[eq.color]||COLORS.color_green)[1]; tint(P.shirt,alt||(c==='rainbow'?'#ff5a5a':c)); U.rain=!alt&&c==='rainbow'; }
  const sc=SHOEC[eq.shoe]; if(sc&&!sk) [P.footL,P.footR].forEach(f=>f&&swap(f,m=>{ const l=alt?0:polV(eq.shoe); if(l>1) return skinMat('skin_rainbow',MAT.k_g); if(l||eq.shoe==='shoe_gold'&&!alt) return new T3.MeshStandardMaterial({color:col(sc),roughness:.18,metalness:.6,envMap:env,envMapIntensity:1.6}); const k=m.clone(); k.vertexColors=false; k.color=col(sc); return k; }));
  if(eq.shoe==='shoe_roller') [P.footL,P.footR].forEach(f=>f&&[-.07,.1].forEach(z=>{ const w=new T3.Mesh(wheelG(),MAT.dark); w.position.set(0,-.12,z); f.add(w); }));
  { const sx={shoe_gold:'shx_gold',shoe_fin:'shx_fin',shoe_geta:'shx_geta',shoe_robo:'shx_robo'}[eq.shoe]; if(sx) [P.footL,P.footR].forEach(f=>{ const q=at(f,sx,0,0,0); if(q&&!alt) polish(q,eq.shoe); }); }
  if(P.cap&&eq.hat) P.cap.visible=false; if(id==='chara_tengu'&&eq.back) P.wingL.visible=P.wingR.visible=false;
  if(eq.hat) at(P.head,eq.hat,0,.3+(id==='chara_wizard'?.42:id==='chara_frog'||gh?.06:0),0,gh?1.16:id==='chara_lion'?1.24:1.06); if(eq.face) at(P.head,eq.face,0,.3,0,1.03);
  if(P.cape&&eq.back) P.cape.visible=false; if(eq.back) U.back=at(P.body,eq.back,0,.36,id==='chara_astro'?-.36:eq.back==='back_koi'?-.34:id==='chara_fire'?-.32:gh?-.28:-.18);
  if(eq.hand){ const f=P.foreR||P.armR, h=f&&at(f,eq.hand,P.foreR?-.01:-.12,P.foreR?-.2:-.12,.03,.95); if(h) h.rotation.x=1.45; if(h&&DROPS.includes(eq.hand)){ h.scale.setScalar(1.3); h.rotation.set(1.05,0,.6); } }
  if(eq.jfx==='jfx_wing') U.jw=at(P.body,'back_wing',0,.42,-.2,1.2);
  if(eq.jfx==='jfx_balloon') U.jb=[-1,1].map(d=>at(P.body,'back_balloon',d*.3,.3,-.1,1)).filter(Boolean);
  root.scale.setScalar(CH); return root; }
/* 走る・とぶ・しゃがむ */
function pose(c,s,dt){ const U=c.userData, P=U.P, dph=dt>0?Math.abs(s.ph-U.ph)/dt:0; U.ph=s.ph; U.amp+=(Math.min(1,dph/7)-U.amp)*Math.min(1,dt*8); const a=U.amp*(1-s.sq), sn=Math.sin(s.ph), cs=Math.cos(s.ph), j=s.jy, q=s.sq, id=U.id;
  const hop=id==='chara_frog'||id==='chara_rabbit', wad=id==='chara_penguin', gh=id==='chara_ghost'||id==='chara_mermaid', rx=(p,v)=>{ if(p) p.rotation.x=v; }, lean=.16*a+.55*q;
  c.position.y=j*1.25+(hop?Math.abs(sn)*.22*a:Math.abs(cs)*.07*a)+(gh?.22+Math.sin(tNow*3)*.06:0); P.body.position.y=.58-.25*q+Math.sin(tNow*2.6)*.006; P.body.rotation.set(lean+(gh?.1*a:0),wad?0:sn*.1*a,wad?sn*.16*a:0);
  U.o.scale.set(1+.06*q,1-.13*q,1+.06*q);
  const A=hop?.45:wad?.35:.85, leg=(L,S,F,sg)=>{ const w=hop?sn:sn*sg, f=hop?cs:cs*sg; rx(L,-A*a*w-1.3*q-lean-j*.9); rx(S,(.18+.95*Math.max(0,f))*a+2.15*q+j*1.3); rx(F,-.8*q+.25*j+Math.max(0,-w)*.35*a); };
  leg(P.legL,P.shinL,P.footL,1); leg(P.legR,P.shinR,P.footR,-1);
  const arm=(u,F,sg)=>{ if(!u) return; u.rotation.x=sg*.8*a*sn-.12-2.3*j-.5*q; u.rotation.z=sg*(.12+.45*j+(wad?.7*a:0)+(id==='chara_ghost'?.5+Math.sin(tNow*4)*.15:0)); rx(F,-.25-1.1*a*(1-j)-.8*q); }; arm(P.armL,P.foreL,1); arm(P.armR,P.foreR,-1);
  if(P.foreL) P.foreL.rotation.z=0;
  rx(P.head,-lean*.75); if(P.tail) P.tail.rotation.y=Math.sin(tNow*7)*.3; if(P.cape) P.cape.rotation.x=.2+a*.75+Math.sin(tNow*9)*.07*(.3+a);
  if(U.back){ const n=U.back.name; if(/cape/.test(n)) U.back.rotation.x=.1+a*.6+Math.sin(tNow*9)*.07; if(/balloon/.test(n)) U.back.rotation.set(-.15-a*.25+Math.sin(tNow*2)*.08,0,Math.sin(tNow*1.6)*.1); if(/orbit/.test(n)) U.back.rotation.z=tNow*.5; if(/dinotail/.test(n)) U.back.rotation.y=Math.sin(s.ph)*.22*(.3+a); if(/wing|bee|bat|king|butterfly|phoenix/.test(n)) U.back.scale.set(1+Math.sin(tNow*(/bee/.test(n)?38:9))*(/butterfly/.test(n)?.3:.12),1,1); if(/koi/.test(n)) U.back.rotation.set(0,1.15+Math.sin(tNow*5)*.16,Math.sin(tNow*2)*.05); }
  const fl=Math.sin(tNow*(j>.1?22:8))*.45; if(P.wingL) P.wingL.rotation.y=fl; if(P.wingR) P.wingR.rotation.y=-fl; if(U.jb) U.jb.forEach(b=>b.visible=j>.05); if(U.jw){ U.jw.visible=j>.05; U.jw.scale.set(1.2+Math.sin(tNow*24)*.35,1.2,1.2); }
  /* とくぎ（ジャンプの 見た目だけ。あたりはんていは かわらない） */
  if(s.tk){ if(j>.04) U.jt=Math.min(1,(U.jt||0)+dt/.6); else U.jt=0; const t=U.jt, u=Math.sin(Math.PI*t), e=t*t*(3-2*t), o=U.o, K=s.tk, mid=.8; let ax=0,ay=0,az=0,up=0,g=1;
    if(K==='flip'){ ax=e*Math.PI*2; up=.25*u; } if(K==='spin'){ ay=e*Math.PI*4; up=.15*u; } if(K==='high') up=.75*u; if(K==='float'){ up=.55*u; az=Math.sin(t*10)*.2*u; } if(K==='fly'){ ax=1.15*u; up=.3*u; } if(K==='grow') g=1+.55*u; if(K==='stomp'){ up=.4*u; g=1+.22*u; }
    o.rotation.set(ax,ay,az); o.position.set(0,up+mid*(1-Math.cos(ax))*1,-mid*Math.sin(ax)); if(g!==1) o.scale.multiplyScalar(g); if(K==='fly'&&u>.05){ rx(P.armL,-2.9*u); rx(P.armR,-2.9*u); rx(P.foreL,0); rx(P.foreR,0); } }
  if(s.turn>.05){ const k=Math.min(1,s.turn/2.6); rx(P.armR,-2.75*k); rx(P.foreR,-.15); rx(P.armL,-.3*k); rx(P.foreL,-.3); if(P.armL) P.armL.rotation.z=.8*k; if(P.armR) P.armR.rotation.z=-.6*k; if(P.foreL) P.foreL.rotation.z=-1.5*k; c.position.y+=Math.abs(Math.sin(tNow*6))*.12*k; }
  c.rotation.y=Math.PI+(s.turn||0)+(U.jfx==='jfx_spin'&&j>.03?j*Math.PI*2:0); if(U.rain) P.shirt.traverse(m=>{ if(m.isMesh) m.material.color.setHSL(tNow*.25%1,.85,.6); }); }
/* おそろいセットの きめポーズ・あしあと・ばね */
const posing=S=>!S.demo&&G.on&&G.cd>0&&kumi()?Math.PI*clamp((G.cd-.35)/.5,0,1):0;
let jy0=0,bigF=0,rib=null,ribX=[],spring=null,stampM=null,stampK='',iruka=null,irT=0; const stamps=[];
function setFx(S,dt,X,v,self){ const e=EQ(), k=!S.demo&&!ST.lite&&G.on?kumi():null, R=Math.random;
  if(k&&dt&&(G.cd>0||v>1)&&R()<.35) puff(X+rnd(-.9,.9),rnd(.2,2),rnd(-.3,.4),1,k[3],{s:.8,u:2.4,g:1.5,r:.085,t:.9});
  if(!self&&dt&&!ST.lite&&S.jy>.06&&R()<.5) puff(X+rnd(-.4,.4),.5+S.jy*1.3+rnd(-.3,.7),0,1,toku()[3],{s:2.2,u:2,g:3,r:.085});
  if(!self&&dt&&!ST.lite&&toku()[1]==='stomp'&&S.jy<.12&&jy0>=.12) puff(X,.1,0,16,toku()[3],{s:5,u:2.5,g:6,r:.13}); jy0=S.jy;
  if(!S.demo&&dt&&!ST.lite&&S.jy>.06&&/firework|thunder/.test(e.jfx)&&R()<.5) puff(X,1.2+S.jy,0,e.jfx==='jfx_firework'?5:2,e.jfx==='jfx_firework'?['#ff5a5a','#ffe14d','#5ad07a','#5aa9f5','#d48cff']:['#ffe14d','#ffffff'],{s:5,u:4,g:3,r:.08});
  const mw=e.trail==='trail_milky', ro=(e.trail==='trail_rainbow'||mw)&&v>.5&&!ST.lite; if(rib&&rib.userData.mw!==mw&&ro){ rib.material.map.dispose(); rib.material.dispose(); rib.geometry.dispose(); rib.removeFromParent(); rib=null; } if(ro&&!rib){ const g=new T3.PlaneGeometry(.95,8,1,16).rotateX(-Math.PI/2).translate(0,0,4); rib=new T3.Mesh(g,new T3.MeshBasicMaterial({transparent:true,opacity:.85,depthWrite:false,map:mw?tex(96,512,(c,W,H)=>{ const q=c.createLinearGradient(0,0,W,0); [[0,'rgba(74,63,184,0)'],[.18,'#4a3fb8'],[.4,'#5b7bf0'],[.5,'#c9f1ff'],[.62,'#b48cff'],[.82,'#6a3fb8'],[1,'rgba(106,63,184,0)']].forEach(a=>q.addColorStop(...a)); c.fillStyle=q; c.fillRect(0,0,W,H); for(let i=0;i<90;i++){ c.fillStyle=['#fff','#fff3a0','#8ff0ff'][i%3]; c.beginPath(); c.arc(W*(.12+.76*hash(i)),H*hash(i+99),1+2.4*hash(i+7),0,7); c.fill(); } }):tex(84,16,(c,W,H)=>['#ff5a5a','#ff9f3d','#ffe14d','#5ad07a','#5aa9f5','#6b6be8','#c07af0'].forEach((q,i)=>{ c.fillStyle=q; c.fillRect(i*W/7,0,W/7+1,H); }))})); rib.renderOrder=1; rib.userData.mw=mw; scene.add(rib); ribX=Array(17).fill(X); }
  if(rib){ rib.visible=ro; if(ro){ ribX[0]=X; const a=Math.min(1,dt*Math.max(6,v*2.5)); for(let i=16;i>0;i--) ribX[i]+=(ribX[i-1]-ribX[i])*a; const p=rib.geometry.attributes.position; for(let i=0;i<17;i++) for(let d=0;d<2;d++) p.setXYZ(i*2+d,ribX[Math.round(p.getZ(i*2+d)*2)]+(d?.47:-.47),.035,p.getZ(i*2+d)); p.needsUpdate=true; } }
  if(mw&&ro&&dt&&R()<.4) puff(X+rnd(-.5,.5),.08,rnd(.2,1.4),1,['#ffffff','#fff3a0','#8ff0ff','#d9b2ff'],{s:.5,u:1.6,g:-.6,r:.07,t:1});
  /* 大玉 花火：高く とんだ ときに 1回だけ、大きく ひらく */
  if(!S.demo&&e.jfx==='jfx_oodama'){ if(S.jy>.55&&!bigF&&dt){ bigF=1; const C=[['#ff5a5a','#ffd23f'],['#5fe0ff','#ffffff'],['#d48cff','#ff9ad5'],['#7be88f','#fff3a0']][Math.floor(R()*4)], n=ST.lite?18:46; for(let i=0;i<n;i++){ const a=i/n*6.283, s=i%2?5.2:3.2; puff(X,2.9,-1.2,1,C[i%2],{s:.01,u:.01,g:1.6,r:.2,t:1.1}); const p=pt[pt.length-1]; p.vx=Math.cos(a)*s; p.vy=Math.sin(a)*s+.6; p.vz=-v; } } if(S.jy<.1) bigF=0; }
  if(e.aura==='aura_galaxy'&&dt&&!ST.lite&&R()<.5){ const a=tNow*3.2+(R()<.5?Math.PI:0); puff(X+Math.cos(a)*.95,.9+Math.sin(tNow*2)*.5+S.jy,Math.sin(a)*.8,1,['#ffffff','#8ff0ff','#d9b2ff'],{s:.15,u:.3,g:0,r:.1,t:.9}); }
  if(e.aura==='aura_firefly'&&dt&&!ST.lite&&R()<.12) puff(X+rnd(-1.3,1.3),rnd(.3,2),rnd(-.5,.8),1,['#dcff5a','#f4ffa8'],{s:.4,u:.7,g:-.15,r:.1,t:2});
  if(e.aura==='aura_mirror'&&dt&&!ST.lite&&R()<.35) puff(X+rnd(-1.2,1.2),rnd(.2,2.2),rnd(-.4,.6),1,['#ff9ad5','#8ff0ff','#ffe98a','#c79aff','#ffffff'],{s:.3,u:.3,g:0,r:.09,t:.7});
  /* イルカ：ジャンプの たびに、よこを とびこえる */
  if(!S.demo&&e.jfx==='jfx_dolphin'&&MD.jfx_dolphin){ if(S.jy>.05&&!irT&&dt){ irT=.001; if(!iruka){ iruka=polish(copy('jfx_dolphin',true),'jfx_dolphin'); iruka.rotation.order='YXZ'; scene.add(iruka); } puff(X+1.25,.1,.6,8,['#8fe6ff','#ffffff'],{s:2,u:3,g:6,r:.1}); } if(irT){ irT+=dt/.85; const t=Math.min(1,irT); iruka.visible=true; iruka.position.set(X+1.25,.1+Math.sin(Math.PI*t)*1.7,.9-t*2.6); iruka.rotation.set(0,Math.PI/2-.35,(.5-t)*1.9); iruka.scale.setScalar(1.15); if(t>=1){ puff(X+1.25,.1,-1.7,10,['#8fe6ff','#ffffff'],{s:2,u:3,g:6,r:.1}); irT=0; iruka.visible=false; } } } else if(iruka){ iruka.visible=false; irT=0; }
  const fk=/^trail_(foot|dino)$/.test(e.trail||'')?e.trail:'';
  if(fk&&dt&&v>.8&&S.jy<.1&&!ST.lite&&Math.sin(S.phase)*Math.sin(S.phase-dt*(v*1.4+3))<0){ if(stampK!==fk){ stampK=fk; stampM=null; } if(!stampM) stampM=fk==='trail_dino'?['#2f9e4a','#2f9e4a'].map(q=>new T3.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(96,128,(c,W,H)=>{ c.fillStyle=q; c.beginPath(); c.ellipse(48,88,20,24,0,0,7); c.fill(); [[22,50,-.45],[48,38,0],[74,50,.45]].forEach(t=>{ c.save(); c.translate(t[0],t[1]); c.rotate(t[2]); c.beginPath(); c.ellipse(0,6,9.5,25,0,0,7); c.fill(); c.fillStyle='#fff3d0'; c.beginPath(); c.moveTo(-5,-17); c.lineTo(0,-31); c.lineTo(5,-17); c.fill(); c.fillStyle=q; c.restore(); }); })})):['#ff7a5c','#4fa8ff'].map(q=>new T3.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(64,96,(c,W,H)=>{ c.fillStyle=q; c.beginPath(); c.ellipse(32,58,17,28,0,0,7); c.fill(); [[14,26,6],[24,17,6.5],[35,14,7],[49,20,9]].forEach(t=>{ c.beginPath(); c.arc(t[0],t[1],t[2],0,7); c.fill(); }); })}));
    const r=Math.cos(S.phase)>0, m=stamps.length<14?new T3.Mesh(new T3.PlaneGeometry(.42,.63).rotateX(-Math.PI/2),stampM[0]):stamps.shift(); m.material=stampM[r?0:1]; m.scale.x=r?1:-1; m.position.set(X+(r?-.24:.24),.04,.1); m.userData.d=S.dist; scene.add(m); stamps.push(m); }
  for(const m of stamps){ const z=S.dist-m.userData.d; m.visible=!!fk&&z>=0&&z<12; m.position.z=.1+z; }
  const so=!S.demo&&e.jfx==='jfx_spring'&&S.jy>.04&&MD.jfx_spring; if(so&&!spring){ spring=copy('jfx_spring',true); scene.add(spring); } if(spring){ spring.visible=!!so; if(so){ const c=men[0], hi=self||!c?S.jy*1.25:c.position.y+c.userData.o.position.y*CH*(/high|float/.test(toku()[1])?1:0); spring.position.set(X,.04,0); spring.scale.set(1.25,Math.max(.1,hi-.02),1.25); } } }
let men=[],menKey='',pet=null,petX=null; const shade=[];
const eqKey=e=>['chara','color','shoe','hat','face','back','hand','jfx','pet','skin','phead','pneck','pback','pside'].map(k=>e[k]?e[k]+polV(e[k]):'').join('|');
/* あいぼう：体に つばさ・光の わ・もんしょう・もちものを 組み合わせる（blender/growup.py の comp と 同じ 形） */
const PA={"chick":[[0,0,0.47],[0.16,0.3],[-0.215,0.16],"fire","#ff6a2a"],"turtle":[[0,-0.35,0.37],[0.06,0.36],[-0.27,0.12],"leaf","#3fbf5f"],"puppy":[[0,-0.15,0.57],[0.1,0.38],[-0.2,0.27],"bolt","#ffc81f"],"robo":[[0,0,0.48],[0.15,0.36],[-0.16,0.23],"bolt","#2fc8ff"],"flamingo":[[0,-0.18,1.0],[0.1,0.6],[-0.15,0.52],"heart","#ff4f94"],"unicorn":[[0,-0.15,0.72],[0.1,0.46],[-0.2,0.42],"gem","#a878ff"],"drake":[[0,-0.05,0.65],[0.13,0.34],[-0.17,0.28],"fire","#ff4030"],"star":[[0,0,0.68],[0.09,0.42],null,"star","#ffd02a"],"hamster":[[0,0,0.48],[0.17,0.28],[-0.21,0.22],"leaf","#9acb3a"],"kitten":[[0,-0.11,0.555],[0.1,0.34],[-0.18,0.21],"moon","#ffa83a"],"owl":[[0,0,0.565],[0.16,0.36],[-0.2,0.3],"moon","#7f7cff"],"kraken":[[0,0.02,0.565],[0.15,0.36],null,"water","#2fa8ff"],"ufo":[[0,0,0.49],[0.1,0.34],null,"bolt","#5fe07f"],"yuki":[[0,0.02,0.68],[0.14,0.3],[-0.2,0.25],"snow","#7fd4ff"]};
function petMake(id,st,e){ const g=new T3.Group(), A=PA[id.slice(4)], b=copy(st>1&&MD[id+'_2']?id+'_2':id,true), U=g.userData={wing:[],orb:[]}; g.name=id; g.add(b); if(!A||!MD.evp_wing) return g; const [top,bk,ch,em,c]=A, G='#ffd84a';
  const put=(n,x,y,z,s,t)=>{ const q=copy(n,true); if(t) swap(q,m=>tintMat(m,t)); else polish(q,n); q.position.set(x,z,-y); q.scale.setScalar(s); g.add(q); return q; };
  if(st>=7&&polV(id)<1) swap(b,m=>skinMat(c,m)); else polish(b,id);
  if(st>=3){ if(!e.phead) put('evp_crown',top[0],top[1],top[2],st>=7?1.45:1); const W=(s,t,r)=>[-1,1].forEach(d=>{ const q=put('evp_wing',d*.1,bk[0]+.03,bk[1],s,t); q.scale.x=d*s; q.rotation.z=d*r; q.userData={d,r}; U.wing.push(q); }); W(st<5?1:st<6?1.25:st<7?1.45:1.6,st<5?G:st<7?c:'#ffffff',0); if(st>=6) W(1.2,G,-1.01); }
  if(st>=4){ U.ring=put('evp_ring',0,0,.03,1,c); const o=U.hub=new T3.Group(); o.position.y=bk[1]; g.add(o); const k=[3,3,4,5][st-4]; for(let i=0;i<k;i++){ const a=i/k*Math.PI*2, q=copy('evp_'+em); swap(q,m=>tintMat(m,c)); q.position.set(Math.cos(a)*.5,0,Math.sin(a)*.5); q.scale.setScalar(1.15); o.add(q); U.orb.push(q); } }
  if(st>=5) U.halo=put('evp_halo',0,bk[0]+.12,bk[1]+.1,st<7?1:1.25,st<7?c:'#ffe98a');
  if(MD[e.phead]) put(e.phead,top[0],top[1],top[2]+.01,1.15); if(MD[e.pneck]){ const q=ch||[top[1]-.2,Math.max(.14,top[2]-.3)]; put(e.pneck,0,q[0]-.01,q[1]+.03,1.1); } if(MD[e.pback]) U.back=put(e.pback,0,bk[0]+.04,bk[1],1.15); if(MD[e.pside]) U.side=put(e.pside,-.5,0,.6,1.25); return g; }
function petAnim(g){ const U=g.userData; (U.wing||[]).forEach(q=>{ q.rotation.y=q.userData.d*(.15+Math.sin(tNow*7)*.28); }); if(U.hub){ U.hub.rotation.y=tNow*1.3; U.orb.forEach((q,i)=>{ q.rotation.y=-tNow*1.3; q.position.y=Math.sin(tNow*2.4+i*2)*.07; }); } if(U.halo) U.halo.rotation.z=tNow*.5; if(U.ring) U.ring.scale.setScalar(1+Math.sin(tNow*4)*.05);
  if(U.side){ const a=tNow*1.1; U.side.position.set(Math.cos(a)*.55,.62+Math.sin(tNow*2.7)*.09,Math.sin(a)*.4); if(/butterfly/.test(U.side.name)) U.side.scale.x=1.25*(.65+.35*Math.sin(tNow*14)); } if(U.back&&/prop/.test(U.back.name)) U.back.rotation.y=tNow*9; }
function dress(n){ const e=EQ(), st=e.pet?petStage():0, pid=e.pet, k=eqKey(e)+n+pid+st+mdv; if(k===menKey) return; menKey=k; men.forEach(m=>m.removeFromParent()); men=[]; for(let i=0;i<n;i++){ const c=makeChar(e,i?'#3b82f6':null); scene.add(c); men.push(c); } if(pet) pet.removeFromParent(); pet=pid&&MD[pid]?petMake(pid,st,e):null; if(pet) scene.add(pet); }

/* ---------- カメラに うつった 自分（切りぬき）を 3Dの 中に 立てる ---------- */
let me=null;
function selfStand(){ if(!me){ const c=document.createElement('canvas'); c.width=288; c.height=340; const t=new T3.CanvasTexture(c); t.colorSpace=T3.SRGBColorSpace; const m=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:t,transparent:true,alphaTest:.04,fog:false})); const g=new T3.Group(); g.add(m); scene.add(g); me={c,t,m,g,at:0,key:'',ac:{}}; } return me; }
function selfDraw(){ const S=selfStand(), T=base.torso, e=EQ(), au=auraCol(), L=M.lm, CW=CUT.width, CT=CUT.height; const top=Math.max(0,base.shY-1.5*T), foot=base.legs?Math.max(base.ankY[0],base.ankY[1]):Math.min(1,base.hipY+1.9*T), bot=Math.min(1,foot+.2*T), hN=bot-top, sh=hN*CT, sw=sh*.85, sx=(1-(M.hipX==null?base.cx:M.hipX))*CW-sw/2, sy=top*CT, dh=2.75, dw=dh*.85, fy=dh*(foot-top)/hN;
  if(S.at!==cutAt){ S.at=cutAt; const g=S.c.getContext('2d'), w=S.c.width, h=S.c.height; g.clearRect(0,0,w,h); g.save(); g.translate(w,0); g.scale(-1,1); g.shadowColor=au||'#fff'; g.shadowBlur=au?16:7; g.drawImage(CUT,sx,sy,sw,sh,0,0,w,h); if(au) g.drawImage(CUT,sx,sy,sw,sh,0,0,w,h); g.restore(); S.t.needsUpdate=true; }
  S.m.scale.set(dw,dh,1); S.m.position.y=fy-dh/2; const X=n=>dw/2-((n.x*CW-sx)/sw)*dw, Y=n=>fy-((n.y*CT-sy)/sh)*dh, ok=i=>L&&L[i]&&L[i].visibility>.4;
  const k=[e.hat,e.face,e.back,e.hand].map(q=>q+':'+polV(q)).join('|')+mdv; if(k!==S.key){ S.key=k; Object.values(S.ac).forEach(a=>a.removeFromParent()); S.ac={}; ['hat','face','back','hand'].forEach(q=>{ if(e[q]&&MD[e[q]]){ S.ac[q]=polish(copy(e[q]),e[q]); S.g.add(S.ac[q]); } }); }
  const A=S.ac, ew=ok(7)&&ok(8)?Math.abs(X(L[7])-X(L[8])):0, hs=Math.max(dh*.075,ew*1.5)/.66; Object.values(A).forEach(a=>a.visible=false);
  if(A.hat&&ok(0)){ A.hat.visible=true; A.hat.scale.setScalar(hs); A.hat.position.set(X(L[0]),Y(L[0])+hs*.06,.02); }
  if(A.face&&ok(0)&&ok(2)&&ok(5)){ A.face.visible=true; A.face.scale.setScalar(hs*.95); A.face.position.set((X(L[2])+X(L[5]))/2,(Y(L[2])+Y(L[5]))/2-.03*hs,-.2*hs); }
  if(A.back&&ok(11)&&ok(12)){ const w=Math.abs(X(L[11])-X(L[12]))/.42; A.back.visible=true; A.back.scale.setScalar(Math.max(.8,w)); A.back.position.set((X(L[11])+X(L[12]))/2,(Y(L[11])+Y(L[12]))/2-.12*w,-.06); }
  if(A.hand&&ok(16)){ A.hand.visible=true; A.hand.position.set(X(L[16]),Y(L[16]),.12); A.hand.scale.setScalar(1.25); } return S.g; }

/* ---------- つぶつぶ（コイン・けむり・火花） ---------- */
let PX=null; const PM=170, pt=[];
function puff(x,y,z,n,c,o){ o=o||{}; for(let i=0;i<n;i++){ if(pt.length>=PM) pt.shift(); pt.push({x,y,z,vx:rnd(-1,1)*(o.s||2),vy:rnd(.2,1)*(o.u||3),vz:rnd(-1,1)*(o.s||2),g:o.g==null?7:o.g,l:1,d:rnd(.8,1.3)/(o.t||.6),r:rnd(.5,1)*(o.r||.09),c:col(Array.isArray(c)?c[i%c.length]:c)}); } }
let po=null; function parts(dt,v){ const o=po||(po=new T3.Object3D()); for(let i=pt.length-1;i>=0;i--){ const p=pt[i]; p.l-=p.d*dt; if(p.l<=0){ pt.splice(i,1); continue; } p.vy-=p.g*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=(p.vz+v)*dt; if(p.y<.04&&p.g>0){ p.y=.04; p.vy*=-.4; } }
  pt.forEach((p,i)=>{ o.position.set(p.x,p.y,p.z); o.rotation.set(p.l*7,p.l*5,0); o.scale.setScalar(p.r*Math.min(1,p.l*2)); o.updateMatrix(); PX.setMatrixAt(i,o.matrix); PX.setColorAt(i,p.c); }); PX.count=pt.length; PX.instanceMatrix.needsUpdate=true; PX.instanceColor.needsUpdate=true; }

/* ---------- 文字の いた ---------- */
const signs=new Map(); const FNT='"Klee One", Fredoka, sans-serif';
function sign(text,bg,w,h){ const k=text+bg+w; if(!signs.has(k)) signs.set(k,new T3.MeshBasicMaterial({transparent:true,map:tex(Math.round(w*128),Math.round(h*128),(g,W,H)=>{ if(bg){ g.fillStyle=bg; rr(g,4,4,W-8,H-8,H*.16); g.fill(); g.lineWidth=7; g.strokeStyle='#fff'; g.stroke(); }
    let f=H*.66; g.font='bold '+f+'px '+FNT; const m=g.measureText(text).width; if(m>W*.88){ f*=W*.88/m; g.font='bold '+f+'px '+FNT; } g.textAlign='center'; g.textBaseline='middle'; g.fillStyle='#fff'; g.fillText(text,W/2,H*.53); })})); return signs.get(k); }
const boardG={}; const board=(w,h)=>new T3.Mesh(boardG[w+'_'+h]||(boardG[w+'_'+h]=new T3.PlaneGeometry(w,h)),MAT.pole);

/* ---------- 道の 上の もの ---------- */
const ITEM={
 coin(o){ const q0=EQ().coin, n=MD[q0]?q0:'coin_coin'; return ['c:'+n+polV(n),()=>{ const g=new T3.Group(), q=polish(copy(n,true),n); q.scale.setScalar(1.25); g.add(q); return g; }]; },
 rock(o,T,dodge){ const n=dodge?'ob_ball':'ob_'+(ROCKS[T.rock]||'rock'); return ['r:'+n+o.lanes.length,()=>{ const g=new T3.Group(); o.lanes.forEach(()=>{ const q=copy(n,true); q.scale.setScalar(n==='ob_car'?1.08:1.2); g.add(q); }); return g; }]; },
 hurdle(o,T){ return ['h',()=>{ const g=copy('hurdle',true), t=part(g,'tint'); if(!/^#fff(fff)?$/.test(T.hd[0])) swap(g,m=>tintMat(m,T.hd[0])); swap(t,()=>tintMat(MAT.k_m,T.hd[1])); return g; }]; },
 bar(o,T,dodge){ const L=G.mode==='limbo'; return ['b'+(o.hi?1:0)+(dodge?'d':'')+(L?'l':''),()=>{ const g=new T3.Group(), b=copy('bar',true); tint(part(b,'tint'),o.hi?'#f59e0b':T.bar); tint(part(b,'post'),T.post); b.position.y=o.hi?.12:-.22; g.add(b);
     for(let i=0;i<5;i++){ const q=copy(dodge?'ob_volley':'bug_'+(BUGS[T.bug]||'bee'),true); q.scale.setScalar(dodge?1:1.35); q.position.set((i-2)*1.06,0,0); q.name='bug'; g.add(q); }
     if(L){ const s=board(3.2,.42); s.material=sign(o.hi?'少し かがむ':'しっかり しゃがむ',o.hi?'#b45309':'#0369a1',3.2,.42); s.position.set(0,(o.hi?2.07:1.73)+.42,.16); g.add(s); } return g; }]; },
 gate(){ return ['g',()=>{ const g=new T3.Group(); g.add(copy('gate',true)); const s=board(5.3,.5); s.name='tx'; s.position.set(0,3.35,.26); g.add(s); const f=new T3.Mesh(new T3.PlaneGeometry(5.1,2.95),new T3.MeshBasicMaterial({color:'#a78bfa',transparent:true,opacity:.28,depthWrite:false,side:T3.DoubleSide})); f.position.y=1.5; f.name='veil'; g.add(f); return g; }]; },
 quiz(){ return ['q',()=>{ const g=new T3.Group(); [-1,0,1].forEach(l=>{ const s=board(1.5,1.05); s.name='a'+(l+1); s.position.set(l*LW,1.45,0); g.add(s); const p=new T3.Mesh(poleG(),MAT.pole); p.position.set(l*LW,.45,-.03); p.castShadow=true; g.add(p); }); return g; }]; },
 sign(){ return ['s',()=>{ const g=new T3.Group(), s=board(1.7,.8); s.name='tx'; s.position.set(3.9,1.75,0); s.rotation.y=-.25; g.add(s); const p=new T3.Mesh(poleG(),MAT.pole); p.position.set(3.9,.65,-.04); p.scale.y=1.6; g.add(p); return g; }]; },
 goal(){ return ['goal',()=>{ const g=new T3.Group(); g.add(copy('goal',true)); const s=board(3.4,.75); s.material=sign('スタート！','#e11d48',3.4,.75); s.position.set(0,3.9,.1); g.add(s); return g; }]; } };
const extras=[]; for(let i=0;i<90;i++) extras.push(i?{t:'sign',z:i*100+PR,m:i*100}:{t:'goal',z:PR+5});
const answer=(n,i)=>n.getObjectByName('a'+i);
function things(S){ const T=world.T, dodge=G.mode==='dodge'&&!S.demo, seen=new Set(); let L=S.objs; if(!S.demo&&!STATIC[S.mode]&&!dodge) L=L.concat(extras.filter(e=>e.z-S.dist>-4&&e.z-S.dist<VIEW));
  L.forEach(o=>{ const rel=o.z-S.dist; if(rel>VIEW+2) return; const z=-(rel-PR);
    if(o.got){ if(!o._fx){ o._fx=1; puff(o.lane*LW,.7+(o.h||0)*.85,0,10,['#ffe14d','#fff6c2','#ffb52e'],{s:2.2,u:4}); } return; }
    let n=live.get(o); if(!n){ const mk=ITEM[o.t](o,T,dodge); n=take(mk[0],mk[1]); live.set(o,n); if(o.t==='rock') o.lanes.forEach((l,i)=>{ const q=n.children[i]; q.position.set(l*LW,0,0); q.rotation.set(0,0,0); }); if(o.t==='gate') n.getObjectByName('tx').material=sign(o.task.jp,'',5.3,.5); if(o.t==='sign') n.getObjectByName('tx').material=sign(o.m+'m','#0f766e',1.7,.8); if(o.t==='quiz') [0,1,2].forEach(i=>answer(n,i).material=sign(String(o.ans[i]),'#2563eb',1.5,1.05)); }
    seen.add(o); n.position.z=z; n.visible=z<(o.t==='goal'||o.t==='gate'?.7:6.4); n.scale.setScalar(Math.max(.01,Math.min(1,(VIEW+2-rel)/6)));
    if(o.t==='coin'){ n.position.set(o.lane*LW,.62+(o.h||0)*.85+Math.sin(tNow*3+o.z)*.07,z); n.rotation.y=tNow*3.2+o.z*.4; }
    if(o.t==='rock') n.children.forEach((q,i)=>{ if(o.ball){ const u=clamp(o.u||0,0,1); q.visible=o.u>=0; q.rotation.x=tNow*9+i; q.position.y=.75+Math.sin(Math.PI*u)*1.1; q.position.x=o.lanes[i]*LW; if(q.visible&&u<1&&!ST.lite&&Math.random()<.35) puff(q.position.x,q.position.y+.3,z-.5,1,['#ffffff','#ffe9b0'],{s:.2,u:.3,g:0,r:.1,t:.4}); } else if(T.rock==='☄️') q.position.y=.1+Math.abs(Math.sin(tNow*3+i))*.12; else if(T.rock==='🦀'||T.rock==='🐙'||T.rock==='🤖'){ q.position.y=Math.abs(Math.sin(tNow*6+i*2+o.z))*.12; q.rotation.y=Math.sin(tNow*3+i)*.25; } });
    if(o.t==='bar') n.children.forEach((q,i)=>{ if(q.name==='bug') q.position.y=(o.hi?1.72:1.36)+Math.sin(tNow*6+i*1.3)*.09; });
    if(o.t==='gate'){ const f=n.getObjectByName('veil'); f.visible=!o.done; f.material.opacity=.22+.12*Math.sin(tNow*4); }
    if(o.t==='quiz'&&o.res!=null&&!o._c){ o._c=1; [0,1,2].forEach(i=>answer(n,i).material=sign(String(o.ans[i]),i===o.ok?'#16a34a':'#64748b',1.5,1.05)); if(o.res) puff(0,1.6,0,26,['#ffe14d','#4ade80','#7dd3fc','#ff8fb8'],{s:3.5,u:5}); }
    if(o.hitT){ if(!o._h){ o._h=tNow; puff(S.px*LW,1.1,-.2,16,['#ffffff','#ffe14d','#ff7a2c'],{s:3.6,u:4}); } const a=tNow-o._h; if(o.t==='rock'){ n.position.y=Math.max(0,a*5-a*a*9); n.rotation.z=a*5; } if(o.t==='hurdle') n.rotation.x=-Math.min(1.45,a*7); if(o.t==='bar') n.rotation.z=Math.sin(a*40)*.06*Math.max(0,1-a*2); } });
  live.forEach((n,o)=>{ if(!seen.has(o)){ n.scale.setScalar(1); give(n); live.delete(o); } }); }

/* ---------- ボス・ゴースト・だるまさん ---------- */
let boss=null,bossId='',zone=null,wave=null,ball=null,ghost=null,oni=null;
function bosses(S,dt){ const on=!S.demo&&G.mode==='boss'&&(G.on||G.done); if(!on){ [boss,zone,wave,ball].forEach(o=>o&&(o.visible=false)); return; }
  const bid=(G.boss&&G.boss[0])||'boss'; if(!MD[bid]) return; if(boss&&bossId!==bid){ boss.removeFromParent(); boss=null; }
  if(!boss){ bossId=bid; boss=copy(bid,false); boss.userData={}; ['head','jaw','wingL','wingR','armL','armR','tail','body'].forEach(n=>boss.userData[n]=part(boss,n)); scene.add(boss); swap(boss,m=>{ const k=m.clone(); k.fog=false; return k; }); } if(!zone){
    zone=new T3.Mesh(new T3.PlaneGeometry(LW,48,1,24).rotateX(-Math.PI/2).translate(0,0,-19),new T3.MeshBasicMaterial({color:'#ef4444',transparent:true,depthWrite:false})); zone.position.y=.05; scene.add(zone); ball=copy('fireball'); scene.add(ball); wave=new T3.Mesh(new T3.CylinderGeometry(.16,.16,5.6,14).rotateZ(Math.PI/2),new T3.MeshBasicMaterial()); scene.add(wave); }
  const B=boss.userData, p=V(0,.62,.5).unproject(cam).sub(cam.position).normalize(); p.multiplyScalar(34/-p.z).add(cam.position); const up=K*p.z*p.z; boss.visible=true;
  if(G.bossWin){ B.die=(B.die||0)+dt; const a=B.die; boss.rotation.set(-a*1.2,a*9,0); boss.position.set(0,p.y+up-a*a*6,p.z-a*6); boss.scale.setScalar(Math.max(.01,1.35*(1-a*.5))); if(a<1.4&&Math.random()<.8) puff(rnd(-2,2),boss.position.y+rnd(-2,2),p.z,5,['#ffe14d','#ff7a2c','#c084fc'],{s:6,u:6,r:.4,g:2}); if(a>2) boss.visible=false; }
  else { B.die=0; const h=G.bossHit>0; boss.position.set(h?rnd(-.5,.5):Math.sin(tNow*.8)*1.2,p.y+up-(G.king?1:0)+Math.sin(tNow*1.8)*.35,p.z); boss.rotation.set(h?-.3:0,Math.sin(tNow*.6)*.2,0); boss.scale.setScalar((h?1.45:1.35)*(G.king?1.12:1)); }
  const f=Math.sin(tNow*6)*.5, A=G.ba||{st:'idle'}, act=G.on&&A.st!=='idle'&&!G.bossWin, w=A.st==='warn', a=act&&w?clamp((performance.now()-A.t0)/A.len,0,1):1; const bz=bid==='boss_bee'?Math.sin(tNow*45)*.35:f, br=(n,ax,v)=>{ if(B[n]) B[n].rotation[ax]=v; }; br('wingL','y',bz); br('wingR','y',-bz); br('tail','y',Math.sin(tNow*2)*.4); br('jaw','x',act?.45:.08+.06*Math.sin(tNow*3)); br('head','x',act?.15:Math.sin(tNow*1.5)*.06); br('head','z',Math.sin(tNow*1.1)*.05); br('armL','x',act&&A.k==='stomp'?-1.2+2*a:Math.sin(tNow*2)*.15); br('armR','x',act&&A.k==='stomp'?-1.2+2*a:-Math.sin(tNow*2)*.15);
  zone.visible=ball.visible=act&&A.k==='fire'; wave.visible=act&&A.k!=='fire'; if(zone.visible){ zone.position.x=A.lane*LW; zone.material.opacity=w?.3+.16*Math.sin(tNow*14)+.12*a:.6; ball.position.set(lerp(0,A.lane*LW,a),lerp(p.y+up+.8,.7,a),lerp(p.z+3,-.4,a)); ball.rotation.x=1.2; ball.scale.setScalar(.8+a*.9); if(!ST.lite) puff(ball.position.x,ball.position.y,ball.position.z,1,['#ff7a2c','#ffe14d'],{s:1,u:1.5,g:0,r:.16,t:.4}); }
  if(wave.visible){ const st=A.k==='stomp'; wave.material.color.set(st?'#fbbf24':'#c084fc'); wave.position.set(0,st?.18:1.75,w?lerp(-44,-1,a):0); if(st&&Math.random()<.6) puff(rnd(-2.6,2.6),.1,wave.position.z,2,['#ffe9b0','#ffffff'],{s:1,u:2.5,r:.14}); } }
/* ボールよけ：むこうに 立つ 3人が 投げる。ボールが 来る 道は ゆかが 赤く なる */
let foes=null,strips=null;
function throwers(S,dt){ const on=!S.demo&&G.mode==='dodge'&&(G.on||G.done); if(!on){ if(foes) foes.concat(strips).forEach(o=>o.visible=false); return; }
  if(!foes){ foes=[['chara_panda','#4f9dff'],['chara_fox','#ff7a59'],['chara_rabbit','#ffd24a']].map(q=>{ const c=makeChar({chara:q[0]},q[1]); scene.add(c); return c; });
    strips=[-1,0,1].map(l=>{ const m=new T3.Mesh(new T3.PlaneGeometry(LW*.94,BALLD+1.5,1,16).rotateX(-Math.PI/2).translate(0,0,-BALLD/2+.6),new T3.MeshBasicMaterial({color:'#ef4444',transparent:true,depthWrite:false})); m.position.set(l*LW,.05,0); scene.add(m); return m; }); }
  foes.forEach((c,i)=>{ const l=i-1; let w=null,near=-1; S.objs.forEach(o=>{ if(!o.ball||!o.lanes.includes(l)) return; const s=(G.bc-o.at); if(s<.55&&s>-WINDUP) w=s; if(o.u<1) near=Math.max(near,o.u); });
    c.visible=true; pose(c,{ph:0,jy:0,sq:0},dt); if(w!=null){ tossBody(c,w<0?1.6*(1+w/WINDUP):1.6+w/.55*2.4,'R'); c.rotation.y-=Math.PI; } else { c.rotation.y=0; c.userData.P.body.rotation.x=0; } c.scale.setScalar(CH*1.25); c.position.set(l*LW*1.25,w==null?Math.abs(Math.sin(tNow*3+i))*.06:0,-BALLD-.6);
    const m=strips[i]; m.visible=near>=0; if(m.visible) m.material.opacity=.16+.34*near+(near>.6?.1*Math.sin(tNow*18):0); }); }
function rivals(S,dt){ throwers(S,dt); const g=!S.demo&&G.mode==='ghost'&&G.on; if(g&&!ghost){ ghost=makeChar({chara:'chara_ghost'}); ghost.traverse(m=>{ if(m.isMesh){ m.material=m.material.clone(); m.material.transparent=true; m.material.opacity=.62; m.castShadow=false; } }); scene.add(ghost); }
  if(ghost){ const rel=G.ghostM*Math.max(0,ST.dur-G.time)/ST.dur-G.dist+PR; ghost.visible=g&&rel>-1&&rel<VIEW; if(ghost.visible){ pose(ghost,{ph:tNow*9,jy:0,sq:0},dt); ghost.position.x=.5*LW; ghost.position.z=-(rel-PR); } }
  const d=!S.demo&&G.mode==='daruma'&&G.on; if(d&&!oni){ oni=makeChar({chara:'chara_kid',color:'color_red',hat:'hat_oni'}); scene.add(oni); oni.userData.tr=0; }
  if(oni){ oni.visible=d; if(d){ const U=oni.userData, st=G.dar&&G.dar.st==='stop', nr=!st&&G.dar?Math.max(0,(G.dar.n||0)-6):0; U.tr+=((st?Math.PI:nr*.45)-U.tr)*Math.min(1,dt*12); pose(oni,{ph:0,jy:0,sq:0,turn:U.tr},dt); oni.scale.setScalar(2.1); oni.position.set(0,st?Math.abs(Math.sin(tNow*8))*.1:0,-15); if(!st){ const P=U.P; P.armL.rotation.x=P.armR.rotation.x=-2.4; P.foreL.rotation.x=P.foreR.rotation.x=-.5; } } } }

/* ---------- 投げる ゲーム（toss.js の G.th を えがく） ---------- */
const TS={m:new Map(),demo:null,root:null};
/* 投げる うごき：0 立つ → 1 かまえ → 2 はなす → 3 ふりぬき → 4 立つ。[体の 向き, うでx,うでz,ひじx,ひじz, 反対の うでz,ひじx, ふみ出す 足,ひざ] */
const TK=[[0,0,-.15,-.3,0,.15,-.3,0,0],[-1.35,.1,-1.6,0,-1.45,1.45,0,-.75,.9],[-.1,-2.3,-.45,-.1,0,.8,-.4,-.45,0],[.5,-.75,.65,-.25,0,.25,-.5,-.35,0],[0,0,-.15,-.3,0,.15,-.3,0,0]];
function tossBody(c,u,hand){ const P=c.userData.P, i=Math.min(3,Math.floor(u)), f=u-i, e=f*f*(3-2*f), k=TK[i].map((v,j)=>v+(TK[i+1][j]-v)*e), L=hand==='L', d=L?-1:1, A=L?['armL','foreL','armR','foreR','legR','shinR']:['armR','foreR','armL','foreL','legL','shinL'], S=(n,x,z)=>{ const p=P[n]; if(p) p.rotation.set(x,0,(z||0)*d); };
  S(A[0],k[1],k[2]); S(A[1],k[3],k[4]); S(A[2],-.1,k[5]); S(A[3],k[6],0); S(A[4],k[7],0); S(A[5],k[8],0); c.rotation.y=Math.PI+k[0]*d; P.body.rotation.x=u>1&&u<4?.3*Math.sin((u-1)/3*Math.PI):0; }
const tossU=()=>{ const a=(performance.now()-G.th.rel)/1000; return a<.28?1.2+a/.28*1.8:a<.6?3:a<.95?3+(a-.6)/.35:G.th.cock; };
function toss(S,dt){ const on=!S.demo&&TOSS[G.mode]&&G.th&&(G.on||G.done); if(TS.root) TS.root.visible=!!on; if(!on) return; if(!TS.root){ TS.root=new T3.Group(); scene.add(TS.root); } const T=G.th, t=performance.now(), seen=new Set(), sc=G.mode==='far'?G.dist:0;
  const get=(key,mk)=>{ seen.add(key); let o=TS.m.get(key); if(!o){ o=mk(); TS.m.set(key,o); TS.root.add(o); } return o; }, put=(o,x,y,z)=>o.position.set(x*LW,y,-(z-sc));
  T.tg.forEach(q=>{ if(t<q.t0) return; const o=get(q,()=>copy(TSKIN(q.k),true)), K=TGK[q.k], a=q.dead?(t-q.dead)/900:0, g=Math.min(1,(t-q.t0)/350), out=q.got?1:clamp((q.t0+q.life-t)/350,0,1), bl=q.k==='balloon'; put(o,tossX(q.l,K.z),bl?K.h-.1+Math.sin(tNow*1.8+q.ph)*.22:0,K.z); o.rotation.set(0,0,0); let s=1.15*g*out;
    if(q.dead){ if(bl) o.visible=false; else if(q.k==='can'){ o.position.y=Math.max(0,a*4-a*a*5); o.rotation.set(-a*5,a*4,0); s*=1-a*.8; } else { o.rotation.x=-Math.min(1.5,a*5); s*=1-Math.max(0,a-.5)*2; } } o.scale.setScalar(Math.max(.01,s)); });
  T.balls.forEach(b=>{ if(b.a==null) return; const o=get(b,()=>{ const g=new T3.Group(), n=copy(TSKIN('ball'),true), d=copy('tw_gold',true); g.add(n,d); g.userData={n,d}; return g; }); o.userData.n.visible=!b.gold; o.userData.d.visible=!!b.gold; let y=b.h; if(b.far&&b.end){ const k=(t-b.end)/1000; y=.3+Math.abs(Math.sin(k*7))*Math.max(0,1.1-k*1.2); } put(o,b.x,Math.max(.2,y),b.z); if(!b.end||!b.far) o.rotation.set(-tNow*14,0,tNow*3); o.scale.setScalar(b.far?1.9:b.gold?2:1.5);
    if(!b.end&&dt&&!ST.lite) puff(o.position.x,o.position.y,o.position.z,b.gold?3:1,b.gold?['#ffe14d','#ff9a2a','#ffffff']:['#ffffff','#ffe9b0'],{s:.4,u:.5,g:0,r:b.gold?.16:.08,t:.5}); });
  T.fx.splice(0).forEach(q=>puff(q.x*LW,q.h,-(q.z-sc),q.n,['#ffe14d','#ff8fb8','#7dd3fc','#ffffff'],{s:4,u:5,r:.15}));
  if(G.mode==='dojo'){ const o=get('wall',()=>copy('tw_board',true)), a=T.hitT?(t-T.hitT)/1000:9, tall=cam.aspect<1; put(o,0,0,13); o.scale.setScalar(1.25); o.rotation.x=a<.8?-Math.sin(a*18)*.3*(1-a/.8):0;
    if(!TS.demo){ TS.demo=makeChar({chara:'chara_kid'},'#ff9a2a'); TS.root.add(TS.demo); } const D=TS.demo, u=tossDemoU(t), s=T.hand==='L'?-1:1; D.visible=true; pose(D,{ph:0,jy:0,sq:0},dt); tossBody(D,u,T.hand); D.scale.setScalar(CH*(tall?.8:1.05)); D.position.set(tall?1.5:3.15,0,tall?-.6:-.4);
    const P=D.userData.P, w=(T.hand==='L'?P.foreL:P.foreR), b=get('db',()=>copy('tw_ball',true)); b.visible=u>.4&&u<2; D.updateMatrixWorld(true); w.localToWorld(b.position.set(0,-.3,0)); b.scale.setScalar(.8); const q=V(D.position.x,0,D.position.z).project(cam); T.demo2d={x:(q.x+1)/2,y:(1-q.y)/2}; }
  else if(TS.demo) TS.demo.visible=false;
  if(G.mode==='far'){ for(let m=10;m<=120;m+=10){ if(m-sc<-4||m-sc>64) continue; const o=get('f'+m,()=>{ const g=copy('tw_flag',true), c=new T3.Mesh(new T3.PlaneGeometry(.95,.55),new T3.MeshBasicMaterial({color:'#0f766e',side:T3.DoubleSide})); c.position.set(.5,1.95,0); g.add(c); g.userData={c}; return g; }); put(o,1.45,0,m); o.userData.c.material.color.set(m<=T.best?'#f59e0b':'#0f766e'); o.userData.c.rotation.y=Math.sin(tNow*4+m)*.25; }
    FARM.forEach((q,i)=>{ if(q[0]-sc<-4||q[0]-sc>64) return; const o=get('l'+i,()=>{ const g=copy(['house','house','castle','volcano','spacerocket','planet'][i],true), B=new T3.Box3().setFromObject(g), z=B.getSize(V(0,0,0)), k=[1.7,4,6.5,8,7,6][i]/Math.max(z.x,z.y,.1); g.scale.setScalar(k); g.userData={y:-B.min.y*k+(i===5?1.5:0)}; return g; }); put(o,(i%2?1:-1)*[2.4,3,3.4,4,2.8,3.4][i],o.userData.y,q[0]); if(i===5) o.rotation.y=tNow*.5; }); }
  TS.m.forEach((o,k)=>{ if(!seen.has(k)){ o.removeFromParent(); TS.m.delete(k); } }); }

/* ---------- その場の ゲーム：カメラの えいぞうに 重ねる 3D ----------
   すきとおった 背景で ものだけを 先に えがき、FR.cv に うつして おく。app.js の drawStatic が えいぞうに 重ねる（うしろに なる ものは 体より 先に）。
   長さは カメラの わくの 高さを 1と する。はみ出した つぶも 見えるよう、まわりに FPAD の よゆうを つける */
const FPAD=.1, FR={sc:null,cam:null,m:new Map(),pt:[],cv:null,mt:new Map(),bad:false,g:null}, FCOL={'🍎':['#e2352f','#ff8a80','#fff3d6'],'🍊':['#ff9a1f','#ffc266','#fff0cf'],'🍌':['#ffd92e','#fff2a0','#fffbe6'],'🍇':['#7a3fc4','#b48be8','#e9d8ff'],'🍓':['#ef2f45','#ff93a0','#ffe27a'],'🍑':['#ff9d95','#ffcdc7','#fff0ec'],'🍉':['#f2404f','#3a9a45','#f3f7dc'],'🍒':['#d4203a','#ff7b8e','#5fbf4a'],'⭐':['#ffe14d','#ff9a2a','#ffffff']};
const SX=x=>(x-.5)*4/3, SY=y=>.5-y;
function stInit(){ const s=FR.sc=new T3.Scene(), d=new T3.DirectionalLight('#fff',2.2); d.position.set(-2,4,5); s.add(d,new T3.HemisphereLight('#fff','#cbd5e1',1.8)); const H=1+FPAD*2; FR.cam=new T3.PerspectiveCamera(2*Math.atan(H/2/4)*180/Math.PI,(4/3+FPAD*2)/H,1,12); FR.cam.position.z=4;
  const P=FR.P=new T3.InstancedMesh(new T3.IcosahedronGeometry(1,1),new T3.MeshLambertMaterial(),240); P.setColorAt(0,col('#fff')); P.frustumCulled=false; P.count=0; s.add(P); FR.o=new T3.Object3D(); FR.cv=document.createElement('canvas'); }
/* 材料は うつして つかう（道の ほうと 光の 当たり方が ちがう ため） */
const stMat=m=>{ if(!FR.mt.has(m)){ const q=m.clone(); if(Object.prototype.hasOwnProperty.call(m,'onBeforeCompile')) q.onBeforeCompile=m.onBeforeCompile; if(Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey')) q.customProgramCacheKey=m.customProgramCacheKey; FR.mt.set(m,q); } return FR.mt.get(m); };
const stCopy=n=>swap(copy(n),stMat);
const halo=(c,s,o)=>{ const g=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:softTex,color:c,transparent:true,depthWrite:false,opacity:o})); g.position.z=-.12; g.scale.setScalar(s); g.userData.own=1; return g; };
const stGet=(key,mk)=>{ FR.seen.add(key); let o=FR.m.get(key); if(!o){ o=mk(); FR.m.set(key,o); FR.sc.add(o); } return o; };
const bit=(x,y,v,c,r,o)=>FR.pt.push(Object.assign({x,y,z:.1,vx:v[0],vy:v[1],vz:v[2]||0,l:1,d:rnd(1.3,2),r,c:col(c)},o||{}));
function stPop(x,y,c,n,big){ if(ST.lite) n=Math.ceil(n*.4); for(let i=0;i<n;i++){ const a=i/n*6.283+rnd(-.2,.2), v=rnd(.35,big?1.15:.9); bit(x+Math.cos(a)*.03,y+Math.sin(a)*.03,[Math.cos(a)*v,Math.sin(a)*v+.25,rnd(-.2,.5)],c[i%c.length],rnd(.008,.024)); } }
const backOut=u=>1+2.7*(u-1)**3+1.7*(u-1)**2;
/* お手本の キャラ（自分の キャラが やって 見せる）。k＝うごき、v＝その すすみ */
const armsTo=(P,zl,zr,f)=>{ if(P.armL) P.armL.rotation.set(0,0,zl); if(P.armR) P.armR.rotation.set(0,0,-zr); [P.foreL,P.foreR].forEach(q=>q&&q.rotation.set(f||0,0,0)); };
/* ダンスの うで（画面の 右が 右手。キャラクターは こちらを 向いて いるので、画面の 右は armL か armR か を ARMR で 決める） */
const fore=(P,l,r)=>{ if(P.foreL) P.foreL.rotation.set(l[0],l[1],l[2]); if(P.foreR) P.foreR.rotation.set(r[0],r[1],r[2]); }, Z0=[0,0,0];
function dmArms(P,k,c,t){ const b=Math.sin(t*9)*.04;
  if(k==='rUp') armsTo(P,2.8+b,.25); if(k==='lUp') armsTo(P,.25,2.8+b); if(k==='maru'){ armsTo(P,2.6,2.6); fore(P,[0,0,1.15],[0,0,-1.15]); }
  if(k==='cross'){ if(P.armL) P.armL.rotation.set(-.95,0,-.35); if(P.armR) P.armR.rotation.set(-1.1,0,.35); fore(P,[-.9,0,-.9],[-.9,0,.9]); }
  if(k==='muscle'){ armsTo(P,1.5,1.5); fore(P,[0,0,1.6+b*3],[0,0,-1.6-b*3]); }
  if(k==='squat') armsTo(P,.5,.5); if(k==='R'||k==='L'){ const d=k==='R'?1:-1; armsTo(P,d>0?1.3:.7,d>0?.7:1.3); c.position.x=d*(.45+.1*Math.sin(t*6)); c.rotation.z=-d*.14; } }
function stChar(x,y,h,k,dt,I){ const e=EQ(), g=stGet('char'+eqKey(e)+mdv,()=>{ const r=new T3.Group(), c=makeChar(e); swap(c,stMat); c.scale.setScalar(1); r.add(c); const B=new T3.Box3().setFromObject(c); r.userData={c,h:Math.max(.8,Math.min(2.2,B.max.y-B.min.y))}; return r; }), c=g.userData.c, P=c.userData.P, t=tNow;
  let ph=0, jy=0, sq=0, sx=0, pulse=.5+.5*Math.sin(t*2.6); if(k==='step'||k==='run') ph=t*9; if(k==='jump') jy=Math.max(0,Math.sin(t*4.2)); if(k==='squat') sq=G.mode==='dance'?.95:.5-.5*Math.cos(t*2.6); if(k==='frog') sq=.95; if(k==='side') sx=Math.sin(t*2.2)*.5;
  pose(c,{ph,jy:jy*.6,sq,turn:0},dt||.016); c.rotation.set(0,0,0); c.position.x=sx; c.position.z=0;
  if(k==='up'||k==='banzai') armsTo(P,2.75+.1*pulse,2.75+.1*pulse); if(k==='frog') armsTo(P,2.7,2.7); if(k==='T'||k==='plane') armsTo(P,1.5+.05*pulse,1.5+.05*pulse);
  if(DMV[k]) dmArms(P,k,c,t);
  if((k==='one'||k==='plane')&&P.legL){ if(k==='one'){ P.legL.rotation.x=-1.25; if(P.shinL) P.shinL.rotation.x=1.7; armsTo(P,.7,.7); } else { P.legL.rotation.x=.95; if(P.shinL) P.shinL.rotation.x=.25; P.body.rotation.x=.42; if(P.head) P.head.rotation.x=-.35; } c.rotation.z=Math.sin(t*2)*.03; }
  if(k==='side'){ armsTo(P,.8,.8); c.rotation.z=-Math.cos(t*2.2)*.08; } if(k==='cheer'){ armsTo(P,2.4+.4*Math.sin(t*12),2.4-.4*Math.sin(t*12)); c.position.y+=Math.abs(Math.sin(t*7))*.25; }
  if(I) c.position.x=I.lane*.45; const s=h/g.userData.h; g.scale.setScalar(s); g.position.set(x,y,0); g.rotation.set(.08,k==='one'||k==='plane'?-.5:0,0); return g; }
/* わっか（小さく した three.js に ドーナツ形が ないので、ここで 組み立てる） */
const torus=(R,r,m,n)=>{ const p=[], q=[], ix=[]; for(let j=0;j<=n;j++) for(let i=0;i<=m;i++){ const a=j/n*6.28319, b=i/m*6.28319, c=Math.cos(b); p.push((R+r*c)*Math.cos(a),(R+r*c)*Math.sin(a),r*Math.sin(b)); q.push(c*Math.cos(a),c*Math.sin(a),Math.sin(b)); if(j<n&&i<m){ const k=j*(m+1)+i; ix.push(k,k+m+1,k+1,k+1,k+m+1,k+m+2); } } const g=new T3.BufferGeometry(); g.setAttribute('position',new T3.BufferAttribute(new Float32Array(p),3)); g.setAttribute('normal',new T3.BufferAttribute(new Float32Array(q),3)); g.setIndex(ix); return g; };
const ring=(c,r)=>{ const m=new T3.Mesh(torus(r,r*.11,10,32),new T3.MeshLambertMaterial({color:c})); m.userData.own=1; return m; };
/* 数字の メダル（まるい 板の 前に、数字の 絵を はる） */
const numT=new Map(), numTex=n=>{ if(!numT.has(n)) numT.set(n,tex(256,256,(g,W)=>{ const r=W/2; g.fillStyle='#ffffff'; g.beginPath(); g.arc(r,r,r*.98,0,7); g.fill(); g.fillStyle=NMC[n-1]; g.beginPath(); g.arc(r,r,r*.84,0,7); g.fill(); g.fillStyle='rgba(255,255,255,.2)'; g.beginPath(); g.ellipse(r,r*.55,r*.6,r*.3,0,0,7); g.fill(); g.fillStyle='#fff'; g.strokeStyle='rgba(15,23,42,.35)'; g.lineWidth=W*.04; g.font=`bold ${W*(n>9?.5:.62)}px Fredoka, sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.strokeText(n,r,r*1.06); g.fillText(n,r,r*1.06); })); return numT.get(n); };
const SG3={
 num(S,t,dt){ const N=S.pz.nm, f=N.fx; if(f&&!f.pop){ f.pop=1; stPop(SX(f.x),SY(f.y),[NMC[f.k-1],'#ffffff','#fde047'],f.k===10?40:20,f.k===10); } if(N.st!=='go') return;
   const R0=nmK().r, o=stGet('n'+N.list.length+'_'+N.k,()=>{ const g=new T3.Group(), q=new T3.Group(), b=new T3.Mesh(new T3.CylinderGeometry(1,1,.34,36).rotateX(Math.PI/2),new T3.MeshLambertMaterial({color:NMC[N.k-1]})), p=new T3.Mesh(new T3.PlaneGeometry(2,2),new T3.MeshBasicMaterial({map:numTex(N.k),transparent:true})); b.userData.own=p.userData.own=1; p.position.z=.18; q.add(b,p); g.add(halo('#ffffff',3.3,.8),q); g.userData={q}; return g; }), a=N.age/1000;
   o.position.set(SX(N.x),SY(N.y),0); o.scale.setScalar(R0*Math.max(.01,backOut(Math.min(1,a/.18+.15)))); o.userData.q.rotation.set(.12+Math.sin(t/260)*.14,Math.sin(t/330)*.42,0); },
 fruit(S,t,dt){ S.fr.forEach(f=>{ const st=f.pts>1, x=SX(f.x), y=SY(f.y), o=stGet(f,()=>{ const r=new T3.Group(), b=stCopy(E2M[f.e]||f.e.slice(1)), g=halo(st?'#ffe14d':'#ffffff',1,st?.85:.5); r.add(g,b); r.userData={b,g,k:Math.random()*6}; return r; });
   const {b,g,k}=o.userData, a=(t-f.t0)/1000, left=3.8-a; let s=Math.max(.01,backOut(Math.min(1,a/.35)));   /* ぽんっと 出て、さいごは しぼむ */
   if(f.got){ if(!f.pop){ f.pop=1; stPop(x,y,FCOL[f.e]||FCOL['⭐'],st?34:20,st); } const q=(t-f.got)/1000; s=q<.08?1+q*5:Math.max(.001,1.4*(1-(q-.08)/.1)); } else if(left<.75) s*=Math.max(.01,left/.75)*(1+.08*Math.sin(a*30));
   o.position.set(x,y+Math.sin(a*2.2+k)*.008,0); b.rotation.set(.22+Math.sin(a*1.7+k)*.12,a*(st?3.2:1.9)+k*.2,Math.sin(a*2+k)*.1); b.scale.setScalar(s*(st?.36:.34)); g.scale.setScalar(s*(st?.36+.04*Math.sin(a*8):.27));
   if(st&&!f.got&&dt&&!ST.lite&&Math.random()<.35) bit(x+rnd(-.09,.09),y+rnd(-.09,.09),[0,.12],'#fff7c2',rnd(.004,.009),{g:0}); }); },
 /* パンチ＆キック：グローブと くつ。外の わが ちぢまると 時間ぎれ */
 punch(S,t,dt){ (S.tgs||[]).forEach(q=>{ if(q.got) return; const c=q.foot?'#3b82f6':q.who==='R'?'#f97316':q.who==='L'?'#22b455':'#ef4444', o=stGet(q,()=>{ const r=new T3.Group(), b=stCopy(q.foot?'tg_shoe':q.who==='R'?'gm_glover':q.who==='L'?'gm_glovel':'tg_glove'), g=halo('#ffffff',.3,.75), a=ring(c,.085), z=ring('#fde047',.085); b.scale.setScalar(q.foot?.3:.26); r.add(g,a,z,b); r.userData={b,z}; return r; }), U=o.userData, a=(t-q.t0)/q.life, u=Math.min(1,(t-q.t0)/220);
   o.position.set(SX(q.x),SY(q.y),0); o.scale.setScalar(Math.max(.01,backOut(u)*(a>.88?Math.max(.01,(1-a)/.12):1))); U.b.position.set(0,0,.05+.05*Math.max(0,Math.sin(t/110))); U.b.rotation.set(q.foot?.5:.12+Math.sin(t/160)*.12,q.foot?-.5+Math.sin(t/200)*.2:Math.sin(t/230)*.35,0); U.z.scale.setScalar(1+.75*Math.max(0,1-a)); U.z.rotation.z=t/500; });
   const h=S.hitFx; if(h){ const a=(t-h.t)/350; if(!h.pop){ h.pop=1; stPop(SX(h.x),SY(h.y),['#ff7a2c','#ffe14d','#ffffff'],24,1); } if(a<1){ const o=stGet('boom',()=>stCopy('tg_boom')); o.position.set(SX(h.x),SY(h.y),.1); o.rotation.z=a*1.4; o.scale.setScalar(.5*Math.sin(Math.min(1,a*1.15)*Math.PI*.87+.35)); } } },
 /* はんぷく横とび：線の 上の コーン */
 side(S,t){ if(!base) return; const T=Math.max(.06,base.sw*.55); if(S.side!==FR.sn){ if(S.side>(FR.sn||0)){ FR.st=t; const x=SX(base.cx+(M.lane||FR.sl||0)*T); stPop(x,-.4,['#fde047','#ffffff'],8); } FR.sn=S.side; FR.sl=M.lane; }
   [-1,1].forEach(k=>{ const o=stGet('cone'+k,()=>stCopy('gm_cone')), q=(t-(FR.st||-1e9))/300, on=M.lane===k&&q<1; o.position.set(SX(base.cx+k*T),-.475+(on?Math.sin(q*Math.PI)*.07:0),0); o.scale.setScalar(.2); o.rotation.set(.2,on?q*6.28:.4,0); }); },
 pose(S,t,dt){ if(S.pose) stChar(SX(.14),SY(.31),.25,S.pose.k,dt); },
 warmup(S,t,dt){ const q=WU[S.wu.i], o=stChar(SX(.14),-.46,.46,q?q.k:'cheer',dt); },
 practice(S,t,dt){ const I=input(), k=I.jump?'jump':I.squat?'frog':banzai()?'banzai':cadence()>.4?'run':''; const o=stChar(SX(.13),-.46,.4,k==='frog'?'':k,dt,I); if(k==='frog') pose(o.userData.c,{ph:0,jy:0,sq:.95,turn:0},dt||.016),o.userData.c.rotation.y=0; },
 /* バランス：フラミンゴも いっしょに かた足立ち */
 balance(S,t){ const B=S.bal, o=stGet('fl',()=>stCopy('gm_flamingo')), h=Math.min(1,B.hold), w=h>0?.03:.1; o.position.set(SX(.13),-.48+(h>0?Math.abs(Math.sin(t/160))*.02:0),0); o.scale.setScalar(.3); o.rotation.set(.06,.75+Math.sin(t/900)*.25,Math.sin(t/(h>0?700:260))*w); const p=Math.floor(B.hold); if(p>(FR.bp||0)) stPop(SX(.13),.02,['#ff7fa8','#ffe14d','#ffffff'],p%3?8:22,!(p%3)); FR.bp=p; },
 /* はんたいゲーム：めいれいの むきを さす やじるし */
 reverse(S,t){ const V_=S.rv, on=V_.st==='go'&&V_.cmd; if(!on) return; const o=stGet('ar'+V_.until,()=>stCopy('gm_arrow')), k=V_.cmd.k, a=Math.min(1,(V_.lim-(V_.until-t))/260), z={R:0,L:Math.PI,J:Math.PI/2,S:-Math.PI/2}[k], m=Math.sin(t/130)*.03; o.position.set(k==='R'?m:k==='L'?-m:0,SY(.3)+(k==='J'?m:k==='S'?-m:0),.1); o.scale.setScalar(.21*Math.max(.01,backOut(a))); o.rotation.set(0,0,0); o.rotateZ(z); o.rotateX(Math.sin(t/300)*.5); },
 /* はたあげ：手に はたを 持つ */
 flag(S,t){ const L=M.lm; if(!L) return; [[16,14,'gm_flagr'],[15,13,'gm_flagw']].forEach(([w,e,n])=>{ const p=P(L,w), q=P(L,e); if(p.v<.3) return; const o=stGet(n,()=>stCopy(n)), U=o.userData, dx=(p.x-q.x)*4/3, dy=q.y-p.y, up=dy>0||q.v<.3, r=up?clamp(-dx*2.2,-.5,.5):clamp(-dx*3,-1.1,1.1); U.r=U.r==null?r:U.r+(r-U.r)*.25; o.position.set(SX(p.x),SY(p.y),.08); o.rotation.set(0,Math.sin(t/300+w)*.28+(n==='gm_flagr'?0:Math.PI),n==='gm_flagr'?U.r:-U.r); o.rotation.order='ZYX'; o.rotation.z=U.r; o.scale.setScalar(.27); }); },
 /* なわとび：なわは 体の うしろ → 頭の 上 → 前 → 足もと と まわる */
 rope(S,t,dt,hw,cx0){ const R0=S.rp, W=hw||.4, ph=R0.next?clamp(1-(R0.next-t)/R0.per,0,1.2):0, foot=base?SY(Math.min(.97,base.legs?Math.max(base.ankY[0],base.ankY[1])+.03:.95)):-.45, A=ph*Math.PI*2, r=.4, hy=foot+r, cx=cx0!=null?cx0:base?SX(base.cx):0, N=52, o=FR.o; FR.back=Math.sin(A)>=0;
   const P_=stGet('rope',()=>{ const m=new T3.InstancedMesh(new T3.CylinderGeometry(1,1,1,8),new T3.MeshLambertMaterial(),N); m.frustumCulled=false; for(let i=0;i<N;i++) m.setColorAt(i,col(['#ef4444','#fde047','#ffffff'][i%3])); m.userData.own=1; return m; }), pt=i=>{ const s=i/N*2-1, w=Math.pow(Math.max(0,1-s*s),.55); return V(cx+s*W,hy-Math.cos(A)*r*w,-Math.sin(A)*r*.8*w); };
   for(let i=0;i<N;i++){ const a=pt(i), b=pt(i+1), d=b.clone().sub(a), l=d.length(); o.position.copy(a).addScaledVector(d,.5); o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize()); o.scale.set(.0105,l*1.05,.0105); o.updateMatrix(); P_.setMatrixAt(i,o.matrix); } o.quaternion.identity(); P_.instanceMatrix.needsUpdate=true;
   [-1,1].forEach(k=>{ const g=stGet('grip'+k,()=>{ const m=new T3.Mesh(new T3.CylinderGeometry(.016,.02,.11,12),new T3.MeshLambertMaterial({color:'#2f6de0'})); m.userData.own=1; return m; }); g.position.set(cx+k*(W+.03),hy,0); g.rotation.set(0,0,k*1.45); });
   if(R0.k!==FR.rk){ if(R0.k>(FR.rk||0)) stPop(cx,foot,['#ffffff','#f3e6cf'],10); FR.rk=R0.k; } },
 /* エア大なわ：みんなの 幅の なわ */
 nawa(S,t,dt){ SG3.rope(S,t,dt,.58,0); },
 /* にんじゃの しゅぎょう：わら人形・矢・丸太・ねて いる 犬 */
 ninja(S,t,dt){ const N=S.pz.nj, c=S.pz.c; if(!N.k||N.st==='rest') return; const u=(c-N.t0)/N.len, end=N.st==='end', e=end?(c-N.t1)/800:0, T=base?base.torso:.22, inn=Math.min(1,(c-N.t0)/260), out=end?Math.max(.001,1-Math.max(0,e-.6)/.5):1;
   if(N.k==='throw'){ const x=.44*N.side, hit=end&&N.res>0, q=Math.min(1,e*3.2), o=stGet('dm'+N.t0,()=>stCopy('gm_dummy')); o.position.set(x,-.46,-.1); o.scale.setScalar(.36*Math.max(.01,backOut(inn)*out)); o.rotation.set(.06,-N.side*.45,hit&&q>=1?Math.sin(e*26)*.28*Math.max(0,1-e):0);
     if(hit){ const k=stGet('sh'+N.t0,()=>stCopy('gm_shuri')), sx=base?SX(base.cx)+(N.hand==='L'?-1:1)*.12:0, sy=base?SY(base.shY):0; k.position.set(lerp(sx,x-.02*N.side,q),lerp(sy,-.2,q)+Math.sin(q*3.14)*.06,lerp(.5,.06,q)); k.scale.setScalar(.15*(1.5-.5*q)*out); k.rotation.set(0,q<1?0:-N.side*.4,q<1?-t/40:.4); if(q>=1&&!N.pop){ N.pop=1; stPop(x,-.2,['#e6c26a','#ffe14d','#ffffff'],26,1); } } }
   else if(N.k==='squat'){ const y=base?SY(base.shY-T*.5):.2; if(end&&e>.5) return; const x=-N.side*(1.1-1.1*u); const o=stGet('ya',()=>stCopy('gm_ya')); o.position.set(x,y+Math.sin(t/60)*.004,.12); o.scale.setScalar(.36); o.rotation.set(t/160,0,0); if(N.side<0) o.rotation.set(t/160,Math.PI,0); if(dt&&Math.random()<.5) bit(x-N.side*.2,y,[-N.side*.2,0],'#ffffff',.005,{g:0}); if(u<.8){ const a=stGet('yl',()=>halo('#ff5a5f',1,.55)); a.scale.set(1.5,.07+.03*Math.sin(t/90),1); a.position.set(0,y,-.1); } }
   else if(N.k==='jump'){ if(end&&e>.9) return; const x=N.side*(1.1-1.1*u), o=stGet('lg',()=>stCopy('gm_log')); const r=.085; o.position.set(x,-.5+r+.01+Math.abs(Math.sin(u*12))*.012,.12); o.scale.setScalar(r/.36); o.rotation.set(.35,0,x/r*-1); o.rotation.order='XYZ'; if(dt&&Math.random()<.4) bit(x+N.side*.07,-.47,[N.side*.15,.2],'#d8c09a',rnd(.005,.012)); }
   else { const bad=N.bad>1, o=stGet('dog',()=>{ const g=new T3.Group(), q=stCopy('pet_puppy'), B=new T3.Box3().setFromObject(q), z=B.getSize(V(0,0,0)); q.position.y=-B.min.y; g.add(q); g.userData={k:.24/Math.max(z.x,z.y,z.z,.1)}; return g; }); o.position.set(.49,-.47+(bad?Math.abs(Math.sin(t/70))*.05:0),.02); const k=o.userData.k*Math.max(.01,backOut(inn)*out); o.scale.set(k*(1+.03*Math.sin(t/500)),k*(bad?1.1:.78+.04*Math.sin(t/500)),k); o.rotation.set(.1,bad?-.5:-.9,bad?0:.12);
     for(let i=0;i<N.need;i++){ const on=i<N.good, f=stGet('ft'+i,()=>{ const g=new T3.Group(), q=ring('#fde047',.03); g.add(halo('#ffe14d',.13,.7),q); return g; }); f.position.set(-.3+i*.15,-.44,.05); f.scale.setScalar(on?1.25:.6); f.children[0].visible=on; } } },
 /* ゴールキーパー：おくから ボールが とんで くる。手には グローブ */
 keeper(S,t,dt){ const K=S.pz.kp, c=S.pz.c, L=M.lm; const gl=stGet('goal',()=>stCopy('gm_goalf')); gl.position.set(0,.02,-.1); gl.scale.setScalar(.665);
   K.balls.forEach(b=>{ const q=kpAt(b,c), o=stGet('b'+b.id,()=>{ const g=new T3.Group(), m=stCopy('ob_ball'); m.position.y=-.4; g.add(m); if(b.gold) g.add(halo('#ffe14d',2.2,.9)); return g; }), e=b.end?(c-b.end)/1000:0; let x=SX(q.x), y=SY(q.y), s=.2*q.s;
     if(b.end){ const d=b.x<.5?-1:1; x=SX(b.x); y=SY(b.y); if(b.ok){ x+=d*e*.9; y+=e*.7-e*e*2.4; s=.2*Math.max(.001,1-Math.max(0,e-.45)*4); if(!b.pop){ b.pop=1; stPop(x,y,b.gold?['#ffe14d','#ff9a2a','#ffffff']:['#ffffff','#7dd3fc','#ffe14d'],b.gold?34:20,1); } } else { y-=e*e*1.2; s=.2*Math.max(.001,1-e*2); } }
     o.position.set(x,y,.05); o.scale.setScalar(s); o.rotation.set(-t/130,b.id,t/300); });
   if(L) [15,16].forEach(i=>{ const w=P(L,i), el=P(L,i-2); if(w.v<.3) return; const o=stGet('kg'+i,()=>stCopy('gm_kglove')), dx=(w.x-el.x)*4/3, dy=el.y-w.y, l=Math.hypot(dx,dy)||1, z=el.v>.3?-Math.atan2(dx,dy):0, U=o.userData; U.z=U.z==null?z:U.z+Math.atan2(Math.sin(z-U.z),Math.cos(z-U.z))*.3; o.position.set(SX(w.x)+dx/l*.045,SY(w.y)+dy/l*.045,.1); o.scale.setScalar(.3); o.scale.x*=i===15?1:-1; o.rotation.set(.1,0,U.z); }); },
 /* ダンスコピー：お手本の キャラクター */
 dance(S,t,dt){ const D=S.pz.dn, on=D.ph>=0, b=Math.max(0,1-(((D.bt%1)+1)%1)*2.4), k=!on?'cheer':D.copy?'cheer':D.seq[D.i], small=D.copy; FR.dz=(FR.dz==null?1:FR.dz)+((small?.62:1)-(FR.dz==null?1:FR.dz))*Math.min(1,(dt||.016)*9); const h=.5*FR.dz, o=stChar(SX(.15),-.47+b*.018,h,k,dt);
   const g=stGet('sp',()=>halo(D.copy?'#ffffff':'#ffe14d',1,.8)); g.position.set(SX(.15),-.47+h*.5,-.2); g.scale.setScalar(h*1.5*(1+.12*b)); g.visible=!D.copy;
   [-1,1].forEach((q,i)=>{ const n=stGet('nt'+q,()=>stCopy('gm_note')); n.position.set(q*.56+(q<0?-.04:0),(q<0?.2:-.2)+b*.04,0); n.scale.setScalar(.07*(1+.35*b)); n.rotation.set(0,Math.sin(t/400+i)*.6,q*b*.3); });
   if(D.fx&&D.fx.t!==FR.df){ FR.df=D.fx.t; stPop(base?SX(base.cx):0,base?SY(base.shY)+.1:.1,D.fx.pf?['#ffe14d','#ff4fa8','#39d6ff','#ffffff']:['#bbf7d0','#ffffff'],D.fx.pf?30:14,1); } },
 /* ボート：体の 前に ボート。オールは 手の 上げ下げで うごく。岩は おくから 近づく */
 row(S,t,dt){ const bl=M.lane||M.lean||0, cx=base?SX(base.cx):0; FR.bl=(FR.bl||0)+(bl-(FR.bl||0))*Math.min(1,dt*6); FR.oa=(FR.oa||0)+((S.rw==='up'?1:0)-(FR.oa||0))*Math.min(1,dt*7); const b=stGet('boat',()=>stCopy('gm_boat')), x=cx+FR.bl*.16, y=-.45+Math.sin(t/480)*.008; b.position.set(x,y,.1); b.rotation.set(.06,-FR.bl*.3,-FR.bl*.12+Math.sin(t/620)*.02); b.scale.setScalar(.48);
   [-1,1].forEach(k=>{ const o=stGet('oar'+k,()=>{ const g=new T3.Group(), q=stCopy('gm_oar'); q.position.y=-.1; g.add(q); return g; }); o.position.set(x+k*.3,y+.17,.22); o.rotation.set(.5-FR.oa*.9,0,k*(.85+.75*FR.oa)); o.scale.setScalar(.36); });
   [0,1].forEach(i=>{ const w=stGet('wv'+i,()=>swap(copy('gm_wave'),m=>{ if(!FR.wm){ FR.wm=m.clone(); FR.wm.color=col(i?'#5f93b8':'#86b4d0'); } return FR.wm; })); w.position.set(((t/(i?5200:4100)*(i?1:-1))%1)*.1111*1+0,i?-.445:-.5,i?-.15:.5); w.scale.set(i?.8:.72,i?.5:.55,1); w.rotation.x=-.2; });
   const K=S.rk; if(S.cnt!==FR.rc){ if(S.cnt>(FR.rc||0)) [-1,1].forEach(k=>stPop(x+k*.46,-.42,['#e8f9ff','#8fdcff'],9)); FR.rc=S.cnt; }
   if(K.st==='warn'){ const a=clamp((t-K.t0)/K.len,0,1), e=a*a; [K.side,0].forEach((k,i)=>{ const o=stGet('rock'+i,()=>stCopy('ob_rock')); o.position.set(cx+k*.2*(.5+.5*a)+(i?0:K.side*.03),lerp(.12,-.42,e)+Math.sin(t/200+i)*.006,lerp(-1.2,.3,a)); o.rotation.set(.2,i*2+a*1.5,0); o.scale.setScalar(.07+.14*a); }); if(dt&&Math.random()<.5) bit(cx+K.side*.1+rnd(-.12,.12),lerp(.12,-.42,e),[rnd(-.1,.1),.3],'#e8f9ff',.008); } },
 /* かべのぼり：かべは 体の うしろ。のぼるほど 下へ ながれ、つぎに つかむ ところが 光る */
 climb(S,t,dt){ FR.back=true; FR.cw=(FR.cw||0)+(S.cnt*.16-(FR.cw||0))*Math.min(1,dt*7); if(S.cnt===0&&FR.cw>1) FR.cw=0; const off=FR.cw%1;
   [0,1].forEach(i=>{ const w=stGet('wall'+i,()=>stCopy('gm_wall')); w.position.set(0,-.5+i-off,-.12); });
   for(let i=-1;i<9;i++){ const n=Math.floor(FR.cw/.16)+i, yy=-.5+(n*.16-FR.cw)+.04, k=n%2?1:-1; const h=stGet('hd'+n,()=>stCopy(['gm_holda','gm_holdb','gm_holdc'][Math.abs(n)%3])); h.position.set(k*(.17+hash(n)*.36),yy+hash(n+9)*.06,0); h.scale.setScalar(.1); h.rotation.z=hash(n+3)*6; }
   if(base&&G.cd<=0){ const need=S.cl, k=need?-1:1, w=base.sw*4/3, gx=SX(base.cx)+k*w*1.15, gy=SY(Math.max(.3,base.shY-.1)), u=1+.12*Math.sin(t/120), h=stGet('go'+S.cnt,()=>{ const g=new T3.Group(), q=stCopy('gm_holdg'), r=ring('#fde047',.085); q.scale.setScalar(.13); g.add(halo('#ffe14d',.4,.9),r,q); return g; }); h.position.set(gx,gy,.06); h.scale.setScalar(u);
     if(base.legs){ const q=stGet('kn'+S.cnt,()=>{ const g=new T3.Group(), q=stCopy('gm_holdg'); q.scale.setScalar(.1); g.add(halo('#ffe14d',.28,.8),q); return g; }); q.position.set(SX(base.cx)-k*w*.75,SY(base.hipY)-.04,.06); q.scale.setScalar(u); } }
   if(S.cnt!==FR.cc){ if(S.cnt>(FR.cc||0)&&base) stPop(SX(base.cx)+(S.cl?1:-1)*base.sw*1.5,SY(base.shY)+.1,['#ffe14d','#c9a27a','#ffffff'],12); FR.cc=S.cnt; } } };
function stage3(S,w,h,dt){ if(FR.bad||S.demo||!SG3[S.mode]||!MD.gm_arrow||!(G.on||G.done)) return; if(!FR.sc) stInit(); const t=performance.now(); if(FR.g!==G.th0){ FR.g=G.th0; FR.pt=[]; ['dz','df','sn','st','sl','bp','rk','rc','cc','cw','oa','bl'].forEach(k=>delete FR[k]); }
  FR.seen=new Set(); FR.back=false; SG3[S.mode](S,t,dt);
  FR.m.forEach((o,f)=>{ if(!FR.seen.has(f)){ o.traverse(x=>{ if(x.userData.own){ x.geometry.dispose(); x.material.dispose(); } }); o.removeFromParent(); FR.m.delete(f); } });
  if(FR.pt.length>240) FR.pt.splice(0,FR.pt.length-240); FR.pt=FR.pt.filter(p=>{ p.l-=p.d*dt; p.vy-=(p.g==null?1.9:p.g)*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt; return p.l>0; });
  const o=FR.o, P=FR.P; o.rotation.set(0,0,0); FR.pt.forEach((p,i)=>{ o.position.set(p.x,p.y,p.z); o.scale.setScalar(p.r*Math.min(1,p.l*2)); o.updateMatrix(); P.setMatrixAt(i,o.matrix); P.setColorAt(i,p.c); }); P.count=FR.pt.length; P.instanceMatrix.needsUpdate=true; P.instanceColor.needsUpdate=true;
  const B=stageBox(w,h), vw=Math.ceil(B.w+B.h*FPAD*2), vh=Math.ceil(B.h*(1+FPAD*2)), pr=rd.getPixelRatio(), pw=Math.floor(vw*pr), ph=Math.floor(vh*pr), c=FR.cv;
  rd.setScissorTest(true); rd.setScissor(0,0,vw,vh); rd.setViewport(0,0,vw,vh); rd.setClearColor('#000',0); rd.render(FR.sc,FR.cam);
  if(c.width!==pw||c.height!==ph){ c.width=pw; c.height=ph; } const g=c.getContext('2d'); g.clearRect(0,0,pw,ph); g.drawImage(cv,0,cv.height-ph,pw,ph,0,0,pw,ph); FR.at=t; FR.md=S.mode;
  rd.setScissorTest(false); rd.setViewport(0,0,w,h); rd.setClearColor('#000',1); }
/* わく B に 3Dを 重ねる 用意が できて いるか：'back'＝体の うしろ、'front'＝体の 前、''＝ない（app.js が 絵で えがく） */
R.stage=()=>FR.bad||!FR.cv||FR.md!==G.mode||performance.now()-FR.at>300?'':FR.back?'back':'front';
R.stageDraw=(g,B)=>{ const p=B.h*FPAD; g.drawImage(FR.cv,B.x-p,B.y-p,B.w+p*2,B.h+p*2); };
/* リズム：道の 両がわで おんぷが はねる */
let nts=null; function notes(S){ const on=!S.demo&&S.mode==='rhythm'&&G.on; if(nts) nts.visible=on; if(!on||!MD.gm_note) return; if(!nts){ nts=new T3.Group(); [-1,1].forEach(k=>[0,1,2].forEach(i=>{ const n=copy('gm_note',true); n.userData={k,i}; nts.add(n); })); scene.add(nts); }
  const a=G.cd<=0&&G.beatT?Math.max(0,1-(performance.now()-G.beatT)/320):0, good=G.rhy&&performance.now()-G.rhy.t<350; nts.children.forEach(n=>{ const {k,i}=n.userData; n.position.set(k*(3.1+i*.25),.35+a*(.9-.15*i)+.06*Math.sin(tNow*3+i),-1.5-i*4.2); n.rotation.set(0,Math.sin(tNow*2+i)*.5,k*a*.25); n.scale.setScalar((1.15+a*.3)*(good?1.2:1)); }); }

/* ---------- オーラ・足もとの かげ ---------- */
let glow=null,ringA=null;
function aura(c,x,y){ if(!glow){ glow=new T3.Sprite(new T3.SpriteMaterial({map:softTex,opacity:.5,blending:T3.AdditiveBlending,transparent:true,depthWrite:false,fog:false})); scene.add(glow); ringA=new T3.Mesh(new T3.RingGeometry(.62,.8,40).rotateX(-Math.PI/2),new T3.MeshBasicMaterial({transparent:true,opacity:.8,depthWrite:false})); scene.add(ringA); }
  glow.visible=ringA.visible=!!c; if(!c) return; const q=c.replace(/rgba\((\d+),(\d+),(\d+),[^)]+\)/,'rgb($1,$2,$3)'); glow.material.color.set(q); ringA.material.color.set(q); glow.position.set(x,y+1.35,-.7); glow.scale.setScalar(3.1+Math.sin(tNow*5)*.3); ringA.position.set(x,.04,0); ringA.scale.setScalar(1+Math.sin(tNow*4)*.12); if(Math.random()<.25) puff(x+rnd(-.5,.5),.1,rnd(-.4,.4),1,q,{s:.2,u:1.8,g:-1,r:.07,t:.9}); }
function blob(i,x,y,s){ if(!shade[i]){ shade[i]=new T3.Mesh(new T3.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T3.MeshBasicMaterial({map:softTex,color:'#000',transparent:true,depthWrite:false})); scene.add(shade[i]); } const m=shade[i]; m.visible=true; m.position.set(x,.035,.05); m.scale.setScalar(s*(1-y*.2)); m.material.opacity=.42*(1-y*.35); }

/* ---------- 1コマ えがく ---------- */
let size='',qual=0,ms=16,mN=0,lastT=0; const Q_PR=[1.5,1.15,.9,.7];
function fit(w,h){ const pr=ST.lite?Math.min(devicePixelRatio,.75):Math.min(devicePixelRatio,Q_PR[qual]), k=[w,h,pr].join(); if(k===size) return; size=k; rd.setPixelRatio(pr); rd.setSize(w,h,false); }
const DEMO={demo:1,dist:0,speed:5.2,phase:0,jy:0,sq:0,px:0,inv:0,objs:[],next:16};
function demo(dt){ const D=DEMO; D.dist+=D.speed*dt; D.phase+=dt*10.5; while(D.next<D.dist+46){ if(Math.random()<.5) D.objs.push({t:'hurdle',z:D.next}); else for(let i=0;i<4;i++) D.objs.push({t:'coin',z:D.next+i*1.6,lane:0,h:0}); D.next+=9; } let j=0; D.objs.forEach(o=>{ const r=o.z-D.dist-PR; if(o.t==='hurdle'&&r<1.9&&r>-1.1) j=1; if(o.t==='coin'&&r<.1) o.got=true; }); D.jy+=(j-D.jy)*Math.min(1,dt*9); D.objs=D.objs.filter(o=>o.z-D.dist>-5); }
function view(S,w,h,home,v){ cam.aspect=w/h; sun.position.x=home?10:-9; if(home){ const wide=w/h>1.6; cam.fov=wide?46:52; cam.position.set(6.6,2.1,-4.6+Math.sin(tNow*.35)*.5); cam.lookAt(-1,wide?3.15:3.3,-.9); }
  else { const D=7.6, f=Math.min(h/2/Math.tan(25*Math.PI/180),w/2*D/3.05); cam.fov=2*Math.atan(h/2/f)*180/Math.PI; const bob=Math.sin(S.phase*2)*.02*Math.min(1,v/4), sk=S.flash>0?rnd(-.12,.12)*S.flash*3:0, cx=(TOSS[S.mode]?S.px*LW*.15:STATIC[S.mode]?Math.sin(tNow*.3)*.6:S.px*LW*.3)+sk; cam.position.set(cx,3.5+bob+sk,D); cam.lookAt(cx,1.1+bob,-7); }
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
function frame(S,w,h,home){ const now=performance.now(), raw=(now-lastT)/1000, stop=!S.demo&&G.paused, dt=stop?0:Math.min(.05,Math.max(0,raw)); lastT=now; tNow+=dt;
  if(raw<.4&&!home){ ms+=(raw*1000-ms)*.05; if(++mN>70){ mN=0; if(ms>34&&qual<3) qual++; } }
  const hk=S.demo?homeK():'', id=hk?'course_field':THEMES[EQ().course]?EQ().course:'course_field'; const uk=S.demo?'':G.uraK||''; const sg=S.demo?null:stageOf(S.mode,id,uk); const hm=hk||(S.demo&&id==='course_field'?seasK():''); if(theme!==id||hmK!==hm||uraK!==uk||world.lite!==!!ST.lite||stK!==(sg?sg.k:'')||world.miss&&MD.bg_ring) buildWorld(id,uk,sg,hm);
  if(!S.demo&&G.on&&G.fever>0&&!ST.lite&&Math.random()<.5) puff(rnd(-3,3),rnd(1,4),rnd(-7,0),1,['#ffe14d','#ff8fb8','#7dd3fc','#86efac'],{s:1.5,u:2,g:2,r:.12});
  const sh=!ST.lite&&qual<2; if(rd.shadowMap.enabled!==sh){ rd.shadowMap.enabled=sh; sun.castShadow=sh; scene.traverse(o=>[].concat(o.material||[]).forEach(m=>m.needsUpdate=true)); }
  fit(w,h); const v=S.demo?S.speed:G.on&&!stop&&!G.lost?S.speed:0; view(S,w,h,home,v); stageFit();
  scenery(S.dist,home); air(dt,v); if(S.demo) homeFx(dt); things(S);
  /* 自分 */
  const still=!S.demo&&HID(S.mode), ts=!S.demo&&TOSS[S.mode]&&G.th, gone=ts&&S.mode==='far'&&S.dist>.5, two=!S.demo&&S.mode==='pair', self=!S.demo&&!still&&!two&&!ST.lite&&ST.ctrl==='cam'&&ST.self&&!!base&&now-cutAt<1500; dress(two?2:1); shade.forEach(m=>m.visible=false);
  const blink=S.inv>0&&Math.floor(S.inv*12)%2, X=S.px*LW; men.forEach((c,i)=>{ c.visible=!still&&!self&&!blink&&!gone; pose(c,{ph:S.phase+(i?Math.PI:0),jy:S.jy,sq:S.sq,turn:posing(S),tk:toku()[1]},dt); if(ts&&G.cd<=.4) tossBody(c,tossU(),ts.hand); c.position.x=X+(two?(i?.75:-.75):0); if(!still&&!self&&!sh&&!gone) blob(i,c.position.x,S.jy,1.5); });
  if(me) me.g.visible=false; if(self){ const g=selfDraw(); g.visible=!blink&&!gone; g.position.set(X,0,0); blob(0,X,0,2.1); }
  aura(still||gone?'':auraCol(),X,S.jy*1.2);
  if(pet){ pet.visible=!still; petX=petX==null?X:petX+(X-petX)*Math.min(1,dt*5); const lv=petStage()||1, go_=v>.5; petAnim(pet); pet.scale.setScalar(.62+Math.min(lv,3)*.12+Math.max(0,lv-3)*.04); pet.position.set(petX-(self?1.5:1.15),Math.abs(Math.sin(S.phase*1.3))*(go_?.28:.03)*(/^pet_ufo/.test(pet.name)?.25:1)+(/^pet_ufo/.test(pet.name)?.35+Math.sin(tNow*2.4)*.07:0),.35); pet.rotation.set(go_?Math.sin(S.phase*1.3)*.12:0,Math.PI*(1+(S.demo||!G.on?0:clamp((G.cd-.35)/.5,0,1))),0);   /* スタートの 前は こちらを むく */
    if(gone){ const b=G.th.balls.find(q=>q.far), land=G.th.st==='land', k=clamp((now-G.th.t)/900,0,1), z=b?-(b.z-S.dist):-12; pet.position.x=-.8; pet.position.z=land?lerp(-5,z+.8,k):-5*Math.min(1,S.dist/8); if(land&&k>=1){ pet.rotation.y=0; pet.position.y+=Math.abs(Math.sin(tNow*8))*.35; } } }
  if(dt&&v>2.5&&!still&&!ST.lite&&Math.sin(S.phase)*Math.sin(S.phase-dt*(v*1.4+3))<0&&S.jy<.1) puff(X+(Math.cos(S.phase)>0?-.15:.15),.06,.15,2,/snow|xmas/.test(theme)?'#ffffff':'#f3e6cf',{s:.6,u:1,g:2,r:.1,t:.45});
  SKT.value=tNow; if(!still) setFx(S,dt||0,X,v,self); else { if(rib) rib.visible=false; if(spring) spring.visible=false; stamps.forEach(m=>m.visible=false); }
  bosses(S,dt); rivals(S,dt); toss(S,dt); parts(dt,v); notes(S); try{ stage3(S,w,h,dt); }catch(e){ FR.bad=true; console.warn('その場の ゲームは 絵で えがく',e); rd.setScissorTest(false); rd.setViewport(0,0,w,h); rd.setClearColor('#000',1); } rd.render(scene,cam);
  if(!home){ const q=V(X,1.2+S.jy*1.2,0).project(cam); R.me={x:(q.x+1)/2,y:(1-q.y)/2}; } }
/* app.js から つかう：道の 上の 点が 画面の どこに くるか（2Dの 文字を 重ねる ため） */
const pv=V(0,0,0);
R.proj=(rel,W,H)=>{ const z=-(Math.max(rel,-2.5)-PR); pv.set(cam.position.x,-K*Math.max(0,-z)**2,z).applyMatrix4(cam.matrixWorldInverse); const f=H/2/Math.tan(cam.fov*Math.PI/360), d=Math.max(.6,-pv.z); return {p:LW*f/(d*.24*W),y:H/2-pv.y*f/d}; };
R.laneX=(l,p,W)=>W/2+(l-cam.position.x/LW)*W*.24*p;
function mount(box){ if(cv.parentNode!==box){ box.prepend(cv); cv.className='cv3'; } }
R.game=()=>{ const box=$('game'); mount(box); frame(G,box.clientWidth||innerWidth,box.clientHeight||innerHeight,false); };
/* ホームの 上で はしる */
let hv=true,hT=0; function homeLoop(t){ requestAnimationFrame(homeLoop); if(!R.ready||R.off||document.hidden||!$('home').classList.contains('on')||!hv||t-hT<(ST.lite?60:30)) return; const dt=Math.min(.06,(t-hT)/1000); hT=t; const box=$('hero'); mount(box); box.classList.add('d3'); try{ demo(dt); frame(DEMO,box.clientWidth,box.clientHeight,true); }catch(e){ fail(e); } }
function fail(e){ console.warn('3D off',e); R.off=true; R.ready=false; const b=$('hero'); if(b) b.classList.remove('d3'); if(cv) cv.remove(); }
R.fail=fail; R.info=()=>({qual,ms:Math.round(ms),calls:rd.info.render.calls,tri:rd.info.render.triangles,live:live.size,slots:world&&world.slots.size});
(async()=>{ try{
  if(new URLSearchParams(location.search).has('2d')) throw new Error('2D');
  cv=document.createElement('canvas'); rd=new T3.WebGLRenderer({canvas:cv,alpha:true,antialias:devicePixelRatio<2,powerPreference:'high-performance'}); cv.addEventListener('webglcontextlost',e=>{ e.preventDefault(); fail('context lost'); });
  rd.setClearColor('#000',1); rd.shadowMap.type=T3.PCFShadowMap; scene=new T3.Scene(); scene.fog=new T3.Fog('#fff',34,74); cam=new T3.PerspectiveCamera(50,1,.3,260);
  sun=new T3.DirectionalLight('#fff',2); sun.position.set(-9,16,9); sun.target.position.set(0,0,-8); Object.assign(sun.shadow.camera,{left:-13,right:13,top:22,bottom:-14,near:1,far:60}); sun.shadow.mapSize.set(1024,1024); sun.shadow.bias=-.0008; sun.shadow.normalBias=.03; scene.add(sun,sun.target); hemi=new T3.HemisphereLight('#fff','#fff',1.7); scene.add(hemi);
  const pm=new T3.PMREMGenerator(rd); env=pm.fromScene(new T3.RoomEnvironment(),.04).texture; pm.dispose(); mats();
  softTex=tex(128,128,(g,w)=>{ const q=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2); q.addColorStop(0,'rgba(255,255,255,1)'); q.addColorStop(.45,'rgba(255,255,255,.55)'); q.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=q; g.fillRect(0,0,w,w); }); dotTex=tex(32,32,g=>{ g.fillStyle='#fff'; g.beginPath(); g.arc(16,16,13,0,7); g.fill(); });
  PX=new T3.InstancedMesh(new T3.IcosahedronGeometry(1,0),new T3.MeshBasicMaterial(),PM); PX.setColorAt(0,col('#fff')); PX.frustumCulled=false; PX.count=0; scene.add(PX);
  await load(); if(R.off) return; buildWorld(THEMES[EQ().course]?EQ().course:'course_field'); R.ready=true; new IntersectionObserver(e=>hv=e[0].isIntersecting).observe($('hero')); requestAnimationFrame(homeLoop);
}catch(e){ fail(e); } })();
