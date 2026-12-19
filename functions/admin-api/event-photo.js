// Persist administrator-approved event images to the existing public TEST branch.
// Original image bytes are retained; no resizing or loss of resolution.
import {openSession,getAuthorizedIdentity,requireCsrf,BK_REPO,BK_BRANCH,json} from '../../src/admin/bk-admin-auth.js';

const MAX_BYTES=15*1024*1024;
function signature(bytes){
 if(bytes.length>3&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return '.jpg';
 if(bytes.length>8&&[137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v))return '.png';
 if(bytes.length>12&&String.fromCharCode(...bytes.subarray(0,4))==='RIFF'
   &&String.fromCharCode(...bytes.subarray(8,12))==='WEBP')return '.webp';
 return '';
}
function base64(bytes){
 let binary='';
 for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return btoa(binary);
}
export async function onRequestPost({request,env}){
 try{
  const session=await openSession(request,env);
  if(!session)return json({error:'Bitte zuerst mit GitHub anmelden.'},401);
  if(!requireCsrf(request,session))return json({error:'Sicherheitsprüfung fehlgeschlagen.'},403);
  const identity=await getAuthorizedIdentity(session.token);
  if(!identity||identity.user!==session.user)return json({error:'Keine GitHub Schreibberechtigung.'},403);
  if(!(request.headers.get('Content-Type')||'').startsWith('multipart/form-data'))
   return json({error:'Bilddatei erforderlich.'},415);
  const form=await request.formData(),file=form.get('file'),slug=form.get('slug');
  if(typeof slug!=='string'||!/^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,119}$/.test(slug)||slug.includes('..'))
   return json({error:'Ungültiger Eventname.'},400);
  if(!file||typeof file.arrayBuffer!=='function'||typeof file.size!=='number'||typeof file.name!=='string')
   return json({error:'Bitte eine echte Bilddatei wählen.'},400);
  if(file.size<100||file.size>MAX_BYTES)return json({error:'Foto zu gross. Maximum 15 MB pro Bild.'},413);
  const bytes=new Uint8Array(await file.arrayBuffer());
  const ext=signature(bytes);
  if(!ext)return json({error:'Nur echte JPG, PNG und WebP Dateien sind erlaubt.'},400);
  const name=String(file.name).replace(/\.[^.]+$/,'').normalize('NFKD')
   .replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,42)||'foto';
  const path='events/uploads/'+slug+'-'+name+'-'+crypto.randomUUID().slice(0,12)+ext;
  const result=await fetch('https://api.github.com/repos/'+BK_REPO+'/contents/'+path,{
   method:'PUT',redirect:'manual',
   headers:{
    Authorization:'Bearer '+session.token,
    Accept:'application/vnd.github+json',
    'X-GitHub-Api-Version':'2022-11-28',
    'User-Agent':'Baukarussell-Test-Event-Upload',
    'Content-Type':'application/json'
   },
   body:JSON.stringify({message:'Store approved event image on test branch',branch:BK_BRANCH,
    content:base64(bytes)})
  });
  if(!result.ok)return json({error:'GitHub konnte das Foto nicht speichern ('+result.status+').'},502);
  const committed=await result.json();
  if(!committed?.content?.sha||!committed?.commit?.sha)
   return json({error:'GitHub hat die Speicherung nicht bestätigt.'},502);
  return json({saved:true,url:'/'+path,size:file.size,filename:file.name,
   branch:BK_BRANCH,publicRepository:true,livePublished:false});
 }catch(_){return json({error:'Foto konnte nicht gespeichert werden. Die übrigen Inhalte bleiben unverändert.'},503);}
}
