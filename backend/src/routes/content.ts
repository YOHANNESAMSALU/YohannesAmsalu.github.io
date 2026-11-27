import { isAuthenticated } from "../auth.js";
import { contentSchema } from "../schema.js";
import { query } from "../db.js";
import { getContentRecord } from "../content.js";
import { sameOrigin, readJson } from "../http.js";
export async function GET(request: Request) {
  if (!(await isAuthenticated(request)))
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  return Response.json(await getContentRecord(), {
    headers: { "Cache-Control": "no-store" },
  });
}
export async function PUT(request: Request) {
  if (!sameOrigin(request))
    return Response.json(
      { error: "Request origin not allowed." },
      { status: 403 },
    );
  if (!(await isAuthenticated(request)))
    return Response.json(
      { error: "Unauthorized. Sign in again." },
      { status: 401 },
    );
  try {
    const body = await readJson(request);
    const result = contentSchema.safeParse(body.content);
    if (!result.success)
      return Response.json(
        {
          error: result.error.issues
            .map((i) => `${i.path.join(".")}: ${i.message}`)
            .join(" · "),
        },
        { status: 400 },
      );
    if (!Number.isInteger(body.revision))
      return Response.json(
        { error: "Missing content revision." },
        { status: 400 },
      );
    const resultDb = await query(
      "UPDATE portfolio_content SET payload = ?, revision = revision + 1 WHERE id = ? AND revision = ?",
      [JSON.stringify(result.data), "main", body.revision],
    );
    if (!resultDb.affected)
      return Response.json(
        {
          error:
            "Content changed in another session. Reload before saving again.",
        },
        { status: 409 },
      );
    return Response.json({ ok: true, revision: body.revision + 1 });
  } catch {
    return Response.json(
      { error: "Content could not be saved. Please try again." },
      { status: 400 },
    );
  }
}
