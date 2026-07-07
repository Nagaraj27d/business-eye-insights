function authorized(request, env) {
  const auth = request.headers.get("Authorization");
  if (!auth || !auth.startsWith("Basic ")) return false;
  const decoded = atob(auth.slice(6));
  const idx = decoded.indexOf(":");
  if (idx === -1) return false;
  return decoded.slice(0, idx) === env.ADMIN_USERNAME &&
         decoded.slice(idx + 1) === env.ADMIN_PASSWORD;
}

export async function onRequest(context) {
  if (context.request.method !== "GET") {
    return new Response("Method not allowed", { status: 405 });
  }

  if (!authorized(context.request, context.env)) {
    return new Response("Unauthorized", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="Admin"' },
    });
  }

  const { results } = await context.env.DB.prepare(
    "SELECT * FROM submissions ORDER BY created_at DESC"
  ).all();

  return Response.json({ success: true, submissions: results });
}
