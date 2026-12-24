/* 주변 입지 자동 표시: 카카오맵 장소 검색 결과를 화면에 바로 보여 줌(저장하지 않음). 다섯 화면이 같이 씀 */
(function(){
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const km=m=>m<1000?Math.round(m/10)*10+'m':(m/1000).toFixed(1)+'km',walk=m=>Math.max(1,Math.round(m*1.3/67));
const has=(...w)=>p=>w.some(x=>String(p.category_name||'').includes(x));
/* [이름, 방식 c=분류 k=검색어, 코드·검색어, 반경m, 보여줄 수, 거르기, 설정] cnt=개수로 표시, */
const GR=[
['🚌 교통',[['지하철역','c','SW8',1000,2,null],['버스정류장','k','버스정류장',500,3,has('버스정류장','정류장')]]],
['🏫 학군',[['초등학교','k','초등학교',1000,2,has('초등학교'),{code:'SC4'}],['중학교','k','중학교',1500,2,has('중학교'),{code:'SC4'}],['고등학교','k','고등학교',1500,2,has('고등학교'),{code:'SC4'}],['어린이집·유치원','c','PS3',500,2,null,{cnt:1}],['학원','c','AC5',500,0,null,{cnt:1}]]],
['🛍️ 생활',[['대형마트','c','MT1',1500,2,null],['종합병원','k','종합병원',1500,2,has('종합병원','대학병원'),{code:'HP8'}],['병의원','c','HP8',500,0,null,{cnt:1}],['편의점','c','CS2',500,0,null,{cnt:1}],['은행','c','BK9',700,1,null]]],
['🌳 문화 · 환경',[['공원','k','공원',1000,3,has('공원')],['도서관','k','도서관',1000,2,has('도서관')],['영화관','k','영화관',1500,1,has('영화관'),{code:'CT1'}]]]];
const css='.nb{border:1px solid var(--line);border-radius:14px;background:var(--card);margin:12px 0}.nb>summary{cursor:pointer;padding:10px 12px;font-weight:700;color:var(--tand)}.nb .nbb{padding:0 12px 12px}.nbg{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:10px}.nbc{background:var(--soft);border-radius:12px;padding:9px 11px;min-width:0}.nbc h4{margin:0 0 5px;font-size:14px;color:var(--ink)}.nbc dl{margin:0;display:grid;grid-template-columns:auto minmax(0,1fr);gap:5px 10px;font-size:13.5px;line-height:1.45}.nbc dt{color:var(--mute);white-space:nowrap}.nbc dd{margin:0;min-width:0;overflow-wrap:anywhere}.nbc a{color:var(--tand);font-weight:700;text-decoration:none}.nbc a:hover{text-decoration:underline}.nbc small{color:var(--mute);font-size:12.5px;white-space:nowrap}';
const mem=new Map;let tok=0;
function one(PL,at,r){return new Promise(ok=>{const [,how,q,rad,n,fil,o={}]=r,S=kakao.maps.services;let end=false,got=[],pgn=0;const fin=v=>{if(!end){end=true;clearTimeout(t);ok(v)}},t=setTimeout(()=>fin({err:1}),8000);
 const cb=(d,st,pg)=>{if(st===S.Status.ZERO_RESULT&&!got.length)return fin({L:[],n:0});if(st===S.Status.ERROR&&!got.length)return fin({err:1});
  got=got.concat(st===S.Status.OK&&d||[]);
  if(fil&&got.filter(fil).length<n&&++pgn<3&&pg&&pg.hasNextPage){try{pg.nextPage();return}catch(e){}}
  const L=got.filter(p=>!fil||fil(p)).map(p=>({n:p.place_name,u:p.place_url,d:+p.distance})).filter(p=>p.d>=0&&p.d<=rad).sort((a,b)=>a.d-b.d);fin({L:L.slice(0,n).filter((p,i)=>!i||p.d<=1000),n:fil?L.length:pg&&pg.totalCount||L.length})};
 const op={location:at,radius:rad,sort:S.SortBy.DISTANCE};if(o.code)op.category_group_code=o.code;
 try{how==='c'?PL.categorySearch(q,cb,op):PL.keywordSearch(q,cb,op)}catch(e){fin({err:1})}})}
async function look(pos,live){const PL=new kakao.maps.services.Places,at=new kakao.maps.LatLng(pos[0],pos[1]),J=GR.flatMap((g,i)=>g[1].map(r=>[i,r])),out=GR.map(()=>[]);
 for(let i=0;i<J.length;i+=4){if(!live())return null;const A=await Promise.all(J.slice(i,i+4).map(j=>one(PL,at,j[1])));A.forEach((v,k)=>out[J[i+k][0]].push([J[i+k][1],v]))}return out}
function html(out){let bad=0;const g=out.map((rows,i)=>{const h=rows.map(([r,v])=>{const [name,,,rad,,,o={}]=r;if(v.err){bad++;return ''}if(o.cnt?!v.n:!v.L.length)return '';
  let t='';if(o.cnt)t=v.n?'반경 '+km(rad)+' 안 '+v.n.toLocaleString()+'곳':'';
  const L=v.L.map(p=>{const s=/^https?:\/\/place\.map\.kakao\.com\//.test(p.u||'')?'<a target="_blank" rel="noopener" href="'+esc(p.u.replace(/^http:/,'https:'))+'">'+esc(p.n)+'</a>':'<b>'+esc(p.n)+'</b>';return s+' <small>'+km(p.d)+(p.d<=2000?' · 도보 약 '+walk(p.d)+'분':'')+'</small>'}).join('<br>');
  return '<dt>'+name+'</dt><dd>'+([t,L].filter(Boolean).join('<br>')||'')+'</dd>'}).join('');return h?'<div class="nbc"><h4>'+GR[i][0]+'</h4><dl>'+h+'</dl></div>':''}).join('');
 return {bad,all:bad===GR.reduce((a,x)=>a+x[1].length,0),h:g?'<div class="nbg">'+g+'</div>':'<p class="note" style="margin:0">생활권(직선 1~1.5km) 안에서 찾은 시설이 없습니다.</p>'}}
/* o: {key, pos:()=>[위도,경도]|null, addr:못 찾을 때 쓸 주소, note} */
window.NEARBY=function(el,o){if(!el)return;const me=++tok;if(!document.getElementById('nbcss')){const s=document.createElement('style');s.id='nbcss';s.textContent=css;document.head.appendChild(s)}
 let open=true;try{open=localStorage.getItem('nbopen')!=='0'}catch(e){}
 el.innerHTML='<details class="nb"'+(open?' open':'')+'><summary>🧭 주변 입지 <span style="font-weight:400;color:var(--mute);font-size:12.5px">지도 자동 검색</span></summary><div class="nbb"><p class="note" style="margin:0" role="status">주변 시설을 찾는 중…</p></div></details>';
 const D=el.firstChild,B=D.querySelector('.nbb'),say=t=>{B.innerHTML='<p class="note" style="margin:0" role="status">'+t+'</p>'},live=()=>me===tok&&el.isConnected;
 D.addEventListener('toggle',()=>{try{localStorage.setItem('nbopen',D.open?'1':'0')}catch(e){}if(D.open)run()});
 const show=(out)=>{const r=html(out);if(r.all){say('주변 시설을 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요.');mem.delete(o.key);return}
  B.innerHTML=r.h+'<p class="note" style="margin:8px 0 0">'+(o.note?esc(o.note)+' ':'')+'걸어서 다닐 만한 생활권(직선 1~1.5km) 안의 시설만 표시합니다. 거리는 직선거리, 도보 시간은 어림값입니다. 가까운 학교와 <b>배정 학교는 다를 수 있으니</b> <a target="_blank" rel="noopener" href="https://schoolzone.emac.kr">학구도안내서비스 ↗</a>와 교육지원청에서 확인하세요.'+(r.bad?' 일부 항목은 불러오지 못했습니다.':'')+' 자료: 카카오맵</p>';if(r.bad)mem.delete(o.key)};
 let on=false;async function run(){if(on||!D.open)return;on=true;
  if(mem.has(o.key)){show(mem.get(o.key));return}
  let p=null,tried=false;for(let i=0;i<150;i++){if(!live())return;
   const K=window.kakao&&kakao.maps&&kakao.maps.services&&kakao.maps.services.Places;
   if(K){p=o.pos();if(!p&&o.addr&&!tried&&i>3){tried=true;p=await new Promise(ok=>{const t=setTimeout(()=>ok(null),6000);try{new kakao.maps.services.Geocoder().addressSearch(o.addr,(r,st)=>{clearTimeout(t);const q=st===kakao.maps.services.Status.OK&&r&&r[0]&&[+r[0].y,+r[0].x];ok(q&&q[0]>36.1&&q[0]<36.6&&q[1]>127.1&&q[1]<127.7?q:null)})}catch(e){ok(null)}})}if(p)break}
   else if(i===4&&!KEY())return say('지도가 연결되면 생활권 안의 학교, 마트, 공원, 병원이 여기에 나옵니다.'),void(on=false,setTimeout(()=>live()&&retry(),3000));
   await new Promise(r=>setTimeout(r,200))}
  if(!live())return;if(!p){say('지도에서 위치를 찾지 못해 주변 시설을 표시할 수 없습니다.');return}
  const out=await look(p,live);if(!out||!live())return;mem.set(o.key,out);show(out)}
 const retry=()=>{if(window.kakao&&kakao.maps&&kakao.maps.services||KEY())run();else setTimeout(()=>live()&&retry(),3000)};
 run()};
const KEY=()=>{try{return (localStorage.getItem('kakaoKey')||'').trim()||window.NESTORY_KAKAO_KEY||''}catch(e){return window.NESTORY_KAKAO_KEY||''}};
window.KAKAO_KEY_OF=KEY;
})();
