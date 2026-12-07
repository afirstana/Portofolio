import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseMathToCleanUnicode } from "../components/MarkdownBody";
import { getOpinions } from "./opinions";

const ROOT = process.cwd();

const BANNED_OPINION_SLOP_PATTERN =
  /staggering|profound|plummeted|seductive allure|non-negotiable|decorative trivia|tactical framework|volume theater|complexity addiction|celebratory press releases|miracle molecules|ivory towers|ruthlessly eliminating|vector vectorized|zero[- ]hallucination|\bdossier\b|\bpulse-dot\b|\bbulletproof\b|\bflawless\b|\brigorous\b|\bsynergy\b/gi;

const LEAKED_LATEX_PATTERN = /\\|\b(?:frac|textbf|begin|end)\b|\bbig\|/;

function walkFiles(dir: string, exts: string[]): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext)) && !entry.name.includes(".test.")) {
      results.push(fullPath);
    }
  }
  return results;
}

function getOpinionScopedFiles(): string[] {
  const mdFiles = walkFiles(path.join(ROOT, "content", "opinions"), [".md"]);
  const appFiles = walkFiles(path.join(ROOT, "app", "opinion"), [".ts", ".tsx"]);
  const componentDir = path.join(ROOT, "components");
  const componentFiles = fs.existsSync(componentDir)
    ? fs
        .readdirSync(componentDir)
        .filter((name) => /^Opinion.*\.tsx$/.test(name))
        .map((name) => path.join(componentDir, name))
    : [];

  return [...mdFiles, ...appFiles, ...componentFiles].sort();
}

function extractMathTokensFromMarkdown(body: string): { display: string[]; inline: string[] } {
  const display: string[] = [];
  const inline: string[] = [];

  const lines = body.split(/\r?\n/);
  let inFence = false;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (trimmed.startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    if (trimmed.startsWith("$$")) {
      if (trimmed.endsWith("$$") && trimmed.length > 4) {
        display.push(trimmed.slice(2, -2).trim());
        continue;
      }

      const mathLines: string[] = [];
      const firstLine = trimmed.slice(2).trim();
      if (firstLine) mathLines.push(firstLine);
      i++;
      while (i < lines.length && !lines[i].trim().endsWith("$$")) {
        mathLines.push(lines[i].trim());
        i++;
      }
      if (i < lines.length) {
        const lastLine = lines[i].trim().replace(/\$\$$/, "").trim();
        if (lastLine) mathLines.push(lastLine);
      }
      if (mathLines.length > 0) {
        display.push(mathLines.join("\n"));
      }
      continue;
    }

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

describe("Opinions PubMed Grounding, Zero-Slop & Math Invariants", () => {
  it("verifies all opinion essays have 2 distinct, valid PubMed references and inline [1]/[2] citations", () => {
    const opinions = getOpinions();
    expect(opinions.length).toBeGreaterThanOrEqual(4);

    for (const article of opinions) {
      expect(Array.isArray(article.references)).toBe(true);
      expect(article.references).toHaveLength(2);

      const refs = article.references!;
      for (const ref of refs) {
        expect(ref.pmid).toMatch(/^\d+$/);
        expect(ref.url).toBe(`https://pubmed.ncbi.nlm.nih.gov/${ref.pmid}/`);
        expect(typeof ref.title).toBe("string");
        expect(ref.title.trim().length).toBeGreaterThan(0);
        expect(typeof ref.authors).toBe("string");
        expect(ref.authors.trim().length).toBeGreaterThan(0);
        expect(typeof ref.journal).toBe("string");
        expect(ref.journal.trim().length).toBeGreaterThan(0);
        expect(typeof ref.relevance).toBe("string");
        expect(ref.relevance.trim().length).toBeGreaterThan(0);
        expect(Number.isInteger(ref.year)).toBe(true);
        expect(ref.year).toBeGreaterThanOrEqual(1990);
        expect(ref.year).toBeLessThanOrEqual(2030);
      }

      const uniquePmids = new Set(refs.map((ref) => ref.pmid));
      expect(uniquePmids.size).toBe(2);

      expect(article.body).toContain("[1]");
      expect(article.body).toContain("[2]");
    }
  });

  it("contains zero AI slop, hype, or known typos across all opinion markdown, routes, and components", () => {
    const files = getOpinionScopedFiles();
    const mdFiles = files.filter((f) => f.endsWith(".md"));
    expect(mdFiles).toHaveLength(4);
    expect(files.length).toBeGreaterThanOrEqual(8);

    const violations: string[] = [];
    for (const filePath of files) {
      const raw = fs.readFileSync(filePath, "utf8");
      const matches = raw.match(BANNED_OPINION_SLOP_PATTERN);
      if (matches && matches.length > 0) {
        const rel = path.relative(ROOT, filePath).replace(/\\/g, "/");
        violations.push(`${rel}: [${[...new Set(matches)].join(", ")}]`);
      }
    }

    expect(violations).toEqual([]);
  });

  it("renders every display and inline math token in content/opinions/*.md without leaked LaTeX tokens", () => {
    const mdDir = path.join(ROOT, "content", "opinions");
    const mdFiles = fs
      .readdirSync(mdDir)
      .filter((f) => f.endsWith(".md"))
      .sort();

    expect(mdFiles).toHaveLength(4);

    const failures: string[] = [];
    let totalEquations = 0;

    for (const file of mdFiles) {
      const raw = fs.readFileSync(path.join(mdDir, file), "utf8");
      const fmMatch = raw.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/);
      const body = fmMatch ? raw.slice(fmMatch[0].length) : raw;
      const { display, inline } = extractMathTokensFromMarkdown(body);

      for (const expr of [...display, ...inline]) {
        totalEquations++;
        const rendered = parseMathToCleanUnicode(expr);
        if (LEAKED_LATEX_PATTERN.test(rendered) || /\bbig\|/.test(rendered)) {
          failures.push(`${file}: "${expr}" => "${rendered}"`);
        }
      }
    }

    expect(totalEquations).toBeGreaterThan(0);
    expect(failures).toEqual([]);
  });

  it("ensures every essay cover image exists under public/ and Paradox UX invariants are locked", () => {
    const opinions = getOpinions();
    for (const article of opinions) {
      expect(article.coverImage).toBeTruthy();
      const diskPath = path.join(ROOT, "public", article.coverImage!.replace(/^\//, ""));
      expect(fs.existsSync(diskPath)).toBe(true);
      expect(fs.statSync(diskPath).size).toBeGreaterThan(10_000);
    }

    const paradoxSrc = fs.readFileSync(
      path.join(ROOT, "components", "OpinionParadoxInteractive.tsx"),
      "utf8"
    );
    expect(paradoxSrc).toContain("onMouseEnter");
    expect(paradoxSrc).toContain("CONCORD-3");
    expect(paradoxSrc).toContain("2.1×");
    expect(paradoxSrc).not.toContain("2.5x");

    const opinionPageSrc = fs.readFileSync(
      path.join(ROOT, "app", "opinion", "[slug]", "page.tsx"),
      "utf8"
    );
    expect(opinionPageSrc).toContain("OpinionToc");
    expect(opinionPageSrc).toContain("linkNumericCitations");
    expect(opinionPageSrc).toContain("id={`ref-${idx + 1}`}");
  });
});
