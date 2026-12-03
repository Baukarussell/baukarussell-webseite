/* A small, keyboard-accessible navigation for mobile site visitors. */
(()=>{
 'use strict';
 const nav=document.querySelector('body > nav');
 const toggle=nav?.querySelector('.nav-mobile-toggle');
 const links=nav?.querySelector('.nav-links');
 if(!nav||!toggle||!links)return;
 nav.classList.add('nav-mobile-ready');
 const close=(focus=false)=>{
  const wasOpen=toggle.getAttribute('aria-expanded')==='true';
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-label','Menü öffnen');
  links.classList.remove('mobile-menu-open');
  if(focus&&wasOpen)toggle.focus();
 };
 toggle.addEventListener('click',()=>{
  const opening=toggle.getAttribute('aria-expanded')!=='true';
  toggle.setAttribute('aria-expanded',String(opening));
  toggle.setAttribute('aria-label',opening?'Menü schliessen':'Menü öffnen');
  links.classList.toggle('mobile-menu-open',opening);
  if(opening)links.querySelector('a')?.focus();
 });
 links.addEventListener('click',event=>{
  if(event.target.closest('a'))close();
 });
 document.addEventListener('pointerdown',event=>{
  if(!nav.contains(event.target))close();
 });
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape')close(true);
 });
 window.addEventListener('resize',()=>{
  if(window.innerWidth>900)close();
 });
})();
