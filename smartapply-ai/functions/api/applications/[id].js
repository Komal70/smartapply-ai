import { json, bodyJson } from '../../lib/http.js';
const allowed=new Set(['queued','in_progress','completed','skipped','failed']);
export async function onRequestPatch({request,env,params}) {
 const b=await bodyJson(request)||{}; if(!allowed.has(b.status)) return json({error:'Invalid status'},400);
 const id=Number(params.id); if(!Number.isInteger(id)||id<1) return json({error:'Invalid application id'},400);
 const r=await env.DB.prepare('UPDATE applications SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(b.status,id).run();
 if(!r.meta?.changes) return json({error:'Application not found'},404);
 return json({ok:true});
}
