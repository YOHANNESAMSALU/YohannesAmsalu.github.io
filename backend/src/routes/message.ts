import { isAuthenticated } from "../auth.js";
import { sameOrigin, readJson } from "../http.js";
import { query } from "../db.js";
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!sameOrigin(request))
    return Response.json(
      { error: "Request origin not allowed." },
      { status: 403 },
    );
  if (!(await isAuthenticated(request)))
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const { status } = await readJson(request, 1000);
    if (!["new", "read", "archived"].includes(status))
      return Response.json({ error: "Invalid status." }, { status: 400 });
    const { id } = await params;
    const { affected } = await query(
      "UPDATE inquiries SET status = ? WHERE id = ?",
      [status, id],
    );
    return affected
      ? Response.json({ ok: true })
      : Response.json({ error: "Message not found." }, { status: 404 });
  } catch {
    return Response.json(
      { error: "Unable to update message." },
      { status: 400 },
    );
  }
}
