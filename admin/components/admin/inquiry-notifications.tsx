"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { Bell, BellOff } from "lucide-react";
import type { Inquiry } from "@/lib/schema";

function availability() {
  return window.isSecureContext && "Notification" in window &&
    "serviceWorker" in navigator && "PushManager" in window;
}
function applicationKey(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")), char => char.charCodeAt(0));
}
function sameKey(subscription: PushSubscription, value: string) {
  const current = subscription.options.applicationServerKey;
  const expected = applicationKey(value);
  return current && current.byteLength === expected.byteLength &&
    Array.from(new Uint8Array(current)).every((v, i) => v === expected[i]);
}
async function sendSubscription(subscription: PushSubscription) {
  const response = await fetch("/api/push/subscribe", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(subscription.toJSON()),
  });
  if (!response.ok) throw new Error("Unable to register this device. Try again.");
}
export async function disableInquiryPush() {
  if (!("serviceWorker" in navigator)) return;
  const registration = await navigator.serviceWorker.getRegistration("/");
  const subscription = await registration?.pushManager?.getSubscription();
  if (!subscription) return;
  // Revoke the browser subscription even if the server is temporarily offline.
  try {
    await fetch("/api/push/unsubscribe", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint: subscription.endpoint }),
      signal: AbortSignal.timeout(5000),
    });
  } finally { await subscription.unsubscribe(); }
}

export function InquiryNotifications({ setMessages, visible }: {
  setMessages: Dispatch<SetStateAction<Inquiry[]>>;
  visible: boolean;
}) {
  const [supported, setSupported] = useState(false);
  const [checked, setChecked] = useState(false);
  const [publicKey, setPublicKey] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!availability()) { setChecked(true); return; }
    setSupported(true);
    setPermission(Notification.permission);
    let stopped = false;
    const check = async () => {
      try {
        const response = await fetch("/api/push/config", { cache: "no-store" });
        if (!response.ok) throw new Error("Cannot check notification settings.");
        const config = await response.json();
        if (stopped) return;
        if (config.configured && typeof config.publicKey === "string") setPublicKey(config.publicKey);
        const registration = await navigator.serviceWorker.getRegistration("/");
        const subscription = await registration?.pushManager?.getSubscription();
        if (stopped) return;
        if (subscription && Notification.permission === "granted") {
          if (config.configured && typeof config.publicKey === "string" && sameKey(subscription, config.publicKey)) {
            await sendSubscription(subscription);
            if (!stopped) setEnabled(true);
          } else {
            setNotice("Notification settings have changed. Re-enable alerts when configured.");
            setEnabled(true);
          }
        }
      } catch { if (!stopped) setNotice("Could not check notification settings. Reload Studio to retry."); }
      finally { if (!stopped) setChecked(true); }
    };
    void check();
    const onFocus = () => { setPermission(Notification.permission); };
    window.addEventListener("focus", onFocus);
    return () => { stopped = true; window.removeEventListener("focus", onFocus); };
  }, []);

  async function toggle() {
    setNotice("");
    setBusy(true);
    try {
      if (enabled) {
        await disableInquiryPush();
        setEnabled(false);
        setNotice("Notifications turned off on this device.");
        return;
      }
      // Must run directly from the user's click, not on page load.
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result !== "granted") {
        setNotice(result === "denied" ? "Notifications are blocked. Allow them in device settings." : "Notification permission was not granted.");
        return;
      }
      const registration = await navigator.serviceWorker.getRegistration("/");
      if (!registration?.active) throw new Error("Studio is still preparing. Reopen the app and try again.");
      let subscription = await registration.pushManager.getSubscription();
      if (subscription && !sameKey(subscription, publicKey)) {
        await disableInquiryPush();
        subscription = null;
      }
      const created = !subscription;
      if (!subscription) subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true, applicationServerKey: applicationKey(publicKey),
      });
      try { await sendSubscription(subscription); }
      catch (error) { if (created) await subscription.unsubscribe(); throw error; }
      setEnabled(true);
      setNotice("Push notifications enabled, even when Studio is closed.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Unable to update notifications."); }
    finally { setBusy(false); }
  }

  // Refresh the inbox while Studio is open. The server sends the only OS notification,
  // so there is no duplicate local alert for a push already displayed by the worker.
  useEffect(() => {
    let stopped = false;
    let inFlight = false;
    let controller: AbortController | undefined;
    const refresh = async () => {
      if (stopped || inFlight || !navigator.onLine) return;
      inFlight = true;
      controller = new AbortController();
      try {
        const response = await fetch("/api/messages", { cache: "no-store", signal: controller.signal });
        if (!response.ok || stopped) return;
        const messages: Inquiry[] = await response.json();
        if (stopped || !Array.isArray(messages)) return;
        setMessages(old => [...messages.filter(message => !old.some(item => item.id === message.id)), ...old]);
      } catch {} finally { inFlight = false; }
    };
    const onPush = (event: MessageEvent) => { if (event.data?.type === "STUDIO_NEW_INQUIRY" || event.data?.type === "STUDIO_OPEN_INBOX") void refresh(); };
    navigator.serviceWorker?.addEventListener("message", onPush);
    window.addEventListener("focus", refresh);
    const timer = window.setInterval(refresh, 30_000);
    return () => {
      stopped = true; controller?.abort(); window.clearInterval(timer);
      navigator.serviceWorker?.removeEventListener("message", onPush);
      window.removeEventListener("focus", refresh);
    };
  }, [setMessages]);

  if (!visible) return null;
  return <section className="admin-panel inquiry-notification-panel">
    <div><h3>Inquiry notifications</h3><p>Receive a device notification for new inquiries, even when Studio is closed.</p></div>
    {!checked ? <p>Checking notification availability…</p> : !supported ? <p>Web Push is unavailable in this browser.</p> : (
      <button type="button" className="button button-outline" disabled={busy || (!enabled && (!publicKey || permission === "denied"))} onClick={toggle}>
        {enabled ? <BellOff size={17} aria-hidden="true" /> : <Bell size={17} aria-hidden="true" />}
        {busy ? "Checking…" : enabled ? "Turn off notifications" : permission === "denied" ? "Notifications blocked" : "Enable notifications"}
      </button>
    )}
    {checked && supported && !publicKey && <p>Push notifications are not configured on the backend yet.</p>}
    {permission === "denied" && <p>Allow notifications in your browser or device settings to enable them.</p>}
    {notice && <p role="status">{notice}</p>}
  </section>;
}
