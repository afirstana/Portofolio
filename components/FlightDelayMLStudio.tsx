"use client";

import React, { useState, useMemo } from "react";
import {
  CarrierCode,
  HubCode,
  CongestionLevel,
  CARRIER_NAMES,
  HUB_NAMES,
  predictFlightDelay,
  calculateThresholdEconomics,
  getMetadata,
} from "../lib/flight-delay-ml";

export default function FlightDelayMLStudio() {
  const meta = useMemo(() => getMetadata(), []);

  // Studio Mode State: "simulator" | "economics"
  const [activeTab, setActiveTab] = useState<"simulator" | "economics">("simulator");

  // --- Tab 1: Simulator State ---
  const [carrier, setCarrier] = useState<CarrierCode>("AA");
  const [origin, setOrigin] = useState<HubCode>("ORD");
  const [dest, setDest] = useState<HubCode>("DFW");
  const [depHour, setDepHour] = useState<number>(18);
  const [isWeekend, setIsWeekend] = useState<boolean>(false);
  const [congestionLevel, setCongestionLevel] = useState<CongestionLevel>("severe");

  // --- Tab 2: Economics State ---
  const [threshold, setThreshold] = useState<number>(0.2);
  const [costFN, setCostFN] = useState<number>(4200);
  const [costFP, setCostFP] = useState<number>(800);

  const effectiveDest = dest === origin ? (origin === "ORD" ? "LAX" : "ORD") : dest;

  const handleOriginChange = (nextOrigin: HubCode) => {
    setOrigin(nextOrigin);
    if (nextOrigin === dest) {
      setDest(nextOrigin === "ORD" ? "LAX" : "ORD");
    }
  };

  // Predictions
  const prediction = useMemo(() => {
    return predictFlightDelay({
      carrier,
      origin,
      dest: effectiveDest,
      depHour,
      isWeekend,
      congestionLevel,
    });
  }, [carrier, origin, effectiveDest, depHour, isWeekend, congestionLevel]);

  // Economics
  const economics = useMemo(() => {
    return calculateThresholdEconomics({
      threshold,
      costFalseNegative: costFN,
      costFalsePositive: costFP,
    });
  }, [threshold, costFN, costFP]);

  const activePreset =
    costFN === 5500 && costFP === 700
      ? "legacy"
      : costFN === 2400 && costFP === 1500
      ? "lcc"
      : costFN === 4200 && costFP === 800
      ? "balanced"
      : "custom";

  // Quick Presets for Economics
  const applyPreset = (type: "legacy" | "lcc" | "balanced") => {
    if (type === "legacy") {
      setCostFN(5500);
      setCostFP(700);
    } else if (type === "lcc") {
      setCostFN(2400);
      setCostFP(1500);
    } else {
      setCostFN(4200);
      setCostFP(800);
    }
  };

  const severityRows: Array<{
    key: "onTime" | "minor" | "moderate" | "severe";
    label: string;
    matchTitle: string;
    prob: number;
  }> = [
    {
      key: "onTime",
      label: "On-Time (<15m)",
      matchTitle: "On-Time (<15m)",
      prob: prediction.severityProbabilities.onTime,
    },
    {
      key: "minor",
      label: "Minor (15–30m)",
      matchTitle: "Minor Delay (15-30m)",
      prob: prediction.severityProbabilities.minor,
    },
    {
      key: "moderate",
      label: "Moderate (31–60m)",
      matchTitle: "Moderate Delay (31-60m)",
      prob: prediction.severityProbabilities.moderate,
    },
    {
      key: "severe",
      label: "Severe (>60m)",
      matchTitle: "Severe Delay (>60m)",
      prob: prediction.severityProbabilities.severe,
    },
  ];

  // Cost curve y-axis bounds (use min/max across all threshold points so curve shape is clear)
  const curveStats = useMemo(() => {
    const costs = economics.curve.map((p) => p.totalCost);
    const minCost = Math.min(...costs);
    const maxCost = Math.max(economics.baselineNaiveCost, ...costs);
    const span = Math.max(1, maxCost - minCost);
    return { minCost, maxCost, span };
  }, [economics]);

  return (
    <div
      data-studio="flight-delay-ml"
      className="fdml-studio"
      style={{ fontFamily: "inherit" }}
    >
      {/* Clean Single-Row Studio Top Bar */}
      <div className="fdml-topbar">
        <div className="fdml-topbar-meta">
          <span className="fdml-status-dot" aria-hidden="true" />
          <span className="mono fdml-topbar-text">
            2024 BTS TranStats · 168k Split (58k Validation) · Zero-Leakage Mode
          </span>
        </div>

        <div className="fdml-tabs" role="tablist" aria-label="Simulation Modes">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "simulator"}
            onClick={() => setActiveTab("simulator")}
            className={`mono fdml-tab-btn ${activeTab === "simulator" ? "is-active" : ""}`}
          >
            01. Live Dispatch Simulator
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "economics"}
            onClick={() => setActiveTab("economics")}
            className={`mono fdml-tab-btn ${activeTab === "economics" ? "is-active" : ""}`}
          >
            02. Threshold Economics &amp; ROI
          </button>
        </div>
      </div>

      {/* TAB 1: LIVE DISPATCH SIMULATOR */}
      {activeTab === "simulator" && (
        <div className="fdml-tab-panel">
          <div className="fdml-grid-2">
            {/* Left Card: Flight Parameters */}
            <div className="fdml-card fdml-inputs-card">
              <div className="fdml-card-head">
                <span className="mono fdml-card-title">Flight Parameters</span>
                <span className="mono fdml-card-eyebrow">PRE-FLIGHT INPUTS</span>
              </div>

              <div className="fdml-form-stack">
                <div className="fdml-field">
                  <label htmlFor="fdml-carrier" className="mono fdml-label">
                    Operating Carrier
                  </label>
                  <select
                    id="fdml-carrier"
                    value={carrier}
                    onChange={(e) => setCarrier(e.target.value as CarrierCode)}
                    className="fdml-select"
                  >
                    {meta.top_carriers.map((c) => (
                      <option key={c} value={c}>
                        {c} — {CARRIER_NAMES[c as CarrierCode]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="fdml-field-pair">
                  <div className="fdml-field">
                    <label htmlFor="fdml-origin" className="mono fdml-label">
                      Origin Hub
                    </label>
                    <select
                      id="fdml-origin"
                      value={origin}
                      onChange={(e) => handleOriginChange(e.target.value as HubCode)}
                      className="fdml-select"
                    >
                      {meta.top_hubs.map((h) => (
                        <option key={h} value={h}>
                          {h} — {HUB_NAMES[h as HubCode]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="fdml-field">
                    <label htmlFor="fdml-dest" className="mono fdml-label">
                      Destination Hub
                    </label>
                    <select
                      id="fdml-dest"
                      value={effectiveDest}
                      onChange={(e) => setDest(e.target.value as HubCode)}
                      className="fdml-select"
                    >
                      {meta.top_hubs.map((h) => (
                        <option key={h} value={h} disabled={h === origin}>
                          {h} — {HUB_NAMES[h as HubCode]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="fdml-field">
                  <div className="fdml-field-row">
                    <label htmlFor="fdml-dep-hour" className="mono fdml-label">
                      Scheduled Departure Slot
                    </label>
                    <span className="mono fdml-value-badge" style={{ textTransform: "none" }}>
                      {depHour.toString().padStart(2, "0")}:00
                      {depHour >= 15 && depHour <= 19
                        ? " · Evening Peak"
                        : depHour >= 6 && depHour <= 9
                        ? " · Morning Wave"
                        : ""}
                    </span>
                  </div>
                  <input
                    id="fdml-dep-hour"
                    type="range"
                    min="0"
                    max="23"
                    step="1"
                    value={depHour}
                    onChange={(e) => setDepHour(parseInt(e.target.value, 10))}
                    className="fdml-range"
                  />
                  <div className="mono fdml-range-ticks">
                    <span>00:00</span>
                    <span>06:00</span>
                    <span>12:00</span>
                    <span>18:00</span>
                    <span>23:00</span>
                  </div>
                </div>

                <div className="fdml-field">
                  <span className="mono fdml-label">Origin Surface &amp; Radar Congestion</span>
                  <div className="fdml-seg-group" role="group" aria-label="Origin Congestion Level">
                    {(["nominal", "elevated", "severe"] as CongestionLevel[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setCongestionLevel(lvl)}
                        aria-pressed={congestionLevel === lvl}
                        className={`mono fdml-seg-btn ${
                          congestionLevel === lvl
                            ? lvl === "severe"
                              ? "is-active is-severe"
                              : "is-active"
                            : ""
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="fdml-toggle-row">
                  <span className="mono fdml-label">Weekend Schedule Profile</span>
                  <button
                    type="button"
                    onClick={() => setIsWeekend(!isWeekend)}
                    aria-pressed={isWeekend}
                    className={`mono fdml-toggle-btn ${isWeekend ? "is-active" : ""}`}
                  >
                    {isWeekend ? "Weekend Active" : "Weekday Profile"}
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Unified Forecast + SHAP Attribution */}
            <div className="fdml-stack">
              {/* Unified Forecast & Severity Card */}
              <div className="fdml-card">
                <div className="fdml-card-head">
                  <span className="mono fdml-card-title">Delay Risk &amp; Severity Forecast</span>
                  <span
                    className={`mono fdml-risk-pill tier-${prediction.riskTier.toLowerCase()}`}
                  >
                    {prediction.riskTier} RISK
                  </span>
                </div>

                <div className="fdml-forecast-hero">
                  <div className="fdml-forecast-metric">
                    <strong className="mono fdml-forecast-pct">
                      {prediction.probabilityPct}%
                    </strong>
                    <span className="fdml-forecast-context">
                      Predicted P(Delay ≥ 15m) · vs 24.4% baseline
                    </span>
                  </div>
                  <div className="fdml-progress-track" aria-hidden="true">
                    <div
                      className={`fdml-progress-fill ${
                        prediction.probability >= 0.5 ? "is-high" : "is-low"
                      }`}
                      style={{ width: `${prediction.probabilityPct}%` }}
                    />
                  </div>
                </div>

                <div className="fdml-severity-block">
                  <div className="fdml-severity-head">
                    <span className="mono fdml-card-eyebrow">STAGE 2 SEVERITY DISTRIBUTION</span>
                    <span className="mono fdml-severity-callout">
                      Most Likely: <strong>{prediction.predictedSeverity}</strong>
                    </span>
                  </div>
                  <div className="fdml-severity-grid">
                    {severityRows.map((row) => {
                      const isPredicted = prediction.predictedSeverity === row.matchTitle;
                      return (
                        <div
                          key={row.key}
                          className={`fdml-severity-cell ${isPredicted ? "is-active" : ""}`}
                        >
                          <span className="fdml-sev-name">{row.label}</span>
                          <strong className="mono fdml-sev-pct">
                            {(row.prob * 100).toFixed(1)}%
                          </strong>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Local SHAP Waterfall Card */}
              <div className="fdml-card fdml-shap-card">
                <div className="fdml-card-head">
                  <span className="mono fdml-card-title">Factor Attribution (SHAP)</span>
                  <span className="mono fdml-card-eyebrow">BASELINE 24.4%</span>
                </div>

                <div className="fdml-shap-list">
                  {prediction.shapWaterfall.map((factor, idx) => (
                    <div key={idx} className="fdml-shap-row">
                      <div className="fdml-shap-top">
                        <span className="fdml-shap-name">{factor.name}</span>
                        <span
                          className={`mono fdml-shap-impact ${
                            factor.direction === "increase" ? "is-increase" : "is-decrease"
                          }`}
                        >
                          {factor.impactPct > 0 ? `+${factor.impactPct}%` : `${factor.impactPct}%`}
                        </span>
                      </div>
                      <div className="fdml-shap-track" aria-hidden="true">
                        <div
                          className={`fdml-shap-bar ${
                            factor.direction === "increase" ? "is-increase" : "is-decrease"
                          }`}
                          style={{ width: `${Math.min(100, Math.abs(factor.impactPct) * 3.2)}%` }}
                        />
                      </div>
                      <p className="fdml-shap-desc">{factor.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Actionable AOC Dispatch Advisory Banner */}
          <div className="fdml-advisory">
            <div className="fdml-advisory-head">
              <div className="fdml-advisory-title-wrap">
                <span className="fdml-advisory-dot" aria-hidden="true" />
                <span className="mono fdml-advisory-title">
                  AOC Dispatch Advisory &amp; Mitigation Directive
                </span>
              </div>
              {prediction.dispatchMitigation.expectedSavingsMinutes > 0 && (
                <span className="mono fdml-buffer-pill">
                  ~{prediction.dispatchMitigation.expectedSavingsMinutes}m recovered buffer
                </span>
              )}
            </div>
            <div className="fdml-advisory-body">
              <p className="fdml-advisory-action">{prediction.dispatchMitigation.action}</p>
              <span className="fdml-advisory-impact">
                {prediction.dispatchMitigation.impactText}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: THRESHOLD ECONOMICS & FLEET ROI */}
      {activeTab === "economics" && (
        <div className="fdml-tab-panel">
          {/* Airline Business Model Presets (Single Clean Row) */}
          <div className="fdml-presets-bar">
            <span className="mono fdml-card-eyebrow">AIRLINE COST PRESETS</span>
            <div className="fdml-presets-actions">
              <button
                type="button"
                onClick={() => applyPreset("legacy")}
                aria-pressed={activePreset === "legacy"}
                className={`mono fdml-preset-btn ${activePreset === "legacy" ? "is-active" : ""}`}
              >
                Legacy Hub-and-Spoke ($5,500 / $700)
              </button>
              <button
                type="button"
                onClick={() => applyPreset("lcc")}
                aria-pressed={activePreset === "lcc"}
                className={`mono fdml-preset-btn ${activePreset === "lcc" ? "is-active" : ""}`}
              >
                Low-Cost Carrier ($2,400 / $1,500)
              </button>
              <button
                type="button"
                onClick={() => applyPreset("balanced")}
                aria-pressed={activePreset === "balanced"}
                className={`mono fdml-preset-btn ${activePreset === "balanced" ? "is-active" : ""}`}
              >
                Industry Benchmark ($4,200 / $800)
              </button>
            </div>
          </div>

          {/* 3 Financial KPI Cards */}
          <div className="fdml-econ-kpis">
            <div className="fdml-econ-kpi">
              <span className="mono fdml-kpi-label">CURRENT FLEET COST</span>
              <strong className="mono fdml-econ-kpi-val">
                ${(economics.currentPoint.totalCost / 1_000_000).toFixed(2)}M
              </strong>
              <span className="fdml-kpi-sub">Across 57,953 validation flights</span>
            </div>

            <div className="fdml-econ-kpi is-success">
              <span className="mono fdml-kpi-label is-success">NET SAVINGS VS NAIVE</span>
              <strong className="mono fdml-econ-kpi-val is-success">
                +${(economics.currentPoint.savingsVsNaive / 1_000_000).toFixed(2)}M
              </strong>
              <span className="fdml-kpi-sub">vs zero-intervention baseline</span>
            </div>

            <div className="fdml-econ-kpi">
              <span className="mono fdml-kpi-label">MAX POSSIBLE SAVINGS</span>
              <strong className="mono fdml-econ-kpi-val">
                +${(economics.optimalSavings / 1_000_000).toFixed(2)}M
              </strong>
              <span className="mono fdml-kpi-sub" style={{ textTransform: "none" }}>
                Achieved at τ* = {economics.optimalThreshold.toFixed(2)}
              </span>
            </div>
          </div>

          {/* 2-Column Economics Workspace */}
          <div className="fdml-grid-2">
            {/* Left Card: Economic Parameters */}
            <div className="fdml-card fdml-inputs-card">
              <div className="fdml-card-head">
                <span className="mono fdml-card-title">Economic Parameters</span>
                <span className="mono fdml-card-eyebrow">57,953 TEST FLIGHTS</span>
              </div>

              <div className="fdml-form-stack">
                <div className="fdml-field">
                  <div className="fdml-field-row">
                    <label htmlFor="fdml-threshold-slider" className="mono fdml-label">
                      Decision Threshold (τ)
                    </label>
                    <strong className="mono fdml-value-badge is-accent" style={{ textTransform: "none" }}>
                      τ = {threshold.toFixed(2)}
                    </strong>
                  </div>
                  <input
                    id="fdml-threshold-slider"
                    type="range"
                    min="0.10"
                    max="0.90"
                    step="0.05"
                    value={threshold}
                    onChange={(e) => setThreshold(parseFloat(e.target.value))}
                    className="fdml-range"
                  />
                  <div className="mono fdml-range-ticks">
                    <span>0.10 Aggressive</span>
                    <span>0.50 Default</span>
                    <span>0.90 Conservative</span>
                  </div>
                </div>

                <div className="fdml-field">
                  <div className="fdml-field-row">
                    <label htmlFor="fdml-fn-slider" className="mono fdml-label">
                      Unmitigated Delay Cost (FN)
                    </label>
                    <span className="mono fdml-value-badge" style={{ textTransform: "none" }}>
                      ${costFN.toLocaleString()} / flight
                    </span>
                  </div>
                  <input
                    id="fdml-fn-slider"
                    type="range"
                    min="1000"
                    max="8000"
                    step="200"
                    value={costFN}
                    onChange={(e) => setCostFN(parseInt(e.target.value, 10))}
                    className="fdml-range"
                  />
                  <p className="fdml-field-hint">
                    Passenger misconnections, vouchers, and crew timeout penalties.
                  </p>
                </div>

                <div className="fdml-field">
                  <div className="fdml-field-row">
                    <label htmlFor="fdml-fp-slider" className="mono fdml-label">
                      Over-Buffering Alert Cost (FP)
                    </label>
                    <span className="mono fdml-value-badge" style={{ textTransform: "none" }}>
                      ${costFP.toLocaleString()} / flight
                    </span>
                  </div>
                  <input
                    id="fdml-fp-slider"
                    type="range"
                    min="200"
                    max="2500"
                    step="100"
                    value={costFP}
                    onChange={(e) => setCostFP(parseInt(e.target.value, 10))}
                    className="fdml-range"
                  />
                  <p className="fdml-field-hint">
                    Preemptive gate buffer holds and minor recovery fuel burn.
                  </p>
                </div>

                <div className="fdml-equilibrium">
                  <span className="mono fdml-eq-title">Cost-Minimizing Equilibrium</span>
                  <p className="fdml-eq-copy">
                    At cost ratio <strong>1 FN = {(costFN / costFP).toFixed(1)} FP</strong>, minimum fleet expense occurs at{" "}
                    <strong className="mono fdml-eq-highlight">
                      τ* = {economics.optimalThreshold.toFixed(2)}
                    </strong>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={() => setThreshold(economics.optimalThreshold)}
                    className="mono fdml-snap-btn"
                    style={{ textTransform: "none" }}
                  >
                    Snap to Optimal Threshold (τ = {economics.optimalThreshold.toFixed(2)})
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Matrix & Fixed Cost Curve */}
            <div className="fdml-stack">
              {/* 2x2 Validation Fleet Matrix */}
              <div className="fdml-card">
                <div className="fdml-card-head">
                  <span className="mono fdml-card-title">Validation Fleet Matrix</span>
                  <span className="mono fdml-card-eyebrow" style={{ textTransform: "none" }}>τ = {threshold.toFixed(2)}</span>
                </div>

                <div className="fdml-matrix-grid">
                  <div className="fdml-matrix-cell tone-success">
                    <div className="fdml-matrix-top">
                      <span className="mono fdml-matrix-label">True Positives (TP)</span>
                      <strong className="mono fdml-matrix-val">
                        {economics.currentPoint.tp.toLocaleString()}
                      </strong>
                    </div>
                    <p className="fdml-matrix-desc">Flagged delays proactively mitigated</p>
                  </div>

                  <div className="fdml-matrix-cell tone-warning">
                    <div className="fdml-matrix-top">
                      <span className="mono fdml-matrix-label">False Positives (FP)</span>
                      <strong className="mono fdml-matrix-val">
                        {economics.currentPoint.fp.toLocaleString()}
                      </strong>
                    </div>
                    <p className="fdml-matrix-desc">Unnecessary buffer alerts (${costFP}/flight)</p>
                  </div>

                  <div className="fdml-matrix-cell">
                    <div className="fdml-matrix-top">
                      <span className="mono fdml-matrix-label">True Negatives (TN)</span>
                      <strong className="mono fdml-matrix-val">
                        {economics.currentPoint.tn.toLocaleString()}
                      </strong>
                    </div>
                    <p className="fdml-matrix-desc">On-time flights dispatched normally</p>
                  </div>

                  <div className="fdml-matrix-cell tone-danger">
                    <div className="fdml-matrix-top">
                      <span className="mono fdml-matrix-label">False Negatives (FN)</span>
                      <strong className="mono fdml-matrix-val">
                        {economics.currentPoint.fn.toLocaleString()}
                      </strong>
                    </div>
                    <p className="fdml-matrix-desc">Unmitigated delays (${costFN}/flight)</p>
                  </div>
                </div>

                <div className="mono fdml-matrix-footer">
                  <span>
                    Precision:{" "}
                    <strong>{(economics.currentPoint.precision * 100).toFixed(1)}%</strong>
                  </span>
                  <span>
                    Recall:{" "}
                    <strong>{(economics.currentPoint.recall * 100).toFixed(1)}%</strong>
                  </span>
                  <span>
                    F1-Score: <strong>{economics.currentPoint.f1.toFixed(3)}</strong>
                  </span>
                </div>
              </div>

              {/* FIXED Interactive Cost Minimization Curve */}
              <div className="fdml-card">
                <div className="fdml-card-head">
                  <span className="mono fdml-card-title">Cost Minimization Curve</span>
                  <span className="mono fdml-card-eyebrow">CLICK BAR TO SET τ</span>
                </div>

                <div className="fdml-curve-plot" role="group" aria-label="Fleet Cost Across Decision Thresholds">
                  {economics.curve.map((pt, idx) => {
                    const isSelected = Math.abs(pt.threshold - threshold) < 0.026;
                    const isOptimal =
                      Math.abs(pt.threshold - economics.optimalThreshold) < 0.026;
                    const heightPct =
                      18 + ((pt.totalCost - curveStats.minCost) / curveStats.span) * 82;
                    const showTick = idx % 2 === 0 || isSelected || isOptimal;
                    const costM = (pt.totalCost / 1_000_000).toFixed(1);

                    return (
                      <button
                        key={pt.threshold}
                        type="button"
                        onClick={() => setThreshold(pt.threshold)}
                        aria-label={`Set threshold ${pt.threshold.toFixed(2)}, fleet cost $${costM}M`}
                        title={`τ = ${pt.threshold.toFixed(2)} · Fleet Cost $${costM}M`}
                        className={`fdml-curve-col ${isOptimal ? "is-optimal" : ""} ${
                          isSelected ? "is-selected" : ""
                        }`}
                      >
                        <span className="fdml-curve-bar-wrap">
                          <span
                            className="fdml-curve-bar"
                            style={{ height: `${heightPct.toFixed(1)}%` }}
                          />
                        </span>
                        <span className={`mono fdml-curve-tick ${showTick ? "is-visible" : ""}`}>
                          {idx % 2 === 0 ? pt.threshold.toFixed(1) : pt.threshold.toFixed(2)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mono fdml-curve-legend" style={{ textTransform: "none" }}>
                  <span className="fdml-legend-item">
                    <span className="fdml-legend-swatch is-optimal" aria-hidden="true" />
                    Optimal τ* = {economics.optimalThreshold.toFixed(2)}
                  </span>
                  <span className="fdml-legend-item">
                    <span className="fdml-legend-swatch is-selected" aria-hidden="true" />
                    Selected τ = {threshold.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
