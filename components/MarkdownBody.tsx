import React from "react";
import { renderVisualFencedBlock } from "./MarkdownVisualBlocks";

function readBalancedGroup(input: string, openBraceIdx: number): { content: string; endIdx: number } | null {
  if (input[openBraceIdx] !== "{") return null;
  let depth = 1;
  let i = openBraceIdx + 1;
  while (i < input.length && depth > 0) {
    if (input[i] === "{") depth++;
    else if (input[i] === "}") depth--;
    i++;
  }
  if (depth !== 0) return null;
  return { content: input.slice(openBraceIdx + 1, i - 1), endIdx: i };
}

function containsBalancedCommand(text: string, cmd: string): boolean {
  let idx = 0;
  while ((idx = text.indexOf(cmd, idx)) !== -1) {
    const nextChar = text[idx + cmd.length];
    if (!nextChar || !/[a-zA-Z]/.test(nextChar)) {
      let j = idx + cmd.length;
      while (j < text.length && /\s/.test(text[j])) j++;
      if (text[j] === "{") return true;
    }
    idx += cmd.length;
  }
  return false;
}

export function replaceBalancedCommand(
  input: string,
  cmd: string,
  argCount: number,
  formatter: (...args: string[]) => string
): string {
  let current = input;
  for (let pass = 0; pass < 25; pass++) {
    let changed = false;
    let out = "";
    let i = 0;

    while (i < current.length) {
      if (current.startsWith(cmd, i)) {
        const afterCmd = current[i + cmd.length];
        if (!afterCmd || !/[a-zA-Z]/.test(afterCmd)) {
          let cursor = i + cmd.length;
          const args: string[] = [];
          let valid = true;

          for (let a = 0; a < argCount; a++) {
            while (cursor < current.length && /\s/.test(current[cursor])) cursor++;
            const grp = readBalancedGroup(current, cursor);
            if (!grp) {
              valid = false;
              break;
            }
            args.push(grp.content);
            cursor = grp.endIdx;
          }

          if (valid) {
            if (args.some((arg) => containsBalancedCommand(arg, cmd))) {
              out += current.slice(i, i + cmd.length);
              i += cmd.length;
              continue;
            }
            out += formatter(...args);
            i = cursor;
            changed = true;
            continue;
          }
        }
      }
      out += current[i];
      i++;
    }

    current = out;
    if (!changed) break;
  }
  return current;
}

function replaceScriptBraces(
  input: string,
  marker: "^" | "_",
  formatter: (inner: string) => string
): string {
  let current = input;
  for (let pass = 0; pass < 25; pass++) {
    let changed = false;
    let out = "";
    let i = 0;
    while (i < current.length) {
      if (current[i] === marker) {
        let j = i + 1;
        while (j < current.length && /\s/.test(current[j])) j++;
        const grp = readBalancedGroup(current, j);
        if (grp) {
          // Defer if inner still has unreplaced braced script of same marker
          if (grp.content.includes(`${marker}{`)) {
            out += current[i];
            i++;
            continue;
          }
          out += formatter(grp.content);
          i = grp.endIdx;
          changed = true;
          continue;
        }
      }
      out += current[i];
      i++;
    }
    current = out;
    if (!changed) break;
  }
  return current;
}

function replaceSumExpressions(input: string): string {
  let out = "";
  let i = 0;
  const readBoundToken = (startIdx: number): { val: string; endIdx: number } | null => {
    let j = startIdx;
    while (j < input.length && /\s/.test(input[j])) j++;
    if (input[j] === "{") {
      const grp = readBalancedGroup(input, j);
      return grp ? { val: grp.content.trim(), endIdx: grp.endIdx } : null;
    }
    if (j < input.length && /[a-zA-Z0-9]/.test(input[j])) {
      return { val: input[j], endIdx: j + 1 };
    }
    return null;
  };

  while (i < input.length) {
    if (input.startsWith("\\sum", i)) {
      const after = input[i + 4];
      if (!after || !/[a-zA-Z]/.test(after)) {
        let cursor = i + 4;
        let sub: string | null = null;
        let sup: string | null = null;

        while (cursor < input.length && /\s/.test(input[cursor])) cursor++;
        if (input[cursor] === "_") {
          const res = readBoundToken(cursor + 1);
          if (res) {
            sub = res.val;
            cursor = res.endIdx;
          }
        }
        let lookSup = cursor;
        while (lookSup < input.length && /\s/.test(input[lookSup])) lookSup++;
        if (input[lookSup] === "^") {
          const res = readBoundToken(lookSup + 1);
          if (res) {
            sup = res.val;
            cursor = res.endIdx;
          }
        }

        if (sub && sup) {
          const eqMatch = sub.match(/^([a-zA-Z])\s*=\s*(.+)$/);
          out += eqMatch ? `∑(${eqMatch[1]}=${eqMatch[2]}..${sup})` : `∑(${sub}..${sup})`;
          i = cursor;
          continue;
        } else if (sub) {
          out += `∑(${sub})`;
          i = cursor;
          continue;
        } else {
          out += "∑";
          i += 4;
          continue;
        }
      }
    }
    out += input[i];
    i++;
  }
  return out;
}

const MATH_CAL_MAP: Record<string, string> = {
  M: "ℳ",
  T: "𝒯",
  R: "ℛ",
  V: "𝒱",
  E: "ℰ",
  H: "ℋ",
};

const MATH_BB_MAP: Record<string, string> = {
  R: "ℝ",
  E: "𝔼",
  I: "𝕀",
  N: "ℕ",
  Z: "ℤ",
};

const SUBSCRIPT_MAP: Record<string, string> = {
  "0": "₀",
  "1": "₁",
  "2": "₂",
  "3": "₃",
  "4": "₄",
  "5": "₅",
  "6": "₆",
  "7": "₇",
  "8": "₈",
  "9": "₉",
  "10": "₁₀",
  i: "ᵢ",
  j: "ⱼ",
  k: "ₖ",
  K: "ₖ",
  t: "ₜ",
  s: "ₛ",
  r: "ᵣ",
  a: "ₐ",
  e: "ₑ",
};

const SUPERSCRIPT_MAP: Record<string, string> = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
  "-4": "⁻⁴",
  "-1": "⁻¹",
  "+": "⁺",
  d: "ᵈ",
  K: "ᴷ",
  "*": "*",
  "°": "°",
};

function formatMatrixEnv(body: string, prefixHasText: boolean): string {
  const rows = body
    .split(/\\\\/)
    .map((r) => r.trim())
    .filter((r) => r.length > 0);
  if (rows.length === 0) return "";

  const isShortSingleCol =
    rows.length > 1 &&
    rows.every((r) => !r.includes("&") && r.length <= 14 && !/\s/.test(r));

  if (isShortSingleCol) {
    return `[ ${rows.join(", ")} ]ᵀ`;
  }

  const formattedRows = rows.map((r) => {
    const cols = r
      .split("&")
      .map((c) => c.replace(/\s+/g, " ").trim())
      .filter((c) => c.length > 0);
    return `[ ${cols.join("   ")} ]`;
  });

  const block = formattedRows.join("\n");
  return prefixHasText ? `\n${block}` : block;
}

function formatCasesEnv(body: string, prefixHasText: boolean): string {
  const rows = body
    .split(/\\\\/)
    .map((r) => r.trim())
    .filter((r) => r.length > 0);
  if (rows.length === 0) return "";

  const formattedRows = rows.map((r) => {
    const cols = r.split("&");
    const val = (cols[0] ?? "").replace(/,\s*$/, "").replace(/\s+/g, " ").trim();
    const cond = cols.slice(1).join(" ").replace(/\s+/g, " ").trim();
    if (!cond) return `§LBRACE§ ${val} §RBRACE§`;
    const condLabel = /^if\b|^otherwise\b/i.test(cond) ? `(${cond})` : `(if ${cond})`;
    return `§LBRACE§ ${val}   ${condLabel} §RBRACE§`;
  });

  const block = formattedRows.join("\n");
  return prefixHasText ? `\n${block}` : block;
}

export function parseMathToCleanUnicode(raw: string): string {
  // 1. Preserve escaped literal tokens BEFORE touching grouping `{}` or backslashes
  let s = raw
    .replace(/(\\\\)|(\\\$)/g, (_, bs: string) => (bs ? bs : "$"))
    .replace(/\\\{/g, "§LBRACE§")
    .replace(/\\\}/g, "§RBRACE§")
    .replace(/\\\|/g, "‖")
    .replace(/\\%/g, "%")
    .replace(/\\#/g, "#")
    .replace(/\\_/g, "§UNDER§");

  // 2. Alignment helpers & prefix/relational operators (before \text unwrapping so e.g. \neg\text{foo} never merges)
  s = s
    .replace(/\\begin\{aligned\}/g, "")
    .replace(/\\end\{aligned\}/g, "")
    .replace(/&=/g, " = ")
    .replace(/\\longmapsto(?![a-zA-Z])/g, " ⟶ ")
    .replace(/\\longrightarrow(?![a-zA-Z])/g, " ⟶ ")
    .replace(/\\rightarrow(?![a-zA-Z])/g, " → ")
    .replace(/\\leftarrow(?![a-zA-Z])/g, " ← ")
    .replace(/\\iff(?![a-zA-Z])/g, " ⇔ ")
    .replace(/\\to(?![a-zA-Z])/g, " → ")
    .replace(/\\notin(?![a-zA-Z])/g, " ∉ ")
    .replace(/\\in(?![a-zA-Z])/g, " ∈ ")
    .replace(/\\cup(?![a-zA-Z])/g, " ∪ ")
    .replace(/\\cap(?![a-zA-Z])/g, " ∩ ")
    .replace(/\\land(?![a-zA-Z])/g, " ∧ ")
    .replace(/\\lor(?![a-zA-Z])/g, " ∨ ")
    .replace(/\\neg(?![a-zA-Z])/g, "¬")
    .replace(/\\neq(?![a-zA-Z])/g, " ≠ ")
    .replace(/\\ne(?![a-zA-Z])/g, " ≠ ")
    .replace(/\\le(?![a-zA-Z])/g, " ≤ ")
    .replace(/\\ge(?![a-zA-Z])/g, " ≥ ")
    .replace(/\\approx(?![a-zA-Z])/g, " ≈ ")
    .replace(/\\times(?![a-zA-Z])/g, " × ")
    .replace(/\\cdot(?![a-zA-Z])/g, " · ")
    .replace(/\\pm(?![a-zA-Z])/g, " ± ");

  // 3. Unwrap text/style wrappers inside-out
  for (const cmd of ["\\textbf", "\\text", "\\mathrm", "\\mathbf", "\\operatorname"]) {
    s = replaceBalancedCommand(s, cmd, 1, (inner) => inner);
  }
  s = s.replace(/\\operatorname(?![a-zA-Z])/g, "");

  // 4. Handle \mathcal, \mathbb, \bar, \hat (AFTER unwrapping \mathbf / \text)
  s = replaceBalancedCommand(s, "\\mathcal", 1, (inner) => {
    const t = inner.trim();
    return MATH_CAL_MAP[t] ?? t;
  });
  s = replaceBalancedCommand(s, "\\mathbb", 1, (inner) => {
    const t = inner.trim();
    return MATH_BB_MAP[t] ?? t;
  });
  s = replaceBalancedCommand(s, "\\bar", 1, (inner) => `${inner.trim()}\u0304`);
  s = s.replace(/\\bar\s*([a-zA-Z])/g, "$1\u0304");
  s = replaceBalancedCommand(s, "\\hat", 1, (inner) => `${inner.trim()}\u0302`);
  s = s.replace(/\\hat\s*([a-zA-Z])/g, "$1\u0302");

  // 5. Delimiters, symbols, Greek letters, operators, and functions
  s = s
    .replace(/--/g, "–")
    .replace(/\{,\}/g, ",")
    .replace(/\^\s*\{\s*\\circ\s*\}/g, "°")
    .replace(/\^\s*\\circ(?![a-zA-Z])/g, "°")
    .replace(/\\circ\b/g, "°")
    .replace(/\\left\s*\(/g, "(")
    .replace(/\\right\s*\)/g, ")")
    .replace(/\\left\s*\[/g, "[")
    .replace(/\\right\s*\]/g, "]")
    .replace(/\\left\s*\|/g, "|")
    .replace(/\\right\s*\|/g, "|")
    .replace(/\\left\s*§LBRACE§/g, "§LBRACE§")
    .replace(/\\right\s*§RBRACE§/g, "§RBRACE§")
    .replace(/\\left\s*\./g, "")
    .replace(/\\right\s*\./g, "")
    .replace(/\\left(?![a-zA-Z])/g, "")
    .replace(/\\right(?![a-zA-Z])/g, "")
    .replace(/\\(?:big|Big|bigg|Bigg)\s*\|/g, " | ")
    .replace(/\\(?:big|Big|bigg|Bigg)(?![a-zA-Z])/g, "")
    .replace(/\\vert\b/g, " | ")
    .replace(/\\mid\b/g, " | ")
    .replace(/\\dots\b/g, "...")
    .replace(/\\cdots\b/g, "···")
    .replace(/\\arg\s*\\max\b/g, "argmax")
    .replace(/\\argmax\b/g, "argmax")
    .replace(/\\arg\b/g, "arg")
    .replace(/\\arcsin\b/g, "arcsin")
    .replace(/\\sin\^2\b/g, "sin²")
    .replace(/\\cos\b/g, "cos")
    .replace(/\\sin\b/g, "sin")
    .replace(/\\exp\b/g, "exp")
    .replace(/\\ln\b/g, "ln")
    .replace(/\\log\b/g, "log")
    .replace(/\\Delta\s*\\phi\b/g, "Δϕ")
    .replace(/\\Delta\s*\\lambda\b/g, "Δλ")
    .replace(/\\Delta\s*([a-zA-Z]+)/g, "Δ$1")
    .replace(/\\Delta\b/g, "Δ")
    .replace(/\\tau\^\*/g, "τ*")
    .replace(/\\tau\*/g, "τ*")
    .replace(/\\tau_0\b/g, "τ₀")
    .replace(/\\tau\b/g, "τ")
    .replace(/\\theta\b/g, "θ")
    .replace(/\\phi_0\b/g, "ϕ₀")
    .replace(/\\phi_1\b/g, "ϕ₁")
    .replace(/\\phi_2\b/g, "ϕ₂")
    .replace(/\\phi\b/g, "ϕ")
    .replace(/\\lambda_1\b/g, "λ₁")
    .replace(/\\lambda_2\b/g, "λ₂")
    .replace(/\\lambda\b/g, "λ")
    .replace(/\\delta_k\^2\b/g, "δₖ²")
    .replace(/\\delta_k\b/g, "δₖ")
    .replace(/\\delta\b/g, "δ")
    .replace(/\\gamma_k\b/g, "γₖ")
    .replace(/\\gamma\b/g, "γ")
    .replace(/\\kappa\b/g, "κ")
    .replace(/\\beta_0\b/g, "β₀")
    .replace(/\\beta_1\b/g, "β₁")
    .replace(/\\beta\b/g, "β")
    .replace(/\\alpha\b/g, "α")
    .replace(/\\epsilon\b/g, "ε")
    .replace(/\\sigma_X\b/g, "σ_X")
    .replace(/\\sigma_Y\b/g, "σ_Y")
    .replace(/\\sigma_t\^2\b/g, "σₜ²")
    .replace(/\\sigma_t\b/g, "σₜ")
    .replace(/\\sigma\b/g, "σ")
    .replace(/\\mu\b/g, "μ")
    .replace(/\\qquad/g, "    ")
    .replace(/\\quad\s*and\s*\\quad/g, "   and   ")
    .replace(/\\quad/g, "   ")
    .replace(/\\;/g, " ")
    .replace(/\\,/g, " ");

  s = replaceBalancedCommand(s, "\\rho_", 1, (inner) => `ρ(${inner})`);
  s = s.replace(/\\rho\b/g, "ρ");

  // 6. Sums, min/max bounds, and recursive \frac / \sqrt (inside-out)
  s = replaceSumExpressions(s);
  s = replaceBalancedCommand(s, "\\max_", 1, (inner) => `max[${inner}]`);
  s = replaceBalancedCommand(s, "\\min_", 1, (inner) => `min[${inner}]`);
  s = s.replace(/\\max\b/g, "max").replace(/\\min\b/g, "min");

  s = replaceBalancedCommand(s, "\\sqrt", 1, (inner) => `√(${inner.trim()})`);
  s = s.replace(/\\sqrt(?![a-zA-Z])/g, "√");

  s = s
    .replace(/10\^\{-4\}/g, "10⁻⁴")
    .replace(/10\^-4(?![0-9])/g, "10⁻⁴")
    .replace(/_(10|[0-9ijkKtsrae])(?![a-zA-Z0-9])/g, (_, ch: string) => SUBSCRIPT_MAP[ch] ?? `_${ch}`)
    .replace(/\^([0-9+dK*])(?![a-zA-Z0-9])/g, (_, ch: string) => SUPERSCRIPT_MAP[ch] ?? `^${ch}`);

  s = replaceBalancedCommand(s, "\\frac", 2, (num, den) => {
    const n = num.trim();
    const d = den.trim();
    const stripBalancedSubSup = (expr: string) => expr.replace(/[_^](?:\([^)]*\)|\{[^}]*\})/g, "");
    const needsParens = (expr: string) =>
      /[+\-\s*/·×]/.test(stripBalancedSubSup(expr)) && !(expr.startsWith("(") && expr.endsWith(")"));
    const cleanNum = needsParens(n) ? `(${n})` : n;
    const cleanDen = needsParens(d) ? `(${d})` : d;
    return `${cleanNum} / ${cleanDen}`;
  });

  // 7. Braced subscripts & superscripts (balanced)
  s = replaceScriptBraces(s, "_", (inner) => {
    const t = inner.trim();
    if (SUBSCRIPT_MAP[t]) return SUBSCRIPT_MAP[t];
    return /[+\-\s*/·×]/.test(t) ? `_(${t})` : `_${t}`;
  });
  s = replaceScriptBraces(s, "^", (inner) => {
    const t = inner.trim();
    if (SUPERSCRIPT_MAP[t]) return SUPERSCRIPT_MAP[t];
    return /^[a-zA-Z0-9]+$/.test(t) ? `^${t}` : `^(${t})`;
  });

  // 8. Multiline environments (\begin{pmatrix}, \begin{cases}) BEFORE global \\ -> \n
  s = s.replace(/\\begin\{pmatrix\}([\s\S]*?)\\end\{pmatrix\}/g, (match, body: string, offset: number, full: string) => {
    const before = full.slice(0, offset);
    const lastNl = before.lastIndexOf("\n");
    const linePrefix = before.slice(lastNl + 1).trim();
    return formatMatrixEnv(body, linePrefix.length > 0);
  });
  s = s.replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, (match, body: string, offset: number, full: string) => {
    const before = full.slice(0, offset);
    const lastNl = before.lastIndexOf("\n");
    const linePrefix = before.slice(lastNl + 1).trim();
    return formatCasesEnv(body, linePrefix.length > 0);
  });

  // 9. Remaining \\ -> \n, strip grouping braces & stray backslashes, restore literals
  s = s
    .replace(/\\\\/g, "\n")
    .replace(/[{}]/g, "")
    .replace(/\\/g, "")
    .replace(/§LBRACE§/g, "{")
    .replace(/§RBRACE§/g, "}")
    .replace(/§UNDER§/g, "_");

  // 10. Normalize whitespace per line (preserving \n and intentional multi-space in piecewise cases)
  return s
    .split("\n")
    .map((line) => {
      if (line.startsWith("{ ") && line.includes("   (if ")) {
        return line.trim();
      }
      return line.replace(/[^\S\r\n]+/g, " ").trim();
    })
    .filter((line, idx, arr) => line.length > 0 || (idx > 0 && idx < arr.length - 1))
    .join("\n")
    .trim();
}

function formatInlineTokens(text: string, linkNumericCitations = false): React.ReactNode[] {
  // Pre-process escaped currency symbols so they don't trigger math parsing
  const preprocessed = text.replace(/\\\\\$/g, "§BACKSLASH_DOLLAR§").replace(/\\\$/g, "§DOLLAR§");

  // Split by inline code, bold, italic, links, optional numeric citations [1], math
  const parts: React.ReactNode[] = [];
  const regex = linkNumericCitations
    ? /(\*\*.*?\*\*|\*(?!\s)[^*]+?(?<!\s)\*|`.*?`|\$[^\$]+?\$|\[.*?\]\(.*?\)|\[\d+\](?!\()|\<br\s*\/?>)/g
    : /(\*\*.*?\*\*|\*(?!\s)[^*]+?(?<!\s)\*|`.*?`|\$[^\$]+?\$|\[.*?\]\(.*?\)|\<br\s*\/?>)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(preprocessed)) !== null) {
    if (match.index > lastIdx) {
      parts.push(
        preprocessed
          .substring(lastIdx, match.index)
          .replace(/§DOLLAR§/g, "$")
          .replace(/§BACKSLASH_DOLLAR§/g, "\\$")
      );
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      const boldInner = token.slice(2, -2);
      parts.push(
        <strong key={match.index} style={{ color: "var(--ink-heading)", fontWeight: 700 }}>
          {formatInlineTokens(boldInner, linkNumericCitations)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      const emInner = token.slice(1, -1);
      parts.push(
        <em key={match.index} style={{ fontStyle: "italic", color: "inherit" }}>
          {formatInlineTokens(emInner, linkNumericCitations)}
        </em>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      const codeText = token.slice(1, -1).replace(/§DOLLAR§/g, "$");
      const isPositiveDelta = codeText.startsWith("+") || codeText.includes("▲");
      const isNegativeDelta = (codeText.startsWith("-") && codeText.includes("%")) || codeText.includes("▼");

      let badgeBg = "var(--surface-secondary)";
      let badgeColor = "var(--ink)";
      let badgeBorder = "var(--line)";

      if (isNegativeDelta) {
        badgeBg = "rgba(16, 185, 129, 0.12)";
        badgeColor = "#10b981";
        badgeBorder = "rgba(16, 185, 129, 0.25)";
      } else if (isPositiveDelta) {
        badgeBg = "rgba(244, 63, 94, 0.12)";
        badgeColor = "#f43f5e";
        badgeBorder = "rgba(244, 63, 94, 0.25)";
      }

      parts.push(
        <code
          key={match.index}
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.86em",
            color: badgeColor,
            backgroundColor: badgeBg,
            padding: "2px 7px",
            borderRadius: "3px",
            border: `1px solid ${badgeBorder}`,
            letterSpacing: "0.01em",
            fontWeight: isPositiveDelta || isNegativeDelta ? 600 : 400,
          }}
        >
          {codeText}
        </code>
      );
    } else if (token.startsWith("$") && token.endsWith("$")) {
      const mathInner = token.slice(1, -1).replace(/§DOLLAR§/g, "$");
      const cleanInline = parseMathToCleanUnicode(mathInner);
      parts.push(
        <span
          key={match.index}
          style={{
            fontFamily: "var(--font-mono), monospace",
            color: "var(--ink-heading)",
            fontSize: "0.92em",
            fontWeight: 600,
            letterSpacing: "0.01em",
            textTransform: "none",
          }}
        >
          {cleanInline}
        </span>
      );
    } else if (token.startsWith("[") && token.includes("](")) {
      const labelMatch = token.match(/\[(.*?)\]\((.*?)\)/);
      if (labelMatch) {
        parts.push(
          <a
            key={match.index}
            href={labelMatch[2]}
            style={{ color: "var(--accent)", textDecoration: "underline" }}
          >
            {labelMatch[1].replace(/§DOLLAR§/g, "$")}
          </a>
        );
      } else {
        parts.push(token.replace(/§DOLLAR§/g, "$"));
      }
    } else if (linkNumericCitations && /^\[\d+\]$/.test(token)) {
      const num = token.slice(1, -1);
      parts.push(
        <a
          key={match.index}
          href={`#ref-${num}`}
          className="inline-citation-link mono"
          aria-label={`Jump to PubMed reference ${num}`}
        >
          {token}
        </a>
      );
    } else if (token.startsWith("<br") || token === "<br/>" || token === "<br>") {
      parts.push(<br key={match.index} />);
    } else {
      parts.push(token.replace(/§DOLLAR§/g, "$"));
    }
    lastIdx = regex.lastIndex;
  }

  if (lastIdx < preprocessed.length) {
    parts.push(
      preprocessed
        .substring(lastIdx)
        .replace(/§DOLLAR§/g, "$")
        .replace(/§BACKSLASH_DOLLAR§/g, "\\$")
    );
  }

  return parts;
}


const DIURNAL_HOURLY_DATA = [
  { hour: "00", rate: 19.7, delay: 15.5 },
  { hour: "01", rate: 20.9, delay: 14.7 },
  { hour: "02", rate: 20.4, delay: 11.3 },
  { hour: "03", rate: 19.0, delay: 9.8 },
  { hour: "04", rate: 19.9, delay: 16.6 },
  { hour: "05", rate: 8.9, delay: 5.2, isLaunch: true },
  { hour: "06", rate: 9.4, delay: 4.0, isLaunch: true },
  { hour: "07", rate: 12.1, delay: 4.9 },
  { hour: "08", rate: 13.7, delay: 5.8 },
  { hour: "09", rate: 15.1, delay: 7.2 },
  { hour: "10", rate: 16.3, delay: 8.7 },
  { hour: "11", rate: 17.5, delay: 9.9 },
  { hour: "12", rate: 18.9, delay: 11.2 },
  { hour: "13", rate: 20.6, delay: 13.0 },
  { hour: "14", rate: 22.1, delay: 14.6 },
  { hour: "15", rate: 24.5, delay: 16.2 },
  { hour: "16", rate: 26.1, delay: 17.2 },
  { hour: "17", rate: 27.9, delay: 18.4 },
  { hour: "18", rate: 28.8, delay: 19.8, isPeak: true },
  { hour: "19", rate: 29.5, delay: 20.7, isPeak: true },
  { hour: "20", rate: 29.8, delay: 21.4, isPeak: true },
  { hour: "21", rate: 26.5, delay: 19.2 },
  { hour: "22", rate: 25.1, delay: 18.1 },
  { hour: "23", rate: 24.1, delay: 16.1 },
];

function DiurnalVisualChart() {
  return (
    <div
      className="diurnal-visual-chart"
      style={{
        backgroundColor: "var(--panel)",
        border: "1px solid var(--line)",
        borderRadius: 4,
        padding: "24px 24px 20px",
        margin: "28px 0",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 20,
          borderBottom: "1px solid var(--line)",
          paddingBottom: 16,
        }}
      >
        <div>
          <span className="mono" style={{ fontSize: 11, color: "var(--accent)", fontWeight: 700, letterSpacing: "0.08em", display: "block" }}>
            EMPIRICAL GRAPH • 24-HOUR PROGRESSION CURVE
          </span>
          <strong style={{ fontSize: "clamp(18px, 2vw, 22px)", color: "var(--ink-heading)", letterSpacing: "-0.03em", display: "block", marginTop: 4 }}>
            Diurnal Delay Escalation: 8.9% Launch to 29.8% Peak
          </strong>
          <p style={{ fontSize: 13.5, color: "var(--muted)", margin: "6px 0 0", maxWidth: 760, lineHeight: 1.5 }}>
            Gate delay rate (≥15m) tracking 7.08M commercial flights. Operational entropy escalates non-linearly across successive turns into an evening peak.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "var(--muted)" }}>
            <span style={{ width: 10, height: 10, backgroundColor: "var(--surface-secondary)", border: "1px solid var(--line-strong)", borderRadius: 2 }} />
            <span>Baseline</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "var(--accent)", fontWeight: 700 }}>
            <span style={{ width: 10, height: 10, backgroundColor: "var(--accent)", borderRadius: 2 }} />
            <span>Problem Peak (18:00–20:00)</span>
          </div>
        </div>
      </div>

      {/* Chart Visual Container */}
      <div style={{ position: "relative", width: "100%", height: 210, paddingTop: 28, paddingBottom: 22 }}>
        {/* Y-Axis Horizontal Grid Reference Lines */}
        <div style={{ position: "absolute", inset: "28px 0 22px 0", pointerEvents: "none" }}>
          {[30, 20, 10].map((val) => {
            const topPct = ((35 - val) / 35) * 100;
            return (
              <div
                key={val}
                style={{
                  position: "absolute",
                  top: `${topPct}%`,
                  left: 0,
                  right: 0,
                  borderTop: "1px dashed var(--line)",
                  display: "flex",
                  justifyContent: "flex-end",
                }}
              >
                <span className="mono" style={{ fontSize: 10, color: "var(--muted)", transform: "translateY(-14px)" }}>
                  {val}%
                </span>
              </div>
            );
          })}
        </div>

        {/* Vertical Bars */}
        <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "flex-end", gap: 3, zIndex: 2 }}>
          {DIURNAL_HOURLY_DATA.map((item) => {
            const heightPct = (item.rate / 35) * 100;
            const isPeak = item.isPeak;
            const isLaunch = item.isLaunch;

            return (
              <div
                key={item.hour}
                style={{
                  flex: 1,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                  alignItems: "center",
                  position: "relative",
                }}
              >
                {item.hour === "20" && (
                  <div
                    className="mono"
                    style={{
                      position: "absolute",
                      bottom: `calc(${heightPct}% + 6px)`,
                      whiteSpace: "nowrap",
                      fontSize: 10,
                      fontWeight: 700,
                      color: "var(--accent)",
                      backgroundColor: "var(--panel)",
                      padding: "2px 6px",
                      borderRadius: 2,
                      border: "1px solid var(--accent)",
                      zIndex: 3,
                    }}
                  >
                    29.8% Peak (3.3×)
                  </div>
                )}
                {item.hour === "05" && (
                  <div
                    className="mono"
                    style={{
                      position: "absolute",
                      bottom: `calc(${heightPct}% + 6px)`,
                      whiteSpace: "nowrap",
                      fontSize: 10,
                      fontWeight: 600,
                      color: "var(--ink-heading)",
                      backgroundColor: "var(--panel)",
                      padding: "2px 6px",
                      borderRadius: 2,
                      border: "1px solid var(--line-strong)",
                      zIndex: 3,
                    }}
                  >
                    8.9% Launch
                  </div>
                )}
                <div
                  style={{
                    width: "100%",
                    height: `${heightPct}%`,
                    backgroundColor: isPeak ? "var(--accent)" : isLaunch ? "rgba(255, 255, 255, 0.4)" : "var(--surface-secondary)",
                    border: isPeak ? "1px solid var(--accent)" : "1px solid var(--line-strong)",
                    borderRadius: "2px 2px 0 0",
                    transition: "all 0.2s ease",
                  }}
                  title={`${item.hour}:00 | Delay Rate: ${item.rate.toFixed(1)}% | Mean Delay: ${item.delay.toFixed(1)}m`}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* X-Axis Hour Markers */}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, paddingTop: 8, borderTop: "1px solid var(--line)" }}>
        {["00:00", "03:00", "06:00", "09:00", "12:00", "15:00", "18:00", "21:00", "23:00"].map((h) => (
          <span key={h} className="mono" style={{ fontSize: 10.5, color: "var(--muted)" }}>
            {h}
          </span>
        ))}
      </div>

      {/* 3 Callout Cards Underneath */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 1,
          backgroundColor: "var(--line)",
          border: "1px solid var(--line)",
          borderRadius: 4,
          overflow: "hidden",
          marginTop: 18,
        }}
      >
        <div style={{ backgroundColor: "var(--panel)", padding: "12px 16px" }}>
          <span className="mono" style={{ fontSize: 10.5, color: "var(--muted)", display: "block" }}>
            05:00–06:00 LAUNCH BASELINE
          </span>
          <strong className="mono" style={{ fontSize: 18, color: "var(--ink-heading)", display: "block", marginTop: 4 }}>
            8.9% – 9.4%
          </strong>
          <span style={{ fontSize: 12, color: "var(--muted)", display: "block", marginTop: 2 }}>Clean overnight turns</span>
        </div>
        <div style={{ backgroundColor: "var(--panel)", padding: "12px 16px" }}>
          <span className="mono" style={{ fontSize: 10.5, color: "var(--muted)", display: "block" }}>
            12:00–14:00 MIDDAY WAVE
          </span>
          <strong className="mono" style={{ fontSize: 18, color: "var(--ink-heading)", display: "block", marginTop: 4 }}>
            18.9% – 22.1%
          </strong>
          <span style={{ fontSize: 12, color: "var(--muted)", display: "block", marginTop: 2 }}>Turn buffers start eroding</span>
        </div>
        <div style={{ backgroundColor: "var(--panel)", padding: "12px 16px", borderLeft: "3px solid var(--accent)" }}>
          <span className="mono" style={{ fontSize: 10.5, color: "var(--accent)", display: "block", fontWeight: 700 }}>
            18:00–20:00 PEAK COMPOUNDING
          </span>
          <strong className="mono" style={{ fontSize: 18, color: "var(--accent)", display: "block", marginTop: 4 }}>
            28.8% – 29.8%
          </strong>
          <span style={{ fontSize: 12, color: "var(--muted)", display: "block", marginTop: 2 }}>3.3× diurnal risk multiplier</span>
        </div>
      </div>
    </div>
  );
}

const CAUSALITY_DATA = [
  {
    key: "late_aircraft",
    label: "Late Aircraft Turnaround Ripple",
    shortLabel: "Late Aircraft Ripple",
    pct: 40.44,
    pctDisplay: "40.4%",
    grossMinutes: "41,968,859 min",
    grossHours: "699,481 hrs",
    events: "743,158 events",
    meanDelay: "56.5 min / event",
    color: "var(--accent)",
    textColor: "#ffffff",
    tag: "#1 PROBLEM DRIVER",
    isProblem: true,
    diagnosis: "Upstream flight rotation ripple; previous leg arrival delay cascades past scheduled turnaround buffer.",
  },
  {
    key: "carrier",
    label: "Carrier Internal Operations",
    shortLabel: "Carrier Ops",
    pct: 34.51,
    pctDisplay: "34.5%",
    grossMinutes: "35,820,937 min",
    grossHours: "597,016 hrs",
    events: "789,204 events",
    meanDelay: "45.4 min / event",
    color: "rgba(100, 116, 139, 0.72)",
    textColor: "var(--ink-heading)",
    tag: "AIRLINE IN-HOUSE",
    isProblem: false,
    diagnosis: "Crew duty-time timeouts, line mechanical maintenance, baggage staging, and catering turnaround.",
  },
  {
    key: "nas",
    label: "National Aviation System (NAS)",
    shortLabel: "NAS Airspace",
    pct: 18.90,
    pctDisplay: "18.9%",
    grossMinutes: "19,620,381 min",
    grossHours: "327,006 hrs",
    events: "726,412 events",
    meanDelay: "27.0 min / event",
    color: "rgba(100, 116, 139, 0.50)",
    textColor: "var(--ink-heading)",
    tag: "FAA / AIRSPACE",
    isProblem: false,
    diagnosis: "Air traffic control flow management, runway volume metering, slot holds, and en-route convective deviations.",
  },
  {
    key: "weather",
    label: "Severe Meteorological Weather",
    shortLabel: "Severe Weather",
    pct: 5.97,
    pctDisplay: "6.0%",
    grossMinutes: "6,204,976 min",
    grossHours: "103,416 hrs",
    events: "89,012 events",
    meanDelay: "69.7 min / event",
    color: "rgba(100, 116, 139, 0.34)",
    textColor: "var(--ink-heading)",
    tag: "PEAK SEVERITY",
    isProblem: false,
    diagnosis: "Convective summer thunderstorms, blizzards, zero-visibility fog, and FAA airport ground stop closures.",
  },
  {
    key: "security",
    label: "Security Gate Holds",
    shortLabel: "Security",
    pct: 0.18,
    pctDisplay: "0.2%",
    grossMinutes: "179,914 min",
    grossHours: "2,999 hrs",
    events: "7,411 events",
    meanDelay: "24.3 min / event",
    color: "rgba(100, 116, 139, 0.20)",
    textColor: "var(--muted)",
    tag: "TSA / CONCOURSE",
    isProblem: false,
    diagnosis: "Terminal checkpoint security re-screenings, boarding queue delays, and sterile area perimeter alerts.",
  },
];

function CausalityVisualChart() {
  return (
    <div
      className="causality-visual-chart"
      style={{
        backgroundColor: "var(--panel)",
        border: "1px solid var(--line)",
        borderRadius: 4,
        padding: "24px 24px 20px",
        margin: "28px 0",
      }}
    >
      {/* Top Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 20,
          borderBottom: "1px solid var(--line)",
          paddingBottom: 16,
        }}
      >
        <div>
          <span className="mono" style={{ fontSize: 11, color: "var(--accent)", fontWeight: 700, letterSpacing: "0.08em", display: "block" }}>
            NATIONAL DELAY CAUSALITY ALLOCATION • 103,795,067 MINUTES
          </span>
          <strong style={{ fontSize: "clamp(18px, 2vw, 22px)", color: "var(--ink-heading)", letterSpacing: "-0.03em", display: "block", marginTop: 4 }}>
            Root Cause Decomposition: The 40.4% Turnaround Ripple Dominance
          </strong>
          <p style={{ fontSize: 13.5, color: "var(--muted)", margin: "6px 0 0", maxWidth: 780, lineHeight: 1.5 }}>
            Attribution across 7.08M flights demonstrates that cascading rotation turns generate over 41.97M minutes of delay. While severe weather produces the highest individual delay (69.7m), turnaround ripple is the #1 systemic network failure.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "var(--muted)" }}>
            <span style={{ width: 10, height: 10, backgroundColor: "var(--line-strong)", borderRadius: 2 }} />
            <span>Exogenous / Operational</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "var(--accent)", fontWeight: 700 }}>
            <span style={{ width: 10, height: 10, backgroundColor: "var(--accent)", borderRadius: 2 }} />
            <span>Turnaround Ripple (40.4%)</span>
          </div>
        </div>
      </div>

      {/* Proportional Stacked Allocation Bar */}
      <div style={{ marginBottom: 16 }}>
        <div
          style={{
            height: 38,
            width: "100%",
            borderRadius: 4,
            overflow: "hidden",
            display: "flex",
            backgroundColor: "var(--surface)",
            border: "1px solid var(--line)",
            gap: 2,
          }}
        >
          {CAUSALITY_DATA.map((item) => (
            <div
              key={item.key}
              style={{
                width: `${item.pct}%`,
                height: "100%",
                backgroundColor: item.color,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "0 6px",
                overflow: "hidden",
                whiteSpace: "nowrap",
                cursor: "pointer",
                transition: "opacity 0.15s ease",
              }}
              title={`${item.label}: ${item.pct.toFixed(2)}% (${item.grossMinutes}) | ${item.events} | Avg: ${item.meanDelay}`}
            >
              {item.pct >= 15 ? (
                <span
                  className="mono"
                  style={{
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: item.key === "late_aircraft" ? "#000000" : "var(--ink-heading)",
                    letterSpacing: "0.02em",
                  }}
                >
                  {item.shortLabel} ({item.pctDisplay})
                </span>
              ) : item.pct >= 5 ? (
                <span
                  className="mono"
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: "var(--ink-heading)",
                  }}
                >
                  {item.pctDisplay}
                </span>
              ) : null}
            </div>
          ))}
        </div>

        {/* Proportional Summary Legend Bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
            marginTop: 10,
            fontSize: 11.5,
          }}
          className="mono"
        >
          {CAUSALITY_DATA.map((item) => (
            <div key={item.key} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: item.color }} />
              <span style={{ color: item.isProblem ? "var(--accent)" : "var(--muted)", fontWeight: item.isProblem ? 700 : 500 }}>
                {item.shortLabel}: <strong style={{ color: item.isProblem ? "var(--accent)" : "var(--ink)" }}>{item.pctDisplay}</strong>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 5 Structured Category Detail Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 10,
          marginTop: 18,
        }}
      >
        {CAUSALITY_DATA.map((item) => (
          <div
            key={item.key}
            style={{
              backgroundColor: "var(--surface)",
              border: item.isProblem ? "1px solid var(--accent)" : "1px solid var(--line)",
              borderLeft: item.isProblem ? "3px solid var(--accent)" : "1px solid var(--line)",
              borderRadius: 3,
              padding: "14px 14px 12px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, marginBottom: 8 }}>
                <span
                  className="mono"
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: item.isProblem ? "var(--accent)" : "var(--muted)",
                    letterSpacing: "0.06em",
                  }}
                >
                  {item.tag}
                </span>
                <span className="mono" style={{ fontSize: 10, color: "var(--dim)" }}>
                  {item.pctDisplay}
                </span>
              </div>
              <strong className="mono" style={{ fontSize: 20, color: item.isProblem ? "var(--accent)" : "var(--ink-heading)", display: "block" }}>
                {item.grossMinutes.split(" ")[0]} <span style={{ fontSize: 12, fontWeight: 500, color: "var(--muted)" }}>min</span>
              </strong>
              <div className="mono" style={{ fontSize: 11, color: "var(--ink)", marginTop: 6 }}>
                <strong>{item.meanDelay}</strong>
              </div>
              <div className="mono" style={{ fontSize: 10.5, color: "var(--muted)", marginTop: 2 }}>
                {item.events}
              </div>
            </div>

            <p style={{ fontSize: 11.5, color: "var(--muted)", margin: "10px 0 0", paddingTop: 8, borderTop: "1px solid var(--line)", lineHeight: 1.45 }}>
              {item.diagnosis}
            </p>
          </div>
        ))}
      </div>

      {/* Synthesis Takeaway Footnote */}
      <div
        style={{
          marginTop: 16,
          padding: "12px 16px",
          backgroundColor: "var(--surface-secondary)",
          border: "1px solid var(--line)",
          borderRadius: 3,
          display: "flex",
          alignItems: "flex-start",
          gap: 10,
        }}
      >
        <span className="mono" style={{ fontSize: 11, color: "var(--accent)", fontWeight: 700, whiteSpace: "nowrap" }}>
          DIAGNOSTIC INSIGHT:
        </span>
        <span style={{ fontSize: 12.5, color: "var(--ink)", lineHeight: 1.5 }}>
          While <strong>Severe Weather</strong> registers the highest individual event severity (<strong>69.7 min/delayed flight</strong>), it accounts for only <strong>5.97%</strong> of gross national delay. In stark contrast, <strong>Late Aircraft Turnaround Ripple</strong> drives <strong>40.44% of all lost minutes (41.97M min)</strong>, isolating scheduled aircraft turn buffers as the single most critical lever for network resilience.
        </span>
      </div>
    </div>
  );
}

const PIPELINE_STEPS = [
  {
    step: "01",
    phase: "RAW CENSUS",
    title: "BTS Domestic Ingestion",
    artifact: "flight_data_2024.csv",
    spec: "1.31 GB • 7,079,081 Rows",
    details: "109 raw attributes, 12 monthly releases",
    tag: "RAW CENSUS GRAIN",
    isProblem: false,
  },
  {
    step: "02",
    phase: "STREAMING ETL",
    title: "Chunked Python Pipeline",
    artifact: "Python 3.13 + Pandas",
    spec: "chunksize = 250,000",
    details: "6 projected fields at ~1.15M rows/sec",
    tag: "STREAM PROCESSOR",
    isProblem: false,
  },
  {
    step: "03",
    phase: "MULTI-CUBE AGGREGATION",
    title: "Dimensional Reduction",
    artifact: "Multi-Index Slices",
    spec: "15 Carriers × 12 Mos × 15 Hubs",
    details: "Cross-tabulated volume & delay shares",
    tag: "DIMENSIONAL REDUCTION",
    isProblem: false,
  },
  {
    step: "04",
    phase: "STATIC CUBE PAYLOAD",
    title: "Immutable Cube Artifact",
    artifact: "flight_delay_2024_cube.json",
    spec: "65.1 KB Static JSON",
    details: "Zero-dependency static build asset",
    tag: "99.995% COMPRESSION",
    isProblem: false,
  },
  {
    step: "05",
    phase: "CLIENT STATE SLICER",
    title: "Real-Time Slicing",
    artifact: "React 19 useMemo",
    spec: "< 0.5 ms Query Latency",
    details: "Automated 60 FPS in-memory filter engine",
    tag: "CLIENT-SIDE UX",
    isProblem: false,
  },
];

const PIPELINE_PARAMS = [
  {
    stage: "Raw Data Census",
    artifact: "flight_data_2024.csv",
    metric: "1.31 GB | 7,079,081 rows",
    role: "Complete 2024 U.S. domestic commercial flight records streamed from Bureau of Transportation Statistics",
  },
  {
    stage: "Processing Engine",
    artifact: "Python 3.13 + Pandas",
    metric: "Chunked streaming (~1.15M rows/sec)",
    role: "Zero-RAM-spike streaming iterator reading 250k-row chunks and projecting only operational delay variables",
  },
  {
    stage: "Transformation Matrix",
    artifact: "Multi-Index Slices",
    metric: "15 carriers × 12 months × 15 hubs",
    role: "Pre-aggregates total flights, OTP, taxi-out queues, and 5 cause breakdown shares across 24 diurnal hours",
  },
  {
    stage: "Production Payload",
    artifact: "flight_delay_2024_cube.json",
    metric: "65.1 KB static bundle (99.995% reduction)",
    role: "High-density JSON payload with zero network query overhead bundled directly into the static site export",
  },
  {
    stage: "Client State Architecture",
    artifact: "React 19 useMemo",
    metric: "In-memory dynamic slicer (<0.5ms)",
    role: "Automated client-side cross-filtering with zero API latency, zero backend dependencies, and 60 FPS responsiveness",
  },
];

function ArchitecturePipelineVisualChart() {
  return (
    <div
      style={{
        margin: "28px 0",
        padding: "22px 24px",
        backgroundColor: "var(--panel)",
        border: "1px solid var(--line)",
        borderRadius: 6,
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      {/* Top Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 12,
          borderBottom: "1px solid var(--line)",
          paddingBottom: 16,
        }}
      >
        <div>
          <div
            className="mono"
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              color: "var(--dim)",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              marginBottom: 4,
            }}
          >
            DATA AGGREGATION &amp; INGESTION PIPELINE
          </div>
          <h4
            style={{
              fontSize: 16,
              fontWeight: 700,
              color: "var(--ink-heading)",
              margin: 0,
              letterSpacing: "-0.01em",
            }}
          >
            From 1.31 GB Raw BTS Census to 65.1 KB In-Memory JSON Cube
          </h4>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <span
            className="mono"
            style={{
              fontSize: 11,
              padding: "4px 8px",
              background: "var(--surface)",
              border: "1px solid var(--line)",
              borderRadius: 4,
              color: "var(--dim)",
            }}
          >
            RATIO: <strong style={{ color: "var(--ink-heading)" }}>20,122× (-99.995%)</strong>
          </span>
          <span
            className="mono"
            style={{
              fontSize: 11,
              padding: "4px 8px",
              background: "var(--surface)",
              border: "1px solid var(--line)",
              borderRadius: 4,
              color: "var(--dim)",
            }}
          >
            QUERY: <strong style={{ color: "var(--ink-heading)" }}>&lt; 0.5 ms (60 FPS)</strong>
          </span>
        </div>
      </div>

      {/* 5-Stage Visual Stepper Flow */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 10,
        }}
      >
        {PIPELINE_STEPS.map((st) => (
          <div
            key={st.step}
            style={{
              background: "var(--surface)",
              border: `1px solid ${st.isProblem ? "rgba(255, 77, 28, 0.35)" : "var(--line)"}`,
              borderRadius: 4,
              padding: "14px 14px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 8,
              position: "relative",
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                <span
                  className="mono"
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: st.isProblem ? "var(--accent)" : "var(--dim)",
                    letterSpacing: "0.06em",
                  }}
                >
                  STAGE {st.step}
                </span>
                <span
                  className="mono"
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    padding: "2px 6px",
                    borderRadius: 2,
                    background: st.isProblem ? "rgba(255, 77, 28, 0.12)" : "var(--panel)",
                    color: st.isProblem ? "var(--accent)" : "var(--dim)",
                    border: `1px solid ${st.isProblem ? "rgba(255, 77, 28, 0.3)" : "var(--line)"}`,
                  }}
                >
                  {st.tag}
                </span>
              </div>
              <strong style={{ fontSize: 13, color: "var(--ink-heading)", display: "block", lineHeight: 1.3 }}>
                {st.title}
              </strong>
              <span className="mono" style={{ fontSize: 11, color: "var(--dim)", display: "block", marginTop: 2 }}>
                {st.artifact}
              </span>
            </div>
            <div style={{ borderTop: "1px solid var(--line)", paddingTop: 8 }}>
              <span className="mono" style={{ fontSize: 11, fontWeight: 700, color: st.isProblem ? "var(--accent)" : "var(--ink-heading)", display: "block" }}>
                {st.spec}
              </span>
              <p style={{ fontSize: 11.5, color: "var(--muted)", margin: "4px 0 0", lineHeight: 1.4 }}>
                {st.details}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Structured Technical Parameter Table */}
      <div
        className="table-scroll"
        style={{
          border: "1px solid var(--line)",
          borderRadius: 4,
          backgroundColor: "var(--surface)",
          overflowX: "auto",
        }}
      >
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, tableLayout: "fixed" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--line)", backgroundColor: "var(--panel)" }}>
              <th
                style={{
                  width: "22%",
                  padding: "12px 16px",
                  textAlign: "left",
                  color: "var(--ink-heading)",
                  fontFamily: "var(--font-mono), monospace",
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                Pipeline Stage
              </th>
              <th
                style={{
                  width: "42%",
                  padding: "12px 16px",
                  textAlign: "left",
                  color: "var(--ink-heading)",
                  fontFamily: "var(--font-mono), monospace",
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                Technical Artifact &amp; Specification
              </th>
              <th
                style={{
                  width: "36%",
                  padding: "12px 16px",
                  textAlign: "left",
                  color: "var(--ink-heading)",
                  fontFamily: "var(--font-mono), monospace",
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                Operational Role &amp; Architecture Impact
              </th>
            </tr>
          </thead>
          <tbody>
            {PIPELINE_PARAMS.map((p, pIdx) => (
              <tr
                key={p.stage}
                style={{
                  borderBottom: pIdx === PIPELINE_PARAMS.length - 1 ? "none" : "1px solid var(--line)",
                  backgroundColor: pIdx % 2 === 0 ? "var(--surface-hover)" : "transparent",
                }}
              >
                <td style={{ padding: "12px 16px", fontWeight: 600, color: "var(--ink-heading)", fontSize: 12.5 }}>
                  {p.stage}
                </td>
                <td
                  style={{
                    padding: "12px 16px",
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: 12,
                    lineHeight: 1.5,
                  }}
                >
                  <strong style={{ color: "var(--ink-heading)" }}>{p.artifact}</strong>{" "}
                  <span style={{ color: "var(--dim)" }}>({p.metric})</span>
                </td>
                <td style={{ padding: "12px 16px", color: "var(--muted)", lineHeight: 1.5, fontSize: 12.5 }}>
                  {p.role}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Diagnostic Insight Callout */}
      <div
        style={{
          padding: "12px 16px",
          backgroundColor: "var(--surface)",
          border: "1px solid var(--line)",
          borderLeft: "3px solid var(--accent)",
          borderRadius: 4,
          display: "flex",
          alignItems: "flex-start",
          gap: 10,
        }}
      >
        <span className="mono" style={{ fontSize: 11, color: "var(--accent)", fontWeight: 700, whiteSpace: "nowrap" }}>
          ARCHITECTURAL ADVANTAGE:
        </span>
        <span style={{ fontSize: 12.5, color: "var(--ink)", lineHeight: 1.5 }}>
          Streaming 1.31 GB of raw CSV to the browser would trigger memory crashes and 45–90s network stalls. By pre-aggregating <strong>7,079,081 flight records</strong> offline into a <strong>65.1 KB immutable multi-index JSON cube</strong>, the client achieves <strong>sub-millisecond slicing (&lt;0.5ms)</strong> at 60 FPS without server compute costs or backend roundtrips.
        </span>
      </div>
    </div>
  );
}

export function MarkdownBody({
  source,
  linkNumericCitations = false,
}: {
  source: string;
  linkNumericCitations?: boolean;
}) {
  if (!source || !source.trim()) return null;

  const formatInline = (text: string) => formatInlineTokens(text, linkNumericCitations);

  const lines = source.split("\n");
  const nodes: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Code block & Visual Flowchart / Pipeline Diagram
    if (line.trim().startsWith("```")) {
      const codeType = line.trim().replace(/^```/, "").trim().toLowerCase();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```

      const codeLangs = ["python", "py", "sql", "dax", "javascript", "js", "typescript", "ts", "json", "yaml", "yml", "bash", "sh", "html", "css"];
      const isCodeLang = codeLangs.includes(codeType);

      const isDiurnalChart = !isCodeLang && (
        codeType === "diurnal-chart" ||
        codeType === "diurnal" ||
        codeType === "chart" ||
        codeLines.some(l => l.toLowerCase().includes("diurnal delay progression") || l.includes("Launch Wave") || l.includes("Peak) +"))
      );

      if (isDiurnalChart) {
        nodes.push(<DiurnalVisualChart key={`diurnal-chart-${i}`} />);
        continue;
      }

      const isCausalityChart = !isCodeLang && (
        codeType === "causality-chart" ||
        codeType === "causality" ||
        codeType === "root-cause" ||
        codeLines.some(l =>
          l.includes("National Delay Causality") ||
          l.includes("Late Aircraft (40.44%)") ||
          l.toLowerCase().includes("root cause decomposition")
        )
      );

      if (isCausalityChart) {
        nodes.push(<CausalityVisualChart key={`causality-chart-${i}`} />);
        continue;
      }

      const isArchitectureChart = !isCodeLang && (
        codeType === "pipeline-architecture" ||
        codeType === "architecture" ||
        codeType === "cube-architecture" ||
        codeLines.some(l =>
          l.includes("Data Aggregation & Ingestion Architecture") ||
          l.includes("DATA AGGREGATION & INGESTION PIPELINE") ||
          l.includes("7.08M Flights to 65 KB") ||
          (l.includes("Raw Data Census") && l.includes("In-Memory Slicer")) ||
          (l.includes("flight_data_2024.csv") && l.includes("flight_delay_2024_cube.json"))
        )
      );

      if (isArchitectureChart) {
        nodes.push(<ArchitecturePipelineVisualChart key={`arch-chart-${i}`} />);
        continue;
      }

      const visualBlock = renderVisualFencedBlock(codeType, codeLines, `visual-block-${i}`);
      if (visualBlock) {
        nodes.push(visualBlock);
        continue;
      }

      const langLabel = codeType ? codeType.toUpperCase() : "CODE";
      nodes.push(
        <div
          key={`code-frame-${i}`}
          className="md-code-frame"
          style={{
            margin: "28px 0",
            border: "1px solid var(--line)",
            borderRadius: 6,
            backgroundColor: "var(--surface-secondary)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "10px 16px",
              backgroundColor: "var(--panel)",
              borderBottom: "1px solid var(--line)",
              fontFamily: "var(--font-mono), monospace",
              fontSize: 11,
              letterSpacing: "0.06em",
              color: "var(--dim)",
            }}
          >
            <span style={{ color: "var(--ink-heading)", fontWeight: 700 }}>{langLabel}</span>
            <span style={{ fontSize: 11, color: "var(--muted)" }}>{codeLines.length} LINES</span>
          </div>
          <pre
            style={{
              padding: "16px 20px",
              margin: 0,
              overflowX: "auto",
              fontFamily: "var(--font-mono), 'JetBrains Mono', Consolas, monospace",
              fontSize: 12.5,
              lineHeight: 1.65,
              color: "var(--ink)",
              backgroundColor: "transparent",
            }}
          >
            <code>{codeLines.join("\n")}</code>
          </pre>
        </div>
      );
      continue;
    }

    // Math block ($$...$$)
    if (line.trim().startsWith("$$")) {
      const mathLines: string[] = [];
      const trimmed = line.trim();
      const isSingleLine = trimmed.length > 2 && trimmed.endsWith("$$") && trimmed.indexOf("$$", 2) === trimmed.length - 2;

      if (isSingleLine) {
        mathLines.push(trimmed.replace(/^\$\$|\$\$$/g, ""));
        i++;
      } else {
        // Multi-line math block
        const firstLine = trimmed.replace(/^\$\$/, "").trim();
        if (firstLine) mathLines.push(firstLine);
        i++;
        while (i < lines.length && !lines[i].trim().endsWith("$$")) {
          mathLines.push(lines[i].trim());
          i++;
        }
        if (i < lines.length) {
          const lastLine = lines[i].trim().replace(/\$\$$/, "").trim();
          if (lastLine) mathLines.push(lastLine);
          i++;
        }
      }

      const mathContent = mathLines.join("\n");
      const cleanMath = parseMathToCleanUnicode(mathContent);

      nodes.push(
        <div key={`math-${i}`} className="md-formula mono">
          {cleanMath}
        </div>
      );
      continue;
    }

    // Multi-line Blockquote / Callout Card
    if (line.trim().startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s*/, ""));
        i++;
      }

      let alertType: string | null = null;
      if (quoteLines.length > 0) {
        const match = quoteLines[0].match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/i);
        if (match) {
          alertType = match[1].toUpperCase();
          quoteLines.shift(); // Remove the [!NOTE] line
        }
      }

      const cleanQuotes = quoteLines.filter((q) => q.trim().length > 0);

      nodes.push(
        <aside key={`quote-${i}`} className="md-callout">
          {alertType && <div className="md-callout-label mono">{alertType}</div>}
          {cleanQuotes.map((qText, qIdx) => (
            <p key={qIdx} className="md-callout-p">
              {formatInline(qText)}
            </p>
          ))}
        </aside>
      );
      continue;
    }

    // Table
    if (line.trim().startsWith("|") && line.trim().endsWith("|")) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|") && lines[i].trim().endsWith("|")) {
        tableLines.push(lines[i]);
        i++;
      }

      if (tableLines.length >= 2) {
        const headerRow = tableLines[0].split("|").slice(1, -1).map((c) => c.trim());
        const alignRow = tableLines[1].split("|").slice(1, -1).map((c) => {
          const t = c.trim();
          if (t.startsWith(":") && t.endsWith(":")) return "center";
          if (t.endsWith(":")) return "right";
          return "left";
        });
        const dataRows = tableLines.slice(2).map((row) => row.split("|").slice(1, -1).map((c) => c.trim()));

        const isLongTable = dataRows.length >= 11;

        if (isLongTable) {
          nodes.push(
            <div key={`table-wrapper-${i}`} className="md-table-wrap" style={{ margin: "28px 0" }}>
              <div
                className="top-down-scroll"
                style={{
                  border: "1px solid var(--line)",
                  borderRadius: "4px 4px 0 0",
                  backgroundColor: "var(--panel)",
                  overflowX: "auto",
                  maxHeight: "420px",
                  overflowY: "auto",
                  position: "relative",
                }}
              >
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead
                    style={{
                      position: "sticky",
                      top: 0,
                      zIndex: 10,
                      backgroundColor: "var(--surface)",
                      boxShadow: "0 2px 6px rgba(0, 0, 0, 0.45)",
                    }}
                  >
                    <tr style={{ borderBottom: "1px solid var(--line)", backgroundColor: "var(--surface)" }}>
                      {headerRow.map((th, thIdx) => {
                        const align = alignRow[thIdx] || "left";
                        return (
                          <th
                            key={thIdx}
                            className="mono"
                            style={{
                              padding: "12px 16px",
                              textAlign: align as any,
                              color: "var(--ink-heading)",
                              fontSize: 11,
                              fontWeight: 700,
                              letterSpacing: "0.06em",
                              textTransform: "uppercase",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {formatInline(th)}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {dataRows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        style={{
                          borderBottom: rIdx === dataRows.length - 1 ? "none" : "1px solid var(--line)",
                          backgroundColor: rIdx % 2 === 0 ? "var(--surface-hover)" : "transparent",
                        }}
                      >
                        {row.map((cell, cIdx) => {
                          const align = alignRow[cIdx] || "left";
                          const isNumeric = /^[+\-0-9,.]+ *(%|m|min|min\.|hrs|s)?$/i.test(cell.replace(/\*\*/g, "").trim());
                          return (
                            <td
                              key={cIdx}
                              style={{
                                padding: "12px 16px",
                                textAlign: align as any,
                                color: "var(--ink)",
                                lineHeight: 1.55,
                                fontFamily: isNumeric ? "var(--font-mono), monospace" : "inherit",
                              }}
                            >
                              {formatInline(cell)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div
                className="mono"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 8,
                  padding: "7px 14px",
                  border: "1px solid var(--line)",
                  borderTop: "none",
                  borderRadius: "0 0 4px 4px",
                  backgroundColor: "var(--surface-secondary)",
                  fontSize: 10.5,
                  color: "var(--muted)",
                }}
              >
                <span>{dataRows.length} DATA ROWS • TOP-DOWN SCROLL</span>
                <span>↕ SCROLL TABLE (STICKY HEADER)</span>
              </div>
            </div>
          );
        } else {
          nodes.push(
            <div
              key={`table-${i}`}
              className="md-table-wrap table-scroll"
              style={{
                margin: "28px 0",
                border: "1px solid var(--line)",
                borderRadius: 6,
                backgroundColor: "var(--panel)",
                overflowX: "auto",
              }}
            >
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--line)", backgroundColor: "var(--surface)" }}>
                    {headerRow.map((th, thIdx) => {
                      const align = alignRow[thIdx] || "left";
                      return (
                        <th
                          key={thIdx}
                          className="mono"
                          style={{
                            padding: "12px 16px",
                            textAlign: align as any,
                            color: "var(--ink-heading)",
                            fontSize: 11,
                            fontWeight: 700,
                            letterSpacing: "0.06em",
                            textTransform: "uppercase",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {formatInline(th)}
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {dataRows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      style={{
                        borderBottom: rIdx === dataRows.length - 1 ? "none" : "1px solid var(--line)",
                        backgroundColor: rIdx % 2 === 0 ? "var(--surface-hover)" : "transparent",
                      }}
                    >
                      {row.map((cell, cIdx) => {
                        const align = alignRow[cIdx] || "left";
                        const isNumeric = /^[+\-0-9,.]+ *(%|m|min|min\.|hrs|s)?$/i.test(cell.replace(/\*\*/g, "").trim());
                        return (
                          <td
                            key={cIdx}
                            style={{
                              padding: "12px 16px",
                              textAlign: align as any,
                              color: "var(--ink)",
                              lineHeight: 1.55,
                              fontFamily: isNumeric ? "var(--font-mono), monospace" : "inherit",
                            }}
                          >
                            {formatInline(cell)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        continue;
      }
    }

    // Heading 2
    if (line.startsWith("## ")) {
      let heading = line.replace("## ", "");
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

      nodes.push(
        <h2 key={`h2-${i}`} id={sectionId} className="md-h2">
          {heading}
        </h2>
      );
      i++;
      continue;
    }

    // Heading 3
    if (line.startsWith("### ")) {
      const heading = line.replace("### ", "");
      nodes.push(
        <h3 key={`h3-${i}`} className="md-h3">
          {formatInline(heading)}
        </h3>
      );
      i++;
      continue;
    }

    // Heading 4
    if (line.startsWith("#### ")) {
      const heading = line.replace("#### ", "");
      nodes.push(
        <h4 key={`h4-${i}`} className="md-h4">
          {formatInline(heading)}
        </h4>
      );
      i++;
      continue;
    }

    // Horizontal Rule
    if (line.trim() === "---" || line.trim() === "***") {
      nodes.push(<hr key={`hr-${i}`} className="md-hr" />);
      i++;
      continue;
    }

    // Unordered List
    if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
      const listItems: string[] = [];
      while (i < lines.length && (lines[i].trim().startsWith("- ") || lines[i].trim().startsWith("* "))) {
        listItems.push(lines[i].trim().replace(/^[-*]\s*/, ""));
        i++;
      }
      nodes.push(
        <ul key={`ul-${i}`} className="md-list md-ul">
          {listItems.map((item, lIdx) => (
            <li key={lIdx} className="md-li">
              {formatInline(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered List (preserves indented sub-bullets inside same continuous <ol>)
    if (/^\d+\.\s+/.test(line.trim())) {
      const orderedItems: Array<{ text: string; subItems: string[] }> = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        const mainText = lines[i].trim().replace(/^\d+\.\s+/, "");
        i++;
        const subItems: string[] = [];
        while (i < lines.length && /^\s+[-*]\s+/.test(lines[i])) {
          subItems.push(lines[i].trim().replace(/^[-*]\s*/, ""));
          i++;
        }
        orderedItems.push({ text: mainText, subItems });
      }
      nodes.push(
        <ol key={`ol-${i}`} className="md-list md-ol">
          {orderedItems.map((item, oIdx) => (
            <li key={oIdx} className="md-li">
              <div className="md-li-main">{formatInline(item.text)}</div>
              {item.subItems.length > 0 && (
                <ul className="md-sub-list">
                  {item.subItems.map((sub, sIdx) => (
                    <li key={sIdx}>{formatInline(sub)}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph
    nodes.push(
      <p key={`p-${i}`} className="md-p">
        {formatInline(line)}
      </p>
    );
    i++;
  }

  return <div className="case-stage markdown-narrative md-editorial">{nodes}</div>;
}
