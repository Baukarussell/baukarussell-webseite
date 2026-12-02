/* Baukarussell TEST: non destructive photo adjustments; edited copy saved only on explicit approval. */
(()=>{
'use strict';
const host=()=>window.BKEventPhotoHost;
const css=document.createElement('style');
css.textContent=`
.bk-photo-dialog{position:fixed;inset:0;z-index:11000;background:#131411d9;display:flex;align-items:center;justify-content:center;padding:14px}
.bk-photo-panel{width:min(950px,96vw);max-height:96vh;overflow:auto;background:#faf9f5;color:#31332f;border-radius:12px;padding:22px;box-shadow:0 15px 60px #0006}
.bk-photo-panel h2{font:500 30px Georgia,serif;margin:0 0 9px}
.bk-photo-panel p{font:12px/1.6 Arial,sans-serif;color:#666;margin:7px 0 15px}
.bk-photo-layout{display:grid;grid-template-columns:minmax(240px,1.4fr) minmax(210px,1fr);gap:20px}
.bk-photo-canvas{display:block;width:100%;height:auto;background:#eae8e1;border:1px solid #d3c3a7;cursor:grab;touch-action:none}
.bk-photo-canvas:active{cursor:grabbing}
.bk-photo-controls{display:grid;gap:12px;align-content:start;font:12px Arial,sans-serif}
.bk-photo-controls label{display:grid;gap:5px}
.bk-photo-controls input,.bk-photo-controls select{width:100%;accent-color:#a98d64}
.bk-photo-controls input[type=checkbox]{width:auto}
.bk-photo-controls .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.bk-photo-actions{display:flex;justify-content:flex-end;gap:9px;flex-wrap:wrap;margin-top:16px}
.bk-photo-actions button,.bk-photo-controls button{border:1px solid #cbb99b;border-radius:7px;padding:10px 14px;background:white;color:#30352f;cursor:pointer;font:12px Arial,sans-serif}
.bk-photo-actions button.primary{background:#282d28;color:white}
.bk-photo-status{min-height:20px;font:12px Arial,sans-serif;color:#66543a}
@media(max-width:670px){.bk-photo-layout{grid-template-columns:1fr}.bk-photo-panel{padding:14px}}
`;
document.head.append(css);
const dlg=document.createElement('div');dlg.className='bk-photo-dialog';dlg.hidden=true;dlg.style.display='none';dlg.setAttribute('role','dialog');dlg.setAttribute('aria-modal','true');dlg.setAttribute('aria-label','Foto korrigieren');
dlg.innerHTML=`<div class="bk-photo-panel">
<h2>Foto bearbeiten</h2><p>Zuschneiden, begradigen, Perspektive leicht korrigieren und Filter anwenden. Das Original bleibt erhalten.</p>
<div class="bk-photo-layout"><div><canvas class="bk-photo-canvas" id="bk-photo-canvas" width="720" height="480"></canvas>
<p>Foto im Ausschnitt verschieben oder die Regler verwenden. Die Vorschau zeigt die bearbeitete Version.</p><div id="bk-photo-status" class="bk-photo-status" role="status" aria-live="polite"></div></div>
<div class="bk-photo-controls">
<label>Ausschnitt <select id="bk-photo-ratio"><option value="original">Original</option><option value="1.7777778">16:9</option><option value="1.3333333">4:3</option><option value="1">Quadrat 1:1</option><option value="0.75">Hochformat 3:4</option></select></label>
<label>Zoom <input id="bk-photo-zoom" type="range" min="100" max="250" value="100"></label>
<label>Gerade richten <input id="bk-photo-rotate" type="range" min="-15" max="15" step="0.5" value="0"></label>
<div class="two"><label>Perspektive horizontal <input id="bk-photo-horizontal" type="range" min="-15" max="15" step="1" value="0"></label><label>Perspektive vertikal <input id="bk-photo-vertical" type="range" min="-15" max="15" step="1" value="0"></label></div>
<div class="two"><label><span><input id="bk-photo-flipx" type="checkbox"> Horizontal spiegeln</span></label><label><span><input id="bk-photo-flipy" type="checkbox"> Vertikal spiegeln</span></label></div>
<label>Filter <select id="bk-photo-filter"><option value="none">Ohne Filter</option><option value="warm">Warm</option><option value="vivid">Lebendig</option><option value="soft">Sanft</option><option value="mono">Schwarzweiss</option></select></label>
<div class="two"><label>Helligkeit <input id="bk-photo-brightness" type="range" min="75" max="125" value="100"></label><label>Kontrast <input id="bk-photo-contrast" type="range" min="75" max="125" value="100"></label></div>
<button id="bk-photo-reset" type="button">Alle Korrekturen zurücksetzen</button>
</div></div>
<div class="bk-photo-actions"><button type="button" id="bk-photo-cancel">Abbrechen</button><button class="primary" type="button" id="bk-photo-save">Bearbeitete Kopie speichern (Test)</button></div>
</div>`;
document.body.append(dlg);
const $=id=>dlg.querySelector('#'+id),canvas=$('bk-photo-canvas'),status=$('bk-photo-status');
let source=null,eventKey=null,photoTarget=null,drag=null,busy=false;
const defaults=()=>({ratio:'original',zoom:100,rotate:0,horizontal:0,vertical:0,flipx:false,flipy:false,filter:'none',brightness:100,contrast:100,x:50,y:50});
let state=defaults();
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function read(){
 for(const k of ['ratio','filter'])state[k]=$('bk-photo-'+k).value;
 for(const k of ['zoom','rotate','horizontal','vertical','brightness','contrast'])state[k]=Number($('bk-photo-'+k).value);
 state.flipx=$('bk-photo-flipx').checked;state.flipy=$('bk-photo-flipy').checked;
}
function sync(){
 for(const [k,v] of Object.entries(state)){const el=$('bk-photo-'+k);if(!el)continue;if(el.type==='checkbox')el.checked=v;else el.value=v;}
}
function aspect(){return state.ratio==='original'?source.width/source.height:Number(state.ratio);}
function dimensions(preview){
 const aspectValue=aspect();
 if(preview){const w=720,h=Math.round(w/aspectValue);return {w,h};}
 const maxDim=4500;
 const safeScale=Math.min(1,maxDim/Math.max(source.width,source.height));
 const w=Math.max(1,Math.round(source.width*safeScale));
 return {w,h:Math.max(1,Math.round(w/aspectValue))};
}
function filterCss(){
 const parts={
 none:'',warm:'sepia(0.17) saturate(1.12)',vivid:'saturate(1.28)',soft:'saturate(0.88)',mono:'grayscale(1)'
 };
 return `brightness(${state.brightness}%) contrast(${state.contrast}%) ${parts[state.filter]||''}`;
}
function render(target,preview){
 if(!source)return;
 const {w,h}=dimensions(preview);target.width=w;target.height=h;
 const c=target.getContext('2d');if(!c)return;
 c.fillStyle='#f7f6f2';c.fillRect(0,0,w,h);
 c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
 const theta=state.rotate*Math.PI/180;
 // Small horizontal and vertical keystone-like shear correction.
 const shearX=Math.tan(state.horizontal*Math.PI/180)*0.6;
 const shearY=Math.tan(state.vertical*Math.PI/180)*0.6;
 const scale=Math.max(w/source.width,h/source.height)*state.zoom/100;
 const iw=source.width*scale,ih=source.height*scale;
 c.translate(w/2+(50-state.x)*Math.max(0,iw-w)/100,h/2+(50-state.y)*Math.max(0,ih-h)/100);
 c.rotate(theta);c.transform(1,shearY,shearX,1,0,0);
 c.scale(state.flipx?-1:1,state.flipy?-1:1);
 c.filter=filterCss();
 c.drawImage(source,-iw/2,-ih/2,iw,ih);
 c.restore();
}
function draw(){if(!source)return;render(canvas,true);}
async function open(target='cover'){
 if(busy)return;
 const item=host()?.get();
 const selected=target==='cover'?item?.cover:item?.images?.[target];
 if(!item?.sourceSlug||!selected){alert('Bitte zuerst ein gespeichertes Eventfoto öffnen.');return;}
 photoTarget=target;eventKey=item.sourceSlug;state=defaults();sync();status.textContent='Foto wird geladen ...';
 dlg.hidden=false;dlg.style.display='flex';
 try{
  const response=await fetch(selected,{credentials:'same-origin',cache:'no-store'});
  if(!response.ok)throw Error('Foto konnte nicht geladen werden.');
  const blob=await response.blob();
  source=await createImageBitmap(blob);
  draw();status.textContent='Vorschau bereit. Noch nichts gespeichert.';
 }catch(e){status.textContent=e.message||'Foto konnte nicht geöffnet werden.';source=null;}
}
function close(){if(busy)return;dlg.hidden=true;dlg.style.display='none';source?.close?.();source=null;eventKey=null;photoTarget=null;drag=null;}
for(const input of dlg.querySelectorAll('input,select'))input.addEventListener('input',()=>{read();draw();});
$('bk-photo-reset').onclick=()=>{state=defaults();sync();draw();};
$('bk-photo-cancel').onclick=close;
dlg.addEventListener('pointerdown',e=>{if(e.target===dlg)close();});
canvas.addEventListener('pointerdown',e=>{if(!source||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,px:state.x,py:state.y};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const r=canvas.getBoundingClientRect();state.x=clamp(drag.px+(drag.x-e.clientX)*100/Math.max(1,r.width),0,100);state.y=clamp(drag.py+(drag.y-e.clientY)*100/Math.max(1,r.height),0,100);draw();});
for(const name of ['pointerup','pointercancel'])canvas.addEventListener(name,()=>{drag=null;});
$('bk-photo-save').onclick=async()=>{
 if(busy||!source||host()?.get()?.sourceSlug!==eventKey)return;
 if(!confirm('Bearbeitete Kopie dauerhaft in den öffentlichen GitHub TESTBRANCH hochladen? Das Original bleibt unverändert und die Live Webseite wird nicht geändert.'))return;
 busy=true;const button=$('bk-photo-save');button.disabled=true;
 try{
  status.textContent='Bearbeitete Kopie wird erstellt ...';
  const output=document.createElement('canvas');render(output,false);
  const blob=await new Promise((resolve,reject)=>output.toBlob(v=>v?resolve(v):reject(Error('Bild konnte nicht exportiert werden.')),'image/jpeg',0.94));
  if(blob.size>15*1024*1024)throw Error('Bearbeitete Datei ist grösser als 15 MB.');
  const sess=await fetch('/admin-api/session',{credentials:'same-origin',cache:'no-store'}).then(r=>r.json());
  if(!sess.authenticated||!sess.csrf)throw Error('GitHub Anmeldung erforderlich.');
  const form=new FormData();
  form.set('slug',eventKey);
  form.set('file',new File([blob],'bearbeitet-'+Date.now()+'.jpg',{type:'image/jpeg'}));
  status.textContent='Foto wird in GitHub Test gespeichert ...';
  const response=await fetch('/admin-api/event-photo',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'X-BK-CSRF':sess.csrf},body:form});
  const result=await response.json().catch(()=>({}));
  if(!response.ok||!result.saved||!result.url)throw Error(result.error||'Foto konnte nicht gespeichert werden.');
  if(!host()?.apply(result.url,eventKey,photoTarget))throw Error('Foto hochgeladen, aber Editor wurde gewechselt. Bitte Entwurf erneut öffnen.');
  status.textContent='Foto gespeichert. Privater Entwurf wird aktualisiert ...';
  const ok=await host().save();
  if(!ok)throw Error('Foto im GitHub Test gespeichert, aber Entwurf noch nicht bestätigt. Bitte «Entwurf speichern» klicken.');
  status.textContent='Bearbeitete Kopie im privaten Entwurf gesichert. Zur Testveröffentlichung «Veröffentlichen (Test)» klicken.';
  button.textContent='Gespeichert';
 }catch(e){status.textContent=e.message||'Speichern fehlgeschlagen. Original unverändert.';}
 finally{busy=false;button.disabled=false;}
};
window.BKEventPhotoEditor={open};
})();
