import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SystemDiagram } from "@/components/SystemDiagram";
import { VisualEvidence } from "@/components/VisualEvidence";
import { MarkdownBody } from "@/components/MarkdownBody";
import { FlightDelay2024Toc } from "@/components/FlightDelay2024Toc";
import { FlightDelay2024Dashboard } from "@/components/FlightDelay2024Dashboard";
import { FlightOperationalLessons } from "@/components/FlightOperationalLessons";
import { getAdjacentProjects, getProjectBySlug, getRelatedProjects } from "@/lib/content";
import { siteConfig } from "@/lib/site";

const slug = "flight-delay-2024-operations-cockpit";

export const dynamicParams = false;

export const metadata: Metadata = {
  title: "Flight Delay 2024 — National Airline Operations Control & Bottleneck Dashboard — Abimael.Data",
  description:
    "An interactive operational control cockpit analyzing 7,079,081 U.S. domestic commercial flights across 15 operating carriers, 348 origin hubs, and 103.8 million minutes of delay attribution.",
  alternates: { canonical: `/projects/${slug}/` },
  openGraph: {
    title: "Flight Delay 2024 — National Airline Operations Control & Bottleneck Dashboard — Abimael.Data",
    description:
      "Interactive 2D operations cockpit uncovering late-aircraft cascading delay ripple effects, taxi-out surface bottlenecks, and diurnal compounding curves across 7.08M commercial flights.",
    url: `/projects/${slug}/`,
    siteName: siteConfig.name,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Flight Delay 2024 — National Airline Operations Control & Bottleneck Dashboard — Abimael.Data",
    description:
      "Interactive 2D operations cockpit uncovering late-aircraft cascading delay ripple effects, taxi-out surface bottlenecks, and diurnal compounding curves across 7.08M commercial flights.",
  },
};

export default function FlightDelay2024OperationsPage() {
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const adjacent = getAdjacentProjects(project);
  const related = getRelatedProjects(project);

  return (
    <main className="site-shell">
      <SiteHeader />
      <article className="project-detail page-width-wide">
        <Link className="back-link mono" href="/#work">
          ← All work
        </Link>
        <p className="section-label mono">Case study / {project.category}</p>
        <h1 className="payment-hero-title">{project.title}</h1>
        <p className="detail-lede payment-lede">{project.one_liner}</p>


        <div className="tags detail-tags" style={{ marginBottom: 32 }}>
          {project.tools.map((tool) => (
            <span key={tool}>{tool}</span>
          ))}
        </div>

        {/* Telemetry Summary Strip */}
        <div className="fdml-kpi-strip" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
          <div className="fdml-kpi-card">
            <span className="fdml-kpi-label mono">ANALYZED FLIGHTS</span>
            <strong className="fdml-kpi-val mono">7,079,081</strong>
            <span className="fdml-kpi-sub">BTS TranStats 2024</span>
          </div>

          <div className="fdml-kpi-card">
            <span className="fdml-kpi-label mono">FAA ON-TIME RATE</span>
            <strong className="fdml-kpi-val mono">79.23%</strong>
            <span className="fdml-kpi-sub">Arrival &lt;15m scheduled</span>
          </div>

          <div className="fdml-kpi-card">
            <span className="fdml-kpi-label mono">EARLY ARRIVALS</span>
            <strong className="fdml-kpi-val mono">61.85%</strong>
            <span className="fdml-kpi-sub">+5.5m Scheduled Buffer</span>
          </div>

          <div className="fdml-kpi-card is-highlighted">
            <span className="fdml-kpi-label is-accent mono">PROBLEM: LATE TURN RIPPLE</span>
            <strong className="fdml-kpi-val is-accent mono">40.44%</strong>
            <span className="fdml-kpi-sub">#1 Root Cause (41.97M min)</span>
          </div>

          <div className="fdml-kpi-card is-highlighted">
            <span className="fdml-kpi-label is-accent mono">PROBLEM: TAXI BOTTLENECK</span>
            <strong className="fdml-kpi-val is-accent mono">23.79 min</strong>
            <span className="fdml-kpi-sub">Chicago O&#39;Hare (ORD)</span>
          </div>
        </div>

        {/* 2D Interactive Operations Cockpit Showcase */}
        <section id="operations-cockpit" className="fdml-studio-section" aria-label="Flight Delay Operations Cockpit">
          <div className="fdml-studio-intro">
            <p className="mono case-label">
              Interactive Console • 7.08M Flights
            </p>
            <h2 className="fdml-studio-heading">
              National Operations Control &amp; Bottleneck Diagnostics
            </h2>
            <p className="fdml-studio-lede">
              Historical benchmark grid profiling 7,079,081 commercial flights across the continental United States. Use the interactive filter bar to drill through 15 major operating airlines, 12 operating months, and top origin hubs to examine cascading delay ripples, runway queuing friction, and diurnal compounding curves across 2024 BTS records.
            </p>
          </div>

          <FlightDelay2024Dashboard />
        </section>

        {/* System Diagram */}
        {project.system && project.system.length > 0 && (
          <section id="pipeline" className="fdml-pipeline-section" aria-label="Architecture Pipeline">
            <p className="mono case-label" style={{ marginBottom: 18 }}>
              System Architecture • 4-Stage Pipeline
            </p>
            <SystemDiagram nodes={project.system} />
          </section>
        )}

        {/* Case Narrative with TOC */}
        <div className="case-layout">
          <FlightDelay2024Toc />
          <div className="case-story fdml-narrative">
            {project.body && <MarkdownBody source={project.body} />}

            {project.evidence && project.evidence.some((e) => Boolean(e.image)) && (
              <section id="evidence" aria-label="Visual Evidence">
                <VisualEvidence projectSlug={project.slug} evidence={project.evidence} />
              </section>
            )}

            <FlightOperationalLessons
              sectionNumber="07"
              eyebrow="OPERATIONAL LESSONS & GOVERNANCE"
              title="Engineering Takeaways & Operational Lessons"
              subtitle="Core operational findings, network dynamics, and infrastructure lessons synthesized from analyzing 7,079,081 commercial flights."
              impact={project.impact}
              projectType="cockpit"
            />
          </div>
        </div>

        {/* Related Projects */}
        {related && related.length > 0 && (
          <section style={{ margin: "60px 0 40px", borderTop: "1px solid var(--line)", paddingTop: 40 }}>
            <h3 className="mono" style={{ fontSize: 13, color: "var(--dim)", textTransform: "uppercase", marginBottom: 20 }}>
              Related Case Studies
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
              {related.map((r) => (
                <Link
                  key={r.slug}
                  href={`/projects/${r.slug}/`}
                  style={{
                    display: "block",
                    padding: 16,
                    border: "1px solid var(--line)",
                    borderRadius: 4,
                    textDecoration: "none",
                    backgroundColor: "var(--panel)",
                  }}
                >
                  <p className="mono" style={{ fontSize: 10, color: "var(--dim)", margin: "0 0 6px" }}>
                    {r.category}
                  </p>
                  <h4 style={{ fontSize: 14, color: "var(--ink-heading)", margin: "0 0 8px" }}>{r.title}</h4>
                  <p style={{ fontSize: 12, color: "var(--muted)", margin: 0 }}>{r.one_liner}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Adjacent Navigation */}
        <nav className="project-pager" aria-label="Project navigation">
          {adjacent.previous && (
            <Link href={`/projects/${adjacent.previous.slug}/`}>
              <span className="mono">← Previous system (#{adjacent.previous.order})</span>
              <strong>{adjacent.previous.title}</strong>
            </Link>
          )}
          {adjacent.next && (
            <Link href={`/projects/${adjacent.next.slug}/`}>
              <span className="mono">Next system (#{adjacent.next.order}) →</span>
              <strong>{adjacent.next.title}</strong>
            </Link>
          )}
        </nav>
      </article>
      <SiteFooter />
    </main>
  );
}