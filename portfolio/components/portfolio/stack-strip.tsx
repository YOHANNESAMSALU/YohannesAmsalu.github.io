"use client";

import { useState } from "react";
import { Code2, Network, Coffee, Pause, Play } from "lucide-react";
import type { PortfolioContent } from "@/lib/schema";
import { brandPaths } from "./brand-paths";

const aliases: Record<string, string> = {
  nextjs: "nextdotjs", reactjs: "react", react: "react",
  typescript: "typescript", javascript: "javascript", js: "javascript", ts: "typescript",
  tailwindcss: "tailwindcss", tailwind: "tailwindcss", html: "html5", html5: "html5",
  css: "css", css3: "css", nodejs: "nodedotjs", node: "nodedotjs", mysql: "mysql",
  expressjs: "express", postgres: "postgresql", postgresql: "postgresql",
  socketio: "socketdotio", restapi: "rest", restapis: "rest",
};
function TechMark({ name }: { name: string }) {
  const key = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  const slug = aliases[key] ?? key;
  const path = brandPaths[slug];
  if (path) return <svg aria-hidden="true" viewBox="0 0 24 24" width="25" height="25" fill="currentColor"><path d={path} /></svg>;
  const Icon = slug === "rest" ? Network : slug === "java" ? Coffee : Code2;
  return <Icon aria-hidden="true" size={25} />;
}

export function StackStrip({ skills }: { skills: PortfolioContent["skills"] }) {
  const names = [...new Set(skills.flatMap(group => group.items))];
  const [paused, setPaused] = useState(false);
  const rows = [names.filter((_, i) => i % 2 === 0), names.filter((_, i) => i % 2 === 1)];
  return <section className={`stack-strip stack-motion ${paused ? "stack-paused" : ""}`} aria-label="The tools behind the work">
    <div className="container stack-heading">
      <h2 className="eyebrow">THE TOOLS BEHIND THE WORK</h2>
      <button type="button" className="icon-button stack-pause" aria-label={paused ? "Play technology animation" : "Pause technology animation"} aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? <Play size={16} /> : <Pause size={16} />}</button>
    </div>
    <ul className="stack-accessible">{names.map(name => <li key={name}>{name}</li>)}</ul>
    <div className="stack-static" aria-hidden="true">{names.map(name => <span className="stack-technology" key={name}><TechMark name={name}/><span>{name}</span></span>)}</div>
    <div className="stack-lanes" aria-hidden="true">
      {rows.filter(row => row.length).map((row, i) => {
        // Repeat short groups so even wide viewports have a continuous track.
        const items = Array.from({ length: Math.max(1, Math.ceil(12 / row.length)) }, () => row).flat();
        return <div key={i} className={`stack-lane ${i ? "stack-reverse" : ""}`}>
          <div className="stack-track">
            {[0, 1].map(copy => <div className="stack-sequence" key={copy}>
              {items.map((name, j) => <span className="stack-technology" key={`${name}-${j}`}><TechMark name={name}/><span>{name}</span></span>)}
            </div>)}
          </div>
        </div>;
      })}
    </div>
  </section>;
}
