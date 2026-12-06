import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SystemDiagram } from "@/components/SystemDiagram";
import { VisualEvidence } from "@/components/VisualEvidence";
import { MarkdownBody } from "@/components/MarkdownBody";
import { BankingFraud3DAnomalyToc } from "@/components/BankingFraud3DAnomalyToc";
import { BankingFraud3DAnomalyManifold } from "@/components/BankingFraud3DAnomalyManifold";
import { getAdjacentProjects, getProjectBySlug, getRelatedProjects } from "@/lib/content";
import { siteConfig } from "@/lib/site";

const slug = "banking-fraud-3d-anomaly-manifold";

export const dynamicParams = false;

export const metadata: Metadata = {
  title: "Banking Anti-Fraud — 3D Latent Feature Manifold & Decision Hyperplane — Abimael.Data",
  description:
    "An interactive 3D Euclidean feature manifold and dynamic decision hyperplane studio mapping 2,512 transactions across Amount log-scale, diurnal hours, and multi-flag anomaly severity scores with real-time confusion matrix optimization.",
  alternates: { canonical: `/projects/${slug}/` },
  openGraph: {
    title: "Banking Anti-Fraud — 3D Latent Feature Manifold & Decision Hyperplane — Abimael.Data",
    description:
      "Interactive 3D Decision Hyperplane slicing through latent transaction feature space with real-time confusion matrix optimization.",
    url: `/projects/${slug}/`,
    siteName: siteConfig.name,
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "Banking Anti-Fraud — 3D Latent Feature Manifold & Decision Hyperplane — Abimael.Data",
    description:
      "Interactive 3D Decision Hyperplane slicing through latent transaction feature space with real-time confusion matrix optimization.",
  },
};

export default function BankingFraud3DAnomalyPage() {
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

        {/* 3-Tier Anti-Fraud Intelligence Navigation Hub */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "12px 18px",
            backgroundColor: "rgba(244, 63, 94, 0.04)",
            border: "1px solid rgba(244, 63, 94, 0.2)",
            borderRadius: 4,
            margin: "24px 0 32px",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 13, color: "var(--ink)" }}>
              Part 3 of the <strong>Banking Anti-Fraud Surveillance Triad</strong>:
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <Link
              href="/projects/banking-transaction-anti-fraud/"
              className="mono"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                fontSize: 11.5,
                fontWeight: 700,
                color: "var(--muted)",
                textDecoration: "none",
              }}
            >
              <span>PART 1: 2D SQL SUITE</span>
              <span>↗</span>
            </Link>
            <Link
              href="/projects/banking-fraud-3d-network-intelligence/"
              className="mono"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                fontSize: 11.5,
                fontWeight: 700,
                color: "var(--accent)",
                textDecoration: "none",
              }}
            >
              <span>PART 2: 3D GRAPH STUDIO</span>
              <span>↗</span>
            </Link>
          </div>
        </div>

        {/* Telemetry Summary Strip */}
        <div
          className="fdml-kpi-strip"
          style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}
        >
          <div className="fdml-kpi-card">
            <span className="fdml-kpi-label mono">ANALYZED TRANSACTIONS</span>
            <strong className="fdml-kpi-val mono">2,512 Txns</strong>
            <span className="fdml-kpi-sub">Amount, Time &amp; Flags</span>
          </div>

          <div className="fdml-kpi-card is-highlighted">
            <span className="fdml-kpi-label is-accent mono">FEATURE SPACE</span>
            <strong className="fdml-kpi-val is-accent mono">3D Euclidean (R³)</strong>
            <span className="fdml-kpi-sub">Amount × Hour × Risk</span>
          </div>

          <div className="fdml-kpi-card">
            <span className="fdml-kpi-label mono">OPTIMAL THRESHOLD</span>
            <strong className="fdml-kpi-val mono" style={{ color: "var(--fdml-danger)" }}>
              τ = 0.45
            </strong>
            <span className="fdml-kpi-sub">Max Harmonic F1 Frontier</span>
          </div>

          <div className="fdml-kpi-card">
            <span className="fdml-kpi-label mono">FRAUD RECALL</span>
            <strong className="fdml-kpi-val is-success mono">88.4%</strong>
            <span className="fdml-kpi-sub">+23.6% vs Static SQL</span>
          </div>

          <div className="fdml-kpi-card">
            <span className="fdml-kpi-label mono">BLOCKED CAPITAL</span>
            <strong className="fdml-kpi-val mono" style={{ color: "var(--fdml-warning)" }}>
              $38,940
            </strong>
            <span className="fdml-kpi-sub">Preserved Illicit Volume</span>
          </div>
        </div>

        {/* 3D Manifold Flagship Showcase */}
        <section
          id="manifold-studio"
          className="fdml-studio-section"
          aria-label="3D Transaction Anomaly Feature Manifold"
        >
          <div className="fdml-studio-intro">
            <p className="mono case-label">01. 3D Transaction Anomaly Feature Manifold</p>
            <h2 className="fdml-studio-heading">
              Latent Feature Space Embedding &amp; Real-Time Decision Hyperplane
            </h2>
            <p className="fdml-studio-lede">
              Direct 3D Euclidean feature projection mapping all 2,512 historical banking transactions across Amount (<code className="mono" style={{ color: "var(--accent)", padding: "2px 6px", backgroundColor: "var(--accent-subtle)", borderRadius: 3, fontSize: 11.5 }}>log₁₀</code> scale), Diurnal Time (<code className="mono" style={{ color: "var(--ink-heading)", padding: "2px 6px", backgroundColor: "var(--surface-secondary)", border: "1px solid var(--line)", borderRadius: 3, fontSize: 11.5 }}>00:00–24:00 UTC</code>), and Anomaly Risk Severity (<code className="mono" style={{ color: "var(--ink-heading)", padding: "2px 6px", backgroundColor: "var(--surface-secondary)", border: "1px solid var(--line)", borderRadius: 3, fontSize: 11.5 }}>0.0–1.0</code>). Adjust the glowing <strong style={{ color: "var(--ink-heading)" }}>3D Decision Hyperplane (τ)</strong> to slice through the point cloud in real time, dynamically optimizing Precision, Recall, and Blocked Capital.
            </p>
          </div>

          <BankingFraud3DAnomalyManifold />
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
          <BankingFraud3DAnomalyToc />

          <div className="case-story fdml-narrative">
            {/* Deep Technical Markdown Narrative */}
            {project.body && <MarkdownBody source={project.body} />}

            {project.evidence && project.evidence.some((e) => Boolean(e.image)) && (
              <section id="evidence" aria-label="Visual Evidence">
                <VisualEvidence projectSlug={project.slug} evidence={project.evidence} />
              </section>
            )}

            <section className="case-stage" id="impact">
              <p className="mono case-label">Impact</p>
              <p>{project.impact}</p>
            </section>

            <section className="case-stage" id="lessons">
              <p className="mono case-label">Engineering Takeaways &amp; Compliance Lessons</p>
              <ul className="lessons-list">
                {project.lessons.map((lesson) => (
                  <li key={lesson}>{lesson}</li>
                ))}
              </ul>
            </section>

            <div className="project-pager">
              <Link className="pager-card" href={`/projects/${adjacent.previous.slug}/`}>
                <span className="mono">← Previous Case</span>
                <strong>{adjacent.previous.title}</strong>
              </Link>
              <Link className="pager-card next" href={`/projects/${adjacent.next.slug}/`}>
                <span className="mono">Next Case →</span>
                <strong>{adjacent.next.title}</strong>
              </Link>
            </div>
          </div>
        </div>

        {/* Related Projects Footer */}
        {related.length > 0 && (
          <section className="related-projects" style={{ marginTop: 64, borderTop: "1px solid var(--line)", paddingTop: 32 }}>
            <p className="mono section-label">Related Case Studies</p>
            <div className="related-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16, marginTop: 16 }}>
              {related.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/projects/${rel.slug}/`}
                  className="card"
                  style={{ textDecoration: "none", padding: "18px 20px", display: "flex", flexDirection: "column", gap: 8 }}
                >
                  <span className="mono" style={{ fontSize: 10, color: "var(--dim)" }}>
                    {rel.category}
                  </span>
                  <strong style={{ fontSize: 14, color: "var(--ink-heading)" }}>{rel.title}</strong>
                  <p style={{ fontSize: 12, color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                    {rel.one_liner}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
      <SiteFooter />
    </main>
  );
}
