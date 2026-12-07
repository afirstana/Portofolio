import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseMathToCleanUnicode } from "../components/MarkdownBody";

const ROOT = process.cwd();

function extractMathTokensFromMarkdown(body: string): { display: string[]; inline: string[] } {
  const display: string[] = [];
  const inline: string[] = [];

  const lines = body.split(/\r?\n/);
  let inFence = false;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    if (trimmed.startsWith("$$") && trimmed.endsWith("$$") && trimmed.length > 4) {
      display.push(trimmed.slice(2, -2).trim());
      continue;
    }

    // Strip inline code spans first so code `$VAR` or shell regex doesn't trigger inline math
    const withoutCode = rawLine
      .replace(/`[^`]*`/g, " ")
      .replace(/\\\\\$/g, "§BS_DOLLAR§")
      .replace(/\\\$/g, "§DOLLAR§")
      .replace(/\$\$[^$]+?\$\$/g, (m) => {
        display.push(m.slice(2, -2).trim());
        return " ";
      });

    const inlineRegex = /\$([^$\n]+?)\$/g;
    let m: RegExpExecArray | null;
    while ((m = inlineRegex.exec(withoutCode)) !== null) {
      inline.push(m[1]);
    }
  }

  return { display, inline };
}

const LEAKED_LATEX_PATTERN =
  /(\\|fracbarP|\b(?:frac|textbf|begin|end|mathbb|mathcal|mathbf|mathrm|operatorname|quad|qquad|longmapsto|vert|cup|notin|land|iff|pmatrix|cases)\b|\\big\|)/;

describe("Portfolio Math Rendering & Light Mode Contrast Invariants", () => {
  const mdDir = path.join(ROOT, "content", "projects");
  const projectMdFiles = fs
    .readdirSync(mdDir)
    .filter((f) => f.endsWith(".md"))
    .sort();

  it("renders every display and inline equation across all 17 projects without leaked LaTeX tokens", () => {
    const failures: string[] = [];
    let totalEquations = 0;

    for (const file of projectMdFiles) {
      const raw = fs.readFileSync(path.join(mdDir, file), "utf8");
      const fmMatch = raw.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/);
      const body = fmMatch ? raw.slice(fmMatch[0].length) : raw;
      const { display, inline } = extractMathTokensFromMarkdown(body);

      for (const expr of [...display, ...inline]) {
        totalEquations++;
        const rendered = parseMathToCleanUnicode(expr);
        if (LEAKED_LATEX_PATTERN.test(rendered) || /\\|\bbig\|/.test(rendered)) {
          failures.push(`${file}: "${expr}" => "${rendered}"`);
        }
      }
    }

    expect(totalEquations).toBeGreaterThan(250);
    expect(failures).toEqual([]);
  });

  it("renders Brent Oil shock & risk formulas cleanly without fracbarP or textbfKurtosis", () => {
    const shock = parseMathToCleanUnicode(
      "\\Delta P_{\\text{shock}} = \\frac{\\bar{P}_{\\text{after}} - \\bar{P}_{\\text{before}}}{\\bar{P}_{\\text{before}}} \\times 100\\%"
    );
    expect(shock).toContain("P̄_after");
    expect(shock).toContain("P̄_before");
    expect(shock).toContain("/");
    expect(shock).toContain("100%");
    expect(shock).not.toMatch(/frac|bar/);

    const riskSummary = parseMathToCleanUnicode(
      "\\text{Mean Return} = +0.050\\% \\quad \\big| \\quad \\text{Std Dev} = 2.525\\% \\quad \\big| \\quad \\text{Skewness} = +0.312 \\quad \\big| \\quad \\textbf{Kurtosis} = \\mathbf{45.432}"
    );
    expect(riskSummary).toContain("Kurtosis = 45.432");
    expect(riskSummary).toContain("|");
    expect(riskSummary).not.toMatch(/big\||textbf|mathbf|quad/);
  });

  it("renders pmatrix and cases piecewise equations without raw LaTeX environments", () => {
    const vecEq = parseMathToCleanUnicode(
      "\\mathbf{x}_i = \\begin{pmatrix} x_i \\\\ y_i \\\\ z_i \\end{pmatrix}"
    );
    expect(vecEq).not.toMatch(/begin|end|pmatrix|\\/);

    const casesEq = parseMathToCleanUnicode(
      "\\text{Decision}(\\mathbf{x}_i) = \\begin{cases} \\text{BLOCKED ANOMALY}, & \\text{if } S(\\mathbf{x}_i) \\ge \\tau \\\\ \\text{APPROVED}, & \\text{if } S(\\mathbf{x}_i) < \\tau \\end{cases}"
    );
    expect(casesEq).toContain("BLOCKED ANOMALY");
    expect(casesEq).toContain("≥");
    expect(casesEq).not.toMatch(/begin|end|cases|\\/);
  });

  it("enforces Light Mode Geo Map header overrides and visible CausalityVisualChart bars", () => {
    const interactiveCss = fs.readFileSync(path.join(ROOT, "app", "interactive.css"), "utf8");
    expect(interactiveCss).toContain('[data-theme="light"] .map-card-header');

    const mdBody = fs.readFileSync(path.join(ROOT, "components", "MarkdownBody.tsx"), "utf8");
    const causalitySlice = mdBody.slice(mdBody.indexOf("CausalityVisualChart") - 1500, mdBody.indexOf("CausalityVisualChart") + 300);
    expect(causalitySlice).not.toContain("rgba(255, 255, 255, 0.08)");
  });

  it("keeps Enterprise Data Mesh (#11) 100% English UI with sticky DataMeshToc", () => {
    const pageSrc = fs.readFileSync(
      path.join(ROOT, "app", "projects", "enterprise-data-mesh-governance-engine", "page.tsx"),
      "utf8"
    );
    expect(pageSrc).toContain("DataMeshToc");
    expect(pageSrc).not.toContain("Kembali ke Semua Proyek");
    expect(pageSrc).not.toContain("Panduan Belajar");
    expect(pageSrc).not.toContain("Sebelumnya");
    expect(pageSrc).not.toContain("Selanjutnya");
  });
});
