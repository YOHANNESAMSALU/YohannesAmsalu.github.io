import "server-only";
// Same-origin transport only: database access and authorization live in backend/.
export async function proxy(
  request: Request,
  path: string,
  allowed: boolean,
  forwardSession = false,
) {
  if (!allowed)
    return Response.json({ error: "Endpoint not found." }, { status: 404 });
  const origin = process.env.APP_URL
    ? new URL(process.env.APP_URL).origin
    : new URL(request.url).origin;
  const writing = !["GET", "HEAD"].includes(request.method);
  if (writing && request.headers.get("origin") !== origin)
    return Response.json(
      { error: "Request origin not allowed." },
      { status: 403 },
    );
  const headers = new Headers();
  if (writing) headers.set("Origin", origin);
  const hasBody = writing && path !== "/api/auth/logout";
  if (hasBody) {
    if (!request.headers.get("content-type")?.includes("application/json"))
      return Response.json({ error: "Expected JSON." }, { status: 415 });
    headers.set("Content-Type", "application/json");
    headers.set("Origin", origin);
  }
  if (forwardSession) {
    const token = request.headers
      .get("cookie")
      ?.split(";")
      .map((v) => v.trim())
      .find((v) => v.startsWith("portfolio_session="))
      ?.split("=")[1];
    if (token && /^[a-f0-9]{64}$/.test(token))
      headers.set("Cookie", `portfolio_session=${token}`);
  }
  // Enable only behind a proxy that overwrites this header.
  if (process.env.TRUST_PROXY === "true") {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim();
    if (ip) headers.set("x-forwarded-for", ip);
  }
  try {
    let body: Uint8Array | undefined;
    if (hasBody) {
      const limit =
        path === "/api/uploads/image"
          ? 7_200_000
          : path === "/api/messages"
            ? 10_000
            : 300_000;
      if (Number(request.headers.get("content-length")) > limit)
        return Response.json({ error: "Request too large." }, { status: 413 });
      const reader = request.body?.getReader();
      if (!reader)
        return Response.json(
          { error: "Missing request body." },
          { status: 400 },
        );
      const chunks: Uint8Array[] = [];
      let bytes = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.length;
        if (bytes > limit) {
          await reader.cancel();
          return Response.json(
            { error: "Request too large." },
            { status: 413 },
          );
        }
        chunks.push(value);
      }
      body = Buffer.concat(chunks);
    }
    const base = process.env.BACKEND_URL;
    if (!base) throw new Error("BACKEND_URL is required.");
    const response = await fetch(`${base.replace(/\/$/, "")}${path}`, {
      method: request.method,
      headers,
      body: body as BodyInit | undefined,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(15_000),
    });
    const resultHeaders = new Headers({
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });
    if (forwardSession)
      for (const cookie of response.headers.getSetCookie())
        resultHeaders.append("Set-Cookie", cookie);
    return new Response(await response.arrayBuffer(), {
      status: response.status,
      headers: resultHeaders,
    });
  } catch {
    return Response.json(
      {
        error:
          "The service is temporarily unavailable. Please try again shortly.",
      },
      { status: 503 },
    );
  }
}
