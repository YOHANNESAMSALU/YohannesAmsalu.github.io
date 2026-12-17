import { test } from "node:test";
import assert from "node:assert/strict";
import * as webPush from "web-push";
import { createECDH, randomBytes } from "node:crypto";
import { endpointAllowed, subscriptionValid, subscriptionId, vapidConfig, notifyNewInquiry } from "../dist/push.js";
import * as route from "../dist/routes/push.js";

test("only supported HTTPS push service hosts are permitted", () => {
  for (const url of ["https://fcm.googleapis.com/fcm/send/abc", "https://updates.push.services.mozilla.com/wpush/v2/abc", "https://web.push.apple.com/xyz", "https://abc.notify.windows.com/xyz"]) assert.ok(endpointAllowed(url));
  for (const url of ["http://fcm.googleapis.com/abc", "https://localhost/abc", "https://127.0.0.1/abc", "https://fcm.googleapis.com.evil.test/abc", "https://user@fcm.googleapis.com/abc", "https://web.push.apple.com:444/abc", "https://169.254.169.254/"]) assert.equal(endpointAllowed(url), false);
});
test("subscription keys and endpoint are validated and endpoint identifier is stable", () => {
  const ecdh = createECDH("prime256v1"); ecdh.generateKeys();
  const subscription = { endpoint: "https://fcm.googleapis.com/fcm/send/abc", keys: { p256dh: ecdh.getPublicKey().toString("base64url"), auth: randomBytes(16).toString("base64url") } };
  assert.equal(subscriptionValid(subscription), true);
  assert.equal(subscriptionValid({ ...subscription, keys: { ...subscription.keys, auth: "bad" } }), false);
  assert.match(subscriptionId(subscription.endpoint), /^[a-f0-9]{64}$/);
});
test("VAPID configuration rejects mismatched keys and remains optional", async () => {
  const pair = webPush.generateVAPIDKeys();
  process.env.VAPID_SUBJECT = "mailto:studio@example.com";
  process.env.VAPID_PUBLIC_KEY = pair.publicKey;
  process.env.VAPID_PRIVATE_KEY = pair.privateKey;
  assert.deepEqual(vapidConfig(), { subject: process.env.VAPID_SUBJECT, ...pair });
  process.env.VAPID_PRIVATE_KEY = webPush.generateVAPIDKeys().privateKey;
  assert.equal(vapidConfig(), null);
  delete process.env.VAPID_PRIVATE_KEY;
  await notifyNewInquiry(); // disabled configuration must not require a database
});
test("public visitors cannot read configuration or subscribe; wrong origin is rejected", async () => {
  process.env.ADMIN_ORIGIN = "https://studio.example";
  assert.equal((await route.GET(new Request("https://api.example/api/push/config"))).status, 401);
  assert.equal((await route.POST(new Request("https://api.example/api/push/subscribe", { method: "POST", headers: { origin: "https://studio.example" } }))).status, 401);
  assert.equal((await route.POST(new Request("https://api.example/api/push/subscribe", { method: "POST", headers: { origin: "https://other.example" } }))).status, 403);
});
