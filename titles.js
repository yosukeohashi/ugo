/* しょうごうの メダル：Blender で えがいた 絵（titles.webp）。
   しょうごうを ふやす とき → TTL の さいごに 名前を 足し、blender/titleicons.py にも 同じ じゅんで 1つ 足す。
   前の 36こは メダル、つぎの 27こは 組み合わせの しょうごう（花の 形）、さいごの 8こは あとから ふやした おそろいセット */
const TTL=['ジャンプ名人','しゃがみ名人','よけ名人','ノーミスランナー','ロングランナー','コツコツランナー','ゴーストハンター','リズムマスター','サーキット名人',
 'ボスハンター','うちゅう とうたつ','はんぷく横とび名人','ポーズ名人','フルーツ名人','だるまマスター','なかよしランナー','コレクター','アイテムはかせ',
 'ずかんマスター','星あつめ名人','まとあて名人','遠投名人','投げ方はかせ','でんせつの にんじゃ','心は ひとつ','まもりの 名人','ダンス名人',
 '星マスター','うらコースの たつじん','金メダリスト','からだマスター','そだての 名人','でんせつの あいぼう','ボス図鑑 コンプリート','おたからハンター','ウゴ！の 王さま',
 'しょうぼうたい','ライオンの おやこ','ゆきあそび','まじょの よる','虫とり 名人','のんびり カメさん','みらいの ヒーロー','こどもの日','なつまつり',
 'おかしの 国','うたう パンやさん','ばくそう ダッシュ','にじの さんぽ','やみの にんじゃ','うちゅう たんけんたい','うちゅうからの おきゃくさん','ゆきの 友だち','おしろの ゆうしゃ',
 'きょうりゅう時代','かざんの ぬし','大まほうつかい','せいぎの ヒーロー','みらいロボ','およぎの 名人','おかしの コックさん','海の かいぞく','月の うさぎ',
 'きゅうしょく とうばん','うんどうかい','おんがくたい','きょうりゅう たんけん','海の たんけん','きつねの おまつり','おやすみ','ロボット こうじょう'], TTC=9;
/* 絵。名前が 見つからない ときは もとの 絵文字を 出す */
const ttl=(nm,e)=>{ const i=TTL.indexOf(nm), r=Math.ceil(TTL.length/TTC); return i<0?`<i class="ttl no">${e||'🏅'}</i>`:`<i class="ttl" style="background-position:${i%TTC*100/(TTC-1)}% ${Math.floor(i/TTC)*100/(r-1)}%"></i>`; };
/* 組み合わせの しょうごう（「🌙 やみの にんじゃ」の 形）を 絵と 名前に 分ける */
const ttlCut=t=>{ const i=t.indexOf(' '); return [t.slice(i+1),t.slice(0,i)]; }, ttlSet=t=>{ const [n,e]=ttlCut(t); return ttl(n,e)+' '+n; };
/* 一覧。とった ものを 先に 見せる。おすと 大きく 出る */
let ttOn='';
function ttlView(L){ const n=L.filter(b=>b.got).length, S=L.filter(b=>b.got).concat(L.filter(b=>!b.got));
  const b=L.find(x=>x.nm===ttOn)||S[0];
  return `<div class="ttop ${b.got?'got':''}"><span class="tbig">${ttl(b.nm,b.e)}</span><div><h3>${esc(b.nm)}</h3><p>${esc(b.how)}</p><em>${b.got?'✨ ゲットしたよ！':'🔒 まだ。ちょうせん しよう！'}</em>
   <div class="tbar"><i style="width:${n/L.length*100}%"></i></div><small>あつめた メダル <b>${n}</b> / ${L.length}</small></div></div>
   <div class="tgrid">${S.map(x=>`<button class="${x.got?'got':''} ${x===b?'on':''}" aria-pressed="${x===b}" onclick="ttlPick('${esc(x.nm)}')">${ttl(x.nm,x.e)}<b>${esc(x.nm)}</b></button>`).join('')}</div>`; }
function ttlPick(nm){ ttOn=nm; meView(); const t=document.querySelector('.ttop'); if(t){ const r=t.getBoundingClientRect(); if(r.top<0||r.bottom>innerHeight) t.scrollIntoView({behavior:'smooth',block:'center'}); } }
/* けっか画面で、とった メダルを 大きく 見せる */
const ttlGet=L=>(ttOn=L[0].nm,`<div class="tget"><div class="pop wget">${wh('gett','title','🏅 しょうごう ゲット！')}</div><div>${L.map((b,i)=>`<span style="animation-delay:${.25+i*.25}s"><u></u>${ttl(b.nm,b.e)}<b>${esc(b.nm)}</b></span>`).join('')}</div></div>`);
