import { createHash, createECDH } from "node:crypto";
import * as webPush from "web-push";
import { query } from "./db.js";

export function endpointAllowed(endpoint: unknown): endpoint is string {
  if (typeof endpoint !== "string" || endpoint.length > 2048) return false;
  try {
    const u = new URL(endpoint);
    if (u.protocol !== "https:" || u.username || u.password || u.port || u.hash) return false;
    const host = u.hostname.toLowerCase();
    return host === "fcm.googleapis.com" || host === "android.googleapis.com" ||
      host === "updates.push.services.mozilla.com" || host === "push.services.mozilla.com" ||
      host === "web.push.apple.com" || host.endsWith(".web.push.apple.com") ||
      host === "notify.windows.com" || host.endsWith(".notify.windows.com");
  } catch { return false; }
}
function key(value: unknown, bytes: number): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]+$/.test(value) &&
    Buffer.from(value, "base64url").length === bytes;
}
export function subscriptionValid(value: unknown): value is { endpoint: string; keys: { p256dh: string; auth: string } } {
  if (!value || typeof value !== "object") return false;
  const sub = value as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } };
  return endpointAllowed(sub.endpoint) && key(sub.keys?.p256dh, 65) &&
    Buffer.from(sub.keys.p256dh, "base64url")[0] === 4 && key(sub.keys?.auth, 16);
}
export function subscriptionId(endpoint: string) {
  return createHash("sha256").update(endpoint).digest("hex");
}
export function vapidConfig() {
  const subject = process.env.VAPID_SUBJECT || "";
  const publicKey = process.env.VAPID_PUBLIC_KEY || "";
  const privateKey = process.env.VAPID_PRIVATE_KEY || "";
  if (!key(publicKey, 65) || !key(privateKey, 32) || !/^(mailto:[^\s@]+@[^\s@]+|https:\/\/[^\s]+)$/.test(subject)) return null;
  try {
    const ecdh = createECDH("prime256v1");
    ecdh.setPrivateKey(Buffer.from(privateKey, "base64url"));
    if (!ecdh.getPublicKey().equals(Buffer.from(publicKey, "base64url"))) return null;
  } catch { return null; }
  return { subject, publicKey, privateKey };
}
export async function notifyNewInquiry() {
  const config = vapidConfig();
  if (!config) return;
  try {
    const { rows } = await query(
      "SELECT p.id, p.endpoint, p.p256dh, p.auth FROM push_subscriptions p JOIN admin_users u ON p.admin_id = u.id WHERE p.credential_version = SHA2(u.password_hash, 256) ORDER BY p.updated_at DESC LIMIT 50",
    );
    await Promise.allSettled(rows.map(async row => {
      const subscription = { endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } };
      if (!subscriptionValid(subscription)) return;
      try {
        // Generic payload: no name, email, inquiry text, credentials, or URLs.
        await webPush.sendNotification(subscription, JSON.stringify({ type: "new-inquiry" }), {
          vapidDetails: config, TTL: 86400, urgency: "normal", timeout: 3500,
        });
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          await query("DELETE FROM push_subscriptions WHERE id = ?", [String(row.id)]);
        } else {
          console.warn("Inquiry push delivery failed", status || "network error");
        }
      }
    }));
  } catch {
    // Never fail a successfully saved inquiry because a migration or push service is unavailable.
    console.warn("Inquiry push subscriptions unavailable");
  }
}
