import Link from "next/link";

interface SiteFooterProps {
  wide?: boolean;
  backHref?: string;
  backLabel?: string;
}

export function SiteFooter({
  wide = false,
  backHref = "#top",
  backLabel = "Top ↑",
}: SiteFooterProps) {
  return (
    <footer className={`footer ${wide ? "page-width-wide" : "page-width"}`}>
      <div className="footer-ongoing-row">
        <Link
          href="/learning/aws-ai-academy-2026/"
          className="footer-ongoing mono"
          aria-label="View Active Certification Track: AWS AI Academy 2026"
        >
          <span>Currently learning:</span>
          <strong>AWS AI Academy 2026</strong>
          <span aria-hidden="true">↗</span>
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <Link href="/learning/" className="mono" style={{ color: "var(--muted)" }}>
            Credentials (7) ↗
          </Link>
          <a href={backHref} className="mono" style={{ color: "var(--muted)" }}>
            {backLabel}
          </a>
        </div>
      </div>

      <div className="footer-meta">
        <span className="mono">Applied data systems &amp; workflow automation.</span>
        <span className="mono">© 2026 Abimael Firstana — Jakarta</span>
      </div>
    </footer>
  );
}
