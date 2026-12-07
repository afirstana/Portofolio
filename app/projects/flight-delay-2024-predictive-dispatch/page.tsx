import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SystemDiagram } from "@/components/SystemDiagram";
import { VisualEvidence } from "@/components/VisualEvidence";
import { MarkdownBody } from "@/components/MarkdownBody";
import { FlightDelayMLToc } from "@/components/FlightDelayMLToc";
import FlightDelayMLStudio from "@/components/FlightDelayMLStudio";
import { getAdjacentProjects, getProjectBySlug, getRelatedProjects } from "@/lib/content";
import { siteConfig } from "@/lib/site";

const slug = "flight-delay-2024-predictive-dispatch";

export const dynamicParams = false;

export const metadata: Metadata = {
  title: "Flight Delay 2024 — Machine Learning Delay Risk Engine & Dispatch Economics — Abimael.Data",
  description:
    "A dual-stage machine learning system predicting commercial flight delays with zero target leakage, calibrated gradient boosting, local SHAP attribution, and dynamic threshold economics on 2024 BTS data.",
  alternates: { canonical: `/projects/${slug}/` },
  openGraph: {
    title: "Flight Delay 2024 — Machine Learning Delay Risk Engine & Dispatch Economics — Abimael.Data",
    description:
      "Dual-stage ML delay prediction engine on 7M BTS flight records with zero-leakage pipeline, SHAP attribution, and fleet cost-minimizing threshold economics.",
    url: `/projects/${slug}/`,
    siteName: siteConfig.name,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Flight Delay 2024 — Machine Learning Delay Risk Engine & Dispatch Economics — Abimael.Data",
    description:
      "Dual-stage ML delay prediction engine on 7M BTS flight records with zero-leakage pipeline, SHAP attribution, and fleet cost-minimizing threshold economics.",
  },
};

export default function FlightDelayMLPage() {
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
        <div className="fdml-kpi-strip">
          <div className="fdml-kpi-card">
            <span className="fdml-kpi-label mono">VALIDATION ROC-AUC</span>
            <strong className="fdml-kpi-val mono">0.6174</strong>
            <span className="fdml-kpi-sub">Calibrated HistGradientBoosting</span>
          </div>

          <div className="fdml-kpi-card">
            <span className="fdml-kpi-label mono">OPTIMAL THRESHOLD</span>
            <strong className="fdml-kpi-val mono" style={{ textTransform: "none" }}>τ* = 0.20</strong>
            <span className="fdml-kpi-sub">72.8% Recall · 0.325 Peak F1</span>
          </div>

          <div className="fdml-kpi-card">
            <span className="fdml-kpi-label mono">MODELED NET SAVINGS</span>
            <strong className="fdml-kpi-val is-success mono">+$8.5M</strong>
            <span className="fdml-kpi-sub">vs Naive ($25.5M/yr Annualized)</span>
          </div>

          <div className="fdml-kpi-card is-highlighted">
            <span className="fdml-kpi-label is-accent mono">PRE-FLIGHT RUNTIME</span>
            <strong className="fdml-kpi-val is-accent mono" style={{ textTransform: "none" }}>0.34 ms</strong>
            <span className="fdml-kpi-sub">Zero-Leakage T-120m Feature Pipeline</span>
          </div>
        </div>

        {/* Interactive Studio Section */}
        <section id="predictive-dispatch-studio" className="fdml-studio-section" aria-label="Interactive Dispatch Studio">
          <div className="fdml-studio-intro">
            <p className="mono case-label">
              Interactive Decision Studio • Dual-Stage ML &amp; Economics
            </p>
            <h2 className="fdml-studio-heading">
              Pre-Flight Delay Risk &amp; Fleet Economics Studio
            </h2>
            <p className="fdml-studio-lede">
              Simulate pre-departure flight delay probabilities with additive SHAP factor attribution, or calibrate the asymmetric dispatch cutoff τ* against false-negative vs false-positive fleet economics.
            </p>
          </div>

          <FlightDelayMLStudio />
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
          <FlightDelayMLToc />
          <div className="case-story fdml-narrative">
            {project.body && <MarkdownBody source={project.body} />}

            {project.evidence && project.evidence.some((e) => Boolean(e.image)) && (
              <section id="evidence" aria-label="Visual Evidence">
                <VisualEvidence projectSlug={project.slug} evidence={project.evidence} />
              </section>
            )}
          </div>
        </div>

        {/* Related Case Studies */}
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
