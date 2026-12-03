/* Baukarussell TEST: non destructive photo adjustments; edited copy saved only on explicit approval. */
(()=>{
'use strict';
const host=()=>window.BKEventPhotoHost;
const css=document.createElement('style');
css.textContent=`
.bk-photo-dialog{position:fixed;inset:0;z-index:11000;background:#131411d9;display:flex;align-items:center;justify-content:center;padding:14px}
.bk-photo-panel{width:min(1020px,96vw);max-height:96vh;overflow:auto;background:#faf9f5;color:#31332f;border:1px solid #dcd1c1;border-radius:14px;padding:26px;box-shadow:0 15px 60px #0006}
.bk-photo-panel h2{font:500 34px 'Cormorant Garamond',Georgia,serif;margin:0 0 9px;letter-spacing:.01em}
.bk-photo-panel p{font:12px/1.6 Arial,sans-serif;color:#666;margin:7px 0 15px}
.bk-photo-layout{display:grid;grid-template-columns:minmax(280px,1.4fr) minmax(240px,1fr);gap:25px}
.bk-photo-canvas{display:block;width:100%;height:auto;background:#eae8e1;border:1px solid #bfae91;border-radius:5px;cursor:grab;touch-action:none}
.bk-photo-canvas:active{cursor:grabbing}
.bk-photo-controls{display:grid;gap:13px;align-content:start;font:12px Inter,Arial,sans-serif}
.bk-photo-controls label{display:grid;gap:5px}
.bk-photo-controls input,.bk-photo-controls select{width:100%;accent-color:#a98d64}.bk-photo-controls select{appearance:none;-webkit-appearance:none;border:1px solid #dbd2c5;border-radius:7px;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%238a7658' stroke-width='1.8'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 12px center;padding:12px 34px 12px 12px;color:#33362f;font:12px Inter,Arial,sans-serif;cursor:pointer}
.bk-photo-controls input[type=checkbox]{width:auto}
.bk-photo-controls .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.bk-photo-actions{display:flex;justify-content:flex-end;gap:9px;flex-wrap:wrap;margin-top:16px}
.bk-photo-actions button,.bk-photo-controls button,.bk-photo-mode button{border:1px solid #d6cabc;border-radius:7px;padding:11px 15px;background:#fff;color:#30352f;cursor:pointer;font:12px Inter,Arial,sans-serif;transition:background .15s,border-color .15s}.bk-photo-actions button:hover,.bk-photo-controls button:hover,.bk-photo-mode button:hover{background:#f0eadf;border-color:#b6a081}
.bk-photo-actions button.primary{background:#282d28;color:white}
.bk-photo-status{min-height:20px;font:12px Arial,sans-serif;color:#66543a}
.bk-photo-controls .meter{display:flex;align-items:center;justify-content:space-between;gap:7px}
.bk-photo-controls output{font-variant-numeric:tabular-nums;color:#7e613a;background:#f1e9dc;padding:3px 6px;border-radius:4px;min-width:43px;text-align:center}
.bk-photo-controls input[type=range]{background:linear-gradient(to right,#d1c7b6 0 49.8%,#9b8563 49.8% 50.2%,#d1c7b6 50.2% 100%);border-radius:5px}
.bk-photo-tip{font-size:11px;color:#786950}
.bk-photo-canvas.crop-mode{cursor:crosshair}
.bk-photo-mode{display:flex;gap:8px;margin:10px 0}
.bk-photo-mode button[aria-pressed=true]{background:#ebe5da;border-color:#a98d64;color:#443a2d;font-weight:600}
.bk-photo-controls .zero-scale{display:flex;justify-content:space-between;font-size:10px;color:#857861}
.bk-photo-controls .zero-scale span:nth-child(2){font-weight:700;color:#564a38}
.bk-photo-preview-box{margin-top:18px;padding:15px 18px;border:1px solid #ded4c6;border-radius:9px;background:#fff}
.bk-photo-preview-box h3{font:500 22px 'Cormorant Garamond',Georgia,serif;margin:0 0 7px}
.bk-photo-preview-box p{margin:0 0 10px;font-size:11px;color:#79766c}
.bk-photo-result-frame{display:flex;justify-content:center;align-items:center;min-height:115px;max-height:275px;overflow:auto;background:repeating-conic-gradient(#f1f0ee 0 25%,#fafafa 0 50%) 50%/18px 18px;border:1px solid #e5ded3;border-radius:6px;padding:10px}
.bk-photo-result-frame canvas{display:block;max-width:100%;max-height:248px;width:auto;height:auto;border:1px solid #bbb4aa}
.bk-photo-result-description{margin:8px 0 0!important;font-variant-numeric:tabular-nums}
.bk-photo-divider{border-top:1px solid #e8e1d6;margin:3px 0}
.bk-photo-controls .group-label{font:600 11px Inter,Arial,sans-serif;letter-spacing:.09em;text-transform:uppercase;color:#947b55;margin:3px 0 0}
.bk-photo-controls label{color:#464940}
.bk-photo-tip{border-left:2px solid #ccb899;padding-left:10px}
@media(max-width:670px){.bk-photo-result-frame{max-height:220px}}
@media(max-width:670px){.bk-photo-layout{grid-template-columns:1fr}.bk-photo-panel{padding:14px}}
`;
document.head.append(css);
const dlg=document.createElement('div');dlg.className='bk-photo-dialog';dlg.hidden=true;dlg.style.display='none';dlg.setAttribute('role','dialog');dlg.setAttribute('aria-modal','true');dlg.setAttribute('aria-label','Foto korrigieren');
dlg.innerHTML=`<div class="bk-photo-panel">
<h2>Foto bearbeiten</h2><p>Foto zuschneiden, ausrichten und verfeinern. Alle Einstellungen in einem Bereich. Das Original bleibt erhalten.</p>
<div class="bk-photo-layout"><div><canvas class="bk-photo-canvas" id="bk-photo-canvas" width="720" height="480"></canvas>
<p id="bk-photo-instruction">Zuschneiden: Ziehe die L-förmigen Ecken oder die Markierungen in der Mitte jeder Kante. Das Foto bleibt an seinem Platz.</p><div class="bk-photo-mode"><button id="bk-photo-crop-mode" type="button" aria-pressed="true">Zuschneiden</button><button id="bk-photo-pan-mode" type="button" aria-pressed="false">Foto verschieben</button></div><section class="bk-photo-preview-box" aria-label="Ergebnis nach dem Zuschneiden"><h3>Ergebnisvorschau</h3><p>So wird das Foto nach dem Zuschneiden und der Perspektivkorrektur gespeichert.</p><div class="bk-photo-result-frame"><canvas id="bk-photo-result" width="360" height="240" aria-label="Ausschnitt nach Bearbeitung"></canvas></div><p id="bk-photo-result-description" class="bk-photo-result-description"></p></section><div id="bk-photo-status" class="bk-photo-status" role="status" aria-live="polite"></div></div>
<div class="bk-photo-controls">
<div class="group-label">Zuschneiden</div><label>Format <select id="bk-photo-ratio"><option value="free">Freiform</option><option value="original">Original</option><option value="1.7777778">16:9</option><option value="1.3333333">4:3</option><option value="1">Quadrat 1:1</option><option value="0.75">Hochformat 3:4</option></select></label>
<div class="bk-photo-divider"></div><div class="group-label">Ausrichten</div><label><span class="meter">Zoom <output id="bk-photo-zoom-value">0%</output></span><input id="bk-photo-zoom" type="range" min="-100" max="100" step="1" value="0"><span class="zero-scale"><span>−100</span><span>0</span><span>+100</span></span></label>
<label><span class="meter">Gerade richten <output id="bk-photo-rotate-value">0°</output></span><input id="bk-photo-rotate" type="range" min="-15" max="15" step="0.5" value="0"><span class="zero-scale"><span>−15°</span><span>0</span><span>+15°</span></span></label>
<label><span class="meter">Perspektive horizontal <output id="bk-photo-horizontal-value">0</output></span><input id="bk-photo-horizontal" type="range" min="-20" max="20" step="1" value="0"><span class="zero-scale"><span>−20</span><span>0</span><span>+20</span></span></label>
<label><span class="meter">Perspektive vertikal <output id="bk-photo-vertical-value">0</output></span><input id="bk-photo-vertical" type="range" min="-20" max="20" step="1" value="0"><span class="zero-scale"><span>−20</span><span>0</span><span>+20</span></span></label>
<p class="bk-photo-tip">Alle Regler beginnen in der Mitte bei 0. Horizontal korrigiert die linke oder rechte Seite, vertikal die obere oder untere Seite.</p>
<div class="two"><label><span><input id="bk-photo-flipx" type="checkbox"> Horizontal spiegeln</span></label><label><span><input id="bk-photo-flipy" type="checkbox"> Vertikal spiegeln</span></label></div>
<div class="bk-photo-divider"></div><div class="group-label">Farbe und Licht</div><label>Filter <select id="bk-photo-filter"><option value="none">Ohne Filter</option><option value="warm">Warm</option><option value="vivid">Lebendig</option><option value="soft">Sanft</option><option value="mono">Schwarzweiss</option></select></label>
<div class="two"><label><span class="meter">Helligkeit <output id="bk-photo-brightness-value">0</output></span><input id="bk-photo-brightness" type="range" min="75" max="125" value="100"></label><label><span class="meter">Kontrast <output id="bk-photo-contrast-value">0</output></span><input id="bk-photo-contrast" type="range" min="75" max="125" value="100"></label></div>
<button id="bk-photo-reset" type="button">Alle Korrekturen zurücksetzen</button>
</div></div>
<div class="bk-photo-actions"><button type="button" id="bk-photo-cancel">Abbrechen</button><button class="primary" type="button" id="bk-photo-save">Bearbeitete Kopie speichern (Test)</button></div>
</div>`;
document.body.append(dlg);
const $=id=>dlg.querySelector('#'+id),canvas=$('bk-photo-canvas'),status=$('bk-photo-status');
let source=null,eventKey=null,photoTarget=null,drag=null,busy=false;
const defaults=()=>({ratio:'free',zoom:100,rotate:0,horizontal:0,vertical:0,flipx:false,flipy:false,filter:'none',brightness:100,contrast:100,x:50,y:50,crop:{x:0,y:0,w:1,h:1}});
let editMode='crop',cropEdited=false;
let state=defaults();
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function read(){
 for(const k of ['ratio','filter'])state[k]=$('bk-photo-'+k).value;
 for(const k of ['rotate','horizontal','vertical','brightness','contrast'])state[k]=Number($('bk-photo-'+k).value);
 state.zoom=100+Number($('bk-photo-zoom').value);
 state.flipx=$('bk-photo-flipx').checked;state.flipy=$('bk-photo-flipy').checked;
}
function sync(){
 for(const [k,v] of Object.entries(state)){const el=$('bk-photo-'+k);if(!el)continue;if(el.type==='checkbox')el.checked=v;else if(k==='zoom')el.value=v-100;else el.value=v;}
 syncNumbers();
}
function syncNumbers(){
 for(const k of ['zoom','rotate','horizontal','vertical','brightness','contrast']){
  const out=$('bk-photo-'+k+'-value');if(!out)continue;
  const n=Number(state[k]),v=k==='zoom'||k==='brightness'||k==='contrast'?n-100:n;
  out.textContent=(v>0?'+':'')+v+(k==='zoom'||k==='brightness'||k==='contrast'?'%':k==='rotate'?'°':'');
 }
}
function aspect(){return source.width/source.height;}
function dimensions(preview){
 const aspectValue=aspect();
 if(preview){const w=720,h=Math.round(w/aspectValue);return {w,h};}
 const maxDim=4000;
 const safeScale=Math.min(1,maxDim/Math.max(source.width,source.height));
 const w=Math.max(1,Math.round(source.width*safeScale));
 return {w,h:Math.max(1,Math.round(w/aspectValue))};
}
function constrainCrop(rect){
 const x=clamp(rect.x,0,.99),y=clamp(rect.y,0,.99);
 const w=clamp(rect.w,.02,1-x),h=clamp(rect.h,.02,1-y);
 return {x,y,w,h};
}
function setRatio(ratio){
 state.ratio=ratio;const imageRatio=aspect();
 if(ratio==='free'||ratio==='original'){state.crop={x:0,y:0,w:1,h:1};return;}
 const desired=Number(ratio);let w=1,h=1;
 if(desired>imageRatio)h=imageRatio/desired;else w=desired/imageRatio;
 state.crop={x:(1-w)/2,y:(1-h)/2,w,h};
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
 const scale=Math.max(w/source.width,h/source.height)*Math.max(.01,state.zoom/100);
 const iw=source.width*scale,ih=source.height*scale;
 const ox=w/2+(50-state.x)*Math.max(0,iw-w)/100,oy=h/2+(50-state.y)*Math.max(0,ih-h)/100;
 const halfW=iw/2,halfH=ih/2;
 // One centered horizontal adjustment: positive narrows the right edge;
 // negative narrows the left edge while the other side stays fixed.
 const shrinkRight=Math.max(0,state.horizontal)/100;
 const shrinkLeft=Math.max(0,-state.horizontal)/100;
 const shrinkTop=Math.max(0,state.vertical)/100;
 const shrinkBottom=Math.max(0,-state.vertical)/100;
 const corners=[
 [-halfW,-halfH+shrinkLeft*ih/2],
 [halfW,-halfH+shrinkRight*ih/2],
 [halfW,halfH-shrinkRight*ih/2],
 [-halfW,halfH-shrinkLeft*ih/2]
 ];
 corners[0][0]+=shrinkTop*iw/2;corners[1][0]-=shrinkTop*iw/2;
 corners[2][0]-=shrinkBottom*iw/2;corners[3][0]+=shrinkBottom*iw/2;
 const a=state.rotate*Math.PI/180,co=Math.cos(a),si=Math.sin(a);
 return corners.map(([x,y])=>({
  x:ox+((state.flipx?-x:x)*co-(state.flipy?-y:y)*si),
  y:oy+((state.flipx?-x:x)*si+(state.flipy?-y:y)*co)
 }));
}
function pointInQuad(p,poly){
 let sign=0;
 for(let i=0;i<4;i++){
  const a=poly[i],b=poly[(i+1)%4];
  const cross=(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);
  if(Math.abs(cross)<.001)continue;
  if(!sign)sign=Math.sign(cross);
  else if(sign*Math.sign(cross)<0)return false;
 }
 return true;
}
function autoFitCropToPhoto(){
 if(!source||cropEdited)return;
 const {w,h}=dimensions(true),quad=geometry(w,h);
 const ratio=state.ratio==='free'||state.ratio==='original'?w/h:Number(state.ratio);
 // Fit a rectangular crop inside the visible transformed image.
 // Only automatic while the user has not manually moved a crop handle.
 let maxWidth=Math.min(w,h*ratio),maxHeight=maxWidth/ratio;
 if(maxHeight>h){maxHeight=h;maxWidth=h*ratio;}
 const cx=w/2,cy=h/2;
 const fits=t=>{
  const dx=maxWidth*t/2,dy=maxHeight*t/2;
  return [[cx-dx,cy-dy],[cx+dx,cy-dy],[cx+dx,cy+dy],[cx-dx,cy+dy]]
   .every(([x,y])=>x>=0&&x<=w&&y>=0&&y<=h&&pointInQuad({x,y},quad));
 };
 let low=0,high=1;
 for(let i=0;i<18;i++){const mid=(low+high)/2;if(fits(mid))low=mid;else high=mid;}
 const fw=Math.max(w*.1,maxWidth*low*.992),fh=Math.max(h*.1,maxHeight*low*.992);
 if(!fits(Math.min(1,low*.992))&&low<.12)return;
 state.crop=constrainCrop({x:(cx-fw/2)/w,y:(cy-fh/2)/h,w:fw/w,h:fh/h});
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
function drawBase(target,preview){
 if(!source)return;
 const {w,h}=dimensions(preview);target.width=w;target.height=h;
 const c=target.getContext('2d');if(!c)return;
 c.fillStyle='#f7f6f2';c.fillRect(0,0,w,h);
 const corners=geometry(w,h),cols=preview?10:20,rows=preview?10:20;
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
}
function cropPixels(w,h){
 const rect=constrainCrop(state.crop);
 const x=Math.round(rect.x*w),y=Math.round(rect.y*h);
 return {x,y,w:Math.max(1,Math.min(w-x,Math.round(rect.w*w))),h:Math.max(1,Math.min(h-y,Math.round(rect.h*h)))};
}
function drawCropOverlay(){
 if(!source||editMode!=='crop')return;
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 const b=cropPixels(w,h),x=b.x,y=b.y,right=x+b.w,bottom=y+b.h;
 c.save();c.fillStyle='rgba(0,0,0,.38)';
 c.fillRect(0,0,w,y);c.fillRect(0,y,x,b.h);c.fillRect(right,y,w-right,b.h);c.fillRect(0,bottom,w,h-bottom);
 c.lineWidth=2;c.strokeStyle='#22251f';c.strokeRect(x,y,b.w,b.h);
 c.strokeStyle='rgba(25,28,25,.67)';c.lineWidth=1;
 for(const t of [1/3,2/3]){
  c.beginPath();c.moveTo(x+b.w*t,y);c.lineTo(x+b.w*t,bottom);c.stroke();
  c.beginPath();c.moveTo(x,y+b.h*t);c.lineTo(right,y+b.h*t);c.stroke();
 }
 c.lineWidth=5;c.strokeStyle='#141b17';const len=Math.min(28,b.w/5,b.h/5);
 const corners=[[x,y,1,1],[right,y,-1,1],[right,bottom,-1,-1],[x,bottom,1,-1]];
 for(const [cx,cy,dx,dy] of corners){c.beginPath();c.moveTo(cx+dx*len,cy);c.lineTo(cx,cy);c.lineTo(cx,cy+dy*len);c.stroke();}
 for(const [mx,my,horizontal] of [[x+b.w/2,y,true],[x+b.w/2,bottom,true],[x,y+b.h/2,false],[right,y+b.h/2,false]]){
  c.beginPath();if(horizontal){c.moveTo(mx-12,my);c.lineTo(mx+12,my);}
  else{c.moveTo(mx,my-12);c.lineTo(mx,my+12);}c.stroke();
 }
 c.restore();
}
function render(target,preview){
 if(preview){drawBase(target,true);drawCropOverlay();return;}
 const full=document.createElement('canvas');drawBase(full,false);
 const rect=cropPixels(full.width,full.height);
 target.width=rect.w;target.height=rect.h;
 target.getContext('2d').drawImage(full,rect.x,rect.y,rect.w,rect.h,0,0,rect.w,rect.h);
}
const resultCanvas=$('bk-photo-result');
let resultPending=0;
function updateResultPreview(){
 if(!source)return;
 // Preview uses the same base pixels as the crop tool and the same crop
 // rectangle as the eventual exported copy. Handles are not part of the output.
 const box=cropPixels(canvas.width,canvas.height);
 const ctx=resultCanvas.getContext('2d');if(!ctx)return;
 const maxW=460,maxH=260;
 const scale=Math.min(1,maxW/box.w,maxH/box.h);
 resultCanvas.width=Math.max(1,Math.round(box.w*scale));
 resultCanvas.height=Math.max(1,Math.round(box.h*scale));
 ctx.drawImage(canvas,box.x,box.y,box.w,box.h,0,0,resultCanvas.width,resultCanvas.height);
 $('bk-photo-result-description').textContent='Sichtbarer Ausschnitt: '+Math.round(state.crop.w*100)+'% Breite · '+Math.round(state.crop.h*100)+'% Höhe';
}
function draw(){
 if(!source)return;
 // Draw without handles first to keep the live result accurate.
 drawBase(canvas,true);
 updateResultPreview();
 drawCropOverlay();
}
async function open(target='cover'){
 if(busy)return;
 const item=host()?.get();
 const selected=target==='cover'?item?.cover:item?.images?.[target];
 if(!item?.sourceSlug||!selected){alert('Bitte zuerst ein gespeichertes Eventfoto öffnen.');return;}
 photoTarget=target;eventKey=item.sourceSlug;state=defaults();cropEdited=false;editMode='crop';setMode('crop');sync();$('bk-photo-save').textContent='Bearbeitete Kopie speichern (Test)';status.textContent='Foto wird geladen ...';
 dlg.hidden=false;dlg.style.display='flex';
 try{
  const response=await fetch(selected,{credentials:'same-origin',cache:'no-store'});
  if(!response.ok)throw Error('Foto konnte nicht geladen werden.');
  const blob=await response.blob();
  source=await createImageBitmap(blob);
  autoFitCropToPhoto();draw();status.textContent='Vorschau bereit. Noch nichts gespeichert.';
 }catch(e){status.textContent=e.message||'Foto konnte nicht geöffnet werden.';source=null;}
}
function close(){if(busy)return;dlg.hidden=true;dlg.style.display='none';source?.close?.();source=null;eventKey=null;photoTarget=null;drag=null;}
for(const input of dlg.querySelectorAll('input,select'))input.addEventListener('input',()=>{
 const oldRatio=state.ratio;read();
 if(state.ratio!==oldRatio&&source){setRatio(state.ratio);cropEdited=false;}
 if(source&&!cropEdited&&['bk-photo-horizontal','bk-photo-vertical','bk-photo-rotate','bk-photo-zoom'].includes(document.activeElement?.id))autoFitCropToPhoto();
 syncNumbers();draw();
});
function setMode(mode){
 editMode=mode;const crop=mode==='crop';
 $('bk-photo-crop-mode').setAttribute('aria-pressed',String(crop));
 $('bk-photo-pan-mode').setAttribute('aria-pressed',String(!crop));
 canvas.classList.toggle('crop-mode',crop);
 $('bk-photo-instruction').textContent=crop?
 'Ziehe die L-förmigen Ecken oder die Markierungen an der Rahmenkante, um das Bild frei zuzuschneiden.':
 'Ziehe das Foto, um seinen Inhalt im Ausschnitt zu verschieben.';
 draw();
}
$('bk-photo-pan-mode').onclick=()=>setMode('pan');
$('bk-photo-crop-mode').onclick=()=>setMode('crop');
$('bk-photo-reset').onclick=()=>{state=defaults();cropEdited=false;sync();autoFitCropToPhoto();draw();};
$('bk-photo-cancel').onclick=close;
dlg.addEventListener('pointerdown',e=>{if(e.target===dlg)close();});
function pointerLocation(e){
 const b=canvas.getBoundingClientRect();
 return {x:(e.clientX-b.left)*canvas.width/b.width,y:(e.clientY-b.top)*canvas.height/b.height};
}
function cropHit(p){
 const b=cropPixels(canvas.width,canvas.height);
 const x=b.x,y=b.y,r=x+b.w,bt=y+b.h,midX=x+b.w/2,midY=y+b.h/2;
 const targets=[['tl',x,y],['tr',r,y],['br',r,bt],['bl',x,bt],['top',midX,y],['bottom',midX,bt],['left',x,midY],['right',r,midY]];
 const selected=targets.map(([name,a,b])=>({name,d:Math.hypot(p.x-a,p.y-b)})).sort((a,b)=>a.d-b.d)[0];
 return selected&&selected.d<35?selected.name:null;
}
canvas.addEventListener('pointerdown',e=>{
 if(!source||e.button!==0)return;
 const p=pointerLocation(e);
 drag=editMode==='crop'?{id:e.pointerId,mode:'crop',edge:cropHit(p),p,initial:{...state.crop}}:
  {id:e.pointerId,mode:'pan',clientX:e.clientX,clientY:e.clientY,x:state.x,y:state.y};
 if(drag.mode==='crop'&&!drag.edge){drag=null;return;}
 canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 if(drag.mode==='pan'){
  const rect=canvas.getBoundingClientRect();
  state.x=clamp(drag.x+(drag.clientX-e.clientX)*100/Math.max(1,rect.width),0,100);
  state.y=clamp(drag.y+(drag.clientY-e.clientY)*100/Math.max(1,rect.height),0,100);
 }else{
  const p=pointerLocation(e),i=drag.initial;
  const dx=(p.x-drag.p.x)/canvas.width,dy=(p.y-drag.p.y)/canvas.height;
  let l=i.x,r=i.x+i.w,t=i.y,b=i.y+i.h;
  if(['tl','bl','left'].includes(drag.edge))l=clamp(l+dx,0,r-.02);
  if(['tr','br','right'].includes(drag.edge))r=clamp(r+dx,l+.02,1);
  if(['tl','tr','top'].includes(drag.edge))t=clamp(t+dy,0,b-.02);
  if(['bl','br','bottom'].includes(drag.edge))b=clamp(b+dy,t+.02,1);
  state.crop={x:l,y:t,w:r-l,h:b-t};cropEdited=true;
  if(state.ratio!=='free'){$('bk-photo-ratio').value='free';state.ratio='free';}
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
