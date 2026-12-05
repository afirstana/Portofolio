import React from "react";

export const CODE_BLOCK_LANGS = new Set([
  "python",
  "py",
  "sql",
  "dax",
  "javascript",
  "js",
  "typescript",
  "ts",
  "json",
  "yaml",
  "yml",
  "bash",
  "sh",
  "html",
  "css",
]);

export type VisualBlockKind =
  | "mermaid"
  | "ascii-vertical-pipeline"
  | "ascii-bar-chart"
  | "arrow-timeline"
  | "bullet-summary"
  | "arrow-pipeline";

export type SemanticTone = "neutral" | "danger" | "success" | "warning";

export interface PipelineStep {
  title: string;
  desc: string;
}

export interface PipelineLane {
  title: string;
  subtitle: string;
  tone: SemanticTone;
  steps: PipelineStep[];
  footnote?: string;
}

export interface MermaidNode {
  id: string;
  title: string;
  subtitle: string;
  shape: "rect" | "diamond";
  order: number;
}

export interface MermaidEdge {
  from: string;
  to: string;
  label?: string;
}

export interface MermaidLane {
  id: string;
  title: string;
  subtitle: string;
  tone: SemanticTone;
  nodeIds: string[];
}

export interface ParsedMermaidGraph {
  direction: "LR" | "TD";
  nodes: Record<string, MermaidNode>;
  edges: MermaidEdge[];
  lanes: MermaidLane[];
  isLinear: boolean;
  orderedNodeIds: string[];
  layers: string[][];
  feedbackEdges: MermaidEdge[];
}

export interface VerticalAsciiStage {
  index: string;
  title: string;
  specs: string[];
  output?: string;
}

export interface ParsedVerticalAsciiPipeline {
  eyebrow: string;
  title: string;
  stages: VerticalAsciiStage[];
}

export interface AsciiBarItem {
  label: string;
  valueText: string;
  numericValue: number;
  note: string;
  widthPct: number;
  tone: SemanticTone;
}

export interface ParsedAsciiBarChart {
  title: string;
  mode: "signed" | "rate";
  items: AsciiBarItem[];
}

export interface ArrowTimelineItem {
  period: string;
  driver: string;
  outcome: string;
  status: string;
  tone: SemanticTone;
}

export interface ParsedArrowTimeline {
  title: string;
  items: ArrowTimelineItem[];
}

export interface BulletSummaryRow {
  label: string;
  value: string;
}

export interface ParsedBulletSummary {
  title: string;
  rows: BulletSummaryRow[];
}

function cleanText(raw: string): string {
  return raw
    .replace(/\\\$/g, "$")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanMathOperators(raw: string): string {
  return cleanText(raw)
    .replace(/>=/g, "≥")
    .replace(/<=/g, "≤")
    .replace(/\s\*\s/g, " × ");
}

function stripStepPrefix(title: string): string {
  return title.replace(/^\d{1,2}\.\s*/, "").trim();
}

function splitTitleAndParenSubtitle(rawTitle: string): { title: string; subtitle: string } {
  const cleaned = cleanText(rawTitle);
  const match = cleaned.match(/^(.+?)\s*\(([^()]+)\)$/);
  if (match && !cleaned.includes("|")) {
    return { title: match[1].trim(), subtitle: match[2].trim() };
  }
  return { title: cleaned, subtitle: "" };
}

function detectToneFromTitle(title: string): SemanticTone {
  const lower = title.toLowerCase();
  if (
    lower.includes("reactive") ||
    lower.includes("conventional") ||
    lower.includes("legacy") ||
    lower.includes("complexity trap") ||
    lower.includes("traditional")
  ) {
    return "danger";
  }
  if (
    lower.includes("proactive") ||
    lower.includes("pragmatic") ||
    lower.includes("decision-first") ||
    lower.includes("sql stream")
  ) {
    return "success";
  }
  return "neutral";
}

function toneFromEdgeLabel(label?: string): SemanticTone {
  if (!label) return "neutral";
  const l = label.toLowerCase();
  if (
    l.includes("auto-approve") ||
    l.includes("cleared") ||
    l.includes("delta = 0") ||
    l.includes("≥ 85")
  ) {
    return "success";
  }
  if (
    l.includes("anomaly") ||
    l.includes("duplicate") ||
    l.includes("< 60%") ||
    l.includes("reject")
  ) {
    return "danger";
  }
  if (
    l.includes("review") ||
    l.includes("diff") ||
    l.includes("missing") ||
    l.includes("60-85%")
  ) {
    return "warning";
  }
  return "neutral";
}

export function classifyVisualBlock(codeType: string, codeLines: string[]): VisualBlockKind | null {
  const normalizedLang = (codeType || "").trim().toLowerCase();
  if (CODE_BLOCK_LANGS.has(normalizedLang)) {
    return null;
  }

  const nonEmpty = codeLines.map((l) => l.trim()).filter(Boolean);
  if (nonEmpty.length === 0) return null;

  const joined = nonEmpty.join("\n");

  if (normalizedLang === "mermaid") {
    return "mermaid";
  }

  if (
    normalizedLang === "diagram" ||
    normalizedLang === "pipeline" ||
    normalizedLang === "flowchart"
  ) {
    return "arrow-pipeline";
  }

  if (/■{2,}/.test(joined)) {
    return "ascii-bar-chart";
  }

  const hasVerticalConnector = nonEmpty.some((l) => l === "│" || l === "▼" || l === "|");
  const hasBracketStage = /\[[^\]]+\]/.test(joined);
  const hasUnicodeArrow = /─+►|──►|-->/.test(joined);

  if (hasBracketStage && (hasVerticalConnector || (hasUnicodeArrow && !joined.includes("➔")))) {
    return "ascii-vertical-pipeline";
  }

  if (!normalizedLang && nonEmpty.some((l) => l.includes("➔"))) {
    return "arrow-pipeline";
  }

  if (!normalizedLang && nonEmpty.some((l) => /─+►/.test(l))) {
    return "arrow-timeline";
  }

  const bulletCount = nonEmpty.filter((l) => l.startsWith("•") || l.startsWith("- ")).length;
  if (!normalizedLang && bulletCount >= 2) {
    return "bullet-summary";
  }

  return null;
}

function parseNodeLabel(rawLabel: string): { title: string; subtitle: string } {
  const unescaped = cleanText(rawLabel.replace(/^["']|["']$/g, ""));
  const parts = unescaped
    .split(/<br\s*\/?>/i)
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length === 0) {
    return { title: unescaped, subtitle: "" };
  }

  const rawFirst = stripStepPrefix(parts[0]);
  if (parts.length === 1) {
    return { title: rawFirst, subtitle: "" };
  }

  const rest = parts
    .slice(1)
    .map((segment) => {
      const m = segment.match(/^\((.+)\)$/);
      return m ? m[1].trim() : segment;
    })
    .join(" • ");

  return { title: rawFirst, subtitle: rest };
}

export function parseMermaidFlow(codeLines: string[]): ParsedMermaidGraph {
  const nodes: Record<string, MermaidNode> = {};
  const edges: MermaidEdge[] = [];
  const lanes: MermaidLane[] = [];
  let direction: "LR" | "TD" = "TD";
  let activeLane: MermaidLane | null = null;
  let orderCounter = 0;

  const ensureNode = (
    id: string,
    rawLabel?: string,
    shape: "rect" | "diamond" = "rect"
  ): string => {
    const cleanId = id.trim();
    if (!nodes[cleanId]) {
      const parsed = rawLabel ? parseNodeLabel(rawLabel) : { title: cleanId, subtitle: "" };
      nodes[cleanId] = {
        id: cleanId,
        title: parsed.title,
        subtitle: parsed.subtitle,
        shape,
        order: orderCounter++,
      };
    } else if (rawLabel) {
      const parsed = parseNodeLabel(rawLabel);
      nodes[cleanId].title = parsed.title;
      nodes[cleanId].subtitle = parsed.subtitle;
      if (shape === "diamond") nodes[cleanId].shape = "diamond";
    }
    if (activeLane && !activeLane.nodeIds.includes(cleanId)) {
      activeLane.nodeIds.push(cleanId);
    }
    return cleanId;
  };

  const splitTopLevelAmpersands = (token: string): string[] => {
    const out: string[] = [];
    let inQuote = false;
    let bracketDepth = 0;
    let braceDepth = 0;
    let start = 0;
    for (let idx = 0; idx < token.length; idx++) {
      const ch = token[idx];
      if (ch === '"') {
        inQuote = !inQuote;
      } else if (!inQuote) {
        if (ch === "[") bracketDepth++;
        else if (ch === "]" && bracketDepth > 0) bracketDepth--;
        else if (ch === "{") braceDepth++;
        else if (ch === "}" && braceDepth > 0) braceDepth--;
        else if (ch === "&" && bracketDepth === 0 && braceDepth === 0) {
          const piece = token.slice(start, idx).trim();
          if (piece) out.push(piece);
          start = idx + 1;
        }
      }
    }
    const tail = token.slice(start).trim();
    if (tail) out.push(tail);
    return out;
  };

  const parseNodeToken = (token: string): string[] => {
    const subTokens = splitTopLevelAmpersands(token);
    const ids: string[] = [];
    for (const sub of subTokens) {
      const diamondMatch = sub.match(/^([A-Za-z0-9_-]+)\s*\{([\s\S]+)\}$/);
      if (diamondMatch) {
        ids.push(ensureNode(diamondMatch[1], diamondMatch[2], "diamond"));
        continue;
      }
      const rectMatch = sub.match(/^([A-Za-z0-9_-]+)\s*\[([\s\S]+)\]$/);
      if (rectMatch) {
        ids.push(ensureNode(rectMatch[1], rectMatch[2], "rect"));
        continue;
      }
      const idMatch = sub.match(/^([A-Za-z0-9_-]+)$/);
      if (idMatch) {
        ids.push(ensureNode(idMatch[1]));
      }
    }
    return ids;
  };

  for (const rawLine of codeLines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("%%")) continue;

    const dirMatch = line.match(/^(?:flowchart|graph)\s+(LR|TD|TB|RL)\b/i);
    if (dirMatch) {
      direction = dirMatch[1].toUpperCase() === "LR" ? "LR" : "TD";
      continue;
    }

    const subgraphMatch = line.match(/^subgraph\s+([A-Za-z0-9_-]+)(?:\s*\[["']?(.+?)["']?\])?$/i);
    if (subgraphMatch) {
      const rawTitle = cleanText(subgraphMatch[2] || subgraphMatch[1]);
      const { title, subtitle } = splitTitleAndParenSubtitle(rawTitle);
      activeLane = {
        id: subgraphMatch[1],
        title,
        subtitle,
        tone: detectToneFromTitle(rawTitle),
        nodeIds: [],
      };
      lanes.push(activeLane);
      continue;
    }

    if (/^end$/i.test(line)) {
      activeLane = null;
      continue;
    }

    // Tokenize line by Mermaid arrow operators outside quotes/brackets:
    // Matches `-->|"label"|` or `-->|label|` or `-->`
    const segmentRegex = /-->\|"([^"]+)"\||-->\|([^|]+)\||-->/g;
    const segments: string[] = [];
    const edgeLabels: Array<string | undefined> = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = segmentRegex.exec(line)) !== null) {
      segments.push(line.slice(lastIndex, match.index).trim());
      const lbl = match[1] ?? match[2];
      edgeLabels.push(lbl ? cleanText(lbl) : undefined);
      lastIndex = segmentRegex.lastIndex;
    }

    if (segments.length > 0) {
      segments.push(line.slice(lastIndex).trim());
      for (let s = 0; s < segments.length - 1; s++) {
        const fromIds = parseNodeToken(segments[s]);
        const toIds = parseNodeToken(segments[s + 1]);
        const label = edgeLabels[s];
        for (const f of fromIds) {
          for (const t of toIds) {
            edges.push({ from: f, to: t, label });
          }
        }
      }
      continue;
    }

    // Standalone node definition
    parseNodeToken(line);
  }

  // Analyze graph topology & detect feedback cycles safely
  const nodeKeys = Object.keys(nodes).sort((a, b) => nodes[a].order - nodes[b].order);
  const adj: Record<string, string[]> = {};
  for (const k of nodeKeys) adj[k] = [];
  for (const e of edges) {
    if (adj[e.from] && !adj[e.from].includes(e.to)) {
      adj[e.from].push(e.to);
    }
  }

  // Cycle-safe DFS + backward-reference detection (e.g. `I --> E` where E was defined earlier)
  const state: Record<string, 0 | 1 | 2> = {};
  const backEdgeKeys = new Set<string>();
  const feedbackEdges: MermaidEdge[] = [];

  for (const e of edges) {
    if (nodes[e.from] && nodes[e.to] && nodes[e.from].order > nodes[e.to].order) {
      backEdgeKeys.add(`${e.from}=>${e.to}`);
    }
  }

  const dfs = (u: string) => {
    state[u] = 1;
    for (const v of adj[u] || []) {
      if (backEdgeKeys.has(`${u}=>${v}`)) continue;
      if (!state[v]) {
        dfs(v);
      } else if (state[v] === 1) {
        backEdgeKeys.add(`${u}=>${v}`);
      }
    }
    state[u] = 2;
  };

  for (const k of nodeKeys) {
    if (!state[k]) dfs(k);
  }

  const dagEdges: MermaidEdge[] = [];
  for (const e of edges) {
    if (backEdgeKeys.has(`${e.from}=>${e.to}`)) {
      feedbackEdges.push(e);
    } else {
      dagEdges.push(e);
    }
  }

  // Compute in/out degrees on DAG edges
  const inDeg: Record<string, number> = {};
  const outDeg: Record<string, number> = {};
  const dagAdj: Record<string, string[]> = {};
  for (const k of nodeKeys) {
    inDeg[k] = 0;
    outDeg[k] = 0;
    dagAdj[k] = [];
  }
  for (const e of dagEdges) {
    outDeg[e.from]++;
    inDeg[e.to]++;
    dagAdj[e.from].push(e.to);
  }

  const isLinear =
    lanes.length === 0 &&
    feedbackEdges.length === 0 &&
    nodeKeys.length > 0 &&
    nodeKeys.every((k) => inDeg[k] <= 1 && outDeg[k] <= 1);

  // Assign topological layer (longest-path in DAG)
  const layerMap: Record<string, number> = {};
  for (const k of nodeKeys) layerMap[k] = 0;

  const tempInDeg = { ...inDeg };
  const queue: string[] = nodeKeys.filter((k) => tempInDeg[k] === 0);
  const topoOrder: string[] = [];

  while (queue.length > 0) {
    const u = queue.shift()!;
    topoOrder.push(u);
    for (const v of dagAdj[u]) {
      if (layerMap[u] + 1 > layerMap[v]) {
        layerMap[v] = layerMap[u] + 1;
      }
      tempInDeg[v]--;
      if (tempInDeg[v] === 0) {
        queue.push(v);
      }
    }
  }

  for (const k of nodeKeys) {
    if (!topoOrder.includes(k)) topoOrder.push(k);
  }

  const maxLayer = Math.max(0, ...nodeKeys.map((k) => layerMap[k]));
  const layers: string[][] = Array.from({ length: maxLayer + 1 }, () => []);
  for (const k of nodeKeys) {
    layers[layerMap[k]].push(k);
  }

  return {
    direction,
    nodes,
    edges,
    lanes,
    isLinear,
    orderedNodeIds: topoOrder,
    layers: layers.filter((l) => l.length > 0),
    feedbackEdges,
  };
}

export function parseVerticalAsciiPipeline(codeLines: string[]): ParsedVerticalAsciiPipeline {
  const stages: VerticalAsciiStage[] = [];

  for (const raw of codeLines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    if (/^[│▼↓|]+$/.test(trimmed)) continue;

    const segments = trimmed
      .split(/─+►|─+>|-->/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (segments.length === 0) continue;

    const unwrapBrackets = (seg: string) => {
      const s = seg.trim();
      return s.startsWith("[") && s.endsWith("]") ? s.slice(1, -1).trim() : s;
    };

    const extractStageTitle = (seg: string) =>
      cleanMathOperators(unwrapBrackets(seg));

    const primaryTitle = extractStageTitle(segments[0]);
    const specs: string[] = [];
    let output: string | undefined;

    for (let s = 1; s < segments.length; s++) {
      const seg = segments[s];
      // Split grouped `[A] & [B] & [C]` specs nicely
      if (seg.includes("] & [")) {
        const subSpecs = seg
          .split(/\]\s*&\s*\[/)
          .map((x) => cleanMathOperators(x.replace(/^\[|\]$/g, "")));
        specs.push(...subSpecs);
        continue;
      }

      const cleanedSeg = cleanMathOperators(unwrapBrackets(seg));
      if (s === segments.length - 1 && segments.length >= 3) {
        output = cleanedSeg;
      } else {
        specs.push(cleanedSeg);
      }
    }

    const idx = stages.length + 1;
    stages.push({
      index: idx < 10 ? `0${idx}` : `${idx}`,
      title: primaryTitle,
      specs,
      output,
    });
  }

  return {
    eyebrow: `END-TO-END PIPELINE • ${stages.length} STAGES`,
    title: "Execution Flow & Decision Gates",
    stages,
  };
}

export function parseAsciiBarChart(codeLines: string[]): ParsedAsciiBarChart {
  const nonEmpty = codeLines.map((l) => l.trim()).filter(Boolean);
  let title = "Empirical Metric Distribution";
  const dataLines: string[] = [];

  for (const line of nonEmpty) {
    if (!line.includes("■") && line.endsWith(":")) {
      title = cleanText(line.slice(0, -1));
    } else if (line.includes("■")) {
      dataLines.push(line);
    }
  }

  const isSigned = dataLines.some((l) => /\[\s*[+\-]\d+(?:\.\d+)?\s*\]/.test(l));

  if (isSigned) {
    const rawItems: Array<{ label: string; value: number; valueText: string; note: string }> = [];
    for (const line of dataLines) {
      const match = line.match(
        /^(.+?)\s*\[\s*([+\-]\d+(?:\.\d+)?)\s*\]\s*■+\s*(?:\(([^)]+)\))?$/
      );
      if (!match) continue;
      const value = parseFloat(match[2]);
      rawItems.push({
        label: match[1].trim(),
        value,
        valueText: match[2].trim(),
        note: match[3] ? match[3].trim() : "",
      });
    }
    const maxAbs = Math.max(0.0001, ...rawItems.map((item) => Math.abs(item.value)));
    return {
      title,
      mode: "signed",
      items: rawItems.map((item) => ({
        label: item.label,
        valueText: item.valueText,
        numericValue: item.value,
        note: item.note,
        widthPct: Math.round((Math.abs(item.value) / maxAbs) * 100),
        tone: item.value >= 0 ? "danger" : "success",
      })),
    };
  }

  // Rate / Bucketed Distribution
  const rawItems: Array<{ label: string; rate: number; valueText: string; note: string }> = [];
  for (const line of dataLines) {
    const match = line.match(
      /^\[\s*([^\]]+?)\s*\]\s*■+\s*\(\s*([\d.]+%)\s*([^)]*)\)$/
    );
    if (!match) continue;
    const rate = parseFloat(match[2].replace("%", ""));
    const labelClean = match[1].replace(/\s*-\s*/g, " – ").trim();
    rawItems.push({
      label: labelClean,
      rate,
      valueText: match[2].trim(),
      note: match[3].trim(),
    });
  }

  const maxRate = Math.max(0.01, ...rawItems.map((i) => i.rate));
  return {
    title,
    mode: "rate",
    items: rawItems.map((item, idx) => {
      let tone: SemanticTone = "neutral";
      if (rawItems.length >= 3) {
        if (idx === 0) tone = "success";
        else if (idx === rawItems.length - 1) tone = "danger";
        else if (idx === rawItems.length - 2) tone = "warning";
      }
      return {
        label: item.label,
        valueText: item.valueText,
        numericValue: item.rate,
        note: item.note,
        widthPct: Math.round((item.rate / maxRate) * 100),
        tone,
      };
    }),
  };
}

export function parseArrowTimeline(codeLines: string[]): ParsedArrowTimeline {
  const nonEmpty = codeLines.map((l) => l.trim()).filter(Boolean);
  let title = "Historical Sensitivity Progression";
  const items: ArrowTimelineItem[] = [];

  for (const line of nonEmpty) {
    if (!/─+►/.test(line) && line.endsWith(":")) {
      title = cleanText(line.slice(0, -1));
      continue;
    }
    const parts = line.split(/─+►/).map((p) => cleanText(p));
    if (parts.length < 2) continue;

    const leftMatch = parts[0].match(/^([^\s(]+)\s*(?:\(([^)]+)\))?$/);
    const period = leftMatch ? leftMatch[1] : parts[0];
    const driver = leftMatch && leftMatch[2] ? leftMatch[2] : parts[0];

    const rightMatch = parts[1].match(/^(.+?)\s*(?:\(([^)]+)\))?$/);
    const outcome = rightMatch ? rightMatch[1] : parts[1];
    const status = rightMatch && rightMatch[2] ? rightMatch[2] : "";

    const lowerStatus = status.toLowerCase();
    let tone: SemanticTone = "neutral";
    if (lowerStatus.includes("low")) tone = "success";
    else if (lowerStatus.includes("stress") || lowerStatus.includes("high")) tone = "danger";
    else if (lowerStatus.includes("normal")) tone = "warning";

    items.push({ period, driver, outcome, status, tone });
  }

  return { title, items };
}

export function parseBulletSummary(codeLines: string[]): ParsedBulletSummary {
  const nonEmpty = codeLines.map((l) => l.trim()).filter(Boolean);
  let title = "Evaluation Summary";
  const rows: BulletSummaryRow[] = [];

  for (const line of nonEmpty) {
    if (!line.startsWith("•") && !line.startsWith("- ") && line.endsWith(":")) {
      title = cleanText(line.slice(0, -1));
      continue;
    }
    const stripped = line.replace(/^[•-]\s*/, "").trim();
    const colonIdx = stripped.indexOf(":");
    if (colonIdx > 0) {
      rows.push({
        label: cleanText(stripped.slice(0, colonIdx)),
        value: cleanText(stripped.slice(colonIdx + 1)),
      });
    } else if (stripped) {
      rows.push({ label: "Metric", value: cleanText(stripped) });
    }
  }

  return { title, rows };
}

export function parseArrowPipeline(codeLines: string[]): PipelineLane[] {
  const lanes: PipelineLane[] = [];
  let currentTitle = "System Architecture Flow";
  let currentSubtitle = "";
  let currentTone: SemanticTone = "neutral";

  for (const rawLine of codeLines) {
    const trimmed = cleanText(rawLine);
    if (!trimmed) continue;

    // Step sequence line
    if (trimmed.includes("➔") || trimmed.includes("->")) {
      const rawSteps = trimmed
        .split(/➔|->/)
        .map((s) => s.trim().replace(/^\[|\]$/g, ""))
        .filter(Boolean);

      const parsedSteps: PipelineStep[] = rawSteps.map((st) => {
        if (st.includes("|")) {
          const splitIdx = st.indexOf("|");
          return {
            title: stripStepPrefix(st.slice(0, splitIdx).trim()),
            desc: st.slice(splitIdx + 1).trim(),
          };
        }
        return { title: stripStepPrefix(st), desc: "" };
      });

      lanes.push({
        title: currentTitle,
        subtitle: currentSubtitle,
        tone: currentTone,
        steps: parsedSteps,
      });

      currentTitle = "System Architecture Phase";
      currentSubtitle = "";
      currentTone = "neutral";
      continue;
    }

    // Parenthetical summary / footnote attached to the preceding lane
    if (trimmed.startsWith("(") && trimmed.endsWith(")") && lanes.length > 0) {
      lanes[lanes.length - 1].footnote = trimmed.slice(1, -1).trim();
      continue;
    }

    // Lane header line (`Title | Subtitle` or `Title:`)
    const headerClean = trimmed.replace(/:$/, "").replace(/^Lane:\s*/i, "");
    const tone = detectToneFromTitle(headerClean);
    currentTone = tone;

    if (headerClean.includes("|")) {
      const splitIdx = headerClean.indexOf("|");
      currentTitle = headerClean.slice(0, splitIdx).trim();
      currentSubtitle = headerClean.slice(splitIdx + 1).trim();
    } else {
      currentTitle = headerClean;
      currentSubtitle = "";
    }
  }

  return lanes;
}

function VerticalPipelineRail({
  steps,
  specsPerStep,
  outputsPerStep,
}: {
  steps: PipelineStep[];
  specsPerStep?: string[][];
  outputsPerStep?: Array<string | undefined>;
}) {
  return (
    <ol className="ed-stepper-vertical">
      {steps.map((st, idx) => {
        const num = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;
        const extraSpecs = specsPerStep?.[idx] ?? [];
        const output = outputsPerStep?.[idx];
        return (
          <li key={`${num}-${st.title}`} className="ed-stepper-row">
            <div className="ed-stepper-rail" aria-hidden="true">
              <span className="ed-stepper-num mono">{num}</span>
              {idx < steps.length - 1 && <span className="ed-stepper-line" />}
            </div>
            <div className="ed-stepper-card">
              <div className="ed-stepper-main">
                <strong className="ed-stepper-title">{st.title}</strong>
                {st.desc && <p className="ed-stepper-desc">{st.desc}</p>}
              </div>
              {(extraSpecs.length > 0 || output) && (
                <div className="ed-stepper-specs">
                  {extraSpecs.map((sp, spIdx) => (
                    <span key={spIdx} className="ed-spec-pill mono">
                      {sp}
                    </span>
                  ))}
                  {output && (
                    <span className="ed-spec-pill output mono">
                      → {output}
                    </span>
                  )}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function HorizontalStepsRow({ steps }: { steps: PipelineStep[] }) {
  return (
    <div className="ed-steps-horizontal">
      {steps.map((st, idx) => {
        const num = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;
        return (
          <React.Fragment key={`${num}-${st.title}`}>
            <div
              className={`ed-step-card ${
                idx === steps.length - 1 ? "is-final" : ""
              }`}
            >
              <span className="ed-step-num mono">{num}</span>
              <strong className="ed-step-title">{st.title}</strong>
              {st.desc && <p className="ed-step-desc">{st.desc}</p>}
            </div>
            {idx < steps.length - 1 && (
              <div className="ed-step-arrow mono" aria-hidden="true">
                →
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

function AdaptivePipelineCard({ lanes }: { lanes: PipelineLane[] }) {
  if (lanes.length === 0) return null;
  const hasComparison =
    lanes.length > 1 &&
    lanes.some((l) => l.tone === "danger" || l.tone === "success");

  const eyebrow = hasComparison
    ? "ARCHITECTURE COMPARISON"
    : "SYSTEM ARCHITECTURE • PIPELINE FLOW";

  return (
    <section
      className="ed-diagram"
      aria-label="System Architecture Pipeline Flow"
    >
      <header className="ed-diagram-head">
        <span className="ed-diagram-eyebrow mono">{eyebrow}</span>
        <span className="ed-diagram-meta mono">
          {lanes.length === 1
            ? `${lanes[0].steps.length} STAGES`
            : `${lanes.length} PARALLEL PARADIGMS`}
        </span>
      </header>

      <div className="ed-lanes-stack">
        {lanes.map((lane, lIdx) => {
          const pillText =
            lane.tone === "danger"
              ? "LEGACY / BOTTLENECK"
              : lane.tone === "success"
              ? "RECOMMENDED"
              : "PIPELINE FLOW";

          // Decision A1: <= 4 stages => roomy horizontal cards; >= 5 => vertical editorial rail
          const useVertical = lane.steps.length >= 5;

          return (
            <div key={`${lane.title}-${lIdx}`} className={`ed-lane tone-${lane.tone}`}>
              <div className="ed-lane-head">
                <div className="ed-lane-title-wrap">
                  {(hasComparison || lane.tone !== "neutral") && (
                    <span className={`ed-lane-pill tone-${lane.tone} mono`}>
                      {pillText}
                    </span>
                  )}
                  <h4 className="ed-lane-title">{lane.title}</h4>
                </div>
                {lane.subtitle && (
                  <span className="ed-lane-sub">{lane.subtitle}</span>
                )}
              </div>

              {useVertical ? (
                <VerticalPipelineRail steps={lane.steps} />
              ) : (
                <HorizontalStepsRow steps={lane.steps} />
              )}

              {lane.footnote && (
                <p className="ed-lane-footnote">{lane.footnote}</p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function MermaidDiagramCard({ graph }: { graph: ParsedMermaidGraph }) {
  // 1) Subgraph lanes (e.g. banking-transaction-anti-fraud Reactive vs Proactive)
  if (graph.lanes.length > 0) {
    const mappedLanes: PipelineLane[] = graph.lanes.map((lane) => ({
      title: lane.title,
      subtitle: lane.subtitle,
      tone: lane.tone,
      steps: lane.nodeIds.map((nid) => ({
        title: graph.nodes[nid].title,
        desc: graph.nodes[nid].subtitle,
      })),
    }));
    return <AdaptivePipelineCard lanes={mappedLanes} />;
  }

  // 2) Pure linear chain -> reuse AdaptivePipelineCard (A1: <=4 horizontal, >=5 vertical)
  if (graph.isLinear) {
    const linearSteps: PipelineStep[] = graph.orderedNodeIds.map((nid) => ({
      title: graph.nodes[nid].title,
      desc: graph.nodes[nid].subtitle,
    }));
    return (
      <AdaptivePipelineCard
        lanes={[
          {
            title: "End-to-End Processing Architecture",
            subtitle: `${linearSteps.length} sequential stages`,
            tone: "neutral",
            steps: linearSteps,
          },
        ]}
      />
    );
  }

  // 3) Branching / Converging DAG -> Structured Layered Flow
  const incomingEdgesByNode: Record<string, MermaidEdge[]> = {};
  const feedbackBySource: Record<string, MermaidEdge[]> = {};
  for (const e of graph.edges) {
    const isFeedback = graph.feedbackEdges.some(
      (fb) => fb.from === e.from && fb.to === e.to
    );
    if (isFeedback) {
      feedbackBySource[e.from] = feedbackBySource[e.from] || [];
      feedbackBySource[e.from].push(e);
    } else {
      incomingEdgesByNode[e.to] = incomingEdgesByNode[e.to] || [];
      incomingEdgesByNode[e.to].push(e);
    }
  }

  return (
    <section
      className="ed-diagram"
      aria-label="System Architecture Flow Graph"
    >
      <header className="ed-diagram-head">
        <span className="ed-diagram-eyebrow mono">
          SYSTEM ARCHITECTURE • DECISION &amp; ROUTING GRAPH
        </span>
        <span className="ed-diagram-meta mono">
          {Object.keys(graph.nodes).length} NODES • {graph.layers.length} LAYERS
        </span>
      </header>

      <div className="ed-dag-layers">
        {graph.layers.map((layerIds, layerIdx) => {
          const isParallel = layerIds.length > 1;
          const layerLabel = layerIdx + 1 < 10 ? `0${layerIdx + 1}` : `${layerIdx + 1}`;
          return (
            <React.Fragment key={`layer-${layerIdx}`}>
              <div className="ed-dag-layer">
                <div className="ed-dag-layer-label mono">
                  <span>STEP {layerLabel}</span>
                  {isParallel && (
                    <span className="ed-dag-parallel-tag">
                      {layerIds.length} PARALLEL BRANCHES
                    </span>
                  )}
                </div>
                <div
                  className={
                    isParallel ? "ed-dag-branches" : "ed-dag-single"
                  }
                >
                  {layerIds.map((nid) => {
                    const node = graph.nodes[nid];
                    const incomingLabels = (incomingEdgesByNode[nid] || [])
                      .map((e) => e.label)
                      .filter((lbl): lbl is string => Boolean(lbl));
                    const feedbacks = feedbackBySource[nid] || [];
                    const primaryTone =
                      incomingLabels.length > 0
                        ? toneFromEdgeLabel(incomingLabels[0])
                        : "neutral";

                    return (
                      <div
                        key={nid}
                        className={`ed-dag-node tone-${primaryTone} ${
                          node.shape === "diamond" ? "is-decision" : ""
                        }`}
                      >
                        <div className="ed-dag-node-top">
                          {node.shape === "diamond" && (
                            <span className="ed-dag-gate-badge mono">
                              DECISION GATE
                            </span>
                          )}
                          {incomingLabels.map((lbl, idx) => (
                            <span
                              key={idx}
                              className={`ed-dag-edge-pill tone-${toneFromEdgeLabel(lbl)} mono`}
                            >
                              {lbl}
                            </span>
                          ))}
                        </div>
                        <strong className="ed-dag-node-title">
                          {node.title}
                        </strong>
                        {node.subtitle && (
                          <p className="ed-dag-node-sub">{node.subtitle}</p>
                        )}
                        {feedbacks.map((fb, idx) => (
                          <span key={idx} className="ed-dag-feedback mono">
                            ↺ Loops back to {graph.nodes[fb.to]?.title || fb.to}
                          </span>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>
              {layerIdx < graph.layers.length - 1 && (
                <div className="ed-dag-connector" aria-hidden="true">
                  <span className="ed-dag-connector-line" />
                  <span className="ed-dag-connector-arrow mono">↓</span>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </section>
  );
}

function VerticalAsciiPipelineCard({
  parsed,
}: {
  parsed: ParsedVerticalAsciiPipeline;
}) {
  return (
    <section
      className="ed-diagram"
      aria-label="Underwriting Pipeline Architecture"
    >
      <header className="ed-diagram-head">
        <span className="ed-diagram-eyebrow mono">{parsed.eyebrow}</span>
        <span className="ed-diagram-meta mono">STAGE-BY-STAGE</span>
      </header>
      <VerticalPipelineRail
        steps={parsed.stages.map((s) => ({ title: s.title, desc: "" }))}
        specsPerStep={parsed.stages.map((s) => s.specs)}
        outputsPerStep={parsed.stages.map((s) => s.output)}
      />
    </section>
  );
}

function EditorialMetricBarChart({ parsed }: { parsed: ParsedAsciiBarChart }) {
  return (
    <section className="ed-diagram" aria-label={parsed.title}>
      <header className="ed-diagram-head">
        <div>
          <span className="ed-diagram-eyebrow mono">
            {parsed.mode === "signed"
              ? "FEATURE WEIGHTS • STANDARDIZED COEFFICIENTS"
              : "DISTRIBUTION TELEMETRY • COHORT BREAKDOWN"}
          </span>
          <h4 className="ed-diagram-title">{parsed.title}</h4>
        </div>
        <span className="ed-diagram-meta mono">
          {parsed.items.length} FACTORS
        </span>
      </header>

      <div className="ed-bar-list">
        {parsed.items.map((item, idx) => (
          <div key={`${item.label}-${idx}`} className="ed-bar-row">
            <div className="ed-bar-meta">
              <span className="ed-bar-label mono">{item.label}</span>
              <div className="ed-bar-values">
                <strong className={`ed-bar-val tone-${item.tone} mono`}>
                  {item.valueText}
                </strong>
                {item.note && (
                  <span className={`ed-bar-note tone-${item.tone}`}>
                    {item.note}
                  </span>
                )}
              </div>
            </div>
            <div className="ed-bar-track" aria-hidden="true">
              <div
                className={`ed-bar-fill tone-${item.tone}`}
                style={{ width: `${Math.max(8, item.widthPct)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function EditorialCorrelationStrip({
  parsed,
}: {
  parsed: ParsedArrowTimeline;
}) {
  return (
    <section className="ed-diagram" aria-label={parsed.title}>
      <header className="ed-diagram-head">
        <div>
          <span className="ed-diagram-eyebrow mono">
            MACROECONOMIC CORRELATION TIMELINE
          </span>
          <h4 className="ed-diagram-title">{parsed.title}</h4>
        </div>
        <span className="ed-diagram-meta mono">
          {parsed.items.length} EPOCHS
        </span>
      </header>

      <div className="ed-corr-grid">
        {parsed.items.map((item, idx) => (
          <div key={`${item.period}-${idx}`} className={`ed-corr-card tone-${item.tone}`}>
            <div className="ed-corr-top">
              <span className="ed-corr-period mono">{item.period}</span>
              {item.status && (
                <span className={`ed-dag-edge-pill tone-${item.tone} mono`}>
                  {item.status}
                </span>
              )}
            </div>
            <div className="ed-corr-driver mono">{item.driver}</div>
            <div className="ed-corr-outcome">{item.outcome}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function EditorialSummaryCard({ parsed }: { parsed: ParsedBulletSummary }) {
  return (
    <section className="ed-diagram" aria-label={parsed.title}>
      <header className="ed-diagram-head">
        <div>
          <span className="ed-diagram-eyebrow mono">EVALUATION SCORECARD</span>
          <h4 className="ed-diagram-title">{parsed.title}</h4>
        </div>
      </header>

      <div className="ed-summary-grid">
        {parsed.rows.map((row, idx) => (
          <div key={`${row.label}-${idx}`} className="ed-summary-row">
            <span className="ed-summary-label mono">{row.label}</span>
            <strong className="ed-summary-value">{row.value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

export function renderVisualFencedBlock(
  codeType: string,
  codeLines: string[],
  reactKey: string
): React.ReactNode | null {
  const kind = classifyVisualBlock(codeType, codeLines);
  if (!kind) return null;

  switch (kind) {
    case "mermaid": {
      const graph = parseMermaidFlow(codeLines);
      if (Object.keys(graph.nodes).length === 0) return null;
      return <MermaidDiagramCard key={reactKey} graph={graph} />;
    }
    case "ascii-vertical-pipeline": {
      const parsed = parseVerticalAsciiPipeline(codeLines);
      if (parsed.stages.length === 0) return null;
      return <VerticalAsciiPipelineCard key={reactKey} parsed={parsed} />;
    }
    case "ascii-bar-chart": {
      const parsed = parseAsciiBarChart(codeLines);
      if (parsed.items.length === 0) return null;
      return <EditorialMetricBarChart key={reactKey} parsed={parsed} />;
    }
    case "arrow-timeline": {
      const parsed = parseArrowTimeline(codeLines);
      if (parsed.items.length === 0) return null;
      return <EditorialCorrelationStrip key={reactKey} parsed={parsed} />;
    }
    case "bullet-summary": {
      const parsed = parseBulletSummary(codeLines);
      if (parsed.rows.length === 0) return null;
      return <EditorialSummaryCard key={reactKey} parsed={parsed} />;
    }
    case "arrow-pipeline": {
      const lanes = parseArrowPipeline(codeLines);
      if (lanes.length === 0) return null;
      return <AdaptivePipelineCard key={reactKey} lanes={lanes} />;
    }
  }
}
