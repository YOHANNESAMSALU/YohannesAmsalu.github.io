"use client";
import { useState } from "react";
import type { Project } from "@/lib/schema";
import { ProjectCard } from "./project-card";
export function ProjectGrid({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState("All projects");
  const categories = [
    "All projects",
    ...new Set(projects.map((p) => p.category)),
  ];
  const filtered = projects.filter(
    (p) => filter === "All projects" || p.category === filter,
  );
  return (
    <>
      <div className="filters" aria-label="Filter projects">
        {categories.map((category) => (
          <button
            key={category}
            className={filter === category ? "selected" : ""}
            onClick={() => setFilter(category)}
            aria-pressed={filter === category}
          >
            {category}
            <span>
              {category === "All projects"
                ? projects.length
                : projects.filter((p) => p.category === category).length}
            </span>
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">{filtered.length} {filtered.length === 1 ? "project" : "projects"} shown</p>
      <div className="project-grid filter-grid" key={filter}>
        {filtered.map((project, index) => (
          <ProjectCard project={project} index={index} key={project.id} />
        ))}
      </div>
      {!filtered.length && (
        <p className="empty-state">New work is on the way. Check back soon.</p>
      )}
    </>
  );
}

