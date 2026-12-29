(() => {
 const screen=matchMedia('(max-width:850px)');
 const links=document.querySelector('header nav #navlinks');
 if(!links)return;
 const nav=links.closest('nav'),toggle=nav.querySelector('button.mobile');
 if(!toggle)return;
 const original=toggle.textContent, originalLabel=toggle.getAttribute('aria-label');
 const ko=document.documentElement.lang.startsWith('ko');
 function sync(){
  const open=links.classList.contains('open');
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-controls',links.id);
  toggle.setAttribute('aria-label',open?(ko?'메뉴 닫기':'Close menu'):(originalLabel||(ko?'메뉴':'Menu')));
  toggle.textContent=open?'×':original;
 }
 function close(){
  if(!links.classList.contains('open'))return;
  links.classList.remove('open');sync();
 }
 // Keep the template's existing inline click handler as the only toggle.
 toggle.addEventListener('click',()=>{if(screen.matches)sync()});
 document.addEventListener('click',e=>{if(screen.matches&&!toggle.contains(e.target))close()});
 document.addEventListener('keydown',e=>{
  if(!screen.matches||!links.classList.contains('open'))return;
  if(e.key==='Escape'){close();toggle.focus()}
  if(e.key==='Tab'&&e.target===toggle&&!e.shiftKey){e.preventDefault();links.querySelector('a')?.focus()}
  if(e.key==='Tab'&&e.target===links.lastElementChild&&!e.shiftKey){e.preventDefault();close();toggle.focus()}
 });
 document.addEventListener('focusin',e=>{if(screen.matches&&!nav.contains(e.target))close()});
 screen.addEventListener('change',close);
 window.addEventListener('pageshow',close);
 if(screen.matches)sync();
})();

document.addEventListener('DOMContentLoaded',()=>{
 const topics=document.querySelector('.grid2 #side #topics');
 if(!topics || !document.querySelector('.pubheading'))return;
 const side=topics.parentElement, query=side.querySelector('input'), year=side.querySelector('select');
 const all=topics.querySelector('button[value=""]');
 if(!all || !all.onclick)return;
 const mobile=matchMedia('(max-width:850px)'),ko=document.documentElement.lang.startsWith('ko');
 const bar=document.createElement('div'), toggle=document.createElement('button'),reset=document.createElement('button');
 bar.className='pub-mobile'; toggle.type=reset.type='button';
 toggle.setAttribute('aria-controls','topics');
 reset.textContent=ko?'초기화':'Reset';
 bar.append(toggle,reset);
 const original=query.placeholder;
 let expanded=false;
 function sync(){
   if(!mobile.matches){
     bar.remove();topics.hidden=false;query.placeholder=original;expanded=false;return;
   }
   if(!bar.isConnected) topics.before(bar);
   query.placeholder=ko?'제목, 저자, 학술지':'Search';
   const active=topics.querySelector('button.active')||all;
   toggle.textContent=active.value?active.textContent:topics.querySelector('.tag').textContent;
   toggle.setAttribute('aria-expanded',String(expanded));
   topics.hidden=!expanded;
   reset.hidden=!(query.value||year.value||active.value);
 }
 toggle.onclick=()=>{expanded=!expanded;sync()};
 reset.onclick=()=>{query.value='';year.value='';all.click()};
 topics.addEventListener('click',e=>{
   if(!mobile.matches||!e.target.closest('button'))return;
   expanded=false;sync();toggle.focus({preventScroll:true});
 });
 topics.addEventListener('keydown',e=>{
   if(mobile.matches&&e.key==='Escape'){expanded=false;sync();toggle.focus()}
 });
 query.addEventListener('input',sync);year.addEventListener('change',sync);
 mobile.addEventListener('change',sync);window.addEventListener('pageshow',sync);
 sync();
});

// Writing: preserve the desktop markup when leaving the mobile layout.
document.addEventListener('DOMContentLoaded',()=>{
 const reader=document.querySelector('#reader'), choose=document.querySelector('#archive #choose');
 if(!reader||!choose)return;
 const mobile=matchMedia('(max-width:850px)');
 choose.setAttribute('aria-controls','topics');
 let restore=[];
 function syncWriting(){
   for(const undo of restore)undo();
   restore=[];
   function replaceText(node,value){
     const original=node.data;
     restore.push(()=>{node.data=original});
     node.data=value;
   }
   for(const link of reader.querySelectorAll('.next:not(.maprow)')){
     const note=link.querySelector('small');
     const tail=note?.previousSibling;
     if(tail?.nodeType===3 && / [→↗]$/.test(tail.data)){
       const subtitle=link.querySelector('.subtitle');
       if(subtitle && tail.data.trim().length===1){
         replaceText(subtitle.firstChild,subtitle.textContent+'\u00a0'+tail.data.trim());
         replaceText(tail,'');
       }else replaceText(tail,tail.data.replace(/ ([→↗])$/,'\u00a0$1'));
     }
     if(note?.firstChild?.nodeType===3)
       replaceText(note.firstChild,note.firstChild.data.replace(/, (\d{4})$/,',\u00a0$1'));
   }
 }
 new MutationObserver(syncWriting).observe(reader,{childList:true});
 mobile.addEventListener('change',syncWriting);
 syncWriting();
});

// Data & Maps. Use a separate dialog so the desktop viewer keeps its own state.
document.addEventListener('DOMContentLoaded',()=>{
 const root=document.querySelector('#dm'), plate=root?.querySelector('.plate');
 if(!plate || !root.querySelector('#enlarge'))return;
 const ko=document.documentElement.lang.startsWith('ko');
 const tr=(k,e)=>ko?k:e;
 const mobile=matchMedia('(max-width:850px)');
 let show;
 function open(e){
   e.preventDefault();e.stopImmediatePropagation();
   if(!show)show=createViewer();
   show();
 }
 for(const button of [plate,root.querySelector('#enlarge')])button.addEventListener('click',open,true);
 function createViewer(){
   // Keep these scoped styles active if rotation takes the open viewer past 850px.
   const css=document.createElement('style');
   css.textContent=`
   #dmView[open]{display:grid;grid-template-rows:auto minmax(0,1fr);position:fixed;inset:0;width:100%;max-width:none;height:100vh;height:100dvh;max-height:none;box-sizing:border-box;border:0;padding:0;margin:0;background:#fafaf7;color:#202322;overflow:hidden;overscroll-behavior:none}
   #dmView .toolsDM{display:flex;align-items:center;gap:2px;padding:calc(5px + env(safe-area-inset-top)) max(6px,env(safe-area-inset-right)) 5px max(6px,env(safe-area-inset-left));border-bottom:1px solid #cbd0ca}
   #dmView strong{flex:1;min-width:0;font:14px/1.4 Arial,sans-serif;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
   #dmView button{height:44px;min-width:44px;padding:0 5px;color:#065549;font-size:21px;touch-action:manipulation}
   #dmView button.fit{font-size:14px}
   #dmView button:focus-visible{outline:2px solid #065549;outline-offset:-3px}
   #dmView .stage{position:relative;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;margin:0 env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
   #dmView img{position:absolute;inset:0;max-width:none;max-height:none;transform-origin:0 0;pointer-events:none;margin:0}
   `;
   document.head.append(css);
   const v=document.createElement('dialog');
   v.id='dmView';v.setAttribute('aria-labelledby','dmViewTitle');
   v.innerHTML='<div class="toolsDM"><strong id="dmViewTitle"></strong><button>−</button><button>+</button><button class="fit"></button><button autofocus>×</button></div><div class="stage"><img draggable="false"></div>';
   document.body.append(v);
   const stage=v.querySelector('.stage'),img=v.querySelector('img');
   const [minus,plus,fit,close]=v.querySelectorAll('button');
   v.querySelector('strong').textContent=root.querySelector('.sheet h1').textContent;
   const labelClose=()=>close.textContent=mobile.matches?'×':tr('닫기 ×','Close ×');
   labelClose();mobile.addEventListener('change',labelClose);
   fit.textContent=tr('맞춤','Fit');
   for(const [b,label] of [[minus,tr('축소','Zoom out')],[plus,tr('확대','Zoom in')],[fit,tr('화면에 맞춤','Fit to screen')],[close,tr('닫기','Close')]])b.setAttribute('aria-label',label);
   let w=0,h=0,x=0,y=0,z=1,overflow;
   const points=new Map(),clamp=(a,b,c)=>Math.min(c,Math.max(b,a));
   function paint(){
     const dx=Math.max(0,(w*z-stage.clientWidth)/2),dy=Math.max(0,(h*z-stage.clientHeight)/2);
     x=clamp(x,-dx,dx);y=clamp(y,-dy,dy);
     img.style.transform='translate('+((stage.clientWidth-w*z)/2+x)+'px,'+((stage.clientHeight-h*z)/2+y)+'px) scale('+z+')';
     stage.style.cursor=z>1?(points.size?'grabbing':'grab'):'zoom-in';
   }
   function reset(){
     points.clear();z=1;x=y=0;
     if(!v.open||!img.naturalWidth||!img.naturalHeight)return;
     const f=Math.min(stage.clientWidth/img.naturalWidth,stage.clientHeight/img.naturalHeight);
     w=f*img.naturalWidth;h=f*img.naturalHeight;
     img.style.width=w+'px';img.style.height=h+'px';paint();
   }
   function zoom(n,ax=0,ay=0,bx=ax,by=ay){
     const next=clamp(n,1,6),ratio=next/z;
     x=bx+(x-ax)*ratio;y=by+(y-ay)*ratio;z=next;paint();
   }
   minus.onclick=()=>zoom(z-.5);plus.onclick=()=>zoom(z+.5);
   fit.onclick=reset;close.onclick=()=>v.close();
   img.onload=reset;
   new ResizeObserver(reset).observe(stage);
   function gesture(){
     const [a,b=a]=points.values(),r=stage.getBoundingClientRect();
     return [(a.x+b.x-r.width)/2-r.left,(a.y+b.y-r.height)/2-r.top,Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))];
   }
   stage.addEventListener('wheel',e=>{
     if(mobile.matches||e.ctrlKey)return;
     e.preventDefault();
     const r=stage.getBoundingClientRect();
     zoom(z*Math.exp(-Math.sign(e.deltaY)*.16),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);
   },{passive:false});
   stage.onpointerdown=e=>{
     if(e.button!==0||points.size>=2)return;
     if(z>1)stage.style.cursor='grabbing';stage.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});
   };
   stage.onpointermove=e=>{
     if(!points.has(e.pointerId))return;
     const [a,b,d]=gesture();points.set(e.pointerId,{x:e.clientX,y:e.clientY});
     const [c,f,l]=gesture();zoom(z*l/d,a,b,c,f);
   };
   stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>{points.delete(e.pointerId);paint()};
   stage.ondblclick=e=>{
     const r=stage.getBoundingClientRect();
     zoom(z>1?1:2,e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);
   };
   v.onclose=()=>{points.clear();document.documentElement.style.overflow=overflow};
   return ()=>{
     const src=plate.querySelector('img');
     img.src=src.currentSrc||src.src;img.alt=src.alt;
     overflow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';
     v.showModal();reset();
   };
 }
});

// Teaching: use the same heading pattern as Publications at mobile widths.
(()=>{
 const page=document.getElementById('teaching-page');
 const button=page?.querySelector('#tc-all');
 if(!button)return;
 const bar=button.parentElement;
 const original=Array.from(bar.children).filter(el=>el!==button&&el.matches('h1,[role="heading"]'));
 const title=document.createElement('div');
 title.setAttribute('role','heading');
 title.setAttribute('aria-level','1');
 title.textContent=page.lang.startsWith('ko')?'강의':'Teaching';
 title.style.cssText="display:block!important;flex:0 0 auto;color:#222522;font:400 clamp(36px,10.8vw,46px)/1.16 var(--ts);letter-spacing:-.035em";
 const mobile=matchMedia('(max-width:850px)');
 original.forEach(el=>el.remove());
 bar.insertBefore(title,button);
})();

// Match the mobile Teaching heading while keeping the original desktop node.
(()=>{
 const hero=document.querySelector('#cv-page .cvhero');
 if(!hero)return;
 const original=hero.querySelector('h1');
 const title=document.createElement('div');
 title.className='cvMobileTitle';
 title.setAttribute('role','heading');title.setAttribute('aria-level','1');
 title.textContent=original?.textContent.trim()||'Curriculum Vitae';
 const mobile=matchMedia('(max-width:850px)');
 const changes=[];
 for(const link of document.querySelectorAll('#cv-page #selected h3 a,#cv-page aside div a')){
   const node=link.lastChild;
   if(node?.nodeType===3)changes.push([node,node.data,node.data.replace(/ ↗$/,'\u00a0↗')]);
 }
 for(const ref of document.querySelectorAll('#cv-page #selected p')){
   const node=ref.lastChild;
   if(node?.nodeType===3)changes.push([node,node.data,node.data.replace(/, (\d[\d–-]*)$/,',\u00a0$1')]);
 }
 original?.remove();hero.prepend(title);
 for(const [node,desktop,small] of changes)node.data=small;
})();

// Suppress touch focus rings only on filter and viewer buttons.
if(document.querySelector('#dm,.pubheading')){
 document.addEventListener('pointerdown',()=>document.documentElement.setAttribute('data-han-pointer',''),true);
 document.addEventListener('keydown',()=>document.documentElement.removeAttribute('data-han-pointer'),true);
}

(()=>{
const css=document.createElement('style');
css.textContent=`
@media(min-width:851px){
#cv-page header .logo small,#teaching-page header .logo small{margin-left:20px!important}
.entry h3,.papers h3,#cv-page #selected h3{text-wrap:balance}
.papers a::after{content:"\\00a0↗";background:none;display:inline;margin:0;font: .76em Arial}
#archive .row .meta{padding-right:0}
#archive .row .meta div{display:flex;flex-wrap:wrap;gap:2px 6px;align-items:baseline}
#archive .row .meta div button{white-space:nowrap;flex:none;font-size:13px}
#archive .row .meta div i{display:none}
#archive .row .meta div button+ i+button:before{content:'·';margin-right:6px;color:#888}
#teaching-page .bar [role=heading],#cv-page .cvhero .cvMobileTitle{display:block!important;font:400 clamp(48px,5.6vw,64px)/1.16 Georgia,'Times New Roman',Batang,serif!important;letter-spacing:-.035em;color:#222522}
#teaching-page .tc section{border-bottom:none;margin-bottom:0}
#teaching-page .tc summary{padding-block:20px;color:#373b38}
#teaching-page .tc details[open] summary,#teaching-page .tc summary:hover{color:var(--tg)}
#teaching-page .tc summary:after{top:17px}
#teaching-page .tc details:not([open]) summary span{margin-bottom:0}
#cv-page .cvhero>div:last-child{text-align:right;margin-left:auto}
#cv-page .cvhero small{font:400 13px/1.5 Arial;letter-spacing:.065em}
#cv-page .cvmain aside{background:transparent}
#cv-page .cvall{margin-bottom:20px}
dialog#dmView[open]{inset:2%;width:96%;height:96dvh;padding:0 14px}
dialog#dmView::backdrop{background:#182b26aa}
dialog#dmView .toolsDM{padding:8px;gap:8px}
dialog#dmView .toolsDM button:last-child{font-size:15px}
}`;
document.head.append(css);
})();
