import { adminConfigured, validCredentials, createSession } from "../auth.js";
import { rateLimit } from "../db.js";
import { readJson, sameOrigin, rateKey, isStudioRequest } from "../http.js";
export const runtime = "nodejs";
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return Response.json(
      { error: "Request origin not allowed." },
      { status: 403 },
    );
  if (!(await adminConfigured()))
    return Response.json(
      {
        error:
          "Admin access has not been configured. Add an admin user in MySQL Workbench.",
      },
      { status: 503 },
    );
  try {
    if (!(await rateLimit(rateKey(request, "login"), 10, 15 * 60_000)))
      return Response.json(
        { error: "Too many attempts. Try again in 15 minutes." },
        { status: 429 },
      );
    const body = await readJson(request, 4000);
    if (
      typeof body.username !== "string" ||
      typeof body.password !== "string" ||
      body.username.length > 100 ||
      body.password.length > 256
    )
      return Response.json(
        { error: "Username or password is incorrect." },
        { status: 401 },
      );
    const admin = await validCredentials(body.username, body.password);
    if (!admin)
      return Response.json(
        { error: "Username or password is incorrect." },
        { status: 401 },
      );
    const session = await createSession(admin);
    const native = isStudioRequest(request);
    return Response.json(native ? { ok: true, token: session.token } : { ok: true },
      { headers: native ? {} : { "Set-Cookie": session.cookie } });
  } catch {
    return Response.json(
      { error: "Unable to sign in. Check your input and try again." },
      { status: 400 },
    );
  }
}
