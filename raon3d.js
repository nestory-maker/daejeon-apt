/* 대전도안 라온프라이빗 단지 3D · 평면도. 안내 책자의 배치·층수·타입을 참고해 새로 그린 개략 모형 */
(function(){
const COL={'84A':'#E39A3B','84B1':'#CF5636','84B2':'#B8407A','84C':'#4A62B5'};
/* ---------- 단지: 좌표는 배치도 비율, 북쪽이 위 ---------- */
const M=.252,CX=740,CY=690,FH=2.95;
const S2=Math.SQRT1_2;
/* [동,호,타입,중심x,중심y,긴쪽 방향x,y,첫 층,끝 층] */
const LINES=[
[101,1,'84A',613.5,809,S2,S2,2,25],[101,2,'84A',575,770,S2,S2,2,25],[101,3,'84B1',643.5,738.5,S2,-S2,2,15],
[102,1,'84A',483.5,606,S2,S2,3,20],[102,2,'84A',445,566.5,S2,S2,1,20],[102,3,'84B1',515,535,S2,-S2,1,20],
[103,1,'84A',696.5,557.5,S2,S2,3,20],[103,2,'84A',657.5,518.5,S2,S2,1,20],[103,3,'84C',726.5,484,S2,-S2,1,20],
[104,1,'84A',772.5,793.5,S2,S2,3,24],[104,2,'84B',837.5,799,.956,-.292,1,24],
[105,1,'84A',987.5,874,.956,-.292,1,15],[105,2,'84A',1041.5,857.5,.956,-.292,1,12],[105,3,'84C',992.5,797.5,.252,.968,3,15]];
/* 계단·승강기실 [동,x,y,방향x,y,길이,폭,층] */
const CORES=[[101,614,768,S2,-S2,30,20,25],[102,485,565,S2,-S2,30,20,20],[103,698,515,S2,-S2,34,20,20],[104,802,820,.956,-.292,24,24,24],[105,1005,842,.252,.968,26,20,15]];
const LOT=[[350,550],[550,465],[815,387],[912,695],[1040,720],[1080,750],[1130,937],[930,985],[890,852],[520,892],[510,735],[420,710],[385,585]];
/* 단지 지면은 정문 도로보다 한 층 높고, 그 아래로 주차장 입구가 뚫려 있음 */
const DK=5.2,DTOP=[[350,550],[550,465],[722,414.5],[727,437],[753,441],[803,486],[816,511],[837,594],[850,637],[869,684],[873,690],[902,796],[931,781],[1046,749],[1068,825],[1100,930],[930,985],[890,852],[520,892],[510,735],[420,710],[385,585]];
const DLOW=[[350,550],[550,465],[722,414.5],[727,437],[753,441],[803,486],[816,511],[837,594],[850,637],[869,684],[873,690],[876,700],[846,708],[865,777],[895,769],[902,796],[906,794],[919,819],[940,808],[927,783],[931,781],[1046,749],[1068,825],[1100,930],[930,985],[890,852],[520,892],[510,735],[420,710],[385,585]];
/* 실제 지형 고도(해발 m, SRTM 30m). 가로 x=40부터 140 간격, 세로 y=DY. 0 기준은 정문 앞 도로(약 60m) */
const DY=[0,175,350,525,700,825,950,1100,1250],DEM=[
[105,95,87,86,80,71,65,64,63,61,59],[97,88,81,79,75,68,64,62,63,61,59],[88,82,76,73,70,64,61,60,60,60,59],[82,78,75,75,71,67,64,60,59,59,58],[89,93,88,83,80,75,69,62,60,58,58],[100,104,100,91,85,78,72,65,60,58,57],[101,105,106,99,89,80,73,66,60,57,57],[96,99,103,101,93,84,74,68,62,58,58],[93,97,100,100,95,86,75,68,62,58,56]];
const PEAK=[289,888,114];
function dem0(x,y){const u=Math.max(0,Math.min(9.999,(x-40)/140));let j=0;while(j<7&&y>DY[j+1])j++;const v=Math.max(0,Math.min(1,(y-DY[j])/(DY[j+1]-DY[j]))),i=Math.floor(u),t=u-i,f=k=>DEM[k][i]*(1-t)+DEM[k][i+1]*t;return f(j)*(1-v)+f(j+1)*v}
const PB0=PEAK[2]-dem0(PEAK[0],PEAK[1]),dem=(x,y)=>dem0(x,y)+PB0*Math.exp(-((x-PEAK[0])**2+(y-PEAK[1])**2)/(2*95*95))-60;
const inP=(x,y,P)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r}return r};
const dP=(x,y,P)=>{if(inP(x,y,P))return 0;let m=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[j],b=P[i],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));m=Math.min(m,Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy))}return m};
const RE=[[930,250],[1010,250],[1230,1100],[1352,1480],[1272,1480],[1150,1100]],RN=[[250,480],[250,390],[640,250],[900,205],[925,265],[650,335]],GR=[[835,382],[955,350],[1040,650],[918,682]],EN=[[895,690],[912,680],[1080,632],[1100,705],[1046,745],[925,765]],EA=[[1015,-400],[3000,-400],[3000,1900],[1480,1900],[1352,1480],[1230,1100],[1015,260]];
/* 길 건너: 지도(© OpenStreetMap)에서 읽은 위치. Q()로 배치도 좌표로 옮김 */
const Q=a=>a.map(p=>[2.0308*p[0]+259.6,2.0308*p[1]-324.7]);
const SCH={lot:Q([[368,312],[547,256],[618,494],[441,556]]),main:Q([[398,417],[455,391],[448,376],[478,361],[506,359],[508,367],[572,362],[575,389],[502,401],[478,402],[412,440]]),
 sub:[Q([[384,329],[450,307],[464,349],[399,371]]),Q([[453,307],[541,280],[553,318],[480,340],[482,362],[470,364]])],pitch:Q([[482,458],[593,417],[617,491],[505,530]]),park:Q([[420,481],[479,461],[503,532],[443,553]]),front:Q([[412,440],[478,402],[502,401],[575,389]])};
const LIN=[[[857,189],[877,208],[826,278],[781,240],[796,227],[813,240]],[[630,285],[655,259],[672,273],[663,287],[680,303],[703,289],[728,305],[698,342]],[[901,325],[919,342],[869,414],[824,378],[839,364],[857,378]],[[742,407],[764,422],[741,454],[733,458],[711,494],[690,477],[706,453],[716,451]],[[893,500],[912,482],[938,503],[960,489],[980,511],[935,542]],[[773,555],[795,570],[766,608],[742,640],[720,623],[745,592]],[[932,623],[950,604],[977,629],[1000,612],[1018,631],[974,664]],[[590,572],[609,588],[578,630],[559,662],[513,625],[529,609],[549,622]],[[628,705],[648,721],[599,796],[552,757],[567,742],[587,754]],[[983,728],[1002,745],[951,818],[906,780],[921,765],[940,777]],[[844,796],[863,812],[812,886],[767,848],[782,833],[801,845]],[[673,854],[693,870],[644,940],[598,905],[612,890],[632,902]]].map(Q);
/* LIN 순서대로 [동, 층수] */
const LF=[[1806,34],[1807,34],[1805,34],[1808,30],[1804,34],[1809,30],[1803,34],[1810,29],[1811,31],[1802,31],[1801,31],[1812,32]];
const LL=Q([[446,562],[618,497],[547,256],[897,130],[1069,645],[975,900],[850,975],[560,960],[478,690]]);
/* 평지(도로·공공용지)와 단지 지면에서 약 35m에 걸쳐 실제 고도로 이어 붙임 */
function ground(x,y){if(inP(x,y,LOT))return -.7;const d0=Math.min(dP(x,y,RE),dP(x,y,RN),dP(x,y,GR),dP(x,y,EN),dP(x,y,EA)),d1=dP(x,y,DTOP),b=((DK-.1)*d0-.6*d1)/(d0+d1||1);let t=Math.min(1,Math.min(d0,d1)/140);t=t*t*(3-2*t);return b+t*(Math.max(-.6,dem(x,y))-b)}
const typeOf=(l,f)=>l[2]!=='84B'?l[2]:(f>=6&&f<=8)||(f>=12&&f<=14)||(f>=18&&f<=20)?'84B2':'84B1';
/* 분양가(만원): 안내 책자 공급금액 표 */
function price(d,h,t,f){
 if(t==='84A')return f<=5?[0,67610,67960,68660,69010,69360][f]:f<=10?69710:f<=20?69850:69980;
 if(t==='84C')return d===103?(f<=5?[0,66982,67380,68118,68516,68903][f]:f<=10?69300:69440):(f<=5?[0,0,0,67990,68330,68680][f]:f<=10?69020:69160);
 if(t==='84B2')return f<=8?69920:70060;
 if(d===102)return f<=5?[0,67550,67900,68600,68950,69290][f]:f<=10?69640:69780;
 return f<=5?[0,67690,68040,68730,69080,69430][f]:f<=10?69780:f<=17?69920:70060}
const won=m=>{const e=Math.floor(m/1e4),r=m%1e4;return e+'억'+(r?' '+r.toLocaleString()+'만':'')};
/* ---------- 평면: 바깥 윤곽에서 방·문·창을 뺀 나머지가 벽 ---------- */
const PA={out:[[580,638,1004,1020],[1000,728,1092,1020],[1090,750,1158,1020]],
rooms:[['침실1',594,822,742,956],['거실',751,816,926,1006],['',751,816,1080,862],['주방/식당',778,646,891,817],['알파룸',898,646,992,806],['침실2',934,866,1040,1006],['침실3',1044,866,1152,1006],
['드레스룸',594,694,672,816],['다용도실',677,652,742,712,2],['',742,676,774,712,2],['실외기실',587,646,670,688,2],['욕실1',677,722,740,812,2],['욕실2',1086,775,1148,860,2],['현관',1020,736,1063,817,3],['발코니1',661,965,740,1014,2],['',588,971,656,1014,2]],
fix:[[778,646,880,660],[877,646,891,746],[822,722,891,746],[751,720,778,812],[594,694,610,778],[594,694,672,711],[657,711,672,772],[996,740,1020,808],[1063,740,1080,812],[1091,866,1152,892]],
door:[[670,654,677,680],[774,680,778,708],[672,786,677,812],[634,816,670,822],[742,822,751,858],[900,806,934,816],[936,862,970,866],[1046,862,1080,866],[1080,834,1086,858],[1022,728,1061,736],[656,985,661,1010]],
win:[[608,638,648,646],[690,638,724,652],[800,638,860,646],[905,638,952,646],[580,730,594,768],[775,1006,902,1020],[958,1006,1016,1020],[1069,1006,1126,1020],[661,1014,724,1020],[604,1014,650,1020],[661,956,722,965]]};
const PB=k=>({out:[[572,732,718,864],[587,862,1138,1057],[716,688,1138,864],...(k==='84B2'?[[1130,753,1168,877]]:[])],
rooms:[['침실1',990,866,1126,995],['거실',813,864,982,1044],['',641,864,982,908],['주방/식당',840,702,947,866],['침실3',729,702,831,855],['침실2',600,915,702,1044],['알파룸',707,915,805,1044],
['드레스룸',1050,702,1124,862],...(k==='84B2'?[['',1122,765,1155,862]]:[]),['다용도실',980,702,1046,765,2],['',951,728,982,765,2],['실외기실',580,740,653,779,2],['욕실1',986,777,1046,862,2],['욕실2',664,768,724,852,2],['현관',600,788,641,908,3],['발코니1',992,1008,1061,1051,2],['',1069,1008,1131,1051,2]],
fix:[[840,702,947,714],[840,702,852,796],[840,773,905,796],[947,771,975,862],[1050,702,1066,820],[1066,702,1108,718],[1108,702,1124,764],[585,788,600,848],[641,788,657,858],[600,915,656,937]],
door:[[605,779,633,788],[587,866,600,904],[697,852,724,864],[798,855,830,864],[669,908,700,915],[772,908,803,915],[947,732,951,762],[1052,862,1086,866],[1046,835,1050,860],[982,868,990,905],[1061,1022,1069,1048]],
win:[[601,732,640,740],[763,688,808,702],[867,688,925,702],[999,688,1032,702],[1070,688,1104,702],...(k==='84B2'?[[1155,780,1168,814]]:k==='84B1'?[[1124,778,1138,812]]:[]),[836,1044,960,1057],[624,1044,681,1057],[728,1044,785,1057],[1000,1051,1060,1057],[1078,1051,1117,1057],[1001,995,1060,1008]]});
const PLAN={'84A':PA,'84B1':PB('84B1'),'84B2':PB('84B2'),'84C':PB('84C')};
const INFO={'84A':['84.7671','109.9306','173'],'84B1':['84.4602','109.8309','49'],'84B2':['84.4602','109.8309','9'],'84C':['84.2492','109.7284','33']};
const FL=['','#E9DCC6','#D5DBDD','#DDD8CE'],inR=(x,y,r)=>x>r[0]&&x<r[2]&&y>r[1]&&y<r[3];
const bb=P=>[Math.min(...P.out.map(o=>o[0])),Math.min(...P.out.map(o=>o[1])),Math.max(...P.out.map(o=>o[2])),Math.max(...P.out.map(o=>o[3]))];
function svg(k){const P=PLAN[k],b=bb(P),R=(r,c,x)=>'<rect x="'+r[0]+'" y="'+r[1]+'" width="'+(r[2]-r[0])+'" height="'+(r[3]-r[1])+'" fill="'+c+'"'+(x||'')+'/>';
 let o='<svg viewBox="'+[b[0]-14,b[1]-12,b[2]-b[0]+28,b[3]-b[1]+24].join(' ')+'" role="img" aria-label="'+k+' 평면도"><g>';
 P.out.forEach(r=>o+=R(r,'#4A4033'));P.rooms.forEach(r=>o+=R(r.slice(1,5),FL[r[5]||1]));P.fix.forEach(r=>o+=R(r,'#FFFDF8',' stroke="#CFC4AE"'));P.door.forEach(r=>o+=R(r,'#F3E7D0'));P.win.forEach(r=>o+=R(r,'#A9CFE0',' stroke="#5E8DA3"'));
 P.rooms.forEach(r=>{if(r[0]){const w=r[3]-r[1],s=Math.min(15,w/r[0].length*1.02,(r[4]-r[2])*.4);o+='<text x="'+(r[1]+r[3])/2+'" y="'+((r[2]+r[4])/2+s*.36)+'" font-size="'+s.toFixed(1)+'">'+r[0]+'</text>'}});return o+'</g></svg>'}
/* 벽 상자: 좌표를 압축한 격자에서 방·문·창이 아닌 칸만 가로로 이어 붙임 */
function walls(P){const X=new Set,Y=new Set;[...P.out,...P.rooms.map(r=>r.slice(1,5)),...P.door,...P.win].forEach(r=>{X.add(r[0]);X.add(r[2]);Y.add(r[1]);Y.add(r[3])});
 const xs=[...X].sort((a,b)=>a-b),ys=[...Y].sort((a,b)=>a-b),B=[],op=[...P.rooms.map(r=>r.slice(1,5)),...P.door,...P.win];
 for(let j=0;j<ys.length-1;j++){let s=null;for(let i=0;i<xs.length;i++){let w=false;if(i<xs.length-1){const x=(xs[i]+xs[i+1])/2,y=(ys[j]+ys[j+1])/2;w=P.out.some(r=>inR(x,y,r))&&!op.some(r=>inR(x,y,r))}
  if(w&&s==null)s=xs[i];if(!w&&s!=null){B.push([s,ys[j],xs[i],ys[j+1]]);s=null}}}return B}
const css='.r3{border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--card)}.r3 .bar{display:flex;flex-wrap:wrap;gap:6px;padding:10px}.r3 .bar button,.r3 .ct button{font:inherit;font-size:13px;border:1.5px solid var(--tan);background:#FFFDF8;color:var(--tand);border-radius:999px;padding:4px 11px;cursor:pointer}.r3 .bar button[aria-pressed=true]{background:var(--tand);border-color:var(--tand);color:#fff;font-weight:700}'
+'.r3 .vw{position:relative;height:400px;background:linear-gradient(#DCEAF1,#F6F2E6);overflow:hidden;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}.r3 .vw canvas{display:block}.r3 .lb3{position:absolute;left:0;top:0;transform:translate(-50%,-50%);font-size:12px;font-weight:700;color:#3E341F;background:#fffffde0;border-radius:999px;padding:1px 8px;white-space:nowrap;pointer-events:none}.r3 .lb3.s{font-weight:500;font-size:11px;color:#5d5444;background:#ffffffa8}.r3 .lb3.rm{background:none;font-size:11.5px;text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 3px #fff}'
+'.r3 .cp{position:absolute;left:10px;top:10px;width:46px;height:46px;border-radius:50%;background:#fffffde0;border:1px solid var(--tan);z-index:2;pointer-events:none;text-align:center;font-size:12px;font-weight:700;color:#B4442E;line-height:17px}.r3 .cp i{position:absolute;left:19px;top:18px;border:4px solid transparent;border-top:0;border-bottom:17px solid #B4442E}'
+'.r3 .ct{position:absolute;right:8px;top:8px;display:grid;gap:6px;z-index:2}.r3 .ct button{width:38px;height:38px;padding:0;font-size:18px;line-height:1}.r3 .pl{display:grid;place-items:center;height:400px;padding:8px;background:#FFFDF8}.r3 .pl svg{width:100%;height:100%}.r3 .pl text{fill:#3E341F;paint-order:stroke;stroke:#ffffffd9;stroke-width:4px;stroke-linejoin:round;text-anchor:middle;font-weight:700}'
+'.r3 .in{padding:10px 12px;font-size:13.5px;min-height:62px;border-top:1px solid var(--line)}.r3 .in b{color:var(--tand)}.r3 .in i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:5px;vertical-align:-1px}.r3.big{position:fixed;inset:0;z-index:99999;border:0;border-radius:0;display:flex;flex-direction:column}.r3.big .vw,.r3.big .pl{flex:1;height:auto;min-height:0}.r3 button:focus-visible{outline:2px solid var(--tand);outline-offset:2px}.r3 [hidden]{display:none!important}@media(max-width:600px){.r3 .vw,.r3 .pl{height:330px}.r3 .ct{grid-auto-flow:column}.r3 .ct button{width:34px;height:34px}.r3 .bar button{padding:4px 9px;font-size:12.5px}.r3 .lb3.rm{font-size:10px}}';
let live=null;
function loadT(){return window.THREE?Promise.resolve():loadT.p||(loadT.p=new Promise((ok,no)=>{const s=document.createElement('script');s.src='lib/three.min.js';s.onload=ok;s.onerror=()=>{loadT.p=null;no()};document.head.appendChild(s)}))}
window.raon3d=function(host){
 if(!document.getElementById('r3css')){const s=document.createElement('style');s.id='r3css';s.textContent=css;document.head.appendChild(s)}
 if(live)live();
 let u3=null;const st={v:'단지',flat:true,hl:null,sel:null};
 host.innerHTML='<div class="r3"><div class="bar" role="group" aria-label="보기 선택"></div><div class="bar b2" style="padding-top:0"></div><div class="vw"><div class="cp" aria-hidden="true"><span>북</span><i></i></div><div class="ct"><button type="button" data-z="1" aria-label="확대">＋</button><button type="button" data-z="-1" aria-label="축소">－</button><button type="button" data-z="0" aria-label="처음 위치로">↺</button><button type="button" data-z="f" aria-label="크게 보기">⛶</button></div></div><div class="pl" hidden></div><div class="in" aria-live="polite"></div></div>';
 const q=s=>host.querySelector(s),box=q('.r3'),vw=q('.vw'),pl=q('.pl'),info=q('.in');
 const btn=(t,on,f)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-pressed',on);b.onclick=f;return b};
 let T,ren,cam,scene,root,labels=[],cells=[],raf=0,dead=false,ro;
 const orb={th:0,ph:1,r:200,tx:0,ty:0,tz:0,min:60,max:500},home={};
 function ui(){const b=q('.bar');b.replaceChildren(btn('단지 3D',st.v==='단지',()=>go('단지')),...Object.keys(PLAN).map(k=>btn(k,st.v===k,()=>go(k))));
  const c=q('.b2');c.replaceChildren(...(st.v==='단지'?[btn('전체',!st.hl&&!st.gate,()=>{st.hl=null;if(st.gate){st.gate=false;if(T)fit()}paint()}),...Object.keys(COL).map(k=>{const x=btn(k+'만',st.hl===k,()=>{st.hl=st.hl===k?null:k;if(st.gate==='com'){st.gate=false;if(T)fit()}paint()});return x}),...[['gate','정문·주차장'],['com','커뮤니티'],['hill','뒷산'],['sch','도솔초'],['east','린풀하우스']].map(v=>btn(v[1],st.gate===v[0],()=>{st.gate=st.gate===v[0]?false:v[0];if(T){fit();const m=vw.clientWidth<600;if(st.gate==='gate')Object.assign(orb,{th:1.98,ph:1.33,r:m?80:70,tx:wx(930),ty:6,tz:wz(752)});if(st.gate==='com')Object.assign(orb,{th:0,ph:.6,r:m?235:172,tx:-14,ty:5,tz:2});if(st.gate==='sch')Object.assign(orb,{th:-.02,ph:1.3,r:m?150:112,tx:130,ty:9,tz:-42});if(st.gate==='east')Object.assign(orb,{th:-.42,ph:1.12,r:m?520:400,tx:150,ty:36,tz:-8});if(st.gate==='hill')Object.assign(orb,{th:.62,ph:1.42,r:m?400:270,tx:m?-50:-42,ty:34,tz:8})}ui();say();draw()}))]:[btn('평면도',true,()=>{}),btn('방 안 3D로 보기 ↓',false,()=>{const h=document.getElementById('u3d');if(u3)u3.pick(st.v);if(h)h.scrollIntoView({behavior:'smooth',block:'start'})})]))}
 function say(){const s=st.sel;
  if(st.v!=='단지'){const i=INFO[st.v];info.innerHTML='<b>'+st.v+'</b> · '+i[2]+'세대 · 전용 '+i[0]+'㎡ · 공급 '+i[1]+'㎡<br>방 3개 + 알파룸, 욕실 2개, 드레스룸 (발코니 확장형)';return}
  if(s){const p=price(s.d,s.h,s.t,s.f);info.innerHTML='<i style="background:'+COL[s.t]+'"></i><b>'+s.d+'동 '+s.f+String(s.h).padStart(2,'0')+'호</b> · '+s.t+'<br>분양가 '+won(p)+' · 계약금 5% '+Math.floor(p*.05).toLocaleString()+'만 (확장비 별도)';return}
  if(st.gate==='com'){info.innerHTML='<b>커뮤니티 시설</b> · 피트니스, 실내골프연습장, 입주민라운지, 독서실, 어린이놀이터<br>위치는 안내 책자 배치도의 표시를 따랐고, 시설이 보이도록 각 동은 맨 아래층만 남겼습니다. 모양과 높이는 대략입니다.';return}if(st.gate==='sch'){info.innerHTML='<b>대전도솔초등학교</b> · 단지 정문 앞 도로(원도안로) 바로 건너편에 있습니다.<br>건물 색과 모양은 거리뷰 사진을 참고해 간단히 그렸습니다.';return}if(st.gate==='east'){info.innerHTML='<b>도안18단지 린풀하우스</b> · 12개 동 1,691세대, 2014년 10월 준공, 최고 34층.<br>동별 실제 층수(29~34층)대로 그렸습니다. 한 층 높이는 라온과 같이 약 2.95m로 잡았습니다.';return}if(st.gate==='hill'){info.innerHTML='<b>뒷산(운등봉)</b> · 해발 114m이고, 정문 앞 도로(해발 약 60m)보다 50m 남짓 높습니다.<br>아파트로 치면 대략 16~18층 높이입니다. 산은 단지 서쪽과 남쪽, 건양대병원 방향으로 이어집니다.';return}if(st.gate){info.innerHTML='<b>정문·주차장</b> · 정면의 뚫린 곳이 지하주차장 입구이고, 그 앞 원형 구간에서 돌아 나올 수 있습니다.<br>105동은 주차장 입구가 따로 있고, 상가 앞에 어린이 통학차량 승하차 구역이 있습니다.';return}info.innerHTML=st.hl?'<i style="background:'+COL[st.hl]+'"></i><b>'+st.hl+'</b> '+INFO[st.hl][2]+'세대만 진하게 표시했습니다.<br>세대를 누르면 호수와 분양가가 나옵니다.':'<b>세대를 누르면</b> 호수, 타입, 분양가가 나옵니다.<br>좌우로 밀면 돌아가고, ＋－로 확대합니다.'}
 function go(k){if(k!=='단지'&&u3)u3.pick(k);st.v=k;st.gate=false;st.sel=null;st.hl=null;build();show()}
 function show(){const f=st.v!=='단지'&&st.flat;pl.hidden=!f;vw.hidden=f;if(f)pl.innerHTML=svg(st.v);ui();say();size()}
 function paint(){ui();say();if(!T||st.v!=='단지')return;const c=new T.Color;cells.forEach(m=>{m.userData.u.forEach((u,i)=>{c.set(COL[u.t]);if(st.hl&&u.t!==st.hl)c.lerp(new T.Color('#EDEBE4'),.86);if(st.sel&&st.sel.k===u.k)c.set('#FFE94A');m.setColorAt(i,c)});m.instanceColor.needsUpdate=true});draw()}
 const draw=()=>{if(!raf&&!dead)raf=requestAnimationFrame(()=>{raf=0;render()})};
 function render(){if(dead||!ren||vw.hidden)return;if(!host.isConnected){kill();return}
  const s=Math.sin(orb.ph);cam.position.set(orb.tx+orb.r*s*Math.sin(orb.th),orb.ty+orb.r*Math.cos(orb.ph),orb.tz+orb.r*s*Math.cos(orb.th));cam.lookAt(orb.tx,orb.ty,orb.tz);const cm=st.gate==='com';if(TW&&LW.visible!==cm){TW.visible=!cm;LW.visible=cm;ren.shadowMap.needsUpdate=true}const cp=q('.cp');cp.hidden=st.v!=='단지';cp.style.transform='rotate('+orb.th+'rad)';ren.render(scene,cam);
  const W=vw.clientWidth,H=vw.clientHeight,v=new T.Vector3;labels.forEach(l=>{v.copy(l.p).project(cam);const x=(v.x+1)/2*W,y=(1-v.y)/2*H;l.e.style.transform='translate(-50%,-50%) translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';l.e.hidden=v.z>1||(l.dt&&orb.r>130)||(l.ln&&st.gate!=='east')||(l.cm&&st.gate!=='com'&&(st.gate||orb.r>130))||(l.tw&&st.gate==='com')||(l.lo&&st.gate!=='com')||x<8||y<8||x>W-8||y>H-8})}
 function size(){if(!host.isConnected){kill();return}if(!ren||vw.hidden)return;const w=vw.clientWidth,h=vw.clientHeight;if(!w||!h)return;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();draw()}
 function label(t,x,y,z,c){const e=document.createElement('div');e.className='lb3 '+(c||'');e.textContent=t;vw.appendChild(e);labels.push({e,cm:c==='c',tw:c==='t',lo:c==='s k',ln:/ l$/.test(c||''),dt:/ d$/.test(c||''),p:new T.Vector3(x,y,z)})}
 const wx=x=>(x-CX)*M,wz=y=>(y-CY)*M;
 function clear(){labels.forEach(l=>l.e.remove());labels=[];cells=[];if(root){scene.remove(root);root.traverse(o=>{if(o.geometry)o.geometry.dispose()})}root=new T.Group;G=TW=LW=null;scene.add(root)}
 const mat=(c,o)=>new T.MeshLambertMaterial(Object.assign({color:c},o||{}));
 let G=null,TW=null,LW=null;function slab(P,y,h,m){const s=new T.Shape(P.map(p=>new T.Vector2(wx(p[0]),-wz(p[1])))),g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);const o=new T.Mesh(g,m);o.position.y=y;o.receiveShadow=true;(G||root).add(o);return o}
 function bx(x,z,w,d,y,h,a,m,cs){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y+h/2,z);o.rotation.y=a;o.castShadow=cs!==false;o.receiveShadow=true;(G||root).add(o);return o}
 let face=null;
 function facade(){if(face)return face;const mk=f=>{const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,64);f(g);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return new T.MeshLambertMaterial({map:t})};
  const w=(g,x,a)=>{g.fillStyle='#5b6f7d';g.fillRect(x,16,a,34);g.fillStyle='#8fa7b5';g.fillRect(x+2,18,a/2-3,30)};
  const long=mk(g=>{w(g,14,46);w(g,76,78);w(g,170,30);w(g,212,30)}),side=mk(g=>w(g,108,40)),top=new T.MeshLambertMaterial({color:'#fff'});return face=[side,side,top,top,long,long]}
 function site(){
  {const NR=90,NS=220,OX=(1270-CX)*M,OZ=(730-CY)*M,ray=(a,cx,cz,R)=>{const b=Math.cos(a)*(cx-OX)+Math.sin(a)*(cz-OZ),d=(cx-OX)**2+(cz-OZ)**2-R*R;return b+Math.sqrt(Math.max(0,b*b-d))},V=[],I=[],C=[],W=[],J=[];for(let i=0;i<=NR;i++)for(let k=0;k<NS;k++){const a=k/NS*Math.PI*2,q=i/NR*Math.max(ray(a,0,0,170),ray(a,(1823-CX)*M,(772-CY)*M,225)),x=OX+q*Math.cos(a),z=OZ+q*Math.sin(a),h=ground(CX+x/M,CY+z/M);V.push(x,h,z);const px=CX+x/M,py=CY+z/M,w=px>1010&&py<900?0:Math.max(0,Math.min(1,(h-.6)/2.5));C.push(.33-.24*w,.46-.28*w,.21-.14*w);if(i<NR){const n=(k+1)%NS,A=i*NS+k,B=i*NS+n;I.push(A,B,A+NS,B,B+NS,A+NS)}else{const n=(k+1)%NS;W.push(x,h,z,x,-4,z);J.push(k*2,n*2,k*2+1,n*2,n*2+1,k*2+1)}}
   const mk=(v,i,m,cl)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(v,3));if(cl)g.setAttribute('color',new T.Float32BufferAttribute(cl,3));g.setIndex(i);g.computeVertexNormals();const o=new T.Mesh(g,m);o.receiveShadow=true;root.add(o);return o};mk(V,I,mat('#fff',{side:T.DoubleSide,vertexColors:true}),C).castShadow=true;mk(W,J,mat('#B59F7C',{side:T.DoubleSide}))}
  const road=mat('#8D8F92');
  slab(RE,-.55,.25,road);slab(RN,-.55,.25,road);slab(GR,-.5,.3,mat('#8FAE72'));slab(LOT,-.5,.45,mat('#CFC8B8'));
  /* 정문 도로, 회전 구간, 주차장 입구 */
  const dark=mat('#3B3D42'),wh=mat('#F4F1EA'),yel=mat('#F2C230'),wall=[mat('#D9D2BF'),mat('#E3DED2')];
  slab([[846,708],[873,690],[905,692],[1075,645],[1092,702],[925,752],[931,781],[940,808],[919,819],[902,796],[865,777]],-.3,.32,mat('#75686A'));
  const disc=(R,y,m)=>{const o=new T.Mesh(new T.CylinderGeometry(R,R,.14,48),m);o.position.set(wx(901),y,wz(735));o.receiveShadow=true;root.add(o)};disc(6.7,.06,mat('#C9CBD0'));disc(4.3,.12,mat('#6B6D73'));disc(3,.3,mat('#DCCFA9'));
  const seg=(x1,y1,x2,y2,d,y,h,m)=>bx(wx((x1+x2)/2),wz((y1+y2)/2),Math.hypot(x2-x1,y2-y1)*M,d,y,h,-Math.atan2(y2-y1,x2-x1),m);
  const dk=slab(DLOW,0,DK-1,wall);dk.castShadow=true;const dt=slab(DTOP,DK-1,1,wall);dt.castShadow=true;
  seg(847,709,866,776,.3,0,DK-1,dark);seg(919,818,939,808,.3,0,DK-1,dark);
  seg(873.5,691,902,795,.9,DK-1.5,2.1,wh);[[882,723],[889,749]].forEach(c=>bx(wx(c[0]),wz(c[1]),.7,.7,0,DK-1,-.26,wh));seg(904,794.5,929,782,.6,DK-1.5,1.9,wh);
  [0,1,2,3,4].forEach(i=>{const t=i/5,x=940+t*104,y=778.6-t*29;seg(x,y,x+16,y-4.5,.3,.3,3.1,mat(i%2?'#F0C98A':'#5D7583'))});seg(1049,757,1055,777,.3,.3,3.1,mat('#5D7583'));seg(1057,785,1063,806,.3,.3,3.1,mat('#F0C98A'));
  slab([[948,751],[978,742],[981,752],[951,761]],0,.12,yel);
  const bus=[[965,750.5]];bus.forEach(c=>{bx(wx(c[0]),wz(c[1]),6.6,2.3,.5,2.3,.296,yel);bx(wx(c[0]),wz(c[1]),5.9,2.36,1.6,.75,.296,mat('#40505C'));bx(wx(c[0]),wz(c[1]),5.6,2.1,.1,.5,.296,dark)});
  for(let i=0;i<8;i++){const y=650+i*7.4,x=1045+i*2;seg(x-6,y+1.8,x+6,y-1.8,.9,-.02,.09,mat(i%2?'#F4F1EA':'#F2C230'))}
  /* 도안중로, 도안동로, 도솔초, 린풀하우스 */
  slab([[895,208],[1850,-117],[1870,-55],[925,268]],-.56,.25,road);slab([[2215,55],[2300,45],[2640,1100],[2560,1110]],-.56,.25,road);
  slab(LL,-.6,.4,mat('#BFCBA0'));slab(SCH.lot,-.6,.45,mat('#DCD3BC'));slab(SCH.pitch,-.3,.2,mat('#6FAE84'));slab(SCH.park,-.3,.18,mat('#9A9A9C'));
  const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t};
  if(!site.t){site.t=cv(128,64,g=>{g.fillStyle='#FBFBFA';g.fillRect(0,0,128,64);g.fillStyle='#8FA9BE';g.fillRect(10,16,66,34);g.fillRect(92,20,24,26);g.fillStyle='#BFD2DF';g.fillRect(12,18,30,30);g.fillStyle='#D3D7DA';g.fillRect(0,58,128,6)});site.t.repeat.set(1/7.5,1/FH)}
  const lt=[mat('#C9CDD1'),new T.MeshLambertMaterial({map:site.t})];LIN.forEach((P,n)=>{const h=LF[n][1]*FH;slab(P,-.2,h,lt).castShadow=true;const c=P.reduce((a,b)=>[a[0]+b[0]/P.length,a[1]+b[1]/P.length],[0,0]);slab(P.map(q=>[c[0]+(q[0]-c[0])*.9,c[1]+(q[1]-c[1])*.9]),h-.2,2.2,mat('#7E93A8')).castShadow=true;label(LF[n][0]+'동 '+LF[n][1]+'층',wx(c[0]),h+8,wz(c[1]),'s l')});
  const SH=18,cream=mat('#F3EBDC'),org=mat('#D9834F'),brk=mat('#A5825F'),win=mat('#7D93A0'),grn=mat('#3E9B57'),blu=mat('#4C74C4'),ylw=mat('#EBC63C'),red=mat('#8E4636');
  const big=(P,k)=>{const c=P.reduce((a,b)=>[a[0]+b[0]/P.length,a[1]+b[1]/P.length],[0,0]);return P.map(q=>{const d=Math.hypot(q[0]-c[0],q[1]-c[1]);return[q[0]+(q[0]-c[0])/d*k,q[1]+(q[1]-c[1])/d*k]})};
  slab(SCH.main,-.2,SH,cream).castShadow=true;slab(big(SCH.main,3.4),SH-1.7,2.2,org).castShadow=true;SCH.sub.forEach((P,i)=>{slab(P,-.2,i?14.5:11,cream).castShadow=true;slab(big(P,2),i?14.3:10.8,.8,org).castShadow=true});
  const at=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],FR=SCH.front,on=(a,b,t,w,d,y,h,m)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1])*M,p=at(a,b,t-w/2/L),q=at(a,b,t+w/2/L);seg(p[0],p[1],q[0],q[1],d,y,h,m)};
  [[FR[0],FR[1],[[.13,red],[.35,ylw],[.57,grn],[.79,blu],[.98,org]]],[FR[2],FR[3],[[.03,org],[.24,blu],[.46,grn],[.68,ylw],[.9,red]]]].forEach(f=>{const n=f[2];for(let i=0;i<4;i++)for(let k=0;k<5;k++){const t=(n[i][0]+n[i+1][0])/2,L=Math.hypot(f[1][0]-f[0][0],f[1][1]-f[0][1])*M;on(f[0],f[1],t,(n[i+1][0]-n[i][0])*L-1.9,.5,.9+k*3.25,1.7,win)}n.forEach(c=>on(f[0],f[1],c[0],1,1.3,-.2,SH-1.4,c[1]))});
  on(FR[1],FR[2],.5,7,.9,-.2,SH-2,grn);on(FR[1],FR[2],.5,10.5,3,SH-1,1,brk);
  const W0=SCH.main[0],W1=SCH.main[10];seg(W0[0],W0[1],W1[0],W1[1],.7,-.2,SH-1.6,brk);on(FR[0],FR[1],.05,3,.9,3,SH-5,mat('#6E9FB8'));
  for(let i=0;i<9;i++){const p=at(SCH.park[0],SCH.park[3],.08+i*.105),d=[SCH.park[1][0]-SCH.park[0][0],SCH.park[1][1]-SCH.park[0][1]];[.2,.72].forEach((k,j)=>{if((i*7+j*3)%5===0)return;const x=wx(p[0]+d[0]*k),z=wz(p[1]+d[1]*k),m=mat(['#F1F1F0','#3D4046','#B8BCC0','#8A2F2A'][(i+j*2)%4]);bx(x,z,4.2,1.8,-.1,.8,.32,m);bx(x,z,2.3,1.6,.7,.55,.32,dark)})}
  G=new T.Group;G.position.y=DK;root.add(G);
  let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,tr=[];
  /* 단지 안: 안내 책자 배치도(확대본) 좌표를 U()로 옮김 */
  const U=a=>a.map(p=>[.4244*p[0]+421.9,.4239*p[1]+340.9]),V3=(a,cl)=>new T.CatmullRomCurve3(U(a).map(p=>new T.Vector3(wx(p[0]),0,wz(p[1]))),!!cl,'centripetal');
  const rib=(a,w,y,m,sk)=>{const c=V3(a),n=a.length*14,P=c.getPoints(n),v=[],ix=[],K=sk?4:2;P.forEach((q,i)=>{const e=P[Math.min(n,i+1)],f=P[Math.max(0,i-1)],dx=e.x-f.x,dz=e.z-f.z,l=Math.hypot(dx,dz)||1,Y=typeof y==='function'?y(i/n*(a.length-1)):y,nx=-dz/l*w/2,nz=dx/l*w/2;if(sk)v.push(q.x+nx,-sk,q.z+nz);v.push(q.x+nx,Y,q.z+nz,q.x-nx,Y,q.z-nz);if(sk)v.push(q.x-nx,-sk,q.z-nz);if(i<n)for(let k=0;k<K-1;k++){const A=i*K+k;ix.push(A,A+1,A+K,A+1,A+K+1,A+K)}});const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);const G2=sk?g.toNonIndexed():g;G2.computeVertexNormals();m.side=T.DoubleSide;const o=new T.Mesh(G2,m);o.receiveShadow=true;G.add(o)};
  const blob=(a,y,h,m)=>{const c=V3(a,true).getPoints(a.length*7).map(q=>[q.x/M+CX,q.z/M+CY]);c.pop();return slab(c,y,h,m)};
  const lawn=mat('#A9C184'),pave=mat('#E4D8C2'),lane=mat('#B9BDC9');
  slab([[356,553],[549,469],[719,419],[724,440],[751,445],[800,489],[812,513],[833,596],[846,639],[865,686],[869,691],[893,790],[884,847],[523,886],[513,731],[424,706],[390,583]],0,.05,lawn);
  slab(U([[455,360],[325,490],[365,520],[430,505],[600,655],[690,650],[655,590],[480,435]]),.05,.05,pave);
  rib([[650,640],[720,625],[790,560],[850,522],[920,545],[965,640],[995,760],[1030,890]],7.5,.13,pave);rib([[1030,890],[930,925],[830,975],[720,950]],6,.14,pave);slab(U([[985,850],[1060,850],[1130,1100],[1130,1190],[1075,1190],[1062,1010]]),.05,.07,pave);
  rib([[405,515],[430,590],[500,640],[610,690],[650,760]],1.8,.15,pave);rib([[640,1050],[700,1110],[750,1190]],10,.12,pave);rib([[560,1000],[610,1020],[640,1090]],9,.11,pave);
  /* 단지 순환로: 정문 옆 도로 높이에서 시작해 옹벽을 따라 오르고, 103동 뒤에서 단지 높이에 닿음 */
  const LN=[[1084,868],[1072,810],[1040,690],[1010,590],[960,390],[925,325],[865,255],[800,205],[740,192],[690,205],[640,232],[555,270],[470,300],[395,360],[335,425],[288,500],[312,590],[420,700],[520,785],[620,870],[700,965],[706,1040],[655,1115],[560,1195],[470,1215],[390,1200],[290,1115],[255,1040],[238,900],[195,810],[130,755],[70,705],[5,650]],
   ld=[0];LN.forEach((q,i)=>{if(i)ld.push(ld[i-1]+Math.hypot(q[0]-LN[i-1][0],q[1]-LN[i-1][1]))});const LY=t=>{const i=Math.min(LN.length-2,Math.floor(t)),d=ld[i]+(ld[i+1]-ld[i])*(t-i);let k=Math.min(1,d/ld[8]);k=k*k*(3-2*k)*.35+k*.65;return -DK+.14+k*(DK+.05)};
  rib(LN.slice(0,10),11,t=>Math.min(-.06,LY(t)-.12),mat('#9DB87A'),DK+.6);
  rib(LN,6.2,t=>LY(t)-.05,mat('#EFEBE1'));rib(LN,5,LY,lane);
  rib([[430,560],[480,640],[560,690],[590,770],[640,830]],3,.12,mat('#7FB6C4'));
  blob([[668,750],[740,733],[810,740],[868,695],[912,715],[922,790],[950,850],[935,885],[870,890],[805,915],[765,900],[735,850],[680,812]],.05,.14,mat('#6FA3CB'));
  [[[676,755],[735,745],[748,780],[710,808],[680,795]],[[800,745],[868,702],[905,725],[860,755],[815,770]],[[748,835],[800,790],[838,785],[800,850],[770,885]],[[835,830],[880,800],[890,840],[850,885],[828,880]]].forEach(q=>blob(q,.19,.03,mat('#EBCF5E')));
  const uc=(x,y)=>{const q=U([[x,y]])[0];return[wx(q[0]),wz(q[1])]},pole=(x,y,R,y0,h,m)=>{const q=uc(x,y),o=new T.Mesh(new T.CylinderGeometry(R,R,h,20),m);o.position.set(q[0],y0+h/2,q[1]);o.castShadow=o.receiveShadow=true;G.add(o)};
  pole(850,405,4.6,.05,.1,mat('#5FA08A'));[[605,732],[800,460]].forEach(q=>{pole(q[0],q[1],.18,0,2.8,wh);pole(q[0],q[1],2.2,2.8,.25,wh)});
  [[832,790,'#D2573F'],[808,762,'#3E8E7A'],[862,790,'#E08A3C']].forEach((q,i)=>{const c=uc(q[0],q[1]);bx(c[0],c[1],1.8,1.8,0,2.2+i*.5,.6,mat(q[2]))});
  const inner=[],near=(x,z,L,R)=>L.some(c=>Math.hypot(x-c.x,z-c.z)<R),lnP=V3(LN).getPoints(260),wk=[[[650,640],[720,625],[790,560],[850,522],[920,545],[965,640],[995,760],[1030,890],[930,925],[830,975],[720,950]],[[405,515],[430,590],[500,640],[610,690],[650,760]],[[640,1050],[700,1110],[750,1190]],[[560,1000],[610,1020],[640,1090]]].flatMap(a=>V3(a).getPoints(40)),no=[[[455,360],[325,490],[365,520],[430,505],[600,655],[690,650],[655,590],[480,435]],[[655,735],[870,685],[930,715],[965,860],[930,900],[800,930],[720,860]],[[832,540],[895,592],[803,705],[740,652]],[[250,650],[500,850],[434,925],[200,745]],[[985,850],[1130,850],[1130,1190],[1062,1190]]].map(U);
  for(let n=0;n<1500&&inner.length<85;n++){const x=360+rnd()*530,y=400+rnd()*490,X=wx(x),Z=wz(y);if(!inP(x,y,DTOP)||near(X,Z,lnP,4.4)||near(X,Z,wk,4.6)||no.some(P=>inP(x,y,P))||LINES.some(l=>{const dx=x-l[3],dy=y-l[4];return Math.abs(dx*l[5]+dy*l[6])<36&&Math.abs(-dx*l[6]+dy*l[5])<27})||CORES.some(k=>Math.hypot(x-k[1],y-k[2])<24)||near(X,Z,inner,3))continue;inner.push({x:X,z:Z})}
  /* 커뮤니티 시설. 피트니스·골프는 옥상 녹지 아래, 독서실은 101동 1층으로 보고 그림 */
  const glass=mat('#8FC0CF',{emissive:'#1d3a42'}),fac=(P,h,top)=>{const q=U(P);slab(q,0,h,[mat('#DCD6CA'),glass]).castShadow=true;slab(q,h,.55,top).castShadow=true};
  fac([[832,555],[876,592],[803,690],[757,652]],3.6,[mat('#50555C'),wh]);
  fac([[262,668],[384,772],[330,834],[216,738]],3.4,[mat('#7FA35C'),wh]);fac([[394,781],[484,854],[434,912],[343,840]],3.4,[mat('#8DB06A'),wh]);
  {const n=[LINES[0],LINES[1]].map(l=>[wx(l[3]),wz(l[4]),-Math.atan2(l[6],l[5])]);n.forEach(q=>bx(q[0],q[1],54.5*M*.9,33*M*.8,0,2.5,q[2],glass))}
  /* 숲: 실제 지형에서 정문 도로보다 높은 산자락에만 */
  const clr=(x,y)=>Math.min(dP(x,y,LOT),dP(x,y,RN),dP(x,y,RE),dP(x,y,GR),dP(x,y,EN)),GP=17.2;
  for(let j=0,y=20;y<1364;y+=GP*.87,j++)for(let i=0,x=66+(j%2)*GP/2;x<1414;x+=GP,i++){const X=x+(rnd()-.5)*9,Y=y+(rnd()-.5)*9,q=rnd(),v=rnd(),dx=wx(X),dz=wz(Y);if(Math.hypot(dx,dz)>167.5||X>1010&&Y<900||clr(X,Y)<13)continue;const h=ground(X,Y);if(h<1.2)continue;tr.push([dx,dz,.72+q*.5,h-DK,v])}
  for(let n=0,k=0;n<900&&k<260;n++){const x=1180+rnd()*1200,y=-40+rnd()*1640,v=rnd()*.79;if(!inP(x,y,LL)&&!(inP(x,y,SCH.lot)&&dP(x,y,SCH.pitch)>14&&dP(x,y,SCH.park)>12&&Math.min(...SCH.main.map((p,i)=>Math.hypot(p[0]-x,p[1]-y)))>40&&dP(x,y,SCH.main)>30&&SCH.sub.every(P=>dP(x,y,P)>16)))continue;if(LIN.some(P=>dP(x,y,P)<18)||Math.hypot(x-1823,y-772)>880)continue;k++;tr.push([wx(x),wz(y),.5+rnd()*.35,-.4-DK,v])}
  inner.forEach((t,i)=>tr.push([t.x,t.z,.4+((i*37)%10)*.022,0,((i*53)%79)/100]));
  const o=new T.Object3D,c=new T.Color,grow=(L,g,f)=>{const m=new T.InstancedMesh(g,mat('#fff'),L.length);L.forEach((t,i)=>{f(t);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c)});m.castShadow=m.receiveShadow=true;G.add(m)};
  grow(tr.filter(t=>t[4]<.8),new T.IcosahedronGeometry(3.3,1),t=>{o.rotation.set(0,t[4]*20,0);o.position.set(t[0],2.9*t[2]+t[3],t[1]);o.scale.set(t[2]*1.08,t[2]*(1+t[4]*.5),t[2]*1.08);c.setHSL(.25+t[4]*.08,.3+t[4]*.12,.22+((t[4]*997)%1)*.1)});
  grow(tr.filter(t=>t[4]>=.8),new T.ConeGeometry(2.7,9.5,8),t=>{o.rotation.set(0,t[4]*40,0);o.position.set(t[0],5.2*t[2]+t[3],t[1]);o.scale.setScalar(t[2]*1.05);c.setHSL(.37,.3,.17+((t[4]*997)%1)*.06)});
  TW=new T.Group;LW=new T.Group;LW.visible=false;G.add(TW,LW);const G0=G;
  const L=54.5*M,D=33*M,geo=new T.BoxGeometry(L-.12,FH-.38,D),sl=new T.BoxGeometry(L+.35,.38,D+.7),us=[];
  LINES.forEach(l=>{const a=-Math.atan2(l[6],l[5]);for(let f=l[7];f<=l[8];f++)us.push({d:l[0],h:l[1],f,t:typeOf(l,f),k:l[0]+'-'+l[1]+'-'+f,x:wx(l[3]),z:wz(l[4]),a});
   if(l[7]>1){const h=(l[7]-1)*FH;[-.42,0,.42].forEach(p=>[-.36,.36].forEach(r=>{const X=p*L,Z=r*D;bx(wx(l[3])+X*Math.cos(a)+Z*Math.sin(a),wz(l[4])-X*Math.sin(a)+Z*Math.cos(a),.8,.8,0,h,a,mat('#BFB9AC'))}))}
   G=TW;bx(wx(l[3]),wz(l[4]),L*.96,D*.94,l[8]*FH,1.1,a,mat('#8A857A'));G=LW;const y0=(l[7]-1)*FH;bx(wx(l[3]),wz(l[4]),L-.12,D,y0,2.6,a,mat(COL[l[2]==='84B'?'84B1':l[2]]));bx(wx(l[3]),wz(l[4]),L+.3,D+.5,y0+2.6,.3,a,wh);G=G0});
  const m=new T.InstancedMesh(geo,facade(),us.length),n=new T.InstancedMesh(sl,mat('#F7F4EC'),us.length);us.forEach((u,i)=>{o.scale.set(1,1,1);o.rotation.set(0,u.a,0);o.position.set(u.x,(u.f-1)*FH+(FH+.38)/2,u.z);o.updateMatrix();m.setMatrixAt(i,o.matrix);o.position.y=(u.f-1)*FH+.19;o.updateMatrix();n.setMatrixAt(i,o.matrix)});
  m.userData.u=us;m.castShadow=n.castShadow=m.receiveShadow=true;TW.add(m,n);cells=[m];
  CORES.forEach(k=>{G=LW;bx(wx(k[1]),wz(k[2]),k[5]*M,k[6]*M,0,5.5,-Math.atan2(k[4],k[3]),mat('#DAD5C9'));G=TW;bx(wx(k[1]),wz(k[2]),k[5]*M,k[6]*M,0,k[7]*FH+2.6,-Math.atan2(k[4],k[3]),mat('#DAD5C9'));G=G0});
  [[101,597,785,25],[102,470,582,20],[103,685,532,20],[104,800,800,24],[105,1010,850,15]].forEach(d=>label(d[0]+'동',wx(d[1]),d[3]*FH+9+DK,wz(d[2]),'t'));CORES.forEach(k=>label(k[0]+'동',wx(k[1]),DK+11,wz(k[2]),'s k'));
  label('운등봉 해발 114m',wx(PEAK[0]),64,wz(PEAK[1]));label('건양대병원 방향',wx(330),ground(330,1180)+13,wz(1180),'s');[['피트니스',300,752,6.5],['실내골프연습장',414,846,6.5],['입주민라운지',816,622,7],['독서실',352,1108,3.6],['어린이놀이터',800,820,4]].forEach(q=>{const c=uc(q[1],q[2]);label(q[0],c[0],q[3]+DK,c[1],'c')});label('도솔초등학교',wx(1250),25,wz(520));label('도안18단지 린풀하우스',wx(1823),34*FH+26,wz(772));label('공공시설용지',wx(935),1,wz(500),'s');label('주출입구',wx(1100),1,wz(676),'s');label('상가',wx(1012),7,wz(762),'s');label('지하주차장 입구',wx(880),9.5,wz(712),'s d');label('회전 구간',wx(901),.6,wz(728),'s d');label('105동 주차장 입구',wx(918),7,wz(790),'s d');label('어린이 승하차',wx(965),4.4,wz(750),'s d');
  Object.assign(home,{th:.5,ph:1.06,r:290,tx:0,ty:22,tz:2,min:38,max:420})}
 function plan(k){const P=PLAN[k],b=bb(P),s=.025,mx=(b[0]+b[2])/2,my=(b[1]+b[3])/2,X=x=>(x-mx)*s,Z=y=>(y-my)*s,add=(r,y,h,m,c)=>bx(X((r[0]+r[2])/2),Z((r[1]+r[3])/2),(r[2]-r[0])*s,(r[3]-r[1])*s,y,h,0,m,c);
  const fm=FL.map(c=>c&&mat(c)),wm=mat('#8C8272'),gl=mat('#9CCBE0',{transparent:true,opacity:.55}),fx=mat('#FFFDF8');
  P.out.forEach(r=>add(r,-.25,.2,mat('#B9B09E')));P.rooms.forEach((r,i)=>add(r.slice(1,5),-.05,.05+i*.0004,fm[r[5]||1],false));P.door.forEach(r=>add(r,-.05,.056,fm[1],false));P.fix.forEach(r=>add(r,0,.75,fx));walls(P).forEach(r=>add(r,-.05,1.45,wm));P.win.forEach(r=>{add(r,-.05,.5,wm);add(r,.45,.85,gl,false)});
  P.rooms.forEach(r=>{if(r[0])label(r[0],X((r[1]+r[3])/2),.3,Z((r[2]+r[4])/2),'rm')});
  Object.assign(home,{th:0,ph:.62,r:19.5,tx:0,ty:0,tz:.5,min:7,max:34})}
 function fit(){Object.assign(orb,home);const a=vw.clientWidth/vw.clientHeight;const n=st.v==='단지'?1.22:1.4;if(a<n)orb.r*=Math.min(2.1,n/a)}
 function build(){if(!T)return;clear();st.v==='단지'?site():plan(st.v);const big=st.v==='단지';cam.near=big?5:.5;cam.far=big?1500:120;
  const L=scene.userData.sun,k=big?1:.075;big?L.position.set(210,300,124):L.position.set(-95*k,150*k,85*k);const tx=big?125:0;L.position.x+=tx;L.target.position.set(tx,0,0);L.target.updateMatrixWorld();const c=L.shadow.camera,e=big?300:150;c.left=c.bottom=-e*k;c.right=c.top=e*k;c.near=big?1:10*k;c.far=big?620:420*k;c.updateProjectionMatrix();L.shadow.bias=big?-.0009:-.0006;L.shadow.normalBias=big?.3:.02;
  vw.hidden=false;fit();cam.updateProjectionMatrix();if(big)paint();ren.shadowMap.needsUpdate=true;draw()}
 function init(){if(dead||!host.isConnected)return;T=window.THREE;try{ren=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){vw.innerHTML='<p class="note" style="padding:14px">이 기기에서는 3D를 볼 수 없습니다. 타입을 누르면 평면도를 볼 수 있습니다.</p>';T=null;st.flat=true;return}
  ren.setPixelRatio(Math.min(2,devicePixelRatio||1));ren.outputEncoding=T.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.autoUpdate=false;ren.shadowMap.type=T.PCFSoftShadowMap;vw.prepend(ren.domElement);
  scene=new T.Scene;cam=new T.PerspectiveCamera(36,1,1,900);scene.add(new T.HemisphereLight('#ffffff','#a89c84',.5));const sun=new T.DirectionalLight('#fff1d6',.56);sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);scene.add(sun);scene.userData.sun=sun;const f2=new T.DirectionalLight('#eaf1ff',.22);f2.position.set(90,50,-80);scene.add(f2);
  ro=new ResizeObserver(size);ro.observe(vw);build();size();fit();draw()}
 function kill(){if(dead)return;dead=true;if(box.classList.contains('big'))document.body.style.overflow='';cancelAnimationFrame(raf);if(ro)ro.disconnect();removeEventListener('keydown',esc);if(ren){ren.dispose();ren.forceContextLoss()}ren=null;if(live===kill)live=null}
 live=kill;
 /* 조작 */
 const pt=new Map;let mv=0,pd=0;
 vw.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===1)mv=0;try{vw.setPointerCapture(e.pointerId)}catch(x){}pd=0});
 vw.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];pt.set(e.pointerId,[e.clientX,e.clientY]);
  if(pt.size===2){const a=[...pt.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pd)zoom(pd/d);pd=d;mv=99;return}
  mv+=Math.abs(dx)+Math.abs(dy);orb.th-=dx*.008;orb.ph=Math.max(.08,Math.min(1.46,orb.ph-dy*.006));draw()});
 const up=e=>{const had=pt.delete(e.pointerId);pd=0;if(had&&e.type==='pointerup'&&mv<7)tap(e)};vw.addEventListener('pointerup',up);vw.addEventListener('pointercancel',up);
 const touch=e=>{if(e.touches.length>1||box.classList.contains('big'))e.preventDefault()};vw.addEventListener('touchmove',touch,{passive:false});
 vw.addEventListener('wheel',e=>{if(!e.ctrlKey&&!box.classList.contains('big'))return;e.preventDefault();zoom(Math.exp(e.deltaY*.0015))},{passive:false});
 const zoom=k=>{orb.r=Math.max(orb.min,Math.min(orb.max*1.3,orb.r*k));draw()};
 function tap(e){if(st.v!=='단지'||!cells[0]||st.gate==='com')return;const r=vw.getBoundingClientRect(),rc=new T.Raycaster;rc.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);const h=rc.intersectObjects(root.children,true).find(x=>x.object.isInstancedMesh||x.object.castShadow);const u=h&&h.object===cells[0]?cells[0].userData.u[h.instanceId]:null;st.sel=u&&!(st.sel&&st.sel.k===u.k)?u:null;paint()}
 const full=v=>{box.classList.toggle('big',v);document.body.style.overflow=v?'hidden':'';const b=q('[data-z=f]');b.textContent=v?'✕':'⛶';b.setAttribute('aria-label',v?'닫기':'크게 보기');vw.style.touchAction=v?'none':'';setTimeout(()=>{size();fit();draw()},30)};
 const esc=e=>{if(e.key==='Escape'&&box.classList.contains('big'))full(false)};addEventListener('keydown',esc);
 q('.ct').onclick=e=>{const b=e.target.closest('button');if(!b)return;const z=b.dataset.z;z==='f'?full(!box.classList.contains('big')):z==='0'?(st.gate=false,fit(),ui(),say(),draw()):zoom(z==='1'?.8:1.25)};
 ui();say();
 const start=()=>loadT().then(init).catch(()=>{vw.insertAdjacentHTML('beforeend','<p class="note" style="padding:14px">3D를 불러오지 못했습니다. 새로고침해 주세요.</p>')});
 const io=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){io.disconnect();start()}},{rootMargin:'300px'});io.observe(vw);
 /* 방 안을 보는 입체 평면도(unit3d.js). 평면 자료 1칸 = 25mm */
 const gu=()=>{const h=document.getElementById('u3d');if(h&&h.isConnected&&window.unit3d)u3=unit3d(h,{k:'84A',types:Object.keys(PLAN).map(k=>({k,floors:[{q:unit3d.fromRects(PLAN[k],25)}],info:'전용 '+INFO[k][0]+'㎡ · 공급 '+INFO[k][1]+'㎡ · '+INFO[k][2]+'세대'}))})};if(document.getElementById('u3d')){if(window.unit3d)gu();else{const j=document.createElement('script');j.src='unit3d.js?v=20261225a';j.onload=gu;document.head.appendChild(j)}}};
window.raon3d._={ground,LF,LINES,typeOf,price,PLAN,svg,walls};
})();
