import { destroySession } from "../auth.js";
import { sameOrigin } from "../http.js";
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return Response.json(
      { error: "Request origin not allowed." },
      { status: 403 },
    );
  const cookie = await destroySession(request);
  return Response.json({ ok: true }, { headers: { "Set-Cookie": cookie } });
}
