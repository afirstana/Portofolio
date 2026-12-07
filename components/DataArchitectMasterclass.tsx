"use client";

import React, { useState } from "react";

// ============================================================================
// INTERACTIVE DATA ARCHITECT ARCHITECTURE LAB
// ============================================================================

export function DataArchitectMasterclass() {
  const [activeTab, setActiveTab] = useState<"concept" | "simulator" | "interview">("concept");

  // Simulator Interactive States
  const [activeScenario, setActiveScenario] = useState<"schema" | "federation" | "privacy">("schema");
  const [simMode, setSimMode] = useState<"monolith" | "mesh">("mesh");
  const [privacyRole, setPrivacyRole] = useState<"staff" | "auditor">("staff");

  // Interview Accordion State
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: "What is the difference between a Data Warehouse, a Data Lakehouse, and a Data Mesh?",
      takeaway:
        "Warehouses and Lakehouses are centralized storage and compute stacks. Data Mesh is a decentralized socio-technical operating model.",
      detail:
        "A Data Warehouse or Lakehouse optimizes storage and query compute—consolidating company data into one central repository operated by a single data engineering team. Data Mesh reorganizes ownership: operational business domains retain end-to-end accountability for their analytical pipelines and publish contract-enforced Data Products.",
    },
    {
      q: "When should an enterprise adopt Data Mesh—and when should it avoid it?",
      takeaway:
        "Adopt Data Mesh only when central data engineering becomes the primary delivery bottleneck across 4+ independent business domains.",
      detail:
        "Organizations with 1–2 products and a central data team delivering requests within days are better served by a modular centralized warehouse (e.g., dbt + BigQuery/Snowflake). Data Mesh is warranted once organizational scale drives multi-week central backlogs, frequent cross-team handoff friction, and uncoordinated schema breaks.",
    },
    {
      q: "What is a Data Contract (ODCS) and why is Shift-Left enforcement essential?",
      takeaway:
        "A Data Contract is a machine-readable agreement binding data producers and consumers on schema, SLAs, and privacy.",
      detail:
        "Without binding contracts, application engineers rename or re-type operational columns without notifying downstream analytics consumers, causing silent dashboard failures. Encoding schema rules, freshness SLOs, and PII policies in Open Data Contract Standard (ODCS) YAML allows CI/CD pipelines to reject breaking changes at Pull Request time.",
    },
    {
      q: "How do you manage breaking schema changes without disrupting downstream consumers?",
      takeaway:
        "Apply Semantic Versioning (SemVer) on output ports and operate dual ports (v1 and v2) during a deprecation window.",
      detail:
        "Producers never drop or mutate contracted output columns in place. Breaking changes trigger a major version release (v2) deployed alongside v1 for 30–90 days. Downstream consumers migrate incrementally while platform observability verifies v1 query traffic drops to zero before decommissioning.",
    },
    {
      q: "How do you join data across domains without recreating a centralized monolith?",
      takeaway:
        "Use an in-memory federated query engine (such as Trino) for ad-hoc joins and Consumer-Aligned Data Products for critical workloads.",
      detail:
        "Instead of copying raw domain tables into a new central warehouse, federated engines like Trino push predicates down to each domain's output port and join filtered result sets in memory. High-frequency workloads such as Risk 360 can then be materialized as governed Consumer-Aligned Data Products.",
    },
    {
      q: "How do you enforce regulatory PII compliance (UU PDP No. 27/2022 & OJK) across autonomous teams?",
      takeaway:
        "Embed computational governance in CI PII scanners, Dynamic Row-Level Security (RLS), and immutable audit logs.",
      detail:
        "Sensitive identifiers such as 16-digit National IDs (NIK) and phone numbers cannot rely on manual spreadsheet access reviews. CI gates scan output port SQL for unmasked PII patterns, PostgreSQL RLS masks identifiers by default ('3201****0002') for standard analysts, and compliance auditors unlock raw values under cryptographic OpenLineage audit trails.",
    },
  ];

  return (
    <div
      className="fdml-studio"
      style={{
        padding: 0,
        gap: 0,
        border: "1px solid var(--line)",
        borderRadius: "6px",
        backgroundColor: "var(--panel)",
        overflow: "hidden",
        marginBottom: "40px",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "20px 24px",
          borderBottom: "1px solid var(--line)",
          backgroundColor: "var(--surface)",
        }}
      >
        <span
          className="mono"
          style={{
            fontSize: "11px",
            color: "var(--accent)",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            display: "block",
            marginBottom: "4px",
            fontWeight: 600,
          }}
        >
          INTERACTIVE ARCHITECTURE LAB
        </span>
        <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 700, color: "var(--ink-heading)" }}>
          Enterprise Data Architecture: Monolith to Data Mesh
        </h2>
        <p style={{ margin: "6px 0 0 0", fontSize: "13.5px", color: "var(--muted)", lineHeight: 1.5 }}>
          Interactive architectural comparison, trade-off simulator, and Principal Data Architect interview scenarios modeled on PT NusaFinance (5 bounded domains, ODCS contracts, and UU PDP compliance).
        </p>
      </div>

      {/* 3-Tab Navigation */}
      <div
        role="tablist"
        aria-label="Data Mesh Lab Views"
        style={{
          display: "flex",
          flexWrap: "wrap",
          borderBottom: "1px solid var(--line)",
          backgroundColor: "var(--surface-secondary)",
        }}
      >
        {[
          { id: "concept", label: "1. Architecture Foundations" },
          { id: "simulator", label: "2. Interactive Simulator" },
          { id: "interview", label: "3. Principal Q&A" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            style={{
              flex: "1 1 180px",
              padding: "13px 16px",
              border: "none",
              borderBottom: activeTab === tab.id ? "2px solid var(--accent)" : "2px solid transparent",
              backgroundColor: activeTab === tab.id ? "var(--panel)" : "transparent",
              color: activeTab === tab.id ? "var(--ink-heading)" : "var(--muted)",
              fontFamily: "var(--font-mono), monospace",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ================================================================== */}
      {/* TAB 1: ARCHITECTURE FOUNDATIONS                                    */}
      {/* ================================================================== */}
      {activeTab === "concept" && (
        <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* Monolith vs Data Mesh Comparison */}
          <div>
            <h3 style={{ margin: "0 0 12px 0", fontSize: "16px", color: "var(--ink-heading)" }}>
              Architecture Comparison: Centralized Monolith vs. Data Mesh
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px" }}>
              {/* Monolith Card */}
              <div
                style={{
                  padding: "16px",
                  borderRadius: "6px",
                  border: "1px solid var(--fdml-danger-border)",
                  backgroundColor: "var(--surface)",
                }}
              >
                <div style={{ marginBottom: "8px" }}>
                  <strong style={{ fontSize: "13px", color: "var(--fdml-danger)" }}>
                    Centralized Monolith (Legacy)
                  </strong>
                </div>
                <p style={{ margin: 0, fontSize: "12.5px", color: "var(--ink)", lineHeight: 1.6 }}>
                  All operational teams (Leasing, IoT, Finance, Risk) send raw table dumps to a{" "}
                  <strong>Single Central Data Team</strong>.
                </p>
                <ul style={{ margin: "8px 0 0 0", paddingLeft: "18px", fontSize: "12px", color: "var(--muted)", lineHeight: 1.6 }}>
                  <li>Central engineering becomes an operational queue bottleneck (3–6 week backlog).</li>
                  <li>Cross-domain reporting stalls because central engineers lack domain semantics.</li>
                  <li>Unannounced operational schema changes silently break downstream dashboards.</li>
                </ul>
              </div>

              {/* Data Mesh Card */}
              <div
                style={{
                  padding: "16px",
                  borderRadius: "6px",
                  border: "1px solid var(--fdml-success-border)",
                  backgroundColor: "var(--fdml-success-bg)",
                }}
              >
                <div style={{ marginBottom: "8px" }}>
                  <strong style={{ fontSize: "13px", color: "var(--fdml-success)" }}>
                    Autonomous Data Mesh (Modern)
                  </strong>
                </div>
                <p style={{ margin: 0, fontSize: "12.5px", color: "var(--ink)", lineHeight: 1.6 }}>
                  Each business domain <strong>owns its analytical pipelines</strong> and publishes contract-enforced
                  Data Products.
                </p>
                <ul style={{ margin: "8px 0 0 0", paddingLeft: "18px", fontSize: "12px", color: "var(--ink)", lineHeight: 1.6 }}>
                  <li>Data is curated by the engineering squad closest to its business domain.</li>
                  <li>CI-enforced Data Contracts (ODCS) block breaking schema changes pre-merge.</li>
                  <li>Consumers query standardized output ports self-serve with zero central ETL queues.</li>
                </ul>
              </div>
            </div>
          </div>

          {/* The Four Pillars of Data Mesh */}
          <div>
            <h3 style={{ margin: "0 0 12px 0", fontSize: "16px", color: "var(--ink-heading)" }}>
              The Four Pillars of Data Mesh
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
              {[
                {
                  icon: "01",
                  title: "Domain Ownership",
                  desc: "Accountability stays with the producing domain team rather than handing raw dumps off to a disconnected central group.",
                },
                {
                  icon: "02",
                  title: "Data as a Product",
                  desc: "Analytical datasets ship with explicit schemas, documentation, ownership, and freshness SLAs (DATSIS).",
                },
                {
                  icon: "03",
                  title: "Self-Serve Platform",
                  desc: "Shared CI/CD blueprints, storage provisioning, and federated query engines abstract infrastructure overhead from domain teams.",
                },
                {
                  icon: "04",
                  title: "Federated Governance",
                  desc: "Security rules, PII masking (UU PDP No. 27/2022), and schema compatibility checks execute automatically in CI build gates.",
                },
              ].map((p, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: "14px",
                    backgroundColor: "var(--surface)",
                    border: "1px solid var(--line)",
                    borderRadius: "6px",
                  }}
                >
                  <span
                    className="mono"
                    style={{ fontSize: "11px", color: "var(--accent)", fontWeight: 700, display: "block", marginBottom: "4px" }}
                  >
                    {p.icon}
                  </span>
                  <strong style={{ fontSize: "13px", color: "var(--ink-heading)", display: "block", marginBottom: "4px" }}>
                    {p.title}
                  </strong>
                  <p style={{ margin: 0, fontSize: "12px", color: "var(--muted)", lineHeight: 1.5 }}>
                    {p.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 2: INTERACTIVE ARCHITECTURE SIMULATOR                          */}
      {/* ================================================================== */}
      {activeTab === "simulator" && (
        <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* Scenario Selector */}
          <div>
            <span
              className="mono"
              style={{
                fontSize: "11px",
                color: "var(--accent)",
                fontWeight: 600,
                textTransform: "uppercase",
                display: "block",
                marginBottom: "6px",
              }}
            >
              SELECT AN ARCHITECTURE SCENARIO:
            </span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {[
                { id: "schema", label: "1. Operational Schema Change" },
                { id: "federation", label: "2. Cross-Domain Risk 360 Join" },
                { id: "privacy", label: "3. PII & UU PDP Masking" },
              ].map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setActiveScenario(sc.id as typeof activeScenario)}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "4px",
                    border: activeScenario === sc.id ? "1px solid var(--accent)" : "1px solid var(--line)",
                    backgroundColor: activeScenario === sc.id ? "var(--accent-subtle)" : "var(--surface)",
                    color: activeScenario === sc.id ? "var(--accent)" : "var(--ink)",
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: "12px",
                    fontWeight: activeScenario === sc.id ? 600 : 400,
                    cursor: "pointer",
                  }}
                >
                  {sc.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scenario 1: Schema Change */}
          {activeScenario === "schema" && (
            <div style={{ padding: "18px", backgroundColor: "var(--surface)", border: "1px solid var(--line)", borderRadius: "6px" }}>
              <div style={{ marginBottom: "14px" }}>
                <strong style={{ fontSize: "14px", color: "var(--ink-heading)", display: "block", marginBottom: "4px" }}>
                  Case: Core Leasing Renames Column &apos;tenor_months&apos; to &apos;tenor_duration&apos;
                </strong>
                <p style={{ margin: 0, fontSize: "12.5px", color: "var(--muted)", lineHeight: 1.5 }}>
                  Compare how each architecture handles an upstream breaking schema change submitted by an application team:
                </p>
              </div>

              {/* Mode Toggle Buttons */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "16px" }}>
                <button
                  type="button"
                  onClick={() => setSimMode("monolith")}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "4px",
                    border: simMode === "monolith" ? "1px solid var(--fdml-danger)" : "1px solid var(--line)",
                    backgroundColor: simMode === "monolith" ? "var(--fdml-danger-bg)" : "var(--panel)",
                    color: simMode === "monolith" ? "var(--fdml-danger)" : "var(--muted)",
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: "12px",
                    fontWeight: simMode === "monolith" ? 600 : 400,
                    cursor: "pointer",
                  }}
                >
                  Monolith (No Data Contract)
                </button>
                <button
                  type="button"
                  onClick={() => setSimMode("mesh")}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "4px",
                    border: simMode === "mesh" ? "1px solid var(--fdml-success)" : "1px solid var(--line)",
                    backgroundColor: simMode === "mesh" ? "var(--fdml-success-bg)" : "var(--panel)",
                    color: simMode === "mesh" ? "var(--fdml-success)" : "var(--muted)",
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: "12px",
                    fontWeight: simMode === "mesh" ? 600 : 400,
                    cursor: "pointer",
                  }}
                >
                  ✓ Data Mesh (ODCS Contract Gate)
                </button>
              </div>

              {/* Outcome Box */}
              <div
                style={{
                  padding: "14px 16px",
                  borderRadius: "4px",
                  backgroundColor: simMode === "mesh" ? "var(--fdml-success-bg)" : "var(--fdml-danger-bg)",
                  border: simMode === "mesh" ? "1px solid var(--fdml-success-border)" : "1px solid var(--fdml-danger-border)",
                }}
              >
                {simMode === "monolith" ? (
                  <div>
                    <strong style={{ color: "var(--fdml-danger)", fontSize: "13px", display: "block", marginBottom: "4px" }}>
                      Outcome: 14 Downstream Dashboards Break Silently
                    </strong>
                    <p style={{ margin: 0, fontSize: "12.5px", color: "var(--ink)", lineHeight: 1.5 }}>
                      Without a binding schema contract, developers alter the operational column directly in production.
                      Overnight ETL jobs fail, and credit committee reports crash the next morning because the expected
                      column no longer exists.
                    </p>
                  </div>
                ) : (
                  <div>
                    <strong style={{ color: "var(--fdml-success)", fontSize: "13px", display: "block", marginBottom: "4px" }}>
                      Outcome: Breaking Change Intercepted in Git CI/CD ✓
                    </strong>
                    <p style={{ margin: 0, fontSize: "12.5px", color: "var(--ink)", lineHeight: 1.5 }}>
                      When the Pull Request is opened, the ODCS contract validator detects a backward-incompatible SemVer
                      break. CI blocks the merge and enforces dual-port versioning (v1 + v2) during a 90-day transition
                      window—zero broken dashboards.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Scenario 2: Cross-Domain Join */}
          {activeScenario === "federation" && (
            <div style={{ padding: "18px", backgroundColor: "var(--surface)", border: "1px solid var(--line)", borderRadius: "6px" }}>
              <div style={{ marginBottom: "14px" }}>
                <strong style={{ fontSize: "14px", color: "var(--ink-heading)", display: "block", marginBottom: "4px" }}>
                  Case: Credit Risk Needs to Join Leasing, Equipment IoT, and Billing Data
                </strong>
                <p style={{ margin: 0, fontSize: "12.5px", color: "var(--muted)", lineHeight: 1.5 }}>
                  Compare how a Risk 360 exposure view is assembled across three independent business domains:
                </p>
              </div>

              {/* Mode Toggle Buttons */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "16px" }}>
                <button
                  type="button"
                  onClick={() => setSimMode("monolith")}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "4px",
                    border: simMode === "monolith" ? "1px solid var(--fdml-danger)" : "1px solid var(--line)",
                    backgroundColor: simMode === "monolith" ? "var(--fdml-danger-bg)" : "var(--panel)",
                    color: simMode === "monolith" ? "var(--fdml-danger)" : "var(--muted)",
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: "12px",
                    fontWeight: simMode === "monolith" ? 600 : 400,
                    cursor: "pointer",
                  }}
                >
                  Monolith (Central ETL Ticket)
                </button>
                <button
                  type="button"
                  onClick={() => setSimMode("mesh")}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "4px",
                    border: simMode === "mesh" ? "1px solid var(--fdml-success)" : "1px solid var(--line)",
                    backgroundColor: simMode === "mesh" ? "var(--fdml-success-bg)" : "var(--panel)",
                    color: simMode === "mesh" ? "var(--fdml-success)" : "var(--muted)",
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: "12px",
                    fontWeight: simMode === "mesh" ? 600 : 400,
                    cursor: "pointer",
                  }}
                >
                  ✓ Data Mesh (Self-Serve Federated Query)
                </button>
              </div>

              {/* Outcome Box */}
              <div
                style={{
                  padding: "14px 16px",
                  borderRadius: "4px",
                  backgroundColor: simMode === "mesh" ? "var(--fdml-success-bg)" : "var(--fdml-danger-bg)",
                  border: simMode === "mesh" ? "1px solid var(--fdml-success-border)" : "1px solid var(--fdml-danger-border)",
                }}
              >
                {simMode === "monolith" ? (
                  <div>
                    <strong style={{ color: "var(--fdml-danger)", fontSize: "13px", display: "block", marginBottom: "4px" }}>
                      Outcome: 3–6 Week Backlog in Central Data Engineering
                    </strong>
                    <p style={{ margin: 0, fontSize: "12.5px", color: "var(--ink)", lineHeight: 1.5 }}>
                      Credit Risk submits a central backlog ticket and waits weeks while central engineers reverse-engineer
                      unfamiliar IoT telemetry and billing schemas to build a bespoke pipeline. Restructure decisions stall.
                    </p>
                  </div>
                ) : (
                  <div>
                    <strong style={{ color: "var(--fdml-success)", fontSize: "13px", display: "block", marginBottom: "4px" }}>
                      Outcome: Self-Serve Risk 360 Query Completed in &lt; 15 Minutes ✓
                    </strong>
                    <p style={{ margin: 0, fontSize: "12.5px", color: "var(--ink)", lineHeight: 1.5 }}>
                      Because each domain publishes standardized ANSI SQL / Iceberg output ports (
                      <code>leasing_dp</code>, <code>equipment_dp</code>, <code>finance_dp</code>), Credit Risk joins them
                      directly in-memory via Trino federation with zero central team handoffs.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Scenario 3: Privacy */}
          {activeScenario === "privacy" && (
            <div style={{ padding: "18px", backgroundColor: "var(--surface)", border: "1px solid var(--line)", borderRadius: "6px" }}>
              <div style={{ marginBottom: "14px" }}>
                <strong style={{ fontSize: "14px", color: "var(--ink-heading)", display: "block", marginBottom: "4px" }}>
                  Case: Protecting Borrower National ID (NIK) Under Indonesia UU PDP No. 27/2022
                </strong>
                <p style={{ margin: 0, fontSize: "12.5px", color: "var(--muted)", lineHeight: 1.5 }}>
                  Compare how Federated Computational Governance enforces role-based masking at the output port:
                </p>
              </div>

              {/* Role Toggle Buttons */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "16px" }}>
                <button
                  type="button"
                  onClick={() => setPrivacyRole("staff")}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "4px",
                    border: privacyRole === "staff" ? "1px solid var(--accent)" : "1px solid var(--line)",
                    backgroundColor: privacyRole === "staff" ? "var(--accent-subtle)" : "var(--panel)",
                    color: privacyRole === "staff" ? "var(--accent)" : "var(--muted)",
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: "12px",
                    fontWeight: privacyRole === "staff" ? 600 : 400,
                    cursor: "pointer",
                  }}
                >
                  Role: General Risk Analyst
                </button>
                <button
                  type="button"
                  onClick={() => setPrivacyRole("auditor")}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "4px",
                    border: privacyRole === "auditor" ? "1px solid var(--fdml-success)" : "1px solid var(--line)",
                    backgroundColor: privacyRole === "auditor" ? "var(--fdml-success-bg)" : "var(--panel)",
                    color: privacyRole === "auditor" ? "var(--fdml-success)" : "var(--muted)",
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: "12px",
                    fontWeight: privacyRole === "auditor" ? 600 : 400,
                    cursor: "pointer",
                  }}
                >
                  Role: Authorized Compliance Auditor
                </button>
              </div>

              {/* Outcome Box */}
              <div
                style={{
                  padding: "14px 16px",
                  borderRadius: "4px",
                  backgroundColor: "var(--panel)",
                  border: "1px solid var(--line)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "6px" }}>
                  <span className="mono" style={{ fontSize: "11px", color: "var(--muted)" }}>
                    QUERY OUTPUT FOR NIK FIELD:
                  </span>
                  <code
                    style={{
                      fontSize: "14px",
                      color: privacyRole === "staff" ? "var(--fdml-warning)" : "var(--fdml-success)",
                      fontWeight: 700,
                    }}
                  >
                    {privacyRole === "staff" ? "3201****0002" : "3201042908880002"}
                  </code>
                </div>
                <p style={{ margin: 0, fontSize: "12px", color: "var(--ink)", lineHeight: 1.5 }}>
                  {privacyRole === "staff"
                    ? "Dynamic Row-Level Security (RLS) masks middle digits at the database output port. Raw 16-digit NIKs never reach analyst workstations, enforcing UU PDP No. 27/2022 Article 20 compliance."
                    : "An authorized compliance auditor role token unlocks the unmasked identifier while OpenLineage writes an immutable audit log (principal, timestamp, query, and justification) per UU PDP Article 39."}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================== */}
      {/* TAB 3: PRINCIPAL ARCHITECTURE Q&A                                  */}
      {/* ================================================================== */}
      {activeTab === "interview" && (
        <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "14px" }}>
          <div>
            <h3 style={{ margin: "0 0 6px 0", fontSize: "16px", color: "var(--ink-heading)" }}>
              6 Key Data Architect Interview Questions
            </h3>
            <p style={{ margin: 0, fontSize: "12.5px", color: "var(--muted)" }}>
              Core architectural trade-offs and governance decisions tested in Senior &amp; Principal Data Architect interviews.
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {faqs.map((faq, idx) => {
              const isOpen = expandedFaq === idx;
              return (
                <div
                  key={idx}
                  style={{
                    backgroundColor: "var(--surface)",
                    border: isOpen ? "1px solid var(--accent)" : "1px solid var(--line)",
                    borderRadius: "6px",
                    overflow: "hidden",
                    transition: "all 0.15s ease",
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedFaq(isOpen ? null : idx)}
                    style={{
                      width: "100%",
                      border: "none",
                      textAlign: "left",
                      padding: "14px 18px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "12px",
                      cursor: "pointer",
                      backgroundColor: isOpen ? "var(--accent-subtle)" : "transparent",
                    }}
                  >
                    <strong style={{ fontSize: "13.5px", color: isOpen ? "var(--accent)" : "var(--ink-heading)" }}>
                      #{idx + 1}. {faq.q}
                    </strong>
                    <span
                      style={{
                        fontSize: "12px",
                        color: "var(--muted)",
                        fontFamily: "var(--font-mono), monospace",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {isOpen ? "▲ Collapse" : "▼ Expand"}
                    </span>
                  </button>

                  {isOpen && (
                    <div style={{ padding: "12px 18px 16px 18px", borderTop: "1px solid var(--line)" }}>
                      <div
                        style={{
                          padding: "10px 12px",
                          borderRadius: "4px",
                          backgroundColor: "var(--fdml-success-bg)",
                          border: "1px solid var(--fdml-success-border)",
                          borderLeft: "3px solid var(--fdml-success)",
                          marginBottom: "10px",
                          fontSize: "12px",
                        }}
                      >
                        <strong style={{ color: "var(--fdml-success)" }}>Key Takeaway: </strong>
                        <span style={{ color: "var(--ink)" }}>{faq.takeaway}</span>
                      </div>
                      <p style={{ margin: 0, fontSize: "12.5px", color: "var(--muted)", lineHeight: 1.6 }}>
                        {faq.detail}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
