export async function onRequest(context) {
  if (context.request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    const { name, email, phone, company, message } = await context.request.json();

    if (!name || !email) {
      return Response.json(
        { success: false, error: "Name and email are required" },
        { status: 400 }
      );
    }

    await context.env.DB.prepare(
      "INSERT INTO submissions (name, email, phone, company, message) VALUES (?, ?, ?, ?, ?)"
    ).bind(name, email, phone || null, company || null, message || null).run();

    return Response.json({ success: true });
  } catch (err) {
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}
