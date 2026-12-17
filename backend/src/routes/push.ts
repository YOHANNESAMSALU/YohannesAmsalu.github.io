import { authenticatedAdmin } from "../auth.js";
import { query, rateLimit } from "../db.js";
import { readJson, sameOrigin } from "../http.js";
import { endpointAllowed, subscriptionId, subscriptionValid, vapidConfig } from "../push.js";

export async function GET(request: Request) {
  if (!(await authenticatedAdmin(request))) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const config = vapidConfig();
  if (!config) return Response.json({ configured: false });
  try {
    await query("SELECT id FROM push_subscriptions LIMIT 1");
    return Response.json({ configured: true, publicKey: config.publicKey });
  } catch { return Response.json({ configured: false }); }
}

export async function POST(request: Request, unsubscribe = false) {
  if (!sameOrigin(request)) return Response.json({ error: "Request origin not allowed." }, { status: 403 });
  const admin = await authenticatedAdmin(request);
  if (!admin) return Response.json({ error: "Unauthorized." }, { status: 401 });
  if (!vapidConfig() && !unsubscribe) return Response.json({ error: "Push notifications are not configured." }, { status: 503 });
  try {
    const data = await readJson(request, 4096);
    if (unsubscribe) {
      if (!endpointAllowed(data?.endpoint)) return Response.json({ error: "Invalid subscription." }, { status: 400 });
      await query("DELETE FROM push_subscriptions WHERE id = ? AND admin_id = ?", [subscriptionId(data.endpoint), admin.id]);
    } else {
      if (!subscriptionValid(data)) return Response.json({ error: "Invalid subscription." }, { status: 400 });
      if (!(await rateLimit(subscriptionId("push:" + admin.id), 30, 60000))) return Response.json({ error: "Try again in a minute." }, { status: 429 });
      await query(
        "INSERT INTO push_subscriptions (id, admin_id, credential_version, endpoint, p256dh, auth, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE admin_id = VALUES(admin_id), credential_version = VALUES(credential_version), endpoint = VALUES(endpoint), p256dh = VALUES(p256dh), auth = VALUES(auth), updated_at = VALUES(updated_at)",
        [subscriptionId(data.endpoint), admin.id, admin.credentialVersion, data.endpoint, data.keys.p256dh, data.keys.auth, Date.now()],
      );
    }
    return Response.json({ ok: true });
  } catch { return Response.json({ error: "Unable to update notification settings." }, { status: 503 }); }
}
