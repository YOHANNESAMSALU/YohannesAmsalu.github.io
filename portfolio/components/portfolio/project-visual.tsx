"use client";
import { useState } from "react";
import { ShoppingBag, QrCode, Leaf, ArrowRight, Code2 } from "lucide-react";
import type { Project } from "@/lib/schema";
export function ProjectVisual({
  project,
  large = false,
}: {
  project: Project;
  large?: boolean;
}) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  if (project.image && failedImage !== project.image)
    return (
      <div className={`browser-preview ${large ? "large" : ""}`}>
        <div className="browser-chrome">
          <i />
          <i />
          <i />
          <span>
            {project.liveUrl
              ? new URL(project.liveUrl).hostname
              : project.title}
          </span>
        </div>
        <img
          src={project.image}
          alt={`${project.title} interface`}
          loading={large ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailedImage(project.image)}
        />
      </div>
    );
  return (
    <div
      className={`project-art ${project.accent}`}
      aria-label={`${project.title} project illustration`}
    >
      {project.slug === "green-market-hub" ? (
        <>
          <div className="art-nav">
            <span>
              <Leaf size={18} /> Green Market
            </span>
            <ShoppingBag size={18} />
          </div>
          <div className="art-body">
            <span className="eyebrow">FRESH FINDS. EVERY DAY.</span>
            <h4>
              A better way
              <br />
              to shop.
            </h4>
            <span className="art-button">
              Explore the market <ArrowRight size={14} />
            </span>
            <div className="art-produce">
              🍋<span>🥑</span>🍐
            </div>
          </div>
        </>
      ) : project.slug === "digital-qr-menu" ? (
        <>
          <div className="art-nav">
            <span>THE TABLE</span>
            <QrCode size={20} />
          </div>
          <div className="art-body menu-art">
            <span className="eyebrow">SOMETHING DELICIOUS AWAITS</span>
            <h4>
              Good food.
              <br />
              One scan away.
            </h4>
            <div className="art-menu-item">
              <span>
                Freshly prepared
                <br />
                <small>Explore the digital menu</small>
              </span>
              <span className="plate">🍝</span>
            </div>
          </div>
        </>
      ) : (
        <div className="generic-art">
          <Code2 size={60} />
          <h4>{project.title}</h4>
          <span>{project.category}</span>
        </div>
      )}
    </div>
  );
}

