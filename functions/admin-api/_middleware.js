// RELEASE CANDIDATE safeguard: current Admin backend still targets the TEST branch
// and TEST KV key prefix. Keep its mutating operations disabled on this candidate.
// Production Admin endpoints must be enabled only after a distinct production
// implementation has been reviewed and tested.
export async function onRequest({request,next}) {
 const method=request.method.toUpperCase();
 if(!['GET','HEAD','OPTIONS'].includes(method)){
  return new Response(JSON.stringify({
   error:'Admin-Veröffentlichung in dieser Release-Vorschau noch gesperrt. Bitte keine Inhalte hier bearbeiten.',
   releaseCandidate:true,published:false
  }),{
   status:503,headers:{
    'Content-Type':'application/json; charset=utf-8',
    'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff'
   }
  });
 }
 return next();
}
