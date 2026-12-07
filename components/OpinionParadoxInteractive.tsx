"use client";

import React, { useState } from "react";

export function OpinionParadoxInteractive() {
  const [selectedYear, setSelectedYear] = useState<number>(2019);
  const [activeView, setActiveView] = useState<"divergence" | "clusters" | "pubmed">("divergence");

  // 1990 to 2019 longitudinal sample milestones
  const milestones = [
    { year: 1990, deaths: 5.52, elderlyPop: 328, asdr: 147.93, label: "1990 Baseline" },
    { year: 1995, deaths: 6.28, elderlyPop: 375, asdr: 144.12, label: "Early Screening" },
    { year: 2000, deaths: 7.04, elderlyPop: 422, asdr: 139.8, label: "Genomic Onset" },
    { year: 2005, deaths: 7.82, elderlyPop: 479, asdr: 135.21, label: "Tobacco Treaty" },
    { year: 2010, deaths: 8.49, elderlyPop: 531, asdr: 131.05, label: "Targeted Era" },
    { year: 2015, deaths: 9.11, elderlyPop: 614, asdr: 128.14, label: "Immunotherapy" },
    { year: 2019, deaths: 9.67, elderlyPop: 703, asdr: 125.41, label: "2019 Record" },
  ];

  // Cross-National ASDR Clusters
  const regionalClusters = [
    { region: "Hungary (Global Highest #1)", asdr: 208.5, driver: "High Tobacco & Alcohol Exposure", color: "var(--paradox-rose)", pct: 100 },
    { region: "Serbia (Rank #2)", asdr: 198.9, driver: "Heavy Smoking + Late Stage Diagnosis", color: "var(--paradox-rose)", pct: 95.4 },
    { region: "Slovakia (Rank #3)", asdr: 191.5, driver: "High Colorectal / Lung Neoplasm Burden", color: "var(--paradox-rose)", pct: 91.8 },
    { region: "Eastern European Mean", asdr: 182.4, driver: "Post-Soviet Healthcare Infrastructure", color: "var(--paradox-amber)", pct: 87.5 },
    { region: "Global Baseline Mean", asdr: 125.4, driver: "Standard WHO World Baseline Benchmark", color: "var(--accent)", pct: 60.1 },
    { region: "Western European Mean", asdr: 121.2, driver: "Universal Screening + Adjuvant Access", color: "var(--paradox-sky)", pct: 58.1 },
    { region: "East Asia (Japan / S. Korea)", asdr: 98.6, driver: "Universal Endoscopic Gastric Screens", color: "var(--paradox-emerald)", pct: 47.3 },
    { region: "Sub-Saharan Africa (Reported)", asdr: 84.2, driver: "Severe Pathology & Registry Latency", color: "var(--paradox-slate)", pct: 40.4 },
  ];

  // PubMed Evidence: GBD 2005–2015 Incidence Growth Decomposition (+33% Total)
  const gbdDrivers = [
    { label: "Population Aging", absPct: "+16%", sharePct: 48.5, color: "var(--paradox-amber)" },
    { label: "Population Growth", absPct: "+13%", sharePct: 39.4, color: "var(--paradox-sky)" },
    { label: "Age-Specific Rate Change", absPct: "+4%", sharePct: 12.1, color: "var(--paradox-rose)" },
  ];

  // PubMed Evidence: CONCORD-3 5-Year Net Survival Disparities (2010–2014, 71 Countries)
  const concordGaps = [
    {
      cancer: "Breast Cancer (Women)",
      lowLabel: "India",
      lowVal: 66.1,
      highLabel: "USA (90.2%) / Australia (89.5%)",
      highVal: 90.2,
    },
    {
      cancer: "Childhood Acute Lymphoblastic Leukaemia",
      lowLabel: "Ecuador",
      lowVal: 49.8,
      highLabel: "Finland",
      highVal: 95.2,
    },
    {
      cancer: "Childhood Brain Tumours",
      lowLabel: "Brazil",
      lowVal: 28.9,
      highLabel: "Sweden & Denmark (~80%)",
      highVal: 80.0,
    },
  ];

  const current = milestones.find((m) => m.year === selectedYear) || milestones[milestones.length - 1];
  const baseline = milestones[0];

  const deathsDelta = (((current.deaths - baseline.deaths) / baseline.deaths) * 100).toFixed(1);
  const elderlyDelta = (((current.elderlyPop - baseline.elderlyPop) / baseline.elderlyPop) * 100).toFixed(1);
  const asdrDelta = (((current.asdr - baseline.asdr) / baseline.asdr) * 100).toFixed(1);

  // Generous Dual-Axis SVG Chart Geometry
  const chartW = 720;
  const chartH = 224;
  const padLeft = 62;
  const padRight = 62;
  const padTop = 38;
  const padBottom = 28;
  const plotW = chartW - padLeft - padRight;
  const plotH = chartH - padTop - padBottom;

  // Normalized points for ASDR (120 to 155) and Deaths (5.0 to 10.5)
  const chartPoints = milestones.map((m, idx) => {
    const x = padLeft + (idx / (milestones.length - 1)) * plotW;
    const asdrY = padTop + ((155 - m.asdr) / (155 - 120)) * plotH;
    const deathsY = chartH - padBottom - ((m.deaths - 5.0) / (10.5 - 5.0)) * plotH;
    return { ...m, x, asdrY, deathsY };
  });

  const asdrPath = chartPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.asdrY}`).join(" ");
  const deathsPath = chartPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.deathsY}`).join(" ");
  const activePt = chartPoints.find((p) => p.year === selectedYear) || chartPoints[chartPoints.length - 1];
  const calloutHalfW = 92;
  const calloutX = Math.max(padLeft + calloutHalfW, Math.min(chartW - padRight - calloutHalfW, activePt.x));

  const asdrTicks = [155, 138, 120];
  const deathTicks = ["10.5M", "7.8M", "5.0M"];

  return (
    <div
      className="opinion-paradox-shell"
      style={{
        margin: "48px 0 60px",
        background: "var(--panel)",
        border: "1px solid var(--line)",
        borderRadius: "6px",
        padding: "30px 32px",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          paddingBottom: "20px",
          marginBottom: "24px",
          borderBottom: "1px solid var(--line)",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div>
          <span className="mono" style={{ fontSize: "9px", color: "var(--accent)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
            Interactive Empirical Simulation • 1990–2019 Evidence &amp; PubMed Literature
          </span>
          <h4 style={{ margin: "6px 0 0", color: "var(--ink-heading)", fontSize: "17px" }}>
            {activeView === "divergence"
              ? `The Epidemiological Divergence Model (${selectedYear})`
              : activeView === "clusters"
              ? "Cross-National Mortality Disparity Spectrum"
              : "GBD & CONCORD-3 Peer-Reviewed Evidence"}
          </h4>
        </div>

        {/* 3-Tab View Switcher Pills */}
        <div role="tablist" aria-label="Empirical simulation views" style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            type="button"
            role="tab"
            aria-selected={activeView === "divergence"}
            onClick={() => setActiveView("divergence")}
            style={{
              background: activeView === "divergence" ? "var(--accent)" : "var(--surface-secondary)",
              color: activeView === "divergence" ? "#ffffff" : "var(--muted)",
              border: `1px solid ${activeView === "divergence" ? "var(--accent)" : "var(--line)"}`,
              padding: "7px 13px",
              fontSize: "10.5px",
              fontFamily: "monospace",
              borderRadius: "3px",
              cursor: "pointer",
              fontWeight: activeView === "divergence" ? "bold" : "normal",
            }}
          >
            30-Year Paradox Curve
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeView === "clusters"}
            onClick={() => setActiveView("clusters")}
            style={{
              background: activeView === "clusters" ? "var(--accent)" : "var(--surface-secondary)",
              color: activeView === "clusters" ? "#ffffff" : "var(--muted)",
              border: `1px solid ${activeView === "clusters" ? "var(--accent)" : "var(--line)"}`,
              padding: "7px 13px",
              fontSize: "10.5px",
              fontFamily: "monospace",
              borderRadius: "3px",
              cursor: "pointer",
              fontWeight: activeView === "clusters" ? "bold" : "normal",
            }}
          >
            Regional Disparity Clusters
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeView === "pubmed"}
            onClick={() => setActiveView("pubmed")}
            style={{
              background: activeView === "pubmed" ? "var(--accent)" : "var(--surface-secondary)",
              color: activeView === "pubmed" ? "#ffffff" : "var(--muted)",
              border: `1px solid ${activeView === "pubmed" ? "var(--accent)" : "var(--line)"}`,
              padding: "7px 13px",
              fontSize: "10.5px",
              fontFamily: "monospace",
              borderRadius: "3px",
              cursor: "pointer",
              fontWeight: activeView === "pubmed" ? "bold" : "normal",
            }}
          >
            GBD &amp; CONCORD-3 Evidence
          </button>
        </div>
      </div>

      {activeView === "divergence" ? (
        <>
          {/* Year Milestone Selector */}
          <div style={{ display: "flex", gap: "8px", overflowX: "auto", paddingBottom: "4px", marginBottom: "22px" }}>
            {milestones.map((m) => (
              <button
                type="button"
                key={m.year}
                onClick={() => setSelectedYear(m.year)}
                style={{
                  background: selectedYear === m.year ? "var(--accent)" : "var(--surface-secondary)",
                  color: selectedYear === m.year ? "#ffffff" : "var(--muted)",
                  border: `1px solid ${selectedYear === m.year ? "var(--accent)" : "var(--line)"}`,
                  padding: "6px 13px",
                  fontSize: "10.5px",
                  fontFamily: "monospace",
                  borderRadius: "3px",
                  cursor: "pointer",
                  fontWeight: selectedYear === m.year ? "bold" : "normal",
                  transition: "all 0.15s ease",
                }}
              >
                {m.year}
              </button>
            ))}
          </div>

          {/* 3 Metric Cards Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "16px", marginBottom: "24px" }}>
            {/* Metric 1: Absolute Deaths */}
            <div style={{ background: "var(--surface-secondary)", border: "1px solid var(--line)", padding: "18px 20px", borderRadius: "4px" }}>
              <span className="mono" style={{ fontSize: "8.5px", color: "var(--dim)" }}>GLOBAL CANCER FATALITIES</span>
              <strong style={{ display: "block", fontSize: "20px", color: "var(--paradox-rose)", fontFamily: "monospace", margin: "6px 0" }}>
                {current.deaths} Million
              </strong>
              <span className="mono" style={{ fontSize: "9.5px", color: "var(--paradox-rose)" }}>
                {Number(deathsDelta) >= 0 ? `▲ +${deathsDelta}%` : `▼ ${deathsDelta}%`} vs 1990
              </span>
            </div>

            {/* Metric 2: Elderly Population (≥65) */}
            <div style={{ background: "var(--surface-secondary)", border: "1px solid var(--line)", padding: "18px 20px", borderRadius: "4px" }}>
              <span className="mono" style={{ fontSize: "8.5px", color: "var(--dim)" }}>SENIOR POPULATION (≥65)</span>
              <strong style={{ display: "block", fontSize: "20px", color: "var(--paradox-amber)", fontFamily: "monospace", margin: "6px 0" }}>
                {current.elderlyPop} Million
              </strong>
              <span className="mono" style={{ fontSize: "9.5px", color: "var(--paradox-amber)" }}>
                {Number(elderlyDelta) >= 0 ? `▲ +${elderlyDelta}%` : `▼ ${elderlyDelta}%`} vs 1990
              </span>
            </div>

            {/* Metric 3: Age-Standardized Death Rate */}
            <div style={{ background: "var(--paradox-emerald-bg)", border: "1px solid var(--paradox-emerald-border)", padding: "18px 20px", borderRadius: "4px" }}>
              <span className="mono" style={{ fontSize: "8.5px", color: "var(--paradox-emerald)" }}>AGE-STANDARDIZED RATE (ASDR)</span>
              <strong style={{ display: "block", fontSize: "20px", color: "var(--paradox-emerald)", fontFamily: "monospace", margin: "6px 0" }}>
                {current.asdr} / 100k
              </strong>
              <span className="mono" style={{ fontSize: "9.5px", color: "var(--paradox-emerald)", fontWeight: "bold" }}>
                {Number(asdrDelta) <= 0 ? `▼ ${asdrDelta}%` : `▲ +${asdrDelta}%`} vs 1990 (Risk Dropping)
              </span>
            </div>
          </div>

          {/* Interactive Dual-Trajectory SVG Chart */}
          <div style={{ background: "var(--surface-secondary)", border: "1px solid var(--line)", borderRadius: "4px", padding: "20px 22px", marginBottom: "20px", position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "12px" }}>
              <div style={{ display: "flex", gap: "14px", alignItems: "center", flexWrap: "wrap" }}>
                <span style={{ fontSize: "9.5px", fontFamily: "monospace", color: "var(--paradox-emerald)", display: "flex", alignItems: "center", gap: "5px" }}>
                  <span style={{ width: "8px", height: "8px", background: "var(--paradox-emerald)", borderRadius: "50%", display: "inline-block" }} />
                  Biological Risk ASDR (-15.2%)
                </span>
                <span style={{ fontSize: "9.5px", fontFamily: "monospace", color: "var(--paradox-rose)", display: "flex", alignItems: "center", gap: "5px" }}>
                  <span style={{ width: "8px", height: "8px", background: "var(--paradox-rose)", borderRadius: "50%", display: "inline-block" }} />
                  Absolute Deaths (+75.3%)
                </span>
              </div>
              <span className="mono" style={{ fontSize: "9px", color: "var(--dim)" }}>
                HOVER OR CLICK NODES TO INSPECT
              </span>
            </div>

            <svg viewBox={`0 0 ${chartW} ${chartH}`} style={{ width: "100%", height: "auto", display: "block", overflow: "visible" }} role="img" aria-label="Dual-axis longitudinal chart comparing falling cancer ASDR and rising total deaths from 1990 to 2019">
              {/* Gridlines & Dual Y-Axis Labels */}
              {[padTop, padTop + plotH / 2, chartH - padBottom].map((gy, idx) => (
                <g key={gy}>
                  <line x1={padLeft} y1={gy} x2={chartW - padRight} y2={gy} stroke="var(--line)" strokeDasharray="2 2" strokeWidth="0.8" />
                  <text x={padLeft - 8} y={gy + 3} fill="var(--paradox-emerald)" fontSize="9" textAnchor="end" fontFamily="monospace">
                    {asdrTicks[idx]}
                  </text>
                  <text x={chartW - padRight + 8} y={gy + 3} fill="var(--paradox-rose)" fontSize="9" textAnchor="start" fontFamily="monospace">
                    {deathTicks[idx]}
                  </text>
                </g>
              ))}

              <text x={padLeft - 8} y={14} fill="var(--dim)" fontSize="8" textAnchor="end" fontFamily="monospace">
                ASDR /100k
              </text>
              <text x={chartW - padRight + 8} y={14} fill="var(--dim)" fontSize="8" textAnchor="start" fontFamily="monospace">
                DEATHS
              </text>

              {/* ASDR Falling Line (Green) */}
              <path d={asdrPath} fill="none" stroke="var(--paradox-emerald)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

              {/* Deaths Rising Line (Red) */}
              <path d={deathsPath} fill="none" stroke="var(--paradox-rose)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

              {/* Active Tracking Crosshair */}
              <line x1={activePt.x} y1={padTop} x2={activePt.x} y2={chartH - padBottom} stroke="var(--accent)" strokeDasharray="3 3" strokeWidth="1" />

              {/* Clamped Active Data Callout Badge */}
              <g>
                <rect
                  x={calloutX - calloutHalfW}
                  y={4}
                  width={calloutHalfW * 2}
                  height={20}
                  rx="3"
                  fill="var(--panel)"
                  stroke="var(--accent)"
                  strokeWidth="1"
                />
                <text
                  x={calloutX}
                  y={17}
                  fill="var(--ink-heading)"
                  fontSize="9"
                  fontWeight="700"
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  {current.year} · ASDR {current.asdr} · {current.deaths}M
                </text>
              </g>

              {/* Interactive Nodes (Hover + Click + Keyboard Accessible) */}
              {chartPoints.map((pt) => {
                const isActive = pt.year === selectedYear;
                return (
                  <g
                    key={pt.year}
                    onClick={() => setSelectedYear(pt.year)}
                    onMouseEnter={() => setSelectedYear(pt.year)}
                    onFocus={() => setSelectedYear(pt.year)}
                    tabIndex={0}
                    role="button"
                    aria-label={`Inspect year ${pt.year}: ASDR ${pt.asdr} per 100k, ${pt.deaths}M deaths`}
                    style={{ cursor: "pointer", outline: "none" }}
                  >
                    {/* Wide invisible hover hit strip for smooth column scrubbing */}
                    <rect x={pt.x - 28} y={padTop} width={56} height={plotH} fill="transparent" />
                    {/* ASDR Dot */}
                    <circle cx={pt.x} cy={pt.asdrY} r={isActive ? 6 : 3.5} fill="var(--paradox-emerald)" stroke={isActive ? "#fff" : "none"} strokeWidth="1.5" />
                    {/* Deaths Dot */}
                    <circle cx={pt.x} cy={pt.deathsY} r={isActive ? 6 : 3.5} fill="var(--paradox-rose)" stroke={isActive ? "#fff" : "none"} strokeWidth="1.5" />

                    {/* X-Axis Year Labels */}
                    <text x={pt.x} y={chartH - 6} fill={isActive ? "var(--accent)" : "var(--dim)"} fontSize="9.5" textAnchor="middle" fontFamily="monospace" fontWeight={isActive ? "bold" : "normal"}>
                      {pt.year}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Key Analytical Takeaway */}
          <div style={{ padding: "16px 20px", background: "var(--surface-secondary)", border: "1px solid var(--line)", borderRadius: "4px" }}>
            <p className="mono" style={{ margin: 0, fontSize: "11px", color: "var(--muted)", lineHeight: 1.68 }}>
              <strong>The Simpson's Paradox Diagnosis</strong>: While total cancer deaths climbed from <strong>5.52M to 9.67M</strong> due to global life expectancy gains doubling the senior population (328M → 703M), individual age-standardized mortality risk declined by <strong>-15.22%</strong> (147.9 → 125.4 per 100k).
            </p>
          </div>
        </>
      ) : activeView === "clusters" ? (
        /* Cross-National Disparity Breakdown View */
        <div style={{ display: "grid", gap: "10px" }}>
          <div className="opinion-paradox-cluster-header">
            <span className="mono" style={{ fontSize: "9.5px", color: "var(--dim)" }}>
              COUNTRY / REGIONAL CLUSTER
            </span>
            <span className="mono" style={{ fontSize: "9.5px", color: "var(--dim)" }}>
              ASDR (/100k) &amp; CLINICAL ETIOLOGY
            </span>
          </div>

          {regionalClusters.map((cluster) => (
            <div key={cluster.region} className="opinion-paradox-cluster-row">
              <div className="opinion-paradox-cluster-meta">
                <span style={{ color: "var(--ink)", display: "block", fontWeight: "bold" }}>{cluster.region}</span>
                <span style={{ fontSize: "9px", color: "var(--dim)" }}>{cluster.driver}</span>
              </div>

              <div className="opinion-paradox-cluster-bar">
                <div
                  style={{
                    height: "100%",
                    width: `${cluster.pct}%`,
                    background: cluster.color,
                    borderRadius: "2px",
                  }}
                />
              </div>

              <strong className="opinion-paradox-cluster-val" style={{ color: cluster.color }}>
                {cluster.asdr} / 100k
              </strong>
            </div>
          ))}

          <div style={{ marginTop: "14px", padding: "14px 18px", background: "var(--paradox-rose-bg)", border: "1px solid var(--paradox-rose-border)", borderRadius: "4px" }}>
            <span className="mono" style={{ fontSize: "10.5px", color: "var(--paradox-rose)", lineHeight: 1.65, display: "block" }}>
              Hungary (208.5/100k) records 2.1× the mortality rate of East Asia (98.6/100k), while the Eastern European mean (182.4/100k) is 1.85× higher—reflecting tobacco exposure and screening gaps rather than genetic divergence.
            </span>
          </div>
        </div>
      ) : (
        /* PubMed Evidence: GBD 2017 & CONCORD-3 2018 Decomposition */
        <div style={{ display: "grid", gap: "20px" }}>
          {/* Panel A: GBD Decomposition */}
          <div style={{ background: "var(--surface-secondary)", border: "1px solid var(--line)", borderRadius: "4px", padding: "20px 22px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: "8px", marginBottom: "14px" }}>
              <div>
                <span className="mono" style={{ fontSize: "9px", color: "var(--accent)", letterSpacing: "0.06em" }}>
                  GBD CANCER COLLABORATION (JAMA ONCOL 2017 · PMID: 27918777)
                </span>
                <h5 style={{ margin: "2px 0 0", fontSize: "14px", color: "var(--ink-heading)" }}>
                  Decomposing +33% Global Cancer Incidence Growth (2005–2015)
                </h5>
              </div>
              <span className="mono" style={{ fontSize: "10px", color: "var(--paradox-emerald)", fontWeight: 700 }}>
                140 / 195 countries saw falling ASDR
              </span>
            </div>

            {/* Stacked Decomposition Bar */}
            <div style={{ display: "flex", height: "16px", borderRadius: "3px", overflow: "hidden", border: "1px solid var(--line)", marginBottom: "10px" }}>
              {gbdDrivers.map((d) => (
                <div
                  key={d.label}
                  style={{ width: `${d.sharePct}%`, background: d.color }}
                  title={`${d.label}: ${d.absPct} (${d.sharePct}% of total growth)`}
                />
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: "10px" }}>
              {gbdDrivers.map((d) => (
                <div key={d.label} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "11px" }}>
                  <span style={{ width: "9px", height: "9px", borderRadius: "2px", background: d.color, flexShrink: 0 }} />
                  <div>
                    <strong className="mono" style={{ color: "var(--ink-heading)", fontSize: "11px" }}>{d.absPct}</strong>{" "}
                    <span style={{ color: "var(--muted)", fontSize: "11px" }}>{d.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Panel B: CONCORD-3 Survival Disparities */}
          <div style={{ background: "var(--surface-secondary)", border: "1px solid var(--line)", borderRadius: "4px", padding: "20px 22px" }}>
            <div style={{ marginBottom: "14px" }}>
              <span className="mono" style={{ fontSize: "9px", color: "var(--accent)", letterSpacing: "0.06em" }}>
                CONCORD-3 GLOBAL SURVEILLANCE (THE LANCET 2018 · PMID: 29395269)
              </span>
              <h5 style={{ margin: "2px 0 0", fontSize: "14px", color: "var(--ink-heading)" }}>
                Cross-National 5-Year Net Survival Disparities (37.5M Patients, 71 Countries)
              </h5>
            </div>

            <div style={{ display: "grid", gap: "16px" }}>
              {concordGaps.map((row) => (
                <div key={row.cancer} style={{ display: "grid", gap: "7px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "6px", fontSize: "11.5px" }}>
                    <strong style={{ color: "var(--ink-heading)" }}>{row.cancer}</strong>
                    <span className="mono" style={{ fontSize: "10px", color: "var(--muted)" }}>
                      <span style={{ color: "var(--paradox-rose)" }}>{row.lowLabel} ({row.lowVal}%)</span> →{" "}
                      <span style={{ color: "var(--paradox-emerald)" }}>{row.highLabel} ({row.highVal}%)</span>
                    </span>
                  </div>
                  <div style={{ position: "relative", height: "10px", background: "var(--panel)", border: "1px solid var(--line)", borderRadius: "2px", overflow: "hidden" }}>
                    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${row.highVal}%`, background: "var(--paradox-emerald-bg)", borderRight: "2px solid var(--paradox-emerald)" }} />
                    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${row.lowVal}%`, background: "var(--paradox-rose)", opacity: 0.78 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default OpinionParadoxInteractive;
