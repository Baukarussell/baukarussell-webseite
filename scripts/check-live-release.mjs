/**
 * Baukarussell publication safety check.
 * Run with: node scripts/check-live-release.mjs
 * This is a read-only check. It never deploys or modifies files.
 *
 * A TEST branch is expected to FAIL. Release candidate must be cleaned,
 * independently verified and explicitly approved before deployment.
 */
import {readFile,readdir} from 'node:fs/promises';
const failures=[],notes=[];
const read=path=>readFile(path,'utf8');
const files=[
 'src/admin/bk-admin-auth.js',
 'functions/admin-api/publish-event.js',
 'functions/admin-api/publish-members.js',
 'functions/admin-api/event-photo.js',
 'events.html','events/sablier.html','events/montblanc.html',
 'events/detail.html','js/event-navigation.js'
];
const sources={};
for(const file of files){
 try{sources[file]=await read(file)}
 catch{failures.push('Required file missing: '+file)}
}
const auth=sources['src/admin/bk-admin-auth.js']||'';
if(/export const BK_BRANCH\s*=\s*['"]presentation-recovery-2026-11-10['"]/.test(auth)){
 failures.push('Admin source still targets the GitHub TEST branch.');
}
if(!/BK_BRANCH/.test(auth))failures.push('Admin target branch cannot be verified.');
for(const file of ['functions/admin-api/publish-event.js','functions/admin-api/publish-members.js','functions/admin-api/event-photo.js']){
 const src=sources[file]||'';
 if(/testOnly:true|livePublished:false|publish-test-event|Testbranch|TEST branch|TEST-only|TEST branch/i.test(src)){
  failures.push('TEST-specific write or publishing workflow needs production review: '+file);
 }
}
const data=await read('events-data.json').then(JSON.parse).catch(()=>null);
if(!Array.isArray(data))failures.push('Public events-data.json missing or invalid.');
else{
 const testEvents=data.filter(e=>/\btest\b/i.test(String(e.title||''))||/test-event/i.test(String(e.slug||'')));
 if(testEvents.length)failures.push('Test events still appear in the public index: '+testEvents.map(e=>e.slug).join(', '));
}
const mdFiles=await readdir('events').catch(()=>[]);
const testMarkdown=mdFiles.filter(f=>/test-event/i.test(f)&&f.endsWith('.md'));
if(testMarkdown.length)failures.push('Test Markdown event files remain in release: '+testMarkdown.join(', '));
for(const file of ['events/sablier.html','events/montblanc.html','events/detail.html','js/event-navigation.js']){
 const src=sources[file]||'';
 if(src.includes('baukarussell-test-event-2027-01-15'))failures.push('Public navigation references a test event: '+file);
}
notes.push('Cloudflare production binding and OAuth callback must be verified in production.');
notes.push('Admin draft KV must be separate from the TEST namespace.');
notes.push('Confirm the Montblanc event date (22 or 23 October 2026).');
notes.push('Confirm final legal text, photo consent, site backup and production deployment.');
notes.push('Explicit final authorization is mandatory before changing main or DNS.');
console.log('Baukarussell release check ('+new Date().toISOString()+')');
for(const problem of failures)console.error('BLOCKED: '+problem);
for(const note of notes)console.log('REVIEW: '+note);
if(failures.length){
 console.error('NOT READY: '+failures.length+' blocking issue(s). Nothing was published.');
 process.exitCode=1;
}else console.log('Static checks passed; manual checks and approval remain mandatory.');
