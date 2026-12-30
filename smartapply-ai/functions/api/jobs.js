import { json, bodyJson, text } from '../lib/http.js';
export async function onRequestGet({env}) {
 const {results=[]}=await env.DB.prepare('SELECT * FROM jobs ORDER BY created_at DESC LIMIT 500').all();
 return json({jobs:results});
}
export async function onRequestPost({request,env}) {
 const arr=await bodyJson(request); if(!Array.isArray(arr) || arr.length>200) return json({error:'Send an array of up to 200 jobs'},400);
 let inserted=0;
 for(const j of arr){
  if(!j || !text(j.title,240) || !text(j.description,20000)) continue;
  const source=text(j.source||'manual',80), external=text(j.external_id||crypto.randomUUID(),180);
  await env.DB.prepare(`INSERT INTO jobs(source,external_id,title,company,location,description,experience_min,experience_max,salary_text,application_url)
   VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(source,external_id) DO UPDATE SET title=excluded.title,company=excluded.company,location=excluded.location,description=excluded.description,experience_min=excluded.experience_min,experience_max=excluded.experience_max,salary_text=excluded.salary_text,application_url=excluded.application_url`)
   .bind(source,external,text(j.title,240),text(j.company,240),text(j.location,240),text(j.description,20000),j.experience_min==null?null:Number(j.experience_min),j.experience_max==null?null:Number(j.experience_max),text(j.salary_text,200),text(j.application_url,2000)).run();
  inserted++;
 }
 return json({ok:true,processed:inserted});
}