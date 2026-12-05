"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Project } from "@/lib/content";

type SolutionDomain =
  | "Featured"
  | "All"
  | "Risk & Fraud"
  | "Operations & ML"
  | "Architecture & Analytics"
  | "Automation";

const FEATURED_SLUGS = new Set([
  "flight-delay-2024-predictive-dispatch",
  "banking-transaction-anti-fraud",
  "heavy-equipment-credit-risk-analytics",
  "ml-product-mapping-system",
  "revenue-reconciliation-automation",
]);

function getSolutionDomain(slug: string): Exclude<SolutionDomain, "Featured" | "All"> {
  if (
    slug.startsWith("banking-") ||
    slug === "heavy-equipment-credit-risk-analytics" ||
    slug.startsWith("brent-oil-")
  ) {
    return "Risk & Fraud";
  }
  if (
    slug.startsWith("flight-delay-") ||
    slug === "ml-product-mapping-system" ||
    slug === "amazon-product-intelligence"
  ) {
    return "Operations & ML";
  }
  if (slug === "revenue-reconciliation-automation" || slug === "certificate-generator-desktop-app") {
    return "Automation";
  }
  return "Architecture & Analytics";
}

const TABS: SolutionDomain[] = [
  "Featured",
  "All",
  "Risk & Fraud",
  "Operations & ML",
  "Architecture & Analytics",
  "Automation",
];

export function ProjectExplorer({ projects }: { projects: Project[] }) {
  const [query, setQuery] = useState("");
  const [domain, setDomain] = useState<SolutionDomain>("Featured");

  const domainCounts = useMemo(() => {
    const counts: Record<SolutionDomain, number> = {
      Featured: 0,
      All: projects.length,
      "Risk & Fraud": 0,
      "Operations & ML": 0,
      "Architecture & Analytics": 0,
      Automation: 0,
    };
    for (const p of projects) {
      if (FEATURED_SLUGS.has(p.slug)) counts.Featured++;
      counts[getSolutionDomain(p.slug)]++;
    }
    return counts;
  }, [projects]);

  const visibleProjects = useMemo(() => {
    const trimmed = query.trim().toLowerCase();

    return projects.filter((project) => {
      if (trimmed.length > 0) {
        const haystack = `${project.title} ${project.one_liner} ${project.category} ${project.tools.join(" ")} ${project.preview.takeaway}`.toLowerCase();
        return haystack.includes(trimmed);
      }

      if (domain === "All") return true;
      if (domain === "Featured") return FEATURED_SLUGS.has(project.slug);
      return getSolutionDomain(project.slug) === domain;
    });
  }, [projects, query, domain]);

  const countLabel = query.trim().length > 0
    ? `${String(visibleProjects.length).padStart(2, "0")} matches`
    : `${String(visibleProjects.length).padStart(2, "0")} of ${projects.length} systems`;

  return (
    <section id="work" className="section project-section" aria-labelledby="work-title">
      <div className="page-width">
        <p className="section-label mono">02 / Selected solutions</p>
        <div className="project-intro">
          <h2 id="work-title" className="section-title">
            Systems built to solve real operational bottlenecks.
          </h2>
          <p className="body-copy">
            Each engagement pairs data pipelines with an explicit decision layer—cutting manual review cycles, quantifying risk, or automating financial controls.
          </p>
        </div>

        <div className="explorer-toolbar">
          <div className="filter-list" role="tablist" aria-label="Filter solutions by domain">
            {TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                aria-pressed={query.trim().length === 0 && domain === tab}
                onClick={() => {
                  setQuery("");
                  setDomain(tab);
                }}
              >
                {`${tab} (${domainCounts[tab]})`}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
            <label className="search-field">
              <span className="mono">Filter</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search title, outcome, tool..."
                type="search"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  className="search-clear-btn mono"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  title="Clear search"
                >
                  ✕
                </button>
              )}
            </label>
            <p className="explorer-count mono" aria-live="polite">
              {countLabel}
            </p>
          </div>
        </div>

        <div className="project-list explorer-list">
          {visibleProjects.map((project) => {
            const domainLabel = getSolutionDomain(project.slug);
            return (
              <Link
                className="project-row"
                key={project.slug}
                href={`/projects/${project.slug}/`}
              >
                <span className="mono project-number">
                  {String(project.order).padStart(2, "0")}
                </span>

                <div className="project-row-content">
                  <div className="project-row-head">
                    <h3>{project.title}</h3>
                    <span className="mono project-domain-tag">{domainLabel}</span>
                  </div>
                  <p className="project-outcome">{project.preview.takeaway}</p>

                  {/* Zero-shift inline metrics strip */}
                  <div className="project-sneak" aria-label={`Key metrics for ${project.title}`}>
                    <div className="project-sneak-metrics">
                      {project.preview.metrics.map((metric) => (
                        <span key={metric.label}>
                          <b className="mono">{metric.label}:</b>
                          <em>{metric.value}</em>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <span aria-hidden="true" className="project-arrow">↗</span>
              </Link>
            );
          })}
        </div>

        {domain === "Featured" && query.trim().length === 0 && projects.length > visibleProjects.length && (
          <div className="explorer-show-all-bar">
            <span className="mono" style={{ fontSize: "12px", color: "var(--dim)" }}>
              Showing 5 flagship case studies across core domains
            </span>
            <button
              type="button"
              className="explorer-show-all-btn"
              onClick={() => setDomain("All")}
            >
              <span>Show all {projects.length} systems</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        )}

        {visibleProjects.length === 0 && (
          <div className="empty-state">
            <p className="mono">No matching system</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setDomain("All");
              }}
            >
              Reset filter
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
