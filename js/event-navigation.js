/* Event navigation used by legacy and CMS-generated pages on the TEST website. */
(()=>{
 'use strict';
 async function run(){
  const path=location.pathname;
  const legacy=[
   {id:'sablier',title:'Baukarussell meets Sablier',date:'2026-09-03',url:'/events/sablier.html'},
   {id:'montblanc',title:'Baukarussell x Montblanc',date:'2026-10-22',url:'/events/montblanc.html'}
  ];
  let entries=legacy.slice();
  try{
   const response=await fetch('/events-data.json',{cache:'no-store'});
   if(response.ok){
    const published=await response.json();
    if(Array.isArray(published)){
     // Replace a legacy event with the canonical static page if it is in the CMS index.
     for(const e of published)if(e.slug&&e.date){
      const url=e.slug==='baukarussell-meets-montblanc'?'/events/montblanc.html':
       '/events/detail.html?event='+encodeURIComponent(e.slug);
      if(e.slug==='baukarussell-meets-montblanc')continue;
      entries.push({id:e.slug,title:e.title,date:e.date.slice(0,10),url});
     }
    }
   }
  }catch(_){/* Legacy event navigation must remain usable even if the index fails. */}
  // Demo events must never appear as a previous/next destination on public pages,
  // including when a visitor opens the event page outside the review entry point.
  entries=entries.filter(e=>!/test.event|testevent/i.test(e.id)&&!/\btest\b/i.test(e.title));
  let review=new URLSearchParams(location.search).has('review');
  try{review=review||sessionStorage.getItem('bk_members_review')==='1';}catch(_){}
  const link=(item)=>{
   if(!review)return item.url;
   const url=new URL(item.url,location.origin);
   url.searchParams.set('review','1');
   return url.pathname+url.search;
  };
  entries.sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
  let currentId='';
  if(path.endsWith('/events/sablier.html'))currentId='sablier';
  else if(path.endsWith('/events/montblanc.html'))currentId='montblanc';
  else if(path.endsWith('/events/detail.html'))currentId=new URLSearchParams(location.search).get('event')||'';
  if(!currentId)return;
  const idx=entries.findIndex(e=>e.id===currentId);
  if(idx<0)return;
  const existing=document.querySelector('section.event-nav');
  const nav=existing||document.createElement('nav');
  if(!existing){
   nav.className='bk-event-navigation';
   const footer=document.querySelector('footer');
   (footer||document.body).before(nav);
  }else nav.classList.add('bk-event-navigation');
  const css=document.createElement('style');
  css.textContent=`
  .bk-event-navigation{background:#1e1e1d;color:#f8f6f1;padding:34px max(22px,5vw);
   display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:20px;align-items:center}
  .bk-event-navigation a,.bk-event-navigation span{min-height:48px;display:flex;align-items:center;justify-content:center;
   padding:13px 17px;border:1px solid #746c5e;color:#f8f6f1;text-align:center;
   font:500 11px/1.5 Inter,Arial,sans-serif;letter-spacing:.10em;text-decoration:none;white-space:normal}
  .bk-event-navigation a:hover,.bk-event-navigation a:focus-visible{background:#9a805a;border-color:#cbb58b;color:#fff}
  .bk-event-navigation a:focus-visible{outline:2px solid #e5d0a1;outline-offset:2px}
  .bk-event-navigation .bk-event-all{border:0;color:#c8aa78}
  .bk-event-navigation .bk-event-unavailable{opacity:.45;cursor:default}
  @media(max-width:730px){.bk-event-navigation{grid-template-columns:1fr;gap:10px;padding:30px 22px}
   .bk-event-navigation a,.bk-event-navigation span{width:100%;min-height:45px}
   .bk-event-navigation .bk-event-all{order:0}
   .bk-event-navigation .bk-event-previous{order:1}
   .bk-event-navigation .bk-event-next{order:2}}
  `;
  document.head.append(css);
  const make=(item,kind,text)=>{
   const el=item?document.createElement('a'):document.createElement('span');
   el.className='bk-event-'+kind+(item?'':' bk-event-unavailable');
   if(item){el.href=link(item);el.title=item.title;}else el.setAttribute('aria-disabled','true');
   el.textContent=text;
   return el;
  };
  const prev=make(entries[(idx-1+entries.length)%entries.length],'previous','← Vorheriges Event');
  const all=document.createElement('a');all.className='bk-event-all';all.href=review?'/events.html?review=1':'/events.html';all.textContent='Alle Events';
  const next=make(entries[(idx+1)%entries.length],'next','Nächstes Event →');
  nav.replaceChildren(prev,all,next);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
})();