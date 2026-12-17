"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Download } from "lucide-react";

interface InstallEvent extends Event {
  prompt(): Promise<unknown>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
type InstallState = {
  ready: boolean;
  installed: boolean;
  prompt: InstallEvent | null;
  clearPrompt: () => void;
};
const PwaContext = createContext<InstallState>({
  ready: false, installed: false, prompt: null, clearPrompt: () => {},
});

export function StudioPwa({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [prompt, setPrompt] = useState<InstallEvent | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(display-mode: standalone)");
    const standalone = () => {
      const ios = navigator as Navigator & { standalone?: boolean };
      setInstalled(media.matches || ios.standalone === true);
    };
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallEvent);
    };
    const onInstalled = () => { setInstalled(true); setPrompt(null); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    media.addEventListener("change", standalone);
    standalone();
    setReady(window.isSecureContext);
    if ("serviceWorker" in navigator && window.isSecureContext && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(error => console.warn("Studio service worker could not register", error));
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      media.removeEventListener("change", standalone);
    };
  }, []);

  return <PwaContext.Provider value={{ ready, installed, prompt, clearPrompt: () => setPrompt(null) }}>{children}</PwaContext.Provider>;
}

export function InstallStudioButton() {
  const { ready, installed, prompt, clearPrompt } = useContext(PwaContext);
  const [showHelp, setShowHelp] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!ready || installed) return null;

  async function install() {
    if (!prompt) { setShowHelp(value => !value); return; }
    setBusy(true);
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      setShowHelp(choice.outcome !== "accepted");
    } catch {
      setShowHelp(true);
    } finally {
      clearPrompt();
      setBusy(false);
    }
  }
  return <div className="studio-install">
    <button type="button" className="button button-outline studio-install-button" disabled={busy} onClick={install} aria-expanded={showHelp} aria-controls="studio-install-help">
      <Download size={17} aria-hidden="true" /> {busy ? "Opening installer…" : "Install Studio"}
    </button>
    <div id="studio-install-help" className="studio-install-help" hidden={!showHelp}>
      <p><strong>Install using your browser:</strong></p>
      <p>Android: Chrome menu → Install app or Add to Home screen.</p>
      <p>iPhone or iPad: Safari → Share → Add to Home Screen.</p>
      <p>Desktop: Chrome or Edge → Install app in the address bar or browser menu. On supported macOS Safari versions, choose File → Add to Dock.</p>
      <p>If no install option appears, you can still use Studio in your browser.</p>
    </div>
  </div>;
}
