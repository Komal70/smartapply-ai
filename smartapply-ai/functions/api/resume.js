import { json } from '../lib/http.js';
export async function onRequestPost({request,env}) {
  const form = await request.formData(); const file = form.get('resume');
  if(!file || typeof file === 'string') return json({error:'Resume file is required'},400);
  const name = String(file.name || 'resume').toLowerCase();
  if(!name.endsWith('.pdf') && !name.endsWith('.docx')) return json({error:'Only PDF and DOCX files are allowed'},400);
  if(file.size > 8*1024*1024) return json({error:'Maximum resume size is 8 MB'},400);
  const key = `resume/${crypto.randomUUID()}-${name.replace(/[^a-z0-9._-]/g,'_')}`;
  await env.RESUMES.put(key,file.stream(),{httpMetadata:{contentType:file.type || 'application/octet-stream'}});
  await env.DB.prepare('UPDATE profile SET updated_at=CURRENT_TIMESTAMP WHERE id=1').run();
  return json({ok:true,filename:file.name,key});
}