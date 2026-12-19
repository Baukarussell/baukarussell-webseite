/* Allow event visitors to download the currently displayed gallery image.
   Uses the stored image URL without changing or recompressing the file.
   Resolution is limited to the version actually stored on the server. */
(()=>{
 'use strict';
 const box=document.getElementById('lightbox');
 const image=box?.querySelector('img#large, img#lightbox-img');
 if(!box||!image||box.querySelector('.event-photo-download'))return;
 const link=document.createElement('a');
 link.className='event-photo-download';
 link.textContent='Foto herunterladen';
 link.setAttribute('aria-label','Aktuelles Eventfoto herunterladen');
 link.setAttribute('rel','noopener');
 const update=()=>{
  const src=image.getAttribute('src')||image.currentSrc||'';
  if(!src){link.hidden=true;link.removeAttribute('href');return;}
  let url;
  try{url=new URL(src,document.baseURI)}catch(_){link.hidden=true;return;}
  if(url.origin!==location.origin||!/^https?:$/.test(url.protocol)){link.hidden=true;link.removeAttribute('href');return;}
  link.hidden=false;
  link.href=url.href;
  const name=decodeURIComponent(url.pathname.split('/').pop()||'baukarussell-foto.jpg');
  link.download=name.replace(/[^A-Za-z0-9À-ž .()_-]/g,'_').slice(0,130)||'baukarussell-foto.jpg';
 };
 const observer=new MutationObserver(update);
 observer.observe(image,{attributes:true,attributeFilter:['src']});
 link.addEventListener('click',update);
 box.append(link);
 update();
})();
