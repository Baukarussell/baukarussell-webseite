/* Read-only listing of event files in the GitHub TEST branch.
   Existing design/demo editors remain completely independent and cannot overwrite source files. */
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const root=$('real-events-panel');
 if(!root)return;
 const status=$('real-events-state');
 const list=$('real-events-list');
 const refresh=$('real-events-refresh');
 let busy=false, loaded=false;
 const repo='Baukarussell/baukarussell-webseite';
 const branch='presentation-recovery-2026-11-10';
 function message(value,kind=''){
   status.textContent=value;status.className='real-events-state'+(kind?' '+kind:'');
 }
 function img(src,title){
   const wrap=document.createElement('div');wrap.className='real-event-photo';
   if(typeof src==='string'&&/^\/(?:logos|events|uploads)\//.test(src)&&!src.includes('..')){
     const pic=document.createElement('img');pic.src=src;pic.alt=title||'Eventbild';
     pic.onerror=()=>wrap.replaceChildren(document.createTextNode('▧'));
     wrap.append(pic);
   }else wrap.textContent='▧';
   return wrap;
 }
 function formatEventDate(event){
   const raw=String(event.date||'').trim();
   const explicitTime=String(event.time||'').trim();
   if(!raw)return explicitTime?explicitTime+' Uhr':'Noch keine Angabe';
   const hasClock=/T\d{2}:\d{2}/.test(raw);
   const parsed=new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw)?raw+'T12:00:00+01:00':raw);
   if(Number.isNaN(parsed.getTime()))return [raw,explicitTime].filter(Boolean).join(' · ');
   const opts={timeZone:'Europe/Zurich'};
   const day=new Intl.DateTimeFormat('de-CH',{...opts,day:'2-digit',month:'long',year:'numeric'}).format(parsed);
   let clock=explicitTime;
   if(!clock&&hasClock)clock=new Intl.DateTimeFormat('de-CH',{...opts,hour:'2-digit',minute:'2-digit',hour12:false}).format(parsed);
   return day+(clock?', '+clock+' Uhr':'');
 }
 function createCard(event){
   const row=document.createElement('article');row.className='real-event-row';
   const info=document.createElement('div');info.className='real-event-content';
   const title=document.createElement('strong');title.textContent=String(event.title||'Ohne Titel');
   const meta=document.createElement('span');meta.textContent=[formatEventDate(event),event.location].filter(Boolean).join(' · ');
   const link=document.createElement('a');link.textContent='Quelldatei ansehen ↗';
   const file=encodeURIComponent(String(event.slug||''))+'.md';
   link.href='https://github.com/'+repo+'/blob/'+encodeURIComponent(branch)+'/events/'+file;
   link.target='_blank';link.rel='noopener noreferrer';
   const open=document.createElement('button');
   open.type='button';open.className='real-event-open';
   open.textContent='Details & Galerie ansehen ↗';
   open.style.cssText='border:0;background:transparent;padding:4px 0;margin-right:10px;font-size:11px;cursor:pointer;';
   open.addEventListener('click',()=>showDetails(event));
   const edit=document.createElement('button');
   edit.type='button';edit.className='real-event-edit';
   edit.textContent='Im Editor öffnen ↗';
   edit.addEventListener('click',()=>{if(window.BKAdmin?.openSourceEvent)window.BKAdmin.openSourceEvent(event);});
   if(event.sourceType==='private-draft'){
     const badge=document.createElement('span');badge.textContent='Privater Entwurf · noch nicht veröffentlicht';
     badge.style.cssText='display:block;font-size:11px;color:#9b784d;margin:8px 0;';
     info.append(title,meta,badge,edit);
   }else info.append(title,meta,open,edit,link);
   row.append(img(event.image||event.cover,title.textContent),info);
   return row;
 }
 function showDetails(event){
   const pane=$('real-event-detail');
   if(!pane)return;
   $('real-detail-title').textContent=event.title||'Event';
   $('real-detail-subtitle').textContent=event.subtitle||'';
   const photo=$('real-detail-cover');
   const sourceImage=typeof event.image==='string'&&/^\/(?:logos|events|uploads)\//.test(event.image)&&!event.image.includes('..')?event.image:'';
   if(sourceImage){photo.src=sourceImage;photo.style.display='block';}
   else {photo.removeAttribute('src');photo.style.display='none';}
   $('real-detail-date').textContent=formatEventDate(event);
   $('real-detail-location').textContent=event.location||'Noch keine Angabe';
   $('real-detail-description').textContent=event.body||'Keine Beschreibung in der Quelldatei vorhanden.';
   const filename=encodeURIComponent(String(event.slug||''))+'.md';
   $('real-detail-source').href='https://github.com/'+repo+'/blob/'+encodeURIComponent(branch)+'/events/'+filename;
   const gallery=$('real-detail-gallery');gallery.replaceChildren();
   const photos=Array.isArray(event.gallery)?event.gallery:[];
   $('real-detail-gallery-count').textContent='('+photos.length+')';
   if(!photos.length){const empty=document.createElement('div');empty.className='real-event-empty';empty.textContent='In der Quelldatei sind keine Galeriefotos hinterlegt.';gallery.append(empty);}
   for(const item of photos){
     if(typeof item!=='string'||!/^\/(?:logos|events|uploads)\//.test(item)||item.includes('..'))continue;
     const photo=document.createElement('img');photo.src=item;photo.alt='Eventgalerie';photo.loading='lazy';gallery.append(photo);
   }
   pane.classList.remove('hidden');
   pane.scrollIntoView({behavior:'smooth',block:'start'});
 }
 $('real-detail-close').addEventListener('click',()=>{
   $('real-event-detail').classList.add('hidden');
   root.scrollIntoView({behavior:'smooth',block:'start'});
 });
 async function get(url){
   const controller=new AbortController();
   const timeout=setTimeout(()=>controller.abort(),15000);
   try {
     const response=await fetch(url,{credentials:'same-origin',cache:'no-store',signal:controller.signal});
     let data={};try{data=await response.json()}catch(_){}
     return {status:response.status,ok:response.ok,data};
   }finally{clearTimeout(timeout);}
 }
 async function load(){
   if(busy)return;busy=true;refresh.disabled=true;
   list.replaceChildren();
   $('real-event-detail').classList.add('hidden');
   message('GitHub Verbindung und Zugriffsrechte werden geprüft ...');
   try{
     const session=await get('/admin-api/session');
     if(!session.ok){message('Die sichere Verbindung ist noch nicht verfügbar. Die Beispielkarten bleiben nutzbar.','error');return;}
     if(!session.data.authenticated){
       message('Bitte zuerst auf Übersicht mit GitHub anmelden. Danach werden hier die echten Eventdateien aus dem Testbranch angezeigt.','auth-required');
       return;
     }
     message('Eventdateien werden aus dem Testbranch geladen ...');
     const result=await get('/admin-api/events');
     if(!result.ok){
       message(result.status===403?'Dein Konto besitzt keine erforderliche GitHub Berechtigung.':
         result.status===404?'Im Testbranch wurde kein Eventordner gefunden.':
         'Die Eventdateien konnten nicht geladen werden. Versuche die Prüfung erneut.','error');
       return;
     }
     if(!Array.isArray(result.data.events)){message('Die Datenquelle hat ein unerwartetes Format geliefert.','error');return;}
     loaded=true;
     message(result.data.events.length+' Eventdatei(en) im Testbranch gefunden. Bearbeiten und Testfreigabe im Editor möglich.','success');
     if(result.data.events.length===0){
       const info=document.createElement('p');info.className='real-events-hint';info.textContent='Noch keine lesbaren Eventdateien im Testbranch.';list.append(info);
     }
     for(const event of result.data.events)list.append(createCard(event));
     // A newly created event is only in the private KV until explicitly published.
     const saved=await get('/admin-api/event-drafts');
     if(saved.ok&&Array.isArray(saved.data.drafts)){
       const drafts=saved.data.drafts;
       if(drafts.length){
         const headline=document.createElement('h3');
         headline.textContent='Meine gespeicherten Evententwürfe ('+drafts.length+')';
         headline.style.cssText='font:500 22px Cormorant Garamond,Georgia,serif;margin:22px 0 10px;';
         list.append(headline);
         for(const draft of drafts)list.append(createCard(draft));
       }
     }
   }catch(_){
     message('Die GitHub Datenquelle ist momentan nicht erreichbar.','error');
   }finally{busy=false;refresh.disabled=false;}
 }
 refresh.onclick=()=>load();
 // Load only when someone opens the Events area. Nothing changes in the editable demo.
 document.querySelectorAll('[data-page="events"],[data-hub-target="events"]').forEach(
   element=>element.addEventListener('click',()=>{if(!loaded)load();})
 );
 // On in-app return from an edit page, fetch when the Events view becomes visible.
 const observer=new MutationObserver(()=>{
   const page=$('events');
   if(page&&!page.classList.contains('hidden')&&!loaded&&!busy)load();
 });
 observer.observe($('events'),{attributes:true,attributeFilter:['class']});
})();