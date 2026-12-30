export async function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  if (!url.pathname.startsWith('/api/')) return next();
  if (!env.ADMIN_TOKEN) return Response.json({ error: 'Server is not configured: ADMIN_TOKEN is missing.' }, { status: 503 });
  const supplied = request.headers.get('Authorization') || '';
  if (supplied !== `Bearer ${env.ADMIN_TOKEN}`) return Response.json({ error: 'Unauthorized. Check your API token.' }, { status: 401 });
  return next();
}