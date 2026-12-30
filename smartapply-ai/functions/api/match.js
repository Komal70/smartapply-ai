import { json, bodyJson } from '../lib/http.js';
const words = s => [...new Set(String(s||'').toLowerCase().match(/[a-z][a-z0-9+#.]{1,}/g)||[])];
export async function onRequestPost({request,env}) {
 const input=await bodyJson(request)||{}; const threshold=Math.max(0,Math.min(100,Number(input.threshold??60)));
 const p=await env.DB.prepare('SELECT * FROM profile WHERE id=1').first();
 const {results:jobs=[]}=await env.DB.prepare('SELECT * FROM jobs ORDER BY created_at DESC LIMIT 500').all();
 const skills=words(p?.skills), titles=words(p?.target_titles), locations=words(p?.preferred_locations);
 const exp=Number(p?.experience_years)||0;
 const matches=jobs.map(j=>{
  const desc=words(`${j.title} ${j.description}`); const set=new Set(desc);
  const skillHits=skills.filter(w=>set.has(w)); const titleHits=titles.filter(w=>String(j.title).toLowerCase().includes(w));
  const locText=String(j.location||'').toLowerCase();
  const locHit=!locations.length || locations.some(w=>locText.includes(w)) || /remote|anywhere/.test(locText);
  const expHit=(j.experience_min==null||exp>=Number(j.experience_min))&&(j.experience_max==null||exp<=Number(j.experience_max));
  const skillScore=skills.length?Math.round(skillHits.length/skills.length*65):0;
  const titleScore=titles.length?(titleHits.length?20:0):10;
  const score=Math.max(0,Math.min(100,skillScore+titleScore+(locHit?8:0)+(expHit?7:0)));
  return {job_id:j.id,title:j.title,company:j.company,location:j.location,score,eligible:score>=threshold,matched_skills:skillHits.slice(0,20),application_url:j.application_url};
 }).sort((a,b)=>b.score-a.score);
 return json({threshold,matches});
}