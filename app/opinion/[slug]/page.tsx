import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { MarkdownBody } from "@/components/MarkdownBody";
import { OpinionParadoxInteractive } from "@/components/OpinionParadoxInteractive";
import { OpinionToc } from "@/components/OpinionToc";
import {
  extractOpinionHeadings,
  getAdjacentOpinions,
  getOpinionBySlug,
  getOpinions,
  type OpinionTocItem,
} from "@/lib/opinions";
import { siteConfig } from "@/lib/site";

export const dynamicParams = false;

type RouteProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getOpinions().map((opinion) => ({ slug: opinion.slug }));
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getOpinionBySlug(slug);
  if (!article) {
    return { title: "Opinion — Abimael.Data" };
  }

  const canonical = `/opinion/${slug}/`;
  return {
    title: `${article.title} — Abimael.Data`,
    description: article.subtitle,
    keywords: [article.category, ...article.tags],
    alternates: { canonical },
    openGraph: {
      title: `${article.title} — Abimael.Data`,
      description: article.subtitle,
      url: canonical,
      siteName: siteConfig.name,
      type: "article",
    },
    twitter: {
      card: "summary",
      title: `${article.title} — Abimael.Data`,
      description: article.subtitle,
    },
  };
}

export default async function OpinionArticlePage({ params }: RouteProps) {
  const { slug } = await params;
  const article = getOpinionBySlug(slug);
  if (!article) notFound();

  const { previous, next } = getAdjacentOpinions(article);

  const tocItems: OpinionTocItem[] = [
    ...(article.slug === "the-epidemiological-paradox-cancer-aging-vs-survival"
      ? [{ id: "interactive-lab", label: "Interactive Lab" }]
      : []),
    ...extractOpinionHeadings(article.body),
    ...(article.references && article.references.length > 0
      ? [{ id: "references-heading", label: "PubMed Refs" }]
      : []),
  ];

  return (
    <main className="site-shell">
      <SiteHeader />
      <article className="page-width opinion-reader-shell">
        <div className="opinion-reader-header">
          <Link className="back-link mono" href="/opinion/">
            ← All opinions & essays
          </Link>
          
          <div className="opinion-meta-bar mono">
            <span className="opinion-badge">{article.category}</span>
            <span className="opinion-divider">•</span>
            <span>{article.readTime}</span>
            <span className="opinion-divider">•</span>
            <span>{article.date}</span>
          </div>

          <h1 className="opinion-title">{article.title}</h1>
          <p className="opinion-subtitle">{article.subtitle}</p>

          <div className="tags opinion-tags">
            {article.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </div>

        {/* Editorial Cover Artwork */}
        {article.coverImage && (
          <figure className="opinion-hero-cover">
            <img
              src={article.coverImage}
              alt={`Editorial illustration representing ${article.title}`}
            />
            <figcaption className="mono">
              Fig. 01 / Editorial Illustration • {article.title}
            </figcaption>
          </figure>
        )}

        {/* Sticky Reading Outline */}
        <OpinionToc items={tocItems} />

        {/* Core Argument Callout */}
        <div className="opinion-thesis-box" role="region" aria-label="Core Argument">
          <div className="thesis-box-header">
            <span className="mono">CORE ARGUMENT</span>
          </div>
          <p className="thesis-content">"{article.thesis}"</p>
        </div>

        {/* Standalone Interactive Simulation Widget (Epidemiological Paradox) */}
        {article.slug === "the-epidemiological-paradox-cancer-aging-vs-survival" && (
          <div id="interactive-lab" style={{ scrollMarginTop: "112px" }}>
            <OpinionParadoxInteractive />
          </div>
        )}

        {/* Deep Markdown Narrative */}
        <div className="opinion-body-container">
          <MarkdownBody source={article.body} linkNumericCitations />
        </div>

        {/* Peer-Reviewed References (PubMed) */}
        {article.references && article.references.length > 0 && (
          <section className="opinion-references" aria-labelledby="references-heading">
            <div className="opinion-ref-header">
              <h2 id="references-heading">Peer-Reviewed References (PubMed)</h2>
              <p className="opinion-ref-subtitle mono">
                Indexed literature retrieved via NCBI PubMed E-utilities
              </p>
            </div>

            <ol className="opinion-ref-list">
              {article.references.map((ref, idx) => (
                <li key={ref.pmid} id={`ref-${idx + 1}`} className="opinion-ref-card">
                  <span className="opinion-ref-index mono">[{idx + 1}]</span>
                  <div className="opinion-ref-content">
                    <h3 className="opinion-ref-title">{ref.title}</h3>
                    <p className="opinion-ref-meta mono">
                      {ref.authors} • {ref.journal} ({ref.year})
                    </p>
                    <p className="opinion-ref-relevance">{ref.relevance}</p>
                    <div className="opinion-ref-links mono">
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="opinion-ref-link"
                      >
                        PubMed PMID: {ref.pmid} ↗
                      </a>
                      {ref.doi && (
                        <a
                          href={`https://doi.org/${ref.doi}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="opinion-ref-link"
                        >
                          DOI ↗
                        </a>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Adjacent Opinion Pager */}
        <nav className="opinion-pager" aria-label="Adjacent essays navigation">
          {previous && (
            <Link href={`/opinion/${previous.slug}/`} className="opinion-pager-link prev">
              <span className="mono">← Previous Perspective</span>
              <strong>{previous.title}</strong>
            </Link>
          )}
          {next && (
            <Link href={`/opinion/${next.slug}/`} className="opinion-pager-link next">
              <span className="mono">Next Perspective →</span>
              <strong>{next.title}</strong>
            </Link>
          )}
        </nav>
      </article>
      <SiteFooter backHref={`/opinion/${article.slug}/#top`} backLabel="Top ↑" />
    </main>
  );
}
