"use client";

import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { Bell, BellOff } from "lucide-react";
import type { Inquiry } from "@/lib/schema";

const preferenceKey = "studio-inquiry-notifications";
const intervalMs = 30_000;
function availability() {
  return typeof window !== "undefined" && window.isSecureContext &&
    "Notification" in window && "serviceWorker" in navigator;
}

export function InquiryNotifications({ initialMessages, setMessages, visible }: {
  initialMessages: Inquiry[];
  visible: boolean;
  setMessages: Dispatch<SetStateAction<Inquiry[]>>;
}) {
  const [supported, setSupported] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const seen = useRef(new Set(initialMessages.map(message => message.id)));

  useEffect(() => {
    if (!availability()) return;
    setSupported(true);
    const update = () => {
      setPermission(Notification.permission);
      let optedIn = false;
      try { optedIn = localStorage.getItem(preferenceKey) === "true"; } catch {}
      setEnabled(Notification.permission === "granted" && optedIn);
    };
    update();
    window.addEventListener("focus", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("focus", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  async function toggle() {
    setNotice("");
    if (enabled) {
      try { localStorage.removeItem(preferenceKey); } catch {}
      setEnabled(false);
      setNotice("Inquiry notifications turned off.");
      return;
    }
    setBusy(true);
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result !== "granted") {
        setNotice(result === "denied" ? "Notifications are blocked. Allow them in your browser or device settings." : "Notification permission was not granted.");
        return;
      }
      const registration = await navigator.serviceWorker.getRegistration("/");
      if (!registration?.active) {
        setNotice("Studio is still preparing notifications. Reopen the app and try again.");
        return;
      }
      // Establish a fresh baseline so existing inquiries do not trigger alerts.
      const response = await fetch("/api/messages", { cache: "no-store" });
      if (!response.ok) throw new Error("Unable to connect to the inbox.");
      const messages: Inquiry[] = await response.json();
      if (!Array.isArray(messages)) throw new Error("Invalid inbox response.");
      seen.current = new Set(messages.map(message => message.id));
      setMessages(old => [...messages.filter(message => !old.some(item => item.id === message.id)), ...old]);
      try { localStorage.setItem(preferenceKey, "true"); } catch {}
      setEnabled(true);
      setNotice("Notifications enabled on this device.");
    } catch {
      setNotice("Unable to enable notifications. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!enabled) return;
    let stopped = false;
    let inFlight = false;
    let controller: AbortController | undefined;
    const poll = async () => {
      if (stopped || inFlight || !navigator.onLine) return;
      if (Notification.permission !== "granted") { setEnabled(false); setPermission(Notification.permission); return; }
      inFlight = true;
      controller = new AbortController();
      try {
        const response = await fetch("/api/messages", { cache: "no-store", signal: controller.signal });
        if (stopped) return;
        if (response.status === 401 || response.status === 403) { setEnabled(false); return; }
        if (!response.ok) return;
        const messages: Inquiry[] = await response.json();
        if (stopped || !Array.isArray(messages)) return;
        const fresh = messages.filter(message => !seen.current.has(message.id));
        messages.forEach(message => seen.current.add(message.id));
        if (!fresh.length) return;
        // Do not overwrite existing local read/archive state or unsaved edits.
        setMessages(old => [...fresh.filter(message => !old.some(item => item.id === message.id)), ...old]);
        const registration = await navigator.serviceWorker.getRegistration("/");
        if (stopped || !registration?.active || Notification.permission !== "granted") return;
        for (const message of fresh.filter(message => message.status === "new")) {
          if (stopped) break;
          await registration.showNotification("New portfolio inquiry", {
            body: "Open Studio to view your inbox.",
            icon: "/icons/studio-192.png",
            tag: "studio-inquiry-" + message.id,
            data: { url: "/?tab=inbox" },
          }).catch(() => {});
        }
      } catch {
        // Network failures must not interrupt the editor or generate fake alerts.
      } finally { inFlight = false; }
    };
    const timer = window.setInterval(poll, intervalMs);
    window.addEventListener("focus", poll);
    window.addEventListener("online", poll);
    void poll();
    return () => {
      stopped = true;
      controller?.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", poll);
      window.removeEventListener("online", poll);
    };
  }, [enabled, setMessages]);

  if (!visible) return null;
  return <section className="admin-panel inquiry-notification-panel">
    <div>
      <h3>Inquiry notifications</h3>
      <p>Receive an alert for new inquiries while Studio is running. Keep the app open for alerts.</p>
    </div>
    {supported ? (
      <button type="button" className="button button-outline" disabled={busy || permission === "denied"} onClick={toggle}>
        {enabled ? <BellOff size={17} aria-hidden="true" /> : <Bell size={17} aria-hidden="true" />}
        {busy ? "Checking…" : enabled ? "Turn off notifications" : permission === "denied" ? "Notifications blocked" : "Enable notifications"}
      </button>
    ) : <p>Device notifications are unavailable in this browser.</p>}
    {permission === "denied" && <p>Allow notifications in your browser or device settings to enable them.</p>}
    {notice && <p role="status">{notice}</p>}
  </section>;
}
