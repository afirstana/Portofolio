import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();

const NON_PROJECT_COMPONENT_PREFIXES = [
  "AwsAcademy",
  "Certification",
  "DataCamp",
  "DQLab",
  "GlobalUX",
  "HeroCinematic",
  "InteractiveButterfly",
  "Komdigi",
  "Learning",
  "Opinion",
  "SiteFooter",
  "SiteHeader",
  "ThemeToggle",
];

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

function getProjectScopedFiles(): string[] {
  const mdFiles = walkFiles(path.join(ROOT, "content", "projects"), [".md"]);
  const appProjectFiles = walkFiles(path.join(ROOT, "app", "projects"), [".tsx", ".ts"]);
  const componentFiles = walkFiles(path.join(ROOT, "components"), [".tsx"]).filter((filePath) => {
    const baseName = path.basename(filePath);
    return !NON_PROJECT_COMPONENT_PREFIXES.some((prefix) => baseName.startsWith(prefix));
  });

  return [...mdFiles, ...appProjectFiles, ...componentFiles];
}

const BANNED_SLOP_PATTERN =
  /\b(zero[- ]hallucination|gradient boosting supremacy|dossier|tactical hud|surveillance hud|live telemetry|live stream|unprecedented|bulletproof|ironclad|flawless|undeniable)\b/gi;

const FAKE_PULSE_DOT_PATTERN = /\b(pulse-dot|live-dot)\b/g;

describe("Project Zero-AI-Slop & Static Truth Invariants", () => {
  const projectFiles = getProjectScopedFiles();

  it("scans all project-scoped markdown, pages, and components", () => {
    expect(projectFiles.length).toBeGreaterThanOrEqual(80);
  });

  it("contains zero banned AI-slop buzzwords or fake live/cosplay labels", () => {
    const violations: string[] = [];

    for (const filePath of projectFiles) {
      const raw = fs.readFileSync(filePath, "utf8");
      // Preserve interactive.css layout classNames mapped to static AntiFraud panels
      const sanitized = raw.replace(/\b(geo-city-inspection-dossier|m-dossier-pill|dossier-[a-z0-9-]+)\b/g, "");
      const matches = sanitized.match(BANNED_SLOP_PATTERN);
      if (matches && matches.length > 0) {
        const rel = path.relative(ROOT, filePath).replace(/\\/g, "/");
        violations.push(`${rel}: [${[...new Set(matches)].join(", ")}]`);
      }
    }

    expect(violations).toEqual([]);
  });

  it("contains zero fake blinking pulse-dot or live-dot indicators in project UI", () => {
    const violations: string[] = [];

    for (const filePath of projectFiles) {
      const raw = fs.readFileSync(filePath, "utf8");
      const matches = raw.match(FAKE_PULSE_DOT_PATTERN);
      if (matches && matches.length > 0) {
        const rel = path.relative(ROOT, filePath).replace(/\\/g, "/");
        violations.push(`${rel}: [${[...new Set(matches)].join(", ")}]`);
      }
    }

    expect(violations).toEqual([]);
  });
});
