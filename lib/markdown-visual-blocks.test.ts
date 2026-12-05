import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import {
  CODE_BLOCK_LANGS,
  classifyVisualBlock,
  parseMermaidFlow,
  parseVerticalAsciiPipeline,
  parseAsciiBarChart,
  parseArrowTimeline,
  parseBulletSummary,
  parseArrowPipeline,
  renderVisualFencedBlock,
} from "../components/MarkdownVisualBlocks";

const SPECIAL_CHART_LANGS = new Set([
  "diurnal-chart",
  "diurnal",
  "chart",
  "causality-chart",
  "causality",
  "root-cause",
  "pipeline-architecture",
  "architecture",
  "cube-architecture",
]);

function collectMarkdownFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectMarkdownFiles(full));
    } else if (entry.name.endsWith(".md")) {
      out.push(full);
    }
  }
  return out;
}

describe("MarkdownVisualBlocks Parsers & Full Corpus Coverage", () => {
  const repoRoot = path.resolve(__dirname, "..");

  it("01. parses linear Mermaid flow without splitting on ampersands inside quotes", () => {
    const lines = [
      "flowchart LR",
      '    A["Raw Ingestion<br/>(SQL / CSV / API)"] --> B["Data Cleansing<br/>(Imputation & Outliers)"]',
      '    B --> C["EDA & Feature Encoding<br/>(Categorical & Numeric)"]',
      '    C --> D["Supervised Modeling"]',
      '    D --> E["Model Evaluation"]',
    ];
    const parsed = parseMermaidFlow(lines);
    expect(parsed.isLinear).toBe(true);
    expect(parsed.orderedNodeIds).toEqual(["A", "B", "C", "D", "E"]);
    expect(parsed.nodes.B.title).toBe("Data Cleansing");
    expect(parsed.nodes.B.subtitle).toBe("Imputation & Outliers");
    expect(parsed.nodes.C.title).toBe("EDA & Feature Encoding");
    expect(parsed.nodes.C.subtitle).toBe("Categorical & Numeric");
  });

  it("02. parses dual-subgraph Mermaid comparison (Reactive vs Proactive)", () => {
    const lines = [
      "flowchart TD",
      '    subgraph Reactive["Conventional Reactive Pipeline (30–90 Day Lag)"]',
      '        R1["01. Transaction Event"] --> R2["02. Settlement Batch"] --> R3["03. Customer Dispute"] --> R4["04. 30–90 Day Backlog"]',
      "    end",
      '    subgraph Proactive["Proactive SQL Stream Defense (0ms Latency)"]',
      '        P1["01. Transaction Event"] --> P2["02. 8-Point SQL Anomaly Flags"] --> P3["03. Real-Time Risk Score (0–6)"] --> P4["04. Instant Triage Surveillance HUD"]',
      "    end",
    ];
    const parsed = parseMermaidFlow(lines);
    expect(parsed.lanes).toHaveLength(2);
    expect(parsed.lanes[0].tone).toBe("danger");
    expect(parsed.lanes[0].nodeIds).toEqual(["R1", "R2", "R3", "R4"]);
    expect(parsed.nodes.R1.title).toBe("Transaction Event");
    expect(parsed.lanes[1].tone).toBe("success");
    expect(parsed.lanes[1].nodeIds).toEqual(["P1", "P2", "P3", "P4"]);
  });

  it("03. parses branching Mermaid DAG with edge labels and feedback cycle safely", () => {
    const lines = [
      "flowchart TD",
      '    A["Distributor PO / Invoice Text"] --> B["Text Preprocessing & Dimension Normalization<br/>(Regex inch-mm, brand aliases, specs)"]',
      '    B --> C["Hierarchical Ensemble Scoring<br/>(Bi-Encoder ➔ Cross-Encoder ➔ XGBoost ➔ RF)"]',
      '    C --> D{"Confidence Triage"}',
      '    D -->|"Score ≥ 85%: Auto-Approve"| E["ERP SAP Master SKU<br/>(>80% PO Volume, 95.4% Precision)"]',
      '    D -->|"Score 60-85%: Review Queue"| F["Human Review Queue<br/>(Top 3 Suggestions)"]',
      '    D -->|"Score < 60%: Anomaly Flag"| G["Master Data Triage<br/>(New Uncataloged SKU)"]',
      '    F --> H["Operator Validates Choice"]',
      '    H --> I["Online Active Learner<br/>(Incremental SGD Update <1ms)"]',
      "    I --> E",
    ];
    expect(classifyVisualBlock("mermaid", lines)).toBe("mermaid");
    const parsed = parseMermaidFlow(lines);
    expect(parsed.isLinear).toBe(false);
    expect(parsed.nodes.D.shape).toBe("diamond");
    expect(parsed.feedbackEdges).toEqual([{ from: "I", to: "E", label: undefined }]);
    expect(parsed.layers.flat()).toHaveLength(9);
  });

  it("04. parses fan-out/fan-in Mermaid DAG (Revenue Reconciliation)", () => {
    const lines = [
      "flowchart TD",
      '    A["Source A: Original Tax Invoices<br/>(Faktur Asli Records)"] & B["Source B: Processed System Entries<br/>(ERP DBO Ledger Records)"] --> C["Vectorized String Sanitization & Normalization"]',
      '    C --> D["Composite 4-Key Pairing Algorithm<br/>(Invoice ID, NPWP, Date, Nominal)"]',
      '    D --> E{"4-Tier Classification Engine"}',
      '    E -->|"Delta = 0"| F1["Tier 1: 100% Cleared<br/>(Auto-Cleared for General Ledger)"]',
      '    E -->|"Delta > 0"| F2["Tier 2: Tax & Rounding Diff<br/>(Credit / Adjustment Review)"]',
      '    E -->|"Missing in ERP"| F3["Tier 3: Missing in System<br/>(Pre-Tax Filing Entry Queue)"]',
      '    E -->|"Duplicate Found"| F4["Tier 4: Duplicate Processed<br/>(Reversal Alert: Zero Double Pay)"]',
      '    F1 & F2 & F3 & F4 --> G["Automated Openpyxl Executive Workbook<br/>(Turnaround Cut from 1 Wk to 1 Day)"]',
    ];
    const parsed = parseMermaidFlow(lines);
    expect(parsed.layers[0]).toEqual(["A", "B"]);
    expect(parsed.layers[4]).toEqual(["F1", "F2", "F3", "F4"]);
    expect(parsed.layers[5]).toEqual(["G"]);
  });

  it("05. parses Heavy Equipment Credit Risk 7-stage vertical ASCII pipeline", () => {
    const lines = [
      "[Contractor Application]",
      "         │",
      "         ▼",
      "[Credit Bureau Ingestion] ────► [Delinquency Anomaly Guard (96/98 Isolation)]",
      "         │",
      "         ▼",
      "[Financial 5C Evaluation] ────► [DSCR >= 1.15x] & [DER <= 2.00x] & [CCR >= 120%]",
      "         │",
      "         ▼",
      "[Machine Learning Engine] ────► [HistGradientBoosting (AUC 0.8688) & Logistic (AUC 0.8615)]",
      "         │",
      "         ▼",
      "[Basel II Scorecard Scale] ───► [Points = Offset + Factor * ln(Odds)] ──► Range [300 - 850]",
      "         │",
      "         ▼",
      "[Macroeconomic Overlay]   ────► [ESDM HBA Coal Price Shock Multiplier]",
      "         │",
      "         ▼",
      "[IFRS 9 Expected Loss]    ────► EL = PD * LGD * EAD ──► [Credit Committee Memo (NAK)]",
    ];
    expect(classifyVisualBlock("", lines)).toBe("ascii-vertical-pipeline");
    const parsed = parseVerticalAsciiPipeline(lines);
    expect(parsed.stages).toHaveLength(7);
    expect(parsed.stages[0].title).toBe("Contractor Application");
    expect(parsed.stages[2].specs).toEqual(["DSCR ≥ 1.15x", "DER ≤ 2.00x", "CCR ≥ 120%"]);
    expect(parsed.stages[4].output).toBe("Range [300 - 850]");
    expect(parsed.stages[6].output).toBe("Credit Committee Memo (NAK)");
  });

  it("06. parses ASCII bar charts (both rate distribution and signed feature weights)", () => {
    const rateLines = [
      "Revolving Utilization Distribution:",
      "[ 0.00 - 0.30 ]  ■■■■■■■■■■■■■■■■■■■■■■■■■■■■ (2.22% Default Rate)",
      "[ 0.30 - 0.70 ]  ■■■■■■■ (7.40% Default Rate)",
      "[ 0.70 - 1.00 ]  ■■■■■■■■■■■■■■■■■ (17.72% Default Rate)",
      "[    > 1.00   ]  ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■ (37.25% Default Rate)",
    ];
    expect(classifyVisualBlock("", rateLines)).toBe("ascii-bar-chart");
    const rateParsed = parseAsciiBarChart(rateLines);
    expect(rateParsed.mode).toBe("rate");
    expect(rateParsed.items).toHaveLength(4);
    expect(rateParsed.items[3].widthPct).toBe(100);
    expect(rateParsed.items[0].tone).toBe("success");
    expect(rateParsed.items[3].tone).toBe("danger");

    const signedLines = [
      "Standardized Logistic Regression Feature Coefficients:",
      "utilization_winsorized          [ +0.7112 ] ■■■■■■■■■■■■■■■■ (Risk Escalator)",
      "age_cleaned                     [ -0.2746 ] ■■■■■■ (Risk Reducer)",
    ];
    expect(classifyVisualBlock("", signedLines)).toBe("ascii-bar-chart");
    const signedParsed = parseAsciiBarChart(signedLines);
    expect(signedParsed.mode).toBe("signed");
    expect(signedParsed.items[0].tone).toBe("danger");
    expect(signedParsed.items[1].tone).toBe("success");
  });

  it("07. parses HBA correlation timeline, DATSIS bullet summary, and arrow pipeline footnotes", () => {
    const timelineLines = [
      "Historical ESDM HBA Coal Price vs Heavy Equipment NPL Correlation:",
      "2022-Q2 (HBA $310.8/MT) ──► Mining Equipment NPL: 1.2% (Historical Low)",
      "2023-Q2 (HBA $190.2/MT) ──► Mining Equipment NPL: 2.4% (Normalizing)",
      "2024-Q4 (HBA $115.0/MT) ──► Mining Equipment NPL: 5.4% (Stress Incurred)",
    ];
    expect(classifyVisualBlock("", timelineLines)).toBe("arrow-timeline");
    const timeline = parseArrowTimeline(timelineLines);
    expect(timeline.items).toHaveLength(3);
    expect(timeline.items[0].tone).toBe("success");
    expect(timeline.items[2].tone).toBe("danger");

    const summaryLines = [
      "HASIL EVALUASI DATSIS KESELURUHAN:",
      "• Skor Rata-rata Mesh: 4.67 / 5.00 (Meningkat +117% dibandingkan Monolith lama: 2.15 / 5.00)",
      "• Data Product Terbaik: crm_dp.borrower_directory (4.85 / 5.00 berkat perlindungan UU PDP sempurna)",
    ];
    expect(classifyVisualBlock("", summaryLines)).toBe("bullet-summary");
    const summary = parseBulletSummary(summaryLines);
    expect(summary.rows).toHaveLength(2);

    const arrowLines = [
      "Complexity Trap:",
      "[Raw File] ➔ [Cloud Queue] ➔ [Serverless Function] ➔ [3rd-Party SaaS] ➔ [Blackbox DB]",
      "(5 potential failure points, high latency, recurring subscription cost)",
    ];
    const lanes = parseArrowPipeline(arrowLines);
    expect(lanes[0].tone).toBe("danger");
    expect(lanes[0].steps).toHaveLength(5);
    expect(lanes[0].footnote).toBe(
      "5 potential failure points, high latency, recurring subscription cost"
    );
  });

  it("08. classifies and renders 100% of non-code visual fenced blocks across content/", () => {
    const contentFiles = collectMarkdownFiles(path.join(repoRoot, "content"));
    expect(contentFiles.length).toBeGreaterThanOrEqual(34);

    let visualCount = 0;
    const unhandled: string[] = [];

    for (const file of contentFiles) {
      const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
      let inCode = false;
      let lang = "";
      let start = 0;
      let buf: string[] = [];

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.trim().startsWith("```")) {
          if (!inCode) {
            inCode = true;
            lang = line.trim().slice(3).trim().toLowerCase();
            start = i + 1;
            buf = [];
          } else {
            inCode = false;
            if (!CODE_BLOCK_LANGS.has(lang) && !SPECIAL_CHART_LANGS.has(lang)) {
              visualCount++;
              const kind = classifyVisualBlock(lang, buf);
              const rendered = renderVisualFencedBlock(lang, buf, `${file}:${start}`);
              if (!kind || !rendered) {
                unhandled.push(`${path.relative(repoRoot, file)}:${start} [${lang || "none"}]`);
              }
            }
          }
        } else if (inCode) {
          buf.push(line);
        }
      }
    }

    expect(unhandled).toEqual([]);
    expect(visualCount).toBe(28);
  });

  it("09. enforces zero neon #00f0ff or dark-only rgba gradients inside .ed-diagram CSS", () => {
    const interactiveCss = fs.readFileSync(
      path.join(repoRoot, "app", "interactive.css"),
      "utf8"
    );
    const startIdx = interactiveCss.indexOf("Editorial Visual Diagrams");
    expect(startIdx).toBeGreaterThan(-1);
    const edSection = interactiveCss.slice(startIdx, startIdx + 7000);
    expect(edSection).not.toContain("#00f0ff");
    expect(edSection).not.toContain("rgba(10, 12, 18");
    expect(edSection).not.toContain("pipeline-diagram-wrapper");
  });
});
