import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const contentRoot = path.join(process.cwd(), "content", "opinions");

export type OpinionReference = {
  pmid: string;
  title: string;
  authors: string;
  journal: string;
  year: number;
  doi?: string;
  url: string;
  relevance: string;
};

export type OpinionArticle = {
  title: string;
  subtitle: string;
  slug: string;
  date: string;
  readTime: string;
  category: string;
  tags: string[];
  thesis: string;
  coverImage?: string;
  references?: OpinionReference[];
  body: string;
};

export type OpinionTocItem = {
  id: string;
  label: string;
};

const COMPACT_TOC_LABELS: Record<string, string> = {
  "headline-panic": "Panic",
  "demographic-longevity": "Aging",
  "asdr-decomposition": "ASDR",
  "regional-disparity": "Disparity",
  "five-principles": "Principles",
  conclusion: "Conclusion",
  "the-illusion-of-operational-control": "Control",
  "the-observation-trap-information-without-commitment": "Observation",
  "designing-decision-systems-that-trigger-action": "Decisions",
  "conclusion-fewer-charts-clearer-triggers": "Conclusion",
  "why-top-line-gmv-masks-margin-decay": "GMV",
  "repeat-purchase-concentration-vs-uniform-acquisition": "Retention",
  "payment-elasticity-and-digital-credit-risk": "Elasticity",
  "operational-metrics-for-unit-economic-control": "Metrics",
  summary: "Summary",
  "mistaking-stack-size-for-engineering-quality": "Complexity",
  "three-principles-of-pragmatic-systems": "Principles",
  "conclusion-prefer-small-systems-you-completely-understand": "Conclusion",
};

export function extractOpinionHeadings(body: string): OpinionTocItem[] {
  const items: OpinionTocItem[] = [];
  let inFence = false;

  for (const rawLine of body.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence || !rawLine.startsWith("## ")) continue;

    let heading = rawLine.replace("## ", "").trim();
    let sectionId = "";

    const customIdMatch = heading.match(/\{#([a-zA-Z0-9_-]+)\}/);
    if (customIdMatch) {
      sectionId = customIdMatch[1];
      heading = heading.replace(/\{#[a-zA-Z0-9_-]+\}/, "").trim();
    } else if (heading.toLowerCase().includes("formulation")) {
      sectionId = "formulation";
    } else if (heading.toLowerCase().includes("topography")) {
      sectionId = "topography";
    } else if (heading.toLowerCase().includes("projection")) {
      sectionId = "projection";
    } else if (heading.toLowerCase().includes("diagnostics") || heading.toLowerCase().includes("verification")) {
      sectionId = "diagnostics";
    } else {
      sectionId = heading
        .toLowerCase()
        .replace(/^[0-9]+\.\s*/, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    }

    const stripped = heading.replace(/^[0-9]+\.\s*/, "");
    const beforeColon = stripped.split(":")[0].trim();
    const compact = beforeColon.replace(/^The\s+/i, "");
    const words = compact.split(/\s+/);
    const fallbackLabel = words.length > 2 ? words.slice(0, 2).join(" ") : compact;
    const label = COMPACT_TOC_LABELS[sectionId] ?? fallbackLabel;

    if (sectionId && label) {
      items.push({ id: sectionId, label });
    }
  }

  return items;
}

export function getOpinions(): OpinionArticle[] {
  if (!fs.existsSync(contentRoot)) {
    return [];
  }

  return fs
    .readdirSync(contentRoot)
    .filter((filename) => filename.endsWith(".md"))
    .map((filename) => {
      const fullPath = path.join(contentRoot, filename);
      const fileContent = fs.readFileSync(fullPath, "utf8");
      const parsed = matter(fileContent);
      return {
        ...(parsed.data as Omit<OpinionArticle, "body">),
        body: parsed.content.trim(),
      };
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getOpinionBySlug(slug: string): OpinionArticle | undefined {
  return getOpinions().find((opinion) => opinion.slug === slug);
}

export function getAdjacentOpinions(current: OpinionArticle) {
  const opinions = getOpinions();
  const index = opinions.findIndex((item) => item.slug === current.slug);
  return {
    previous: opinions[index - 1] ?? opinions.at(-1),
    next: opinions[index + 1] ?? opinions[0],
  };
}

export function getOpinionCategories(): string[] {
  const opinions = getOpinions();
  const set = new Set(opinions.map((o) => o.category));
  return ["All", ...Array.from(set)];
}
