import { json, bodyJson, text } from '../lib/http.js';
export async function onRequestGet({env}) {
 const {results=[]}=await env.DB.prepare(`SELECT a.*,j.title,j.company,j.location,j.application_url FROM applications a JOIN jobs j ON j.id=a.job_id ORDER BY a.created_at DESC LIMIT 500`).all();
 return json({applications:results});
}
export async function onRequestPost({request,env}) {
 const b=await bodyJson(request)||{}; const threshold=Math.max(0,Math.min(100,Number(b.threshold??60)));
 const p=await env.DB.prepare('SELECT * FROM profile WHERE id=1').first();
 const {results:jobs=[]}=await env.DB.prepare('SELECT * FROM jobs').all();
 const skillWords=[...new Set(String(p?.skills||'').toLowerCase().match(/[a-z][a-z0-9+#.]{1,}/g)||[])];
 const titleWords=String(p?.target_titles||'').toLowerCase().split(/[,;]/).map(x=>x.trim()).filter(Boolean);
 const locations=String(p?.preferred_locations||'').toLowerCase().split(/[,;]/).map(x=>x.trim()).filter(Boolean);
 let queued=0;
 for(const j of jobs){
  const d=String(j.title+' '+j.description).toLowerCase();
  const hits=skillWords.filter(w=>d.includes(w));
  const titleHit=!titleWords.length||titleWords.some(t=>String(j.title).toLowerCase().includes(t));
  const loc=String(j.location||'').toLowerCase();
  const locHit=!locations.length||locations.some(l=>loc.includes(l))||/remote|anywhere/.test(loc);
  const exp=Number(p?.experience_years)||0;
  const expHit=(j.experience_min==null||exp>=Number(j.experience_min))&&(j.experience_max==null||exp<=Number(j.experience_max));
  const score=Math.min(100,Math.round((skillWords.length?hits.length/skillWords.length*65:0)+(titleHit?20:0)+(locHit?8:0)+(expHit?7:0)));
  if(score<threshold) continue;
  const r=await env.DB.prepare(`INSERT OR IGNORE INTO applications(job_id,match_score,status) VALUES(?,?,'queued')`).bind(j.id,score).run();
  if(r.meta?.changes) queued++;
 }
 return json({ok:true,queued,notice:'Queued for review only. No third-party application was submitted.'});
}