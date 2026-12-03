// Explicit TEST-only release of one fully saved private event draft.
// Fails closed on GitHub SHA conflicts; does not accept unpublished event data in the request.
import {openSession,getAuthorizedIdentity,requireCsrf,BK_REPO,BK_BRANCH,json} from '../../src/admin/bk-admin-auth.js';

function encode(value){
 const bytes=new TextEncoder().encode(value);let out='';
 for(let i=0;i<bytes.length;i+=8192)out+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return btoa(out);
}
function scalar(value){return JSON.stringify(String(value||'').replace(/[\r\n]/g,' ').trim());}
function sourceFromDraft(d){
 const header=[
  'title: '+scalar(d.title),
  'subtitle: '+scalar(d.slogan),
  'location: '+scalar(d.location),
  'date: '+d.date,
  'time: '+(d.time||'18:00'),
  'image: '+scalar(d.cover||''),
  'cover_position: '+encodeURIComponent(JSON.stringify(d.coverPosition||{x:50,y:50,zoom:100,fit:'cover'})),
  'galerie:'
 ];
 for(const image of d.images)header.push('  - image: '+scalar(image));
 if(d.partners?.length)header.push('partners_data: '+encodeURIComponent(JSON.stringify(d.partners)));
 return '---\n'+header.join('\n')+'\n---\n'+(d.text||'').replace(/\r\n?/g,'\n').trim()+'\n';
}
export async function onRequestPost({request,env}){
 try{
  const session=await openSession(request,env);
  if(!session)return json({error:'Bitte mit GitHub anmelden.'},401);
  if(!requireCsrf(request,session))return json({error:'Sicherheitsprüfung fehlgeschlagen.'},403);
  const identity=await getAuthorizedIdentity(session.token);
  if(!identity||identity.user!==session.user)return json({error:'Keine GitHub Schreibberechtigung.'},403);
  if(!(request.headers.get('Content-Type')||'').startsWith('application/json'))return json({error:'JSON erforderlich.'},415);
  const raw=await request.text();
  if(raw.length>2000)return json({error:'Ungültiger Publikationsauftrag.'},413);
  let body;try{body=JSON.parse(raw)}catch(_){return json({error:'Ungültiger Auftrag.'},400)}
  const slug=body?.slug;
  if(body?.confirm!=='publish-test-event'||typeof slug!=='string'||!/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,119}$/.test(slug)||slug.includes('..'))
   return json({error:'Testfreigabe muss ausdrücklich bestätigt werden.'},400);
  const kv=env.BK_ADMIN_DRAFTS;
  if(!kv||typeof kv.get!=='function'||typeof kv.put!=='function')return json({error:'Privater Entwurfsspeicher fehlt.'},503);
  const key='bk:test:v1:event:'+identity.user.toLowerCase()+':'+slug;
  const d=await kv.get(key,'json');
  if(!d||d.slug!==slug||!d.title?.trim())return json({error:'Bitte zuerst den Evententwurf speichern.'},409);
  if(typeof body.expectedSavedAt!=='string'||!body.expectedSavedAt||
     body.expectedSavedAt!==d.savedAt)
   return json({error:'Der zuletzt gespeicherte Entwurf ist noch nicht synchronisiert. Bitte Entwurf prüfen und erneut veröffentlichen.'},409);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(d.date||'')||Number.isNaN(Date.parse(d.date+'T12:00:00Z')))
   return json({error:'Bitte ein gültiges Eventdatum eintragen.'},400);
  if(!Array.isArray(d.images)||d.images.length>120||!Array.isArray(d.partners)||d.partners.length>50)
   return json({error:'Ungültige Eventdaten.'},400);
  const media=src=>typeof src==='string'&&src.length<350&&/^\/(?:logos|events|uploads)\//.test(src)&&!src.includes('..')&&!src.includes('?')&&!src.includes('#');
  if(!d.cover)return json({error:'Bitte vor der Testveröffentlichung ein eigenes Titelbild hochladen.'},400);
  if(!media(d.cover)||d.images.some(x=>!media(x)))return json({error:'Einige Bilder sind nicht dauerhaft gespeichert.'},400);
  if(d.partners.some(p=>!p||typeof p.name!=='string'||typeof p.role!=='string'))return json({error:'Ungültige Partnerangaben.'},400);
  const ghUrl='https://api.github.com/repos/'+BK_REPO+'/contents/events/'+encodeURIComponent(slug)+'.md';
  const headers={Authorization:'Bearer '+session.token,Accept:'application/vnd.github+json',
   'X-GitHub-Api-Version':'2022-11-28','User-Agent':'Baukarussell-Test-Event-Publisher',
   'Content-Type':'application/json'};
  const present=await fetch(ghUrl+'?ref='+encodeURIComponent(BK_BRANCH),{headers,redirect:'manual'});
  let sha='';
  if(present.ok){
   const existing=await present.json();sha=existing.sha;
   // Never silently erase unknown frontmatter settings from an existing file.
   try{
    const bytes=Uint8Array.from(atob(String(existing.content||'').replace(/\s+/g,'')),c=>c.charCodeAt(0));
    const source=new TextDecoder().decode(bytes);
    const block=source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
    if(!block)return json({error:'Die bestehende Eventdatei hat ein unbekanntes Format. Kein Überschreiben.'},409);
    const fields=block[1].split(/\r?\n/).filter(x=>/^[A-Za-z_]+:/.test(x)).map(x=>x.split(':')[0]);
    const allowed=new Set(['title','subtitle','location','date','time','image','galerie','gallery','partners_data','cover_position']);
    if(fields.some(x=>!allowed.has(x)))return json({error:'Der Event enthält zusätzliche Angaben, die zuerst geprüft werden müssen. Kein Überschreiben.'},409);
   }catch(_){return json({error:'Bestehende Eventdatei konnte nicht sicher gelesen werden.'},502)}
  }
  else if(present.status!==404)return json({error:'GitHub Eventquelle konnte nicht geprüft werden.'},502);
  // New drafts may only create absent files; existing drafts must match exactly.
  if(sha!==String(d.sourceSha||''))return json({error:'Der Event wurde seit dem letzten Speichern in GitHub geändert. Bitte Original neu öffnen und Änderungen prüfen.'},409);
  const markdown=sourceFromDraft(d);
  const response=await fetch(ghUrl,{method:'PUT',headers,redirect:'manual',body:JSON.stringify({
   message:'Publish approved event '+slug+' to website TEST branch',
   branch:BK_BRANCH,content:encode(markdown),...(sha?{sha}:{})
  })});
  if(response.status===409||response.status===422)return json({error:'GitHub hat zwischenzeitlich Änderungen festgestellt. Bitte neu laden.'},409);
  if(!response.ok)return json({error:'GitHub Eventveröffentlichung fehlgeschlagen ('+response.status+').'},502);
  const saved=await response.json();
  if(!saved?.commit?.sha||!saved?.content?.sha)return json({error:'GitHub Rückmeldung unvollständig.'},502);
  // Keep the draft's SHA in sync before touching the public index. If the index
  // update later fails, the same draft can safely retry without overwriting others.
  let draftSynced=true;
  try{await kv.put(key,JSON.stringify({...d,sourceSha:saved.content.sha,publishedTestAt:new Date().toISOString()}))}
  catch(_){draftSynced=false}
  const listUrl='https://api.github.com/repos/'+BK_REPO+'/contents/events-data.json';
  const previous=await fetch(listUrl+'?ref='+encodeURIComponent(BK_BRANCH),{headers,redirect:'manual'});
  if(!previous.ok)return json({error:'Eventdatei gesichert, aber die öffentliche Eventliste konnte nicht geladen werden. Bitte erneut veröffentlichen.',sourceSha:saved.content.sha,partial:true},502);
  const oldIndex=await previous.json();
  let entries;
  try{
   const binary=atob(String(oldIndex.content||'').replace(/\s+/g,''));
   const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
   entries=JSON.parse(new TextDecoder().decode(bytes));
  }catch(_){return json({error:'Eventdatei gesichert, aber Eventliste ist nicht lesbar. Keine Überschreibung durchgeführt.',sourceSha:saved.content.sha,partial:true},502)}
  if(!Array.isArray(entries))return json({error:'Eventliste hat ein unerwartetes Format. Keine Überschreibung durchgeführt.',sourceSha:saved.content.sha,partial:true},502);
  const publicEvent={slug,title:d.title,subtitle:d.slogan,date:d.date,time:d.time,
   location:d.location,image:d.cover||'',coverPosition:d.coverPosition||{x:50,y:50,zoom:100,fit:'cover'},gallery:d.images,partners:d.partners,body:d.text,year:d.date.slice(0,4)};
  const next=entries.filter(e=>e&&e.slug!==slug);
  next.push(publicEvent);
  next.sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
  const publishedIndex=await fetch(listUrl,{method:'PUT',headers,redirect:'manual',body:JSON.stringify({
   message:'Refresh public event list for '+slug+' on TEST',
   branch:BK_BRANCH,sha:oldIndex.sha,content:encode(JSON.stringify(next,null,2)+'\n')
  })});
  if(!publishedIndex.ok)return json({error:'Eventdatei wurde gespeichert, aber die Eventliste noch nicht aktualisiert. Bitte erneut veröffentlichen.',sourceSha:saved.content.sha,partial:true},502);
  const indexResult=await publishedIndex.json();
  if(!indexResult?.content?.sha||!indexResult?.commit?.sha)return json({error:'Eventliste wurde nicht bestätigt.',sourceSha:saved.content.sha,partial:true},502);
  return json({published:true,indexed:true,testOnly:true,livePublished:false,slug,branch:BK_BRANCH,
   commit:indexResult.commit.sha,sourceSha:saved.content.sha,draftSynced});
 }catch(_){return json({error:'Event konnte nicht im Testbranch veröffentlicht werden.'},503)}
}
