import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { MarkdownBody } from "@/components/MarkdownBody";
import { DataMeshToc } from "@/components/DataMeshToc";
import { DataArchitectMasterclass } from "@/components/DataArchitectMasterclass";
import { getAdjacentProjects, getProjectBySlug, getRelatedProjects } from "@/lib/content";
import { siteConfig } from "@/lib/site";

const slug = "enterprise-data-mesh-governance-engine";

export const dynamicParams = false;

export const metadata: Metadata = {
  title: "Enterprise Data Mesh Architecture & Federated Governance Guide — Abimael.Data",
  description:
    "Enterprise Data Mesh architecture case study and interactive simulator: splitting a central monolith into 5 autonomous domain data products with CI-enforced ODCS contracts, Risk 360 federated queries, and UU PDP No. 27/2022 compliance.",
  alternates: { canonical: `/projects/${slug}/` },
  openGraph: {
    title: "Enterprise Data Mesh Architecture & Federated Governance Guide — Abimael.Data",
    description:
      "Decentralized Enterprise Data Mesh blueprint: 5 bounded domains, CI-enforced ODCS data contracts, interactive architecture simulator, Risk 360 federation, and UU PDP compliance.",
    url: `/projects/${slug}/`,
    siteName: siteConfig.name,
    type: "article",
  },
  twitter: {
    card: "summary",
    title: "Enterprise Data Mesh Architecture & Federated Governance Guide — Abimael.Data",
    description:
      "Decentralized Enterprise Data Mesh blueprint with an interactive architecture lab, ODCS contracts, and Principal Data Architect Q&A.",
  },
};

export default function EnterpriseDataMeshPage() {
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const adjacent = getAdjacentProjects(project);
  const related = getRelatedProjects(project);

  return (
    <main className="site-shell">
      <SiteHeader />
      <article className="project-detail page-width-wide">
        <Link className="back-link mono" href="/#work">
          ← Back to All Projects
        </Link>

        {/* Architecture Case Study Hero Header */}
        <div style={{ marginTop: "16px", marginBottom: "28px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px", flexWrap: "wrap" }}>
            <span
              className="mono"
              style={{
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "0.08em",
                padding: "3px 8px",
                borderRadius: "3px",
                backgroundColor: "var(--accent-subtle)",
                color: "var(--accent)",
                textTransform: "uppercase",
              }}
            >
              ARCHITECTURE CASE STUDY
            </span>
            <span
              className="mono"
              style={{
                fontSize: "11px",
                color: "var(--muted)",
              }}
            >
              PROJECT #11 • DATA ARCHITECTURE
            </span>
          </div>

          <h1
            className="payment-hero-title"
            style={{ fontSize: "clamp(26px, 4vw, 36px)", lineHeight: 1.25, marginBottom: "16px" }}
          >
            {project.title}
          </h1>

          <p
            className="detail-lede payment-lede"
            style={{ maxWidth: "860px", fontSize: "16px", lineHeight: 1.6, color: "var(--ink)" }}
          >
            {project.one_liner}
          </p>

          {/* Tools & Core Competency Pills */}
          <div className="tags detail-tags" style={{ marginTop: "20px", marginBottom: "24px" }}>
            {project.tools.map((tool) => (
              <span key={tool}>{tool}</span>
            ))}
          </div>
        </div>

        {/* Sticky Single-Row Section Navigator */}
        <DataMeshToc />

        {/* Interactive Data Architect Lab */}
        <section
          id="simulator"
          aria-label="Data Architect Interactive Lab"
          className="fdml-studio-section"
          style={{ scrollMarginTop: "168px" }}
        >
          <DataArchitectMasterclass />
        </section>

        {/* Full Architecture Specification */}
        <section
          id="specification"
          aria-label="Full Architecture Specification"
          className="fdml-narrative"
          style={{ marginTop: "32px", marginBottom: "48px" }}
        >
          {project.body && <MarkdownBody source={project.body} />}
        </section>

        {/* Related Systems Navigation */}
        <section className="related-projects">
          <p className="mono">Related Systems &amp; Architecture</p>
          <div>
            {related.map((item) => (
              <Link href={`/projects/${item.slug}/`} key={item.slug}>
                <span>{item.category}</span>
                <strong>{item.title}</strong>
                <i>↗</i>
              </Link>
            ))}
          </div>
        </section>

        {/* Adjacent Navigation Pager */}
        <nav className="project-pager" aria-label="Project navigation">
          {adjacent.previous && (
            <Link href={`/projects/${adjacent.previous.slug}/`}>
              <span className="mono">Previous</span>
              <strong>{adjacent.previous.title}</strong>
            </Link>
          )}
          {adjacent.next && (
            <Link href={`/projects/${adjacent.next.slug}/`}>
              <span className="mono">Next</span>
              <strong>{adjacent.next.title}</strong>
            </Link>
          )}
        </nav>
      </article>

      <SiteFooter backHref="/" backLabel="Back to Home ↑" />
    </main>
  );
}
