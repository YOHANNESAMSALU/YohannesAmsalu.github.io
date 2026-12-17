import { randomUUID } from "node:crypto";
import { messageSchema } from "../schema.js";
import { query, rateLimit } from "../db.js";
import { sameOrigin, readJson, rateKey } from "../http.js";
import { notifyNewInquiry } from "../push.js";
export async function POST(request: Request) {
  if (!sameOrigin(request, "portfolio"))
    return Response.json(
      { error: "Request origin not allowed." },
      { status: 403 },
    );
  let input;
  try {
    input = messageSchema.safeParse(await readJson(request, 10_000));
  } catch {
    return Response.json(
      { error: "Please check your message." },
      { status: 400 },
    );
  }
  if (!input.success)
    return Response.json(
      { error: input.error.issues[0].message },
      { status: 400 },
    );
  if (input.data.website) return Response.json({ ok: true });
  try {
    if (!(await rateLimit(rateKey(request, "contact"), 5, 10 * 60_000)))
      return Response.json(
        { error: "Please wait a few minutes before sending another message." },
        { status: 429 },
      );
    const { name, email, service, message } = input.data;
    await query(
      "INSERT INTO inquiries (id, name, email, service, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [randomUUID(), name, email, service, message, "new", Date.now()],
    );
    await notifyNewInquiry();
    return Response.json({ ok: true }, { status: 201 });
  } catch {
    return Response.json(
      { error: "Your message could not be saved. Please try again shortly." },
      { status: 503 },
    );
  }
}

