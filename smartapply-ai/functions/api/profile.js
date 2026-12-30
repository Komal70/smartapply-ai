import { json, bodyJson, text } from '../lib/http.js';
export async function onRequestGet({env}) {
  const row = await env.DB.prepare('SELECT * FROM profile WHERE id=1').first();
  return json({profile:row || {}});
}
export async function onRequestPut({request,env}) {
  const p = await bodyJson(request); if(!p) return json({error:'Invalid JSON'},400);
  await env.DB.prepare(`UPDATE profile SET full_name=?, email=?, target_titles=?, skills=?, experience_years=?, preferred_locations=?, min_salary=?, updated_at=CURRENT_TIMESTAMP WHERE id=1`)
    .bind(text(p.full_name,160),text(p.email,240),text(p.target_titles,1000),text(p.skills,5000),Math.max(0,Math.min(60,Number(p.experience_years)||0)),text(p.preferred_locations,1000),text(p.min_salary,100)).run();
  return json({ok:true});
}