import type { Metadata } from "next";
import Link from "next/link";
import { CaseStudyToc } from "@/components/CaseStudyToc";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SystemDiagram } from "@/components/SystemDiagram";
import { VisualEvidence } from "@/components/VisualEvidence";
import { MarkdownBody } from "@/components/MarkdownBody";
import { OlistGeoShowcase } from "@/components/OlistGeoShowcase";
import { OlistRfmShowcase } from "@/components/OlistRfmShowcase";
import { OlistPaymentInteractiveShowcase } from "@/components/OlistPaymentInteractiveShowcase";
import { OlistInstallmentAnomalyShowcase } from "@/components/OlistInstallmentAnomalyShowcase";
import { OlistCategoryFinancingShowcase } from "@/components/OlistCategoryFinancingShowcase";
import { CertificateInteractiveShowcase } from "@/components/CertificateInteractiveShowcase";
import { BrentOilInteractiveShowcase } from "@/components/BrentOilInteractiveShowcase";
import { BrentOilRegimesShowcase } from "@/components/BrentOilRegimesShowcase";
import { BrentOilRiskShowcase } from "@/components/BrentOilRiskShowcase";
import { CancerDashboardSuite } from "@/components/CancerDashboardSuite";
import { RevenueReconciliationShowcase } from "@/components/RevenueReconciliationShowcase";
import { CreditAnalystStudio } from "@/components/CreditAnalystStudio";
import { getAdjacentProjects, getProjectBySlug, getProjects, getRelatedProjects } from "@/lib/content";
import { siteConfig } from "@/lib/site";
import { notFound } from "next/navigation";

export const dynamicParams = false;

type RouteProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getProjects()
    .filter(
      (p) =>
        p.slug !== "amazon-product-intelligence" &&
        p.slug !== "olist-payment-behavior-analytics" &&
        p.slug !== "banking-transaction-anti-fraud" &&
        p.slug !== "brent-oil-market-dynamics" &&
        p.slug !== "brent-oil-3d-volatility-manifold" &&
        p.slug !== "banking-fraud-3d-network-intelligence" &&
        p.slug !== "banking-fraud-3d-anomaly-manifold" &&
        p.slug !== "flight-delay-2024-operations-cockpit" &&
        p.slug !== "flight-delay-2024-3d-airspace-network" &&
        p.slug !== "flight-delay-2024-predictive-dispatch" &&
        p.slug !== "enterprise-data-mesh-governance-engine"
    )
    .map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  const title = project?.title ?? "Project";
  const description = project?.one_liner ?? siteConfig.description;
  const canonical = `/projects/${slug}/`;
  return {
    title,
    description,
    keywords: project ? [project.category, ...project.tools] : undefined,
    alternates: { canonical },
    openGraph: {
      title: `${title} — Abimael.Data`,
      description,
      url: canonical,
      siteName: siteConfig.name,
      type: "article",
    },
    twitter: { card: "summary", title: `${title} — Abimael.Data`, description },
  };
}

export default async function ProjectPage({ params }: RouteProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const related = getRelatedProjects(project);
  const adjacent = getAdjacentProjects(project);
  const hasEvidence = Boolean(project.evidence?.some((e) => Boolean(e.image && e.image.trim() !== "")));
  const isOlist = project.slug === "olist-e-commerce-logistics-analysis";
  const isOlistPayment = project.slug === "olist-payment-behavior-analytics";
  const isCertificate = project.slug === "certificate-generator-desktop-app";
  const isBrentOil = project.slug === "brent-oil-market-dynamics";
  const isCancer = project.slug === "global-cancer-epidemiology-surveillance";
  const isRevenue = project.slug === "revenue-reconciliation-automation";
  const isCreditRisk = project.slug === "heavy-equipment-credit-risk-analytics";
  const hasInteractive = isOlist || isOlistPayment || isCertificate || isBrentOil || isCancer || isRevenue || isCreditRisk;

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

        <div className="case-layout">
          <CaseStudyToc hasEvidence={hasEvidence} />
          <div className="case-story fdml-narrative">
            <section className="case-stage" id="overview">
              <p className="mono case-label">Executive Overview</p>
              {project.preview.metrics.length > 0 && (
                <div className="exec-kpi-strip" aria-label="Key project outcomes">
                  {project.preview.metrics.map((metric) => (
                    <div key={metric.label} className="exec-kpi-cell">
                      <span className="mono">{metric.label}</span>
                      <strong>{metric.value}</strong>
                    </div>
                  ))}
                </div>
              )}
              <div className="exec-overview-grid">
                <div className="exec-overview-card">
                  <span className="mono">Problem</span>
                  <p>{project.problem}</p>
                </div>
                <div className="exec-overview-card">
                  <span className="mono">Approach</span>
                  <p>{project.approach}</p>
                </div>
                <div className="exec-overview-card is-impact">
                  <span className="mono">Impact</span>
                  <p>{project.impact}</p>
                </div>
              </div>
            </section>

            {project.system && project.system.length > 0 && (
              <section className="case-stage fdml-pipeline-section" id="system">
                <p className="mono case-label" style={{ marginBottom: 18 }}>
                  System Architecture • 4-Stage Pipeline
                </p>
                <SystemDiagram nodes={project.system} />
              </section>
            )}

            {hasInteractive && (
              <section className="case-stage fdml-studio-section" id="interactive">
                <p className="mono case-label">Interactive Workbench</p>
                {isOlist && (
                  <>
                    <OlistGeoShowcase />
                    <OlistRfmShowcase />
                  </>
                )}
                {isOlistPayment && (
                  <>
                    <OlistPaymentInteractiveShowcase />
                    <OlistInstallmentAnomalyShowcase />
                    <OlistCategoryFinancingShowcase />
                  </>
                )}
                {isCertificate && <CertificateInteractiveShowcase />}
                {isBrentOil && (
                  <>
                    <BrentOilInteractiveShowcase />
                    <BrentOilRegimesShowcase />
                    <BrentOilRiskShowcase />
                  </>
                )}
                {isCancer && <CancerDashboardSuite />}
                {isRevenue && <RevenueReconciliationShowcase />}
                {isCreditRisk && <CreditAnalystStudio />}
              </section>
            )}

            {project.body && (
              <section className="case-stage" id="deep-dive">
                <p className="mono case-label">Technical Deep Dive</p>
                <MarkdownBody source={project.body} />
              </section>
            )}

            <VisualEvidence projectSlug={project.slug} evidence={project.evidence} />

            <section className="case-stage" id="lessons">
              <p className="mono case-label">Key Lessons</p>
              <ul className="lesson-list">
                {project.lessons.map((lesson) => (
                  <li key={lesson}>{lesson}</li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        <section className="related-projects">
          <p className="mono">Related systems</p>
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

        <nav className="project-pager" aria-label="Project navigation">
          <Link href={`/projects/${adjacent.previous.slug}/`}>
            <span className="mono">Previous</span>
            <strong>{adjacent.previous.title}</strong>
          </Link>
          <Link href={`/projects/${adjacent.next.slug}/`}>
            <span className="mono">Next</span>
            <strong>{adjacent.next.title}</strong>
          </Link>
        </nav>
      </article>

      <SiteFooter backHref="/" backLabel="Home ↑" />
    </main>
  );
}
