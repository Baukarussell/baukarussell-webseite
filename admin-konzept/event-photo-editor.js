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
.bk-photo-controls .meter{display:flex;align-items:center;justify-content:space-between;gap:7px}
.bk-photo-controls output{font-variant-numeric:tabular-nums;color:#7e613a;background:#f1e9dc;padding:3px 6px;border-radius:4px;min-width:43px;text-align:center}
.bk-photo-controls input[type=range]{background:linear-gradient(to right,#d1c7b6 0 49.8%,#9b8563 49.8% 50.2%,#d1c7b6 50.2% 100%);border-radius:5px}
.bk-photo-tip{font-size:11px;color:#786950}
.bk-photo-canvas.corner-mode{cursor:crosshair}
.bk-photo-axes{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.bk-photo-axes button[aria-pressed=true]{background:#eae1d3;border-color:#a98d64}
@media(max-width:670px){.bk-photo-layout{grid-template-columns:1fr}.bk-photo-panel{padding:14px}}
`;
document.head.append(css);
const dlg=document.createElement('div');dlg.className='bk-photo-dialog';dlg.hidden=true;dlg.style.display='none';dlg.setAttribute('role','dialog');dlg.setAttribute('aria-modal','true');dlg.setAttribute('aria-label','Foto korrigieren');
dlg.innerHTML=`<div class="bk-photo-panel">
<h2>Foto bearbeiten</h2><p>Alle Werkzeuge an einem Ort. Ausschnitt und Position, gerade richten, Ecken einzeln korrigieren und Filter anwenden. Das Original bleibt erhalten.</p>
<div class="bk-photo-layout"><div><canvas class="bk-photo-canvas" id="bk-photo-canvas" width="720" height="480"></canvas>
<p id="bk-photo-instruction">Foto direkt verschieben. Für einzelne Ecken «Ecken anpassen» aktivieren und den markierten Punkt ziehen.</p><div class="bk-photo-axes"><button id="bk-photo-pan-mode" type="button" aria-pressed="true">Foto verschieben</button><button id="bk-photo-corner-mode" type="button" aria-pressed="false">Ecken anpassen</button></div><div id="bk-photo-status" class="bk-photo-status" role="status" aria-live="polite"></div></div>
<div class="bk-photo-controls">
<label>Ausschnitt <select id="bk-photo-ratio"><option value="original">Original</option><option value="1.7777778">16:9</option><option value="1.3333333">4:3</option><option value="1">Quadrat 1:1</option><option value="0.75">Hochformat 3:4</option></select></label>
<label><span class="meter">Zoom <output id="bk-photo-zoom-value">100%</output></span><input id="bk-photo-zoom" type="range" min="100" max="250" value="100"></label>
<label><span class="meter">Gerade richten <output id="bk-photo-rotate-value">0°</output></span><input id="bk-photo-rotate" type="range" min="-15" max="15" step="0.5" value="0"></label>
<label><span class="meter">Linke Seite nach vorn / hinten <output id="bk-photo-horizontal-value">0</output></span><input id="bk-photo-horizontal" type="range" min="-20" max="20" step="1" value="0"></label>
<label><span class="meter">Rechte Seite nach vorn / hinten <output id="bk-photo-vertical-value">0</output></span><input id="bk-photo-vertical" type="range" min="-20" max="20" step="1" value="0"></label>
<p class="bk-photo-tip">Die Mitte ist 0. Negative Werte ziehen die Seite zurück, positive holen sie nach vorn. Mit «Ecken anpassen» kannst du jede Ecke zusätzlich einzeln verschieben.</p>
<div class="two"><label><span><input id="bk-photo-flipx" type="checkbox"> Horizontal spiegeln</span></label><label><span><input id="bk-photo-flipy" type="checkbox"> Vertikal spiegeln</span></label></div>
<label>Filter <select id="bk-photo-filter"><option value="none">Ohne Filter</option><option value="warm">Warm</option><option value="vivid">Lebendig</option><option value="soft">Sanft</option><option value="mono">Schwarzweiss</option></select></label>
<div class="two"><label><span class="meter">Helligkeit <output id="bk-photo-brightness-value">0</output></span><input id="bk-photo-brightness" type="range" min="75" max="125" value="100"></label><label><span class="meter">Kontrast <output id="bk-photo-contrast-value">0</output></span><input id="bk-photo-contrast" type="range" min="75" max="125" value="100"></label></div>
<button id="bk-photo-reset" type="button">Alle Korrekturen zurücksetzen</button>
</div></div>
<div class="bk-photo-actions"><button type="button" id="bk-photo-cancel">Abbrechen</button><button class="primary" type="button" id="bk-photo-save">Bearbeitete Kopie speichern (Test)</button></div>
</div>`;
document.body.append(dlg);
const $=id=>dlg.querySelector('#'+id),canvas=$('bk-photo-canvas'),status=$('bk-photo-status');
let source=null,eventKey=null,photoTarget=null,drag=null,busy=false;
const defaults=()=>({ratio:'original',zoom:100,rotate:0,horizontal:0,vertical:0,flipx:false,flipy:false,filter:'none',brightness:100,contrast:100,x:50,y:50,corners:[[0,0],[0,0],[0,0],[0,0]]});
let editMode='pan',cornerPoints=[];
let state=defaults();
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function read(){
 for(const k of ['ratio','filter'])state[k]=$('bk-photo-'+k).value;
 for(const k of ['zoom','rotate','horizontal','vertical','brightness','contrast'])state[k]=Number($('bk-photo-'+k).value);
 state.flipx=$('bk-photo-flipx').checked;state.flipy=$('bk-photo-flipy').checked;
}
function sync(){
 for(const [k,v] of Object.entries(state)){const el=$('bk-photo-'+k);if(!el)continue;if(el.type==='checkbox')el.checked=v;else el.value=v;}
 syncNumbers();
}
function syncNumbers(){
 for(const k of ['zoom','rotate','horizontal','vertical','brightness','contrast']){
  const out=$('bk-photo-'+k+'-value');if(!out)continue;
  const n=Number(state[k]);out.textContent=k==='zoom'?n+'%':k==='rotate'?(n>0?'+':'')+n+'°':(k==='brightness'||k==='contrast'?(n-100):n)>0?'+'+(k==='brightness'||k==='contrast'?n-100:n):String(k==='brightness'||k==='contrast'?n-100:n);
 }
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
// Draw the photograph across a four-corner mesh. Unlike a global skew,
// corner corrections move an individual edge without dragging the opposite edge.
// The same canvas render is used for preview and exported image.
function geometry(w,h){
 const scale=Math.max(w/source.width,h/source.height)*state.zoom/100;
 const iw=source.width*scale,ih=source.height*scale;
 const ox=w/2+(50-state.x)*Math.max(0,iw-w)/100,oy=h/2+(50-state.y)*Math.max(0,ih-h)/100;
 const base=[[-iw/2,-ih/2],[iw/2,-ih/2],[iw/2,ih/2],[-iw/2,ih/2]];
 const left=state.horizontal*iw/180,right=state.vertical*iw/180;
 // A positive value narrows an edge: its top and bottom advance toward the centre.
 const sides=[left,right,right,left],signs=[-1,-1,1,1];
 const corners=base.map(([x,y],i)=>[x+(state.corners[i][0]*w/100),
  y+signs[i]*sides[i]+(state.corners[i][1]*h/100)]);
 const a=state.rotate*Math.PI/180,co=Math.cos(a),si=Math.sin(a);
 return corners.map(([x,y])=>({
  x:ox+((state.flipx?-x:x)*co-(state.flipy?-y:y)*si),
  y:oy+((state.flipx?-x:x)*si+(state.flipy?-y:y)*co)
 }));
}
function interpolated(corners,u,v){
 const a=corners[0],b=corners[1],c=corners[2],d=corners[3];
 return {x:(1-u)*(1-v)*a.x+u*(1-v)*b.x+u*v*c.x+(1-u)*v*d.x,
 y:(1-u)*(1-v)*a.y+u*(1-v)*b.y+u*v*c.y+(1-u)*v*d.y};
}
function paintTriangle(c,src,da,db,dc,sa,sb,sc){
 const ax=sa.x,ay=sa.y,bx=sb.x,by=sb.y,cx=sc.x,cy=sc.y;
 const det=(ax-cx)*(by-cy)-(bx-cx)*(ay-cy);
 if(Math.abs(det)<0.01)return;
 const m0=((da.x-dc.x)*(by-cy)-(db.x-dc.x)*(ay-cy))/det;
 const m2=((db.x-dc.x)*(ax-cx)-(da.x-dc.x)*(bx-cx))/det;
 const m1=((da.y-dc.y)*(by-cy)-(db.y-dc.y)*(ay-cy))/det;
 const m3=((db.y-dc.y)*(ax-cx)-(da.y-dc.y)*(bx-cx))/det;
 const m4=dc.x-m0*cx-m2*cy,m5=dc.y-m1*cx-m3*cy;
 c.save();c.beginPath();c.moveTo(da.x,da.y);c.lineTo(db.x,db.y);c.lineTo(dc.x,dc.y);c.closePath();
 c.clip();c.transform(m0,m1,m2,m3,m4,m5);
 // Rasterize only the small source patch used by this mesh triangle.
 const minx=Math.max(0,Math.floor(Math.min(ax,bx,cx))),miny=Math.max(0,Math.floor(Math.min(ay,by,cy)));
 const maxx=Math.min(src.width,Math.ceil(Math.max(ax,bx,cx))),maxy=Math.min(src.height,Math.ceil(Math.max(ay,by,cy)));
 if(maxx>minx&&maxy>miny)c.drawImage(src,minx,miny,maxx-minx,maxy-miny,minx,miny,maxx-minx,maxy-miny);
 c.restore();
}
function render(target,preview){
 if(!source)return;
 const {w,h}=dimensions(preview);target.width=w;target.height=h;
 const c=target.getContext('2d');if(!c)return;
 c.fillStyle='#f7f6f2';c.fillRect(0,0,w,h);
 const corners=geometry(w,h);
 const cols=preview?12:24,rows=preview?12:24;
 c.filter=filterCss();
 for(let iy=0;iy<rows;iy++)for(let ix=0;ix<cols;ix++){
  const u=ix/cols,v=iy/rows,un=(ix+1)/cols,vn=(iy+1)/rows;
  const da=interpolated(corners,u,v),db=interpolated(corners,un,v),
  dc=interpolated(corners,un,vn),dd=interpolated(corners,u,vn);
  const sa={x:u*source.width,y:v*source.height},sb={x:un*source.width,y:v*source.height},
   sc={x:un*source.width,y:vn*source.height},sd={x:u*source.width,y:vn*source.height};
  paintTriangle(c,source,da,db,dc,sa,sb,sc);
  paintTriangle(c,source,da,dc,dd,sa,sc,sd);
 }
 c.filter='none';
 if(preview&&editMode==='corners'){
  cornerPoints=corners;
  c.save();c.lineWidth=2;c.strokeStyle='#fff';c.beginPath();
  corners.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));
  c.closePath();c.stroke();
  corners.forEach((p,i)=>{
   c.fillStyle='#fff';c.strokeStyle='#9d7545';c.lineWidth=3;
   c.beginPath();c.arc(clamp(p.x,10,w-10),clamp(p.y,10,h-10),9,0,Math.PI*2);c.fill();c.stroke();
   c.fillStyle='#493c2e';c.font='bold 11px Arial';c.fillText(String(i+1),clamp(p.x+12,8,w-18),clamp(p.y-12,15,h-10));
  });
  c.restore();
 }
}
function draw(){if(!source)return;render(canvas,true);}
async function open(target='cover'){
 if(busy)return;
 const item=host()?.get();
 const selected=target==='cover'?item?.cover:item?.images?.[target];
 if(!item?.sourceSlug||!selected){alert('Bitte zuerst ein gespeichertes Eventfoto öffnen.');return;}
 photoTarget=target;eventKey=item.sourceSlug;state=defaults();editMode='pan';setMode('pan');sync();$('bk-photo-save').textContent='Bearbeitete Kopie speichern (Test)';status.textContent='Foto wird geladen ...';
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
for(const input of dlg.querySelectorAll('input,select'))input.addEventListener('input',()=>{read();syncNumbers();draw();});
function setMode(mode){
 editMode=mode;const corner=mode==='corners';
 $('bk-photo-corner-mode').setAttribute('aria-pressed',String(corner));
 $('bk-photo-pan-mode').setAttribute('aria-pressed',String(!corner));
 canvas.classList.toggle('corner-mode',corner);
 $('bk-photo-instruction').textContent=corner?'Ziehe einen der vier nummerierten Eckpunkte einzeln. 1 = oben links, 2 = oben rechts, 3 = unten rechts, 4 = unten links.':'Ziehe das Foto, um den Ausschnitt zu verschieben.';
 draw();
}
$('bk-photo-pan-mode').onclick=()=>setMode('pan');
$('bk-photo-corner-mode').onclick=()=>setMode('corners');
$('bk-photo-reset').onclick=()=>{state=defaults();sync();draw();};
$('bk-photo-cancel').onclick=close;
dlg.addEventListener('pointerdown',e=>{if(e.target===dlg)close();});
canvas.addEventListener('pointerdown',e=>{
 if(!source||e.button!==0)return;
 const rect=canvas.getBoundingClientRect();
 const px=(e.clientX-rect.left)*canvas.width/rect.width,py=(e.clientY-rect.top)*canvas.height/rect.height;
 if(editMode==='corners'){
  const nearest=cornerPoints.map((p,i)=>({i,d:Math.hypot(clamp(p.x,10,canvas.width-10)-px,clamp(p.y,10,canvas.height-10)-py)})).sort((a,b)=>a.d-b.d)[0];
  if(!nearest||nearest.d>35)return;
  drag={id:e.pointerId,mode:'corner',corner:nearest.i,x:px,y:py,
   dx:state.corners[nearest.i][0],dy:state.corners[nearest.i][1]};
 }else drag={id:e.pointerId,mode:'pan',x:e.clientX,y:e.clientY,px:state.x,py:state.y};
 canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const r=canvas.getBoundingClientRect();
 if(drag.mode==='corner'){
  const px=(e.clientX-r.left)*canvas.width/r.width,py=(e.clientY-r.top)*canvas.height/r.height;
  state.corners[drag.corner]=[clamp(drag.dx+(px-drag.x)*100/canvas.width,-40,40),
    clamp(drag.dy+(py-drag.y)*100/canvas.height,-40,40)];
 }else{
  state.x=clamp(drag.px+(drag.x-e.clientX)*100/Math.max(1,r.width),0,100);
  state.y=clamp(drag.py+(drag.y-e.clientY)*100/Math.max(1,r.height),0,100);
 }
 draw();
});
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
