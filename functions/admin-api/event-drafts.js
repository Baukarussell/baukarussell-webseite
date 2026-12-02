// List only the authenticated editor's private event drafts in the TEST KV.
// No public GitHub content and no access to other editors' drafts.
import {openSession,getAuthorizedIdentity,json} from '../../src/admin/bk-admin-auth.js';
export async function onRequestGet({request,env}){
 try{
  const session=await openSession(request,env);
  if(!session)return json({error:'GitHub Anmeldung erforderlich.'},401);
  const user=await getAuthorizedIdentity(session.token);
  if(!user||user.user!==session.user)return json({error:'Keine Berechtigung.'},403);
  const kv=env.BK_ADMIN_DRAFTS;
  if(!kv||typeof kv.list!=='function'||typeof kv.get!=='function')
   return json({error:'Privater Cloudflare Entwurfsspeicher fehlt.'},503);
  const prefix='bk:test:v1:event:'+user.user.toLowerCase()+':';
  const names=await kv.list({prefix,limit:150});
  const results=[];
  for(const key of names.keys||[]){
   if(!key.name.startsWith(prefix))continue;
   const data=await kv.get(key.name,'json');
   if(!data||typeof data.title!=='string'||typeof data.slug!=='string')continue;
   results.push({slug:data.slug,title:data.title,slogan:data.slogan||'',date:data.date||'',
    time:data.time||'',location:data.location||'',text:data.text||'',cover:data.cover||'',
    images:Array.isArray(data.images)?data.images:[],partners:Array.isArray(data.partners)?data.partners:[],
    sourceSha:data.sourceSha||'',savedAt:data.savedAt||'',sourceType:'private-draft'});
  }
  results.sort((a,b)=>String(b.savedAt).localeCompare(String(a.savedAt)));
  return json({drafts:results,truncated:!!names.list_complete===false});
 }catch(_){return json({error:'Private Evententwürfe konnten nicht geladen werden.'},503);}
}
