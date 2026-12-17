"use client";

import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export function PortfolioStandby({ retry = false, failed = false, embedded = false }: { retry?: boolean; failed?: boolean; embedded?: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  useEffect(() => {
    if (!retry || pending) return;
    // Re-fetch uncached dynamic content, one request at a time.
    const timer = window.setTimeout(() => {
      startTransition(() => router.refresh());
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [retry, pending, router]);
  const Element = embedded ? "section" : "main";
  return <Element id={embedded ? undefined : "main"} className={`portfolio-standby ${embedded ? "standby-embedded" : ""}`}>
    <div className="container standby-inner">
      <div className="standby-nav">
        <span className="brand-mark" aria-hidden="true">y<span>.</span></span>
        <ThemeToggle />
      </div>
      <div className="standby-copy">
        <p className="eyebrow">SOFTWARE DEVELOPER &amp; PROBLEM SOLVER</p>
        <h1>Yohannes<br/><em>Amsalu.</em></h1>
        <p className="standby-role">Full-stack Developer</p>
        <p>I build thoughtful web applications and useful digital experiences.</p>
        <div className="hero-actions">
          <a href="https://github.com/YOHANNESAMSALU" className="button button-dark" target="_blank" rel="noopener noreferrer">Explore my GitHub <ArrowUpRight size={18}/></a>
          {failed && <button type="button" className="text-link" onClick={() => window.location.reload()}>Refresh portfolio</button>}
          {retry && <button type="button" className="text-link" disabled={pending} onClick={() => startTransition(() => router.refresh())}>Refresh portfolio</button>}
        </div>
      </div>
      <div className="standby-status" role="status" aria-live="polite">
        <span className="standby-dot" aria-hidden="true"/>
        {failed ? "The latest portfolio could not load. You can refresh or browse my GitHub." : retry ? "Connecting to the portfolio. This page will update automatically." : "Loading the latest portfolio…"}
      </div>
    </div>
  </Element>;
}
