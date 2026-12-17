"use client";

import { useEffect, type ReactNode } from "react";

// Keep the installed PWA working, without an install button or instructions.
export function StudioPwa({ children }: { children: ReactNode }) {
  useEffect(() => {
    if ("serviceWorker" in navigator && window.isSecureContext && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(error => console.warn("Studio service worker could not register", error));
    }
  }, []);
  return children;
}
