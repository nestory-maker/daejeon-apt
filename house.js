/* 오피스텔 · 분양/입주권 · 연립/다세대 · 단독/다가구 실거래 화면 (네 페이지가 같이 씀). 페이지마다 window.CFG로 구분 */
(async()=>{
const C0=window.CFG,ROAD=!!C0.road;
const PINS={
officetel(t){t=String(t);const fs=t.length<=2?12:t.length===3?10:8.5,W=[[12.5,9],[18.7,9],[25,9],[12.5,14],[18.7,14],[25,14],[35.5,26],[35.5,31]].map(p=>'<rect x="'+p[0]+'" y="'+p[1]+'" width="3.4" height="2.6" rx=".5"/>').join('');return '<svg class="nest" viewBox="0 0 48 56" aria-hidden="true"><path class="hf" d="M8.5 6h24v15.5h8V43h-32z"/><g fill="currentColor">'+W+'</g><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 41.5V5.5h24v36"/><path d="M32.5 21.5h8.500v20"/><path d="M20.500 5.500V1.500"/><path d="M4.5 41.5Q24 36.5 43.5 41.5"/><path d="M6 45Q24 52 42 43"/><path d="M9 41.5Q18 52 33 51.5"/><path d="M39 41.5Q30 52 15 51.5"/><path d="M12 50Q24 55.5 36 49.5"/></g><text x="20.5" y="'+(28+fs*.36).toFixed(1)+'" text-anchor="middle" font-size="'+fs+'">'+esc(t)+'</text></svg>'},
villa(t){t=String(t);const L=String(t).length,fs=L<=2?12:L===3?10:8.5;return '<svg class="nest" viewBox="0 0 48 56" aria-hidden="true"><path class="hf" d="M5 13h38v30H5z"/><g fill="currentColor"><rect x="8.5" y="17" width="3.2" height="3.2" rx=".5"/><rect x="15.5" y="17" width="3.2" height="3.2" rx=".5"/><rect x="22.4" y="17" width="3.2" height="3.2" rx=".5"/><rect x="29.3" y="17" width="3.2" height="3.2" rx=".5"/><rect x="36.3" y="17" width="3.2" height="3.2" rx=".5"/></g><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 41.5V13h38v28.5"/><path d="M2.5 13h43"/><path d="M9 13V8.5h12V13"/><path d="M5 37h6M37 37h6"/><path d="M4.5 41.5Q24 36.5 43.5 41.5"/><path d="M6 45Q24 52 42 43"/><path d="M9 41.5Q18 52 33 51.5"/><path d="M39 41.5Q30 52 15 51.5"/><path d="M12 50Q24 55.5 36 49.5"/></g><text x="24" y="'+(29+fs*.36).toFixed(1)+'" text-anchor="middle" font-size="'+fs+'">'+t+'</text></svg>'},
dagagu(t){t=String(t);const L=String(t).length,fs=L<=2?12:L===3?10:8.5;return '<svg class="nest" viewBox="0 0 48 56" aria-hidden="true"><path class="hf" d="M9.5 15 24 4.5 38.5 15V43h-29z"/><g fill="currentColor"><rect x="17" y="16.5" width="3.2" height="3.2" rx=".5"/><rect x="22.4" y="16.5" width="3.2" height="3.2" rx=".5"/><rect x="27.8" y="16.5" width="3.2" height="3.2" rx=".5"/></g><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 18 24 4 43 18"/><path d="M9.5 15.5v26M38.5 15.5v26"/><path d="M32.5 10V4.5h4V13"/><path d="M9.5 23h29"/><path d="M4.5 41.5Q24 36.5 43.5 41.5"/><path d="M6 45Q24 52 42 43"/><path d="M9 41.5Q18 52 33 51.5"/><path d="M39 41.5Q30 52 15 51.5"/><path d="M12 50Q24 55.5 36 49.5"/></g><text x="24" y="'+(31+fs*.36).toFixed(1)+'" text-anchor="middle" font-size="'+fs+'">'+t+'</text></svg>'}};
const nest=PINS[C0.pin];
const $=i=>document.getElementById(i),esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let D;try{const r=await fetch(C0.file,{cache:'no-cache'});if(!r.ok)throw 0;D=await r.json()}catch(e){$('right').innerHTML='<p class="note">자료를 불러오지 못했습니다. 새로고침해 주세요.</p>';return}
const obj=K=>r=>Object.fromEntries(K.map((k,i)=>[k,r[i]]));
const pk=r=>{const p=D.places[r.pl].split('|');r.gu=p[0];r.dong=p[1];r.lot=D.roads[r.ro]||'도로명 없음';if(r.term!=null)r.term=D.terms[r.term];return r};
const SALE=ROAD?D.sale.map(obj(['pl','ro','area','date','price','yr','cx','tr','land','ty'])).map(pk):D.sale.map(obj(['gu','dong','lot','area','date','price','fl','yr','bulk','cx','tr','land','ty']));
const RENT=ROAD?D.rent.map(obj(['pl','ro','area','date','price','mon','yr','term','kind','right','pd','pm'])).map(pk):D.rent.map(obj(['gu','dong','lot','area','date','price','mon','fl','yr','term','kind','right','pd','pm']));
const TY=ROAD||C0.byType,ONLY=!RENT.length,GUS=['서구','유성구','동구','중구','대덕구'].filter(g=>SALE.some(r=>r.gu===g)||RENT.some(r=>r.gu===g)),upto=()=>(D.tos||{})[S.gu]||D.to,fr=()=>(D.froms||{})[S.gu]||D.from;
const S={gu:GUS[0]||'서구',m:'매매',b:C0.saleTypes?C0.saleTypes[0]:'일반',c:'신규',ar:'전체',dong:null,lot:null};
const AGS=()=>S.m==='매매'&&C0.saleAreas||C0.areas,AG=()=>{const L=AGS(),o={전체:()=>1};L.forEach((x,i)=>{const lo=i?L[i-1]:0;o[i?lo+'~'+x+'㎡':x+'㎡ 미만']=r=>r.area>=lo&&r.area<x});const z=L[L.length-1];o[z+'㎡ 이상']=r=>r.area>=z;return o};
const won=m=>{m=Math.round(m);const e=Math.floor(m/1e4),r=m%1e4;return e?e.toLocaleString()+'억'+(r?' '+r.toLocaleString():''):r.toLocaleString()+'만'};
const med=a=>{if(!a.length)return null;a=[...a].sort((x,y)=>x-y);const h=a.length>>1;return a.length%2?a[h]:(a[h-1]+a[h])/2};
const pp=r=>r.price/(ROAD&&S.m==='매매'?r.land:r.area)*3.3058,w=v=>v==null?'-':won(v),W=()=>S.m==='월세';
const st=a=>{const v=a.filter(r=>!r.cx);return{n:v.length,v,p:med(v.map(r=>r.price)),u:W()?med(v.map(r=>r.mon)):med(v.map(pp))}};
const nm=(d,l)=>ROAD?l:D.names[S.gu+'|'+d+'|'+l]||d+' '+l;
const uH=()=>W()?'중간 월세':ROAD&&S.m==='매매'?'대지 3.3㎡당':'3.3㎡당',pH=()=>S.m==='매매'?'중간 매매가':'중간 보증금';
const chips=(id,lab,L,key,cls)=>{$(id).style.display='';$(id).innerHTML=(lab?'<span class="lb">'+lab+'</span>':'')+L.map(([v,t])=>'<button type="button" class="'+cls+(S[key]===v?' on':'')+'" aria-pressed="'+(S[key]===v)+'" data-v="'+v+'">'+t+'</button>').join('');
 $(id).querySelectorAll('button').forEach(b=>b.onclick=()=>{S[key]=b.dataset.v;if(key==='m')S.ar='전체';if(key==='gu')S.dong=S.lot=null;draw();const n=$(id).querySelector('[data-v="'+b.dataset.v+'"]');if(n)n.focus({preventScroll:true})})};
/* 지도: 아파트 화면과 같은 카카오 키(kakaoKey)를 씁니다 */
const KM={map:null,ready:false,loading:false,gc:null,geo:{},fail:{},ov:[],items:[],sel:null,sig:'',touched:false,q:[],busy:false,selFor:null,pm:'n'};
const G2='kgeoS1';try{KM.geo=JSON.parse(localStorage.getItem(G2)||'{}')||{}}catch(e){}
const pos=i=>KM.geo[i.gk],bname=(d,l)=>{const p=KM.geo['L|'+S.gu+'|'+d+'|'+l];return p&&p[2]||''};
function kmsg(kind){$('kwrap').classList.add('off');
 $('kmap').innerHTML='<div class="kmsg">'+(kind==='key'?'<b>지도를 보려면 카카오 JavaScript 키가 필요합니다</b><p class="note">아파트 화면에서 이미 넣은 브라우저라면 자동으로 나옵니다. 입력한 키는 이 브라우저에만 저장됩니다.</p><div class="row"><input id="kk" type="text" placeholder="JavaScript 키 붙여넣기" aria-label="카카오 JavaScript 키" autocomplete="off"><button class="chip on" id="kks" type="button">저장</button></div>':'<b>카카오맵을 불러오지 못했어요</b><p class="note">새로고침해도 안 되면 Kakao Developers의 JavaScript SDK 도메인에 <code>'+esc(location.origin)+'</code> 이 등록돼 있는지 확인해 주세요. 아래 목록은 지도 없이도 쓸 수 있습니다.</p><button class="chip" id="kkr" type="button">키 다시 입력</button>')+'</div>';
 const s=$('kks'),r=$('kkr');if(s)s.onclick=()=>{const v=$('kk').value.trim();if(!v)return;try{localStorage.setItem('kakaoKey',v)}catch(e){}kload()};if(r)r.onclick=()=>kmsg('key')}
function kload(){if(KM.loading||KM.ready)return;let k='';k=window.KAKAO_KEY_OF?KAKAO_KEY_OF():'';if(!k){if(!$('kk'))kmsg('key');return}
 KM.loading=true;$('kwrap').classList.remove('off');$('kmap').innerHTML='<div class="kmsg">지도를 불러오는 중…</div>';let dead=false;
 const fail=()=>{if(!KM.ready&&!dead){dead=true;KM.failed=true;KM.loading=false;kmsg('fail')}},s=document.createElement('script');
 s.src='https://dapi.kakao.com/v2/maps/sdk.js?appkey='+encodeURIComponent(k)+'&libraries=services&autoload=false';
 s.onload=()=>{if(!window.kakao||!kakao.maps||!kakao.maps.load)return fail();kakao.maps.load(()=>{if(dead)return;$('kmap').innerHTML='';
  KM.map=new kakao.maps.Map($('kmap'),{center:new kakao.maps.LatLng(36.355,127.36),level:7});
  KM.map.addControl(new kakao.maps.MapTypeControl(),kakao.maps.ControlPosition.TOPRIGHT);KM.map.addControl(new kakao.maps.ZoomControl(),kakao.maps.ControlPosition.RIGHT);
  KM.gc=new kakao.maps.services.Geocoder();kakao.maps.event.addListener(KM.map,'dragstart',()=>{KM.touched=true});
  kakao.maps.event.addListener(KM.map,'zoom_changed',far);KM.ready=true;KM.loading=false;kdraw(true);kpump()})};
 s.onerror=fail;document.head.appendChild(s);setTimeout(fail,12000)}
function far(){$('kmap').classList.toggle('far',KM.sig[0]==='L'&&KM.map.getLevel()>4)}
const geocode=q=>new Promise(res=>{const t=setTimeout(()=>res(null),6000);try{KM.gc.addressSearch(q,(r,st)=>{clearTimeout(t);if(st===kakao.maps.services.Status.OK&&r&&r.length){const y=+r[0].y,x=+r[0].x;if(y>36.1&&y<36.6&&x>127.1&&x<127.7)return res([y,x,(r[0].road_address&&r[0].road_address.building_name)||''])}res(null)})}catch(e){clearTimeout(t);res(null)}});
async function kpump(){if(KM.busy||!KM.ready)return;KM.busy=true;let got=0;
 while(KM.q.length){const j=KM.q.shift();if(!KM.geo[j.gk]&&!KM.fail[j.gk]){const r=await geocode(j.addr);if(r){KM.geo[j.gk]=r;got=1}else KM.fail[j.gk]=1;if(KM.q.length%8===0)kdraw(false)}}
 KM.busy=false;if(got){try{localStorage.setItem(G2,JSON.stringify(KM.geo))}catch(e){}}kdraw(false);if(got&&KM.sig[0]==='L')draw()}
const pv=i=>{if(KM.pm==='n')return i.s.n;const v=KM.pm==='p'?i.s.p:i.s.u;return v==null?'-':v>=1e4?(v/1e4).toFixed(1)+'억':Math.round(v)};
function kdraw(force){if(!KM.ready){if(!KM.failed)kload();kside();return}
 KM.map.relayout();KM.ov.forEach(o=>o.setMap(null));KM.ov=[];const B=new kakao.maps.LatLngBounds();let nb=0,sp=null;
 KM.items.forEach(i=>{const p=pos(i);if(!p)return;const P=new kakao.maps.LatLng(p[0],p[1]),sel=i.k===KM.sel,el=document.createElement('button');
  el.type='button';el.className='pin'+(sel?' sel':'');el.innerHTML=nest(pv(i))+'<span class="tag">'+esc(i.lab)+'</span>';el.setAttribute('aria-label',i.lab+' '+i.s.n+'건');el.onclick=e=>{e.stopPropagation();pick(i.k,1)};
  const o=new kakao.maps.CustomOverlay({position:P,content:el,xAnchor:.5,yAnchor:1,clickable:true,zIndex:sel?9:3});o.setMap(KM.map);KM.ov.push(o);B.extend(P);nb++;if(sel)sp=P});
 if(sp&&KM.selFor!==KM.sel){KM.selFor=KM.sel;if(KM.sig[0]==='L'&&KM.map.getLevel()>4)KM.map.setLevel(4);KM.map.panTo(sp)}
 else if(!sp&&nb&&(force||!KM.touched)){if(nb===1){KM.map.setCenter(B.getSouthWest());KM.map.setLevel(4)}else KM.map.setBounds(B,40,40,40,40)}
 if(!KM.sel)KM.selFor=null;far();kside()}
function kside(){if(!KM.ready){$('ks').innerHTML='';return}const miss=KM.items.filter(i=>!pos(i)).length;
 $('ks').innerHTML='<div class="row"><span class="lb">핀 숫자</span>'+[['n','건수'],['p',pH()],['u',uH()+(W()?'':' 가격')]].map(([v,t])=>'<button type="button" class="chip'+(KM.pm===v?' on':'')+'" aria-pressed="'+(KM.pm===v)+'" data-p="'+v+'">'+t+'</button>').join('')+'</div><p class="note">'+(KM.pm==='n'?'':'단위: 만원 (1억 이상은 억으로 표시). ')+(KM.busy||KM.q.length?'위치를 찾는 중입니다…':miss?'위치를 찾지 못한 '+miss+'곳은 아래 목록에서만 볼 수 있습니다.':'')+(ROAD?' 지번이 일부 가려진 자료라 동 단위로만 표시합니다.':'')+'</p>';
 $('ks').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{KM.pm=b.dataset.p;kdraw(false)})}
function pick(k,pin){if(ROAD&&pin){S.dong=k;S.lot=null}else if(!S.dong){S.dong=k;S.lot=null}else S.lot=S.lot===k?null:k;draw()}
function kset(base,inD){const L=!!S.dong&&!ROAD,m=new Map;(L?inD:base).forEach(r=>{const k=L?r.lot:r.dong;m.has(k)?m.get(k).push(r):m.set(k,[r])});
 KM.items=[...m].map(([k,a])=>({k,s:st(a),lab:L?nm(S.dong,k):k,gk:L?'L|'+S.gu+'|'+S.dong+'|'+k:'D|'+S.gu+'|'+k,addr:'대전광역시 '+S.gu+' '+(L?S.dong+' ':'')+k})).filter(i=>i.s.n);
 KM.sel=L?S.lot:S.dong;const sig=(L?'L|'+S.dong:'D')+'|'+S.gu,nw=sig!==KM.sig;if(nw){KM.sig=sig;KM.touched=false;KM.selFor=null}
 KM.q=KM.items.filter(i=>!KM.geo[i.gk]&&!KM.fail[i.gk]);kdraw(nw);kpump()}
const table=(H,B,tall)=>'<div class="tw'+(tall?' tall':'')+'"><table><tr>'+H.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+B+'</table></div>';
const isT=(r,k)=>!C0.saleTypes||k==='전체'||(TY?r.ty===k:!!r.bulk===(k==='일괄'));
function draw(){
 const sale=S.m==='매매';
 chips('f1','',GUS.map(g=>[g,g]),'gu','tab');if(ONLY){$('f2').style.display='none'}else chips('f2','',[['매매','매매'],['전세','전세'],['월세','월세']],'m','tab');
 const g0=(sale?SALE:RENT.filter(r=>(r.mon>0)===W())).filter(r=>r.gu===S.gu);
 if(sale&&!C0.saleTypes){$('f3').style.display='none';$('f3').innerHTML=''}
 else if(sale)chips('f3',C0.saleLabel,C0.saleTypes.map(k=>[k,(k==='일괄'?'법인 일괄 거래':k==='일반'?'일반 거래':k)+' '+g0.filter(r=>!r.cx&&isT(r,k)).length]),'b','chip');
 else chips('f3','계약',[['신규',1],['갱신',2],['전체',0]].map(([k,c])=>[k,k+' '+g0.filter(r=>!c||r.kind===c).length]),'c','chip');
 chips('f4','면적',Object.keys(AG()).map(a=>[a,a]),'ar','chip');
 const ag=AG(),base=g0.filter(r=>ag[S.ar](r)&&(sale?isT(r,S.b):S.c==='전체'||r.kind===(S.c==='신규'?1:2)));
 const inD=S.dong?base.filter(r=>r.dong===S.dong):base,cur=S.lot?inD.filter(r=>r.lot===S.lot):inD;kset(base,inD);
 const m=new Map;(S.dong?inD:base).forEach(r=>{const k=S.dong?r.lot:r.dong;m.has(k)?m.get(k).push(r):m.set(k,[r])});
 const L=[...m].map(([k,a])=>({k,s:st(a),t:S.dong&&ROAD?esc(k):S.dong?esc(nm(S.dong,k))+'<small>'+esc([S.dong+' '+k,a[0].yr&&a[0].yr+'년'].filter(Boolean).join(' · '))+'</small>':esc(k)})).filter(x=>x.s.n).sort((a,b)=>b.s.n-a.s.n);
 $('left').innerHTML='<h2>'+(S.dong?esc(S.dong)+' '+(ROAD?'도로별':C0.name):'동별 요약')+'</h2><p class="note">'+(S.dong?(ROAD?'지번이 일부 가려진 자료라 도로 기준으로 묶었습니다. 누르면 해당 도로 거래만 보입니다.':'누르면 해당 건물 거래만 보입니다.'):'동을 누르면 '+(ROAD?'도로별':'건물별')+' 목록이 나옵니다.')+'</p>'+(L.length?table([S.dong?(ROAD?'도로':'건물'):'동','건수',uH(),pH()],L.map((x,i)=>'<tr class="k'+(S.lot&&x.k===S.lot?' sel':'')+'" data-i="'+i+'"><td><button type="button">'+x.t+'</button></td><td>'+x.s.n+'</td><td>'+w(x.s.u)+'</td><td>'+w(x.s.p)+'</td></tr>').join(''),1):'<p class="note">조건에 맞는 거래가 없습니다.</p>');
 $('left').querySelectorAll('tr.k').forEach(e=>e.onclick=()=>{pick(L[+e.dataset.i].k);if(innerWidth<=860)$('right').scrollIntoView({behavior:'smooth'})});
 $('crumb').innerHTML='<button type="button" data-c="0">'+S.gu+'</button>'+(S.dong?' › <button type="button" data-c="1">'+esc(S.dong)+'</button>':'')+(S.lot?' › <b>'+esc(nm(S.dong,S.lot))+'</b>':'');
 $('crumb').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.lot=null;if(b.dataset.c==='0')S.dong=null;draw()});
 const s=st(cur),cn=cur.length-s.n,v=s.v;
 let o='<h2>'+esc(S.lot?(ROAD?S.dong+' ':'')+nm(S.dong,S.lot):S.gu+(S.dong?' '+S.dong:' 전체'))+' <span style="font-size:15px">'+S.m+'</span></h2>';
 if(S.lot&&!ROAD)o+='<p class="note">'+esc(S.gu+' '+S.dong+' '+S.lot)+(cur[0]&&cur[0].yr?' · '+cur[0].yr+'년':'')+'</p><div class="row"><a class="chip" target="_blank" rel="noopener" href="https://map.kakao.com/?q='+encodeURIComponent('대전 '+S.gu+' '+S.dong+' '+S.lot)+'">카카오맵에서 건물 확인 ↗</a></div>';
 const nbo=S.dong&&(S.lot||ROAD)?(ROAD?{key:'R|'+S.gu+'|'+S.dong+'|'+(S.lot||''),pos:()=>S.lot?null:KM.geo['D|'+S.gu+'|'+S.dong],addr:'대전광역시 '+S.gu+' '+(S.lot||S.dong),note:S.lot?'지번이 가려진 자료라 '+S.lot+' 기준 대략 위치에서 찾았습니다.':'지번이 가려진 자료라 '+S.dong+' 중심에서 찾았습니다.'}:{key:'L|'+S.gu+'|'+S.dong+'|'+S.lot,pos:()=>KM.geo['L|'+S.gu+'|'+S.dong+'|'+S.lot]}):null;
 if(nbo)o+='<div id="nbx"></div>';
 if(!cur.length){$('right').innerHTML=o+'<p class="note">조건에 맞는 거래가 없습니다. 거래 종류나 면적을 바꿔 보세요.</p>';return}
 const mx=a=>a.length?won(Math.max(...a)):'-';
 o+='<div class="kpis">'+(W()?[[s.n+'건','계약 건수'],[w(s.p),'중간 보증금'],[w(s.u),'중간 월세'],[mx(v.map(r=>r.mon)),'최고 월세']]:[[s.n+'건',sale?'거래 건수':'계약 건수'],[w(s.u),'3.3㎡당 중간값'],[w(s.p),pH()],[mx(v.map(r=>r.price)),sale?'최고가':'최고 보증금']]).map(k=>'<div class="kpi"><b>'+k[0]+'</b><span>'+k[1]+'</span></div>').join('')+'</div>'
 +'<p class="note">'+(sale?(ROAD?'3.3㎡당 가격은 대지면적 기준이며':'3.3㎡당 가격은 전용면적 기준이며')+', 해제 거래('+cn+'건)는 뺐습니다. '+(S.b==='일괄'?'법인·기관끼리 같은 날 한 건물에서 10건 이상 넘긴 거래로, 시세로 보기 어렵습니다.':C0.saleNote||''):(W()?'월세는 보증금에 따라 달라지니 보증금과 함께 보세요.':'3.3㎡당 가격은 '+(ROAD?'계약면적':'전용면적')+' 기준입니다.')+(S.c==='신규'?' 새로 맺은 계약만 모아 현재 시세에 가깝습니다.':S.c==='갱신'?' 기존 세입자의 갱신 계약이라 시세와 다를 수 있습니다.':' 신규와 갱신, 구분이 없는 계약을 모두 합한 값입니다.'))+(s.n<5?' 건수가 적어 시세로 보기 어렵습니다.':'')+'</p>';
 const M=[];for(let y=+fr().slice(0,4),q=+fr().slice(5,7),e=+upto().slice(0,4)*100+ +upto().slice(5,7);y*100+q<=e;q===12?(y++,q=1):q++)M.push(y*100+q);
 const C=M.map(q=>v.filter(r=>Math.floor(r.date/100)===q).length),top=Math.max(1,...C);
 o+='<div class="sec">월별 건수</div><div class="bars"'+(M.length>14?' style="overflow-x:auto;height:170px"':'')+' role="img" aria-label="월별 건수: '+M.map((q,i)=>q%100+'월 '+C[i]+'건').join(', ')+'">'+M.map((q,i)=>'<div'+(M.length>14?' style="min-width:34px"':'')+'>'+(C[i]||'')+'<i style="height:'+C[i]/top*100+'px"></i>'+(M.length>14&&(!i||q%100===1)?String(q).slice(2,4)+'.':'')+q%100+'<span class="mo">월</span></div>').join('')+'</div><p class="note">첫 달과 마지막 달은 한 달 전체가 아닙니다.</p>';
 const aH=ROAD?(sale?'연면적':'계약면적'):'전용면적',A=new Map;v.forEach(r=>{const k=S.lot&&!ROAD?Math.round(r.area)+'㎡':Object.keys(ag).slice(1).find(a=>ag[a](r));A.has(k)?A.get(k).push(r):A.set(k,[r])});
 o+='<div class="sec">면적별 '+(W()?'보증금·월세':'가격')+'</div>'+table([aH,'건수',uH(),pH()],[...A].sort((a,b)=>a[1][0].area-b[1][0].area).map(([k,a])=>{const x=st(a);return '<tr><td>'+k+'</td><td>'+x.n+'</td><td>'+w(x.u)+'</td><td>'+w(x.p)+'</td></tr>'}).join(''));
 const max=200,KN=['미표시','신규','갱신'];
 o+='<div class="sec">'+(sale?'거래':'계약')+' 내역'+(cn?' <span style="font-weight:400;color:var(--mute)">(취소선: 해제 '+cn+'건)</span>':'')+'</div>'+table(['계약일 · '+(ROAD?'위치':'건물'),...(ROAD?[]:['층']),sale?'거래금액':'보증금',...(W()?['월세']:[uH()]),(ROAD?aH+' ㎡':'전용㎡'),...(sale?[...(ROAD?['대지㎡','종류','건축']:TY?['종류']:[]),'형태']:[...(ROAD?['건축']:[]),'구분','계약기간'])],
 cur.slice(0,max).map(r=>{const d=String(r.date);return '<tr'+(r.cx?' class="c"':'')+'><td>'+d.slice(2,4)+'.'+d.slice(4,6)+'.'+d.slice(6)+(S.lot?'':'<small>'+esc((ROAD?r.dong+' ':'')+nm(r.dong,r.lot))+'</small>')+'</td>'+(ROAD?'':'<td>'+(r.fl==null?'-':r.fl<0?'지하'+-r.fl:r.fl)+'</td>')+'<td>'+won(r.price)+'</td><td>'+(W()?r.mon.toLocaleString()+'만':won(pp(r)))+'</td><td>'+r.area+'</td>'+(ROAD?(sale?'<td>'+r.land+'</td><td>'+esc(r.ty)+'</td>':'')+'<td>'+(r.yr||'-')+'</td>':TY?'<td>'+esc(r.ty)+'</td>':'')+(sale?'<td>'+esc(r.tr)+'</td>':'<td>'+(r.kind===1?'<span class="nw">신규</span>':KN[r.kind])+(r.right?'<small>갱신권 사용</small>':'')+(r.pd!=null?'<small>종전 '+won(r.pd)+(r.pm?' / '+r.pm+'만':'')+'</small>':'')+'</td><td>'+esc(String(r.term||'-').replace(/(\d{2})(\d{2})(\d{2})~(\d{2})(\d{2})(\d{2})/,'$2.$3~$5.$6'))+'</td>')+'</tr>'}).join(''),1)
 +(cur.length>max?'<p class="note">최근 '+max+'건만 보여 줍니다. 동이나 '+(ROAD?'도로':'건물')+', 면적을 고르면 나머지도 볼 수 있습니다.</p>':'')+'<p class="note">자료: 국토교통부 실거래가 공개시스템 '+C0.name+(ONLY?' 전매':' 매매·전월세')+', 계약일 '+fr()+' ~ '+upto()+'. 참고용 자료이며 법적 효력이 없습니다. 신고·해제에 따라 내용이 바뀔 수 있습니다.</p>';
 $('right').innerHTML=o;if(nbo&&window.NEARBY)NEARBY($('nbx'),nbo)}
draw();
})();
