/* Shared accessible return-to-top control for Baukarussell public pages.
   Existing back-to-top controls on legacy pages are left unchanged. */
(()=>{
 'use strict';
 const init=()=>{
  if(document.querySelector('.back-to-top, #backToTop, [data-back-to-top]'))return;
  const style=document.createElement('style');
  style.textContent=`
  .bk-return-top{position:fixed;right:30px;bottom:30px;z-index:900;display:flex;align-items:center;justify-content:center;
   width:50px;height:50px;border:1px solid var(--gold,#b19a68);border-radius:0;
   background:var(--dark,#171a19);color:#fff;font:24px/1 Arial,sans-serif;cursor:pointer;
   opacity:0;visibility:hidden;transform:translateY(9px);transition:opacity .2s ease,transform .2s ease,visibility .2s ease,background .2s ease}
  .bk-return-top.is-visible{opacity:1;visibility:visible;transform:translateY(0)}
  .bk-return-top:hover{background:var(--gold,#b19a68)}
  .bk-return-top:focus-visible{outline:3px solid #d4bd89;outline-offset:3px}
  @media(max-width:650px){.bk-return-top{right:20px;bottom:20px;width:44px;height:44px;font-size:21px}}
  @media(prefers-reduced-motion:reduce){.bk-return-top{transition:none}}
  `;
  document.head.append(style);
  const button=document.createElement('button');
  button.className='bk-return-top';
  button.type='button';
  button.textContent='↑';
  button.setAttribute('aria-label','Zum Seitenanfang');
  button.title='Nach oben';
  document.body.append(button);
  const update=()=>button.classList.toggle('is-visible',window.scrollY>320);
  window.addEventListener('scroll',update,{passive:true});
  button.addEventListener('click',()=>window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
  update();
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();