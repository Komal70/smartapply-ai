export const json = (data, status=200) => Response.json(data, {status, headers:{'Cache-Control':'no-store'}});
export async function bodyJson(request){try{return await request.json()}catch{return null}}
export const text = (v, max=20000) => String(v ?? '').trim().slice(0,max);
export const numOrNull = v => v === '' || v == null ? null : Number(v);
