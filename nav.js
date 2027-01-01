/* 네스토리 공통 메뉴: 매물 종류 탭 + 오른쪽 위 세 줄 메뉴 (모든 화면이 같이 씀) */
(function(){
const page=document.currentScript.dataset.page;
const css=document.createElement('style');
css.textContent='header .slogan{margin:2px 0 4px;font-family:"Noto Serif KR",Georgia,Batang,serif;font-size:15.5px;line-height:1.45;color:#7A6845;word-break:keep-all}header .slogan+p{margin-top:0}@media(max-width:520px){header .slogan{font-size:14px}}.nm{display:flex;gap:8px;margin:4px 0 10px}.nm a{font-size:16px;font-weight:700;text-decoration:none;text-align:center;min-width:104px;padding:9px 20px;border:1.5px solid #DCC9A0;border-radius:999px;color:#7A6845}.nm a:hover{background:#F4F1E6}.nm a[aria-current]{background:#7A6845;border-color:#7A6845;color:#fff}'
+'.nm{flex-wrap:wrap}.nmw{position:relative;margin-left:auto;align-self:flex-start;flex:none}.nmb{width:46px;height:46px;border:1.5px solid #DCC9A0;border-radius:14px;background:#FFFFFD;color:#7A6845;cursor:pointer;display:grid;place-items:center;padding:0}.nmb:hover{background:#F4F1E6}'
+'.nmp{position:absolute;right:0;top:54px;z-index:60;width:210px;background:#FFFFFD;border:1.5px solid #DCC9A0;border-radius:16px;box-shadow:0 10px 28px #0003;padding:6px;overflow:hidden}.nmp[hidden]{display:none}.nmp a{display:block;padding:12px 14px;border-radius:10px;color:#4A4033;text-decoration:none;font-size:15px}.nmp a:hover{background:#F4F1E6}.nmp a[aria-current]{background:#F4F1E6;font-weight:700;color:#7A6845}'
+'.nmb:focus-visible,.nm a:focus-visible,.nmp a:focus-visible{outline:2px solid #7A6845;outline-offset:2px}.nmbar{display:flex;align-items:center;gap:8px}.nmbar .nm{margin:0}.nmbar .nmw{align-self:flex-start}@media(max-width:520px){.nm a{flex:1 1 30%;min-width:0;padding:8px 2px;white-space:nowrap;font-size:15px}.nmbar .nm{flex:1}}';
document.head.appendChild(css);
const tabs=document.createElement('nav');tabs.className='nm';tabs.setAttribute('aria-label','실거래 종류');
tabs.innerHTML='<a href="./" data-p="apt">아파트</a><a href="bunyang.html" data-p="bunyang">분양/입주권</a><a href="officetel.html" data-p="officetel">오피스텔</a><a href="villa.html" data-p="villa">연립/다세대</a><a href="dagagu.html" data-p="dagagu">단독/다가구</a><a href="sangga.html" data-p="sangga">상가</a>';
const w=document.createElement('div');w.className='nmw';
w.innerHTML='<button type="button" class="nmb" aria-label="메뉴 열기" aria-expanded="false" aria-controls="nmp"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M3 5.5h16M3 11h16M3 16.5h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button><nav class="nmp" id="nmp" aria-label="메뉴" hidden><a href="maemul.html" data-p="maemul">매물장</a><a href="jeopsu.html" target="_blank" rel="noopener">손님 접수·의뢰 ↗</a><a href="./#calc" data-p="calc">상담 계산기</a></nav>';
const b=w.querySelector('button'),p=w.querySelector('.nmp');
const open=v=>{p.hidden=!v;b.setAttribute('aria-expanded',v);b.setAttribute('aria-label',v?'메뉴 닫기':'메뉴 열기')};
b.onclick=()=>open(p.hidden);
document.addEventListener('click',e=>{if(!w.contains(e.target))open(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!p.hidden){open(false);b.focus()}});
const mark=k=>[tabs,p].forEach(n=>n.querySelectorAll('[data-p]').forEach(a=>a.dataset.p===k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')));
/* 아파트 화면과 상담 계산기는 한 페이지라서 새로 열지 않고 전환 */
[tabs,p].forEach(n=>n.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;open(false);
 if(window.nestoryView&&(a.dataset.p==='apt'||a.dataset.p==='calc')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();window.nestoryView(a.dataset.p==='calc'?1:0);scrollTo(0,0)}}));
window.nestoryMark=mark;mark(page);
const slot=document.querySelector('[data-nmbar]');
if(slot){slot.className='nmbar';slot.append(tabs,w)}
else{const hd=document.querySelector('header .hd');hd.appendChild(w);hd.insertAdjacentElement('afterend',tabs)}
})();
