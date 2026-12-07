"use client";

import React, { useState, useMemo } from "react";
import {
  evaluateCreditApplication,
  CreditApplicationInput,
  calculateDepreciatedCCR,
} from "@/lib/credit-risk";

interface PresetApplicant {
  name: string;
  label: string;
  sectorName: string;
  data: CreditApplicationInput;
}

const PRESET_APPLICANTS: PresetApplicant[] = [
  {
    name: "PT Nusantara Mining Logistik",
    label: "PT Nusantara Mining Logistik (Prime Mining Contractor)",
    sectorName: "Mining",
    data: {
      companyName: "PT Nusantara Mining Logistik",
      sector: "mining",
      equipmentType: "excavator_20t",
      unitCount: 4,
      unitPriceIdr: 1500000000,
      downPaymentPct: 20,
      tenorMonths: 36,
      interestRateAnnualPct: 10.75,
      monthlyOperatingRevenueIdr: 1450000000,
      monthlyOperatingExpenseIdr: 1130000000,
      existingMonthlyDebtServiceIdr: 95000000,
      totalAssetsIdr: 32700000000,
      totalLiabilitiesIdr: 18200000000,
      pastDelinquencyCodesCount: 0,
      hasSevereDelinquency: false,
      hbaCommodityShockPct: 0,
    },
  },
  {
    name: "PT Sawit Sejahtera Bersama",
    label: "PT Sawit Sejahtera Bersama (Mid-Tier Agro Contractor)",
    sectorName: "Plantation",
    data: {
      companyName: "PT Sawit Sejahtera Bersama",
      sector: "plantation",
      equipmentType: "wheel_loader",
      unitCount: 3,
      unitPriceIdr: 950000000,
      downPaymentPct: 25,
      tenorMonths: 36,
      interestRateAnnualPct: 11.25,
      monthlyOperatingRevenueIdr: 850000000,
      monthlyOperatingExpenseIdr: 660000000,
      existingMonthlyDebtServiceIdr: 65000000,
      totalAssetsIdr: 14500000000,
      totalLiabilitiesIdr: 8900000000,
      pastDelinquencyCodesCount: 1,
      hasSevereDelinquency: false,
      hbaCommodityShockPct: -10,
    },
  },
  {
    name: "CV Bangun Megah Konstruksi",
    label: "CV Bangun Megah Konstruksi (Moderate Civil Contractor)",
    sectorName: "Construction",
    data: {
      companyName: "CV Bangun Megah Konstruksi",
      sector: "construction",
      equipmentType: "dump_truck",
      unitCount: 5,
      unitPriceIdr: 1200000000,
      downPaymentPct: 15,
      tenorMonths: 36,
      interestRateAnnualPct: 12.0,
      monthlyOperatingRevenueIdr: 980000000,
      monthlyOperatingExpenseIdr: 840000000,
      existingMonthlyDebtServiceIdr: 80000000,
      totalAssetsIdr: 11200000000,
      totalLiabilitiesIdr: 9800000000,
      pastDelinquencyCodesCount: 2,
      hasSevereDelinquency: false,
      hbaCommodityShockPct: -15,
    },
  },
  {
    name: "PT Batu Hitam Abadi",
    label: "PT Batu Hitam Abadi (Stressed / Severe Delinquent)",
    sectorName: "Mining",
    data: {
      companyName: "PT Batu Hitam Abadi",
      sector: "mining",
      equipmentType: "bulldozer",
      unitCount: 2,
      unitPriceIdr: 2200000000,
      downPaymentPct: 10,
      tenorMonths: 36,
      interestRateAnnualPct: 13.5,
      monthlyOperatingRevenueIdr: 450000000,
      monthlyOperatingExpenseIdr: 410000000,
      existingMonthlyDebtServiceIdr: 120000000,
      totalAssetsIdr: 6500000000,
      totalLiabilitiesIdr: 9200000000,
      pastDelinquencyCodesCount: 3,
      hasSevereDelinquency: true,
      hbaCommodityShockPct: -25,
    },
  },
];

const EQUIPMENT_CATALOG = [
  { type: "excavator_20t", name: "Excavator 20-Ton (Komatsu PC200)", defaultPrice: 1500000000, defaultLgd: 0.25 },
  { type: "dump_truck", name: "Heavy Dump Truck (Hino 500 / Scania)", defaultPrice: 1200000000, defaultLgd: 0.35 },
  { type: "bulldozer", name: "Bulldozer Heavy Track (Komatsu D85)", defaultPrice: 2200000000, defaultLgd: 0.35 },
  { type: "wheel_loader", name: "Wheel Loader 3.0 m³ (CAT / SDLG)", defaultPrice: 950000000, defaultLgd: 0.30 },
] as const;

export function CreditAnalystStudio() {
  const [selectedPresetIdx, setSelectedPresetIdx] = useState<number>(0);
  const [appState, setAppState] = useState<CreditApplicationInput>(PRESET_APPLICANTS[0].data);
  const [activeTab, setActiveTab] = useState<"underwriting" | "collateral" | "macro" | "memo">("underwriting");

  const handleSelectPreset = (idx: number) => {
    setSelectedPresetIdx(idx);
    setAppState(PRESET_APPLICANTS[idx].data);
  };

  const handleEquipmentChange = (type: CreditApplicationInput["equipmentType"]) => {
    const item = EQUIPMENT_CATALOG.find((eq) => eq.type === type);
    setAppState((prev) => ({
      ...prev,
      equipmentType: type,
      unitPriceIdr: item ? item.defaultPrice : prev.unitPriceIdr,
    }));
  };

  const evalResult = useMemo(() => {
    return evaluateCreditApplication(appState);
  }, [appState]);

  const totalInvoice = appState.unitCount * appState.unitPriceIdr;
  const downPaymentIdr = totalInvoice * (appState.downPaymentPct / 100);
  const loanPrincipal = totalInvoice - downPaymentIdr;

  // Collateral schedule over 36 months
  const collateralSchedule = useMemo(() => {
    const intervals = [0, 6, 12, 18, 24, 30, 36];
    return intervals.map((m) => {
      const dep = calculateDepreciatedCCR(totalInvoice, loanPrincipal, appState.tenorMonths, m, 0.15);
      return {
        month: m,
        marketValue: dep.marketValue,
        remainingPrincipal: dep.remainingPrincipal,
        ccrPct: dep.ccrPct,
      };
    });
  }, [totalInvoice, loanPrincipal, appState.tenorMonths]);

  // Macro shock scenario table
  const macroScenarios = useMemo(() => {
    const shocks = [0, -10, -20, -30];
    return shocks.map((s) => {
      const miningRes = evaluateCreditApplication({ ...appState, sector: "mining", hbaCommodityShockPct: s });
      const agroRes = evaluateCreditApplication({ ...appState, sector: "plantation", hbaCommodityShockPct: s });
      const civilRes = evaluateCreditApplication({ ...appState, sector: "construction", hbaCommodityShockPct: s });
      return {
        shock: s,
        miningPd: miningRes.stressedPdPct,
        miningScore: miningRes.score,
        agroPd: agroRes.stressedPdPct,
        agroScore: agroRes.score,
        civilPd: civilRes.stressedPdPct,
        civilScore: civilRes.score,
      };
    });
  }, [appState]);

  const formatIdr = (val: number) => {
    if (val >= 1000000000) {
      return `IDR ${(val / 1000000000).toFixed(2)}B`;
    } else if (val >= 1000000) {
      return `IDR ${(val / 1000000).toFixed(1)}M`;
    }
    return `IDR ${val.toLocaleString()}`;
  };

  return (
    <div
      className="credit-analyst-studio"
      style={{
        marginTop: "2.5rem",
        marginBottom: "3rem",
        border: "1px solid var(--line)",
        borderRadius: "4px",
        backgroundColor: "var(--panel)",
        overflow: "hidden",
        fontFamily: "var(--font-sans), Arial, Helvetica, sans-serif",
        color: "var(--ink)",
      }}
    >
      <style>{`
        .credit-analyst-studio {
          --cas-emerald: #34d399;
          --cas-emerald-bg: rgba(16, 185, 129, 0.16);
          --cas-blue: #60a5fa;
          --cas-blue-bg: rgba(59, 130, 246, 0.16);
          --cas-amber: #fbbf24;
          --cas-amber-bg: rgba(245, 158, 11, 0.16);
          --cas-orange: #fb923c;
          --cas-orange-bg: rgba(249, 115, 22, 0.16);
          --cas-red: #f87171;
          --cas-red-bg: rgba(239, 68, 68, 0.16);
          --cas-solid-emerald: #065f46;
          --cas-solid-amber: #92400e;
          --cas-solid-red: #991b1b;
        }
        html[data-theme="light"] .credit-analyst-studio,
        body[data-theme="light"] .credit-analyst-studio,
        [data-theme="light"] .credit-analyst-studio {
          --cas-emerald: #065f46;
          --cas-emerald-bg: rgba(4, 120, 87, 0.11);
          --cas-blue: #1d4ed8;
          --cas-blue-bg: rgba(29, 78, 216, 0.10);
          --cas-amber: #92400e;
          --cas-amber-bg: rgba(180, 83, 9, 0.11);
          --cas-orange: #9a3412;
          --cas-orange-bg: rgba(194, 65, 12, 0.11);
          --cas-red: #b91c1c;
          --cas-red-bg: rgba(185, 28, 28, 0.10);
          --cas-solid-emerald: #065f46;
          --cas-solid-amber: #92400e;
          --cas-solid-red: #991b1b;
        }
      `}</style>
      {/* Telemetry Header */}
      <div
        style={{
          padding: "12px 18px",
          backgroundColor: "var(--surface)",
          borderBottom: "1px solid var(--line)",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "10px",
          fontFamily: "var(--font-mono), monospace",
          fontSize: "11px",
          letterSpacing: "0.04em",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <span
            aria-hidden="true"
            style={{
              display: "inline-block",
              width: "8px",
              height: "8px",
              borderRadius: "2px",
              backgroundColor: "var(--cas-emerald)",
            }}
          />
          <strong style={{ color: "var(--ink-heading)" }}>CREDIT RISK ANALYST STUDIO</strong>
          <span style={{ color: "var(--muted)" }}>BASEL II 5C ENGINE</span>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 16px", color: "var(--muted)" }}>
          <span>AUC: <strong style={{ color: "var(--ink)" }}>0.8688</strong></span>
          <span>KS: <strong style={{ color: "var(--ink)" }}>56.13%</strong></span>
          <span>GINI: <strong style={{ color: "var(--ink)" }}>0.7229</strong></span>
          <span>PDO: <strong style={{ color: "var(--ink)" }}>20</strong></span>
        </div>
      </div>

      {/* Preset Applicant Selector Strip */}
      <div
        style={{
          padding: "12px 18px",
          backgroundColor: "var(--surface-secondary)",
          borderBottom: "1px solid var(--line)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <span style={{ fontFamily: "var(--font-mono), monospace", fontSize: "11px", color: "var(--muted)", marginRight: "4px" }}>
          PRESET APPLICANTS:
        </span>
        {PRESET_APPLICANTS.map((preset, idx) => (
          <button
            key={preset.name}
            type="button"
            onClick={() => handleSelectPreset(idx)}
            style={{
              padding: "5px 11px",
              fontFamily: "inherit",
              fontSize: "11px",
              fontWeight: 500,
              border: selectedPresetIdx === idx ? "1px solid var(--accent, #3b82f6)" : "1px solid var(--line)",
              backgroundColor: selectedPresetIdx === idx ? "var(--accent-subtle, rgba(59, 130, 246, 0.15))" : "var(--surface-secondary)",
              color: selectedPresetIdx === idx ? "var(--ink-heading)" : "var(--muted)",
              borderRadius: "3px",
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            {preset.name.replace("PT ", "").replace("CV ", "")}
          </button>
        ))}
      </div>

      {/* Tab Navigation */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          borderBottom: "1px solid var(--line)",
          backgroundColor: "var(--surface)",
        }}
      >
        {[
          { id: "underwriting", label: "01. Underwriting & Scorecard" },
          { id: "collateral", label: "02. Collateral & Depreciation Schedule" },
          { id: "macro", label: "03. Macro Stress Overlay (HBA)" },
          { id: "memo", label: "04. Credit Memo (NAK Preview)" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            style={{
              flex: "1 1 160px",
              padding: "11px 14px",
              fontFamily: "inherit",
              fontSize: "11.5px",
              fontWeight: 600,
              letterSpacing: "0.01em",
              border: "none",
              borderBottom: activeTab === tab.id ? "2px solid var(--accent)" : "2px solid transparent",
              backgroundColor: activeTab === tab.id ? "var(--panel)" : "transparent",
              color: activeTab === tab.id ? "var(--ink-heading)" : "var(--muted)",
              cursor: "pointer",
              textAlign: "center",
              transition: "all 0.15s ease",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Tab Content */}
      <div style={{ padding: "20px" }}>
        {activeTab === "underwriting" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "24px" }}>
            {/* Left Column: Interactive Parameters */}
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ fontFamily: "var(--font-mono), monospace", fontSize: "11px", fontWeight: 700, letterSpacing: "0.04em", color: "var(--ink-heading)", borderBottom: "1px solid var(--line)", paddingBottom: "6px" }}>
                APPLICATION &amp; 5C PARAMETERS
              </div>

              {/* Sector & Equipment */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
                <div>
                  <label style={{ display: "block", fontFamily: "inherit", fontSize: "11px", fontWeight: 600, letterSpacing: "0.02em", textTransform: "uppercase", color: "var(--muted)", marginBottom: "4px" }}>
                    Industry Sector
                  </label>
                  <select
                    value={appState.sector}
                    onChange={(e) => setAppState((p) => ({ ...p, sector: e.target.value as CreditApplicationInput["sector"] }))}
                    style={{
                      width: "100%",
                      padding: "8px 10px",
                      backgroundColor: "var(--surface)",
                      color: "var(--ink)",
                      border: "1px solid var(--line)",
                      borderRadius: "3px",
                      fontSize: "12px",
                      fontFamily: "inherit",
                    }}
                  >
                    <option value="mining">Thermal Coal Mining</option>
                    <option value="plantation">Palm Oil Plantation</option>
                    <option value="construction">Civil &amp; Infrastructure</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontFamily: "inherit", fontSize: "11px", fontWeight: 600, letterSpacing: "0.02em", textTransform: "uppercase", color: "var(--muted)", marginBottom: "4px" }}>
                    Equipment Type
                  </label>
                  <select
                    value={appState.equipmentType}
                    onChange={(e) => handleEquipmentChange(e.target.value as CreditApplicationInput["equipmentType"])}
                    style={{
                      width: "100%",
                      padding: "8px 10px",
                      backgroundColor: "var(--surface)",
                      color: "var(--ink)",
                      border: "1px solid var(--line)",
                      borderRadius: "3px",
                      fontSize: "12px",
                      fontFamily: "inherit",
                    }}
                  >
                    {EQUIPMENT_CATALOG.map((eq) => (
                      <option key={eq.type} value={eq.type}>
                        {eq.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Unit Count & Down Payment */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                    <label style={{ fontFamily: "inherit", fontSize: "11px", fontWeight: 600, letterSpacing: "0.02em", textTransform: "uppercase", color: "var(--muted)" }}>
                      Unit Count
                    </label>
                    <span style={{ fontFamily: "var(--font-mono), monospace", fontSize: "11px", fontWeight: 700, color: "var(--ink-heading)" }}>
                      {appState.unitCount} {appState.unitCount === 1 ? "Unit" : "Units"}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={appState.unitCount}
                    onChange={(e) => setAppState((p) => ({ ...p, unitCount: Number(e.target.value) }))}
                    style={{ width: "100%" }}
                  />
                </div>

                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                    <label style={{ fontFamily: "inherit", fontSize: "11px", fontWeight: 600, letterSpacing: "0.02em", textTransform: "uppercase", color: "var(--muted)" }}>
                      Down Payment (DP)
                    </label>
                    <span style={{ fontFamily: "var(--font-mono), monospace", fontSize: "11px", fontWeight: 700, color: "var(--ink-heading)" }}>
                      {appState.downPaymentPct}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={40}
                    step={5}
                    value={appState.downPaymentPct}
                    onChange={(e) => setAppState((p) => ({ ...p, downPaymentPct: Number(e.target.value) }))}
                    style={{ width: "100%" }}
                  />
                </div>
              </div>

              {/* Tenor & Interest Rate */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                    <label style={{ fontFamily: "inherit", fontSize: "11px", fontWeight: 600, letterSpacing: "0.02em", textTransform: "uppercase", color: "var(--muted)" }}>
                      Financing Tenor
                    </label>
                    <span style={{ fontFamily: "var(--font-mono), monospace", fontSize: "11px", fontWeight: 700, color: "var(--ink-heading)" }}>
                      {appState.tenorMonths} Months
                    </span>
                  </div>
                  <input
                    type="range"
                    min={12}
                    max={48}
                    step={12}
                    value={appState.tenorMonths}
                    onChange={(e) => setAppState((p) => ({ ...p, tenorMonths: Number(e.target.value) }))}
                    style={{ width: "100%" }}
                  />
                </div>

                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                    <label style={{ fontFamily: "inherit", fontSize: "11px", fontWeight: 600, letterSpacing: "0.02em", textTransform: "uppercase", color: "var(--muted)" }}>
                      Interest Rate P.A.
                    </label>
                    <span style={{ fontFamily: "var(--font-mono), monospace", fontSize: "11px", fontWeight: 700, color: "var(--ink-heading)" }}>
                      {appState.interestRateAnnualPct.toFixed(2)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={9.0}
                    max={16.0}
                    step={0.25}
                    value={appState.interestRateAnnualPct}
                    onChange={(e) => setAppState((p) => ({ ...p, interestRateAnnualPct: Number(e.target.value) }))}
                    style={{ width: "100%" }}
                  />
                </div>
              </div>

              {/* Character: Delinquency History */}
              <div style={{ padding: "12px 14px", backgroundColor: "var(--surface)", border: "1px solid var(--line)", borderRadius: "3px" }}>
                <div style={{ fontFamily: "inherit", fontSize: "11px", fontWeight: 700, letterSpacing: "0.02em", textTransform: "uppercase", color: "var(--ink-heading)", marginBottom: "8px" }}>
                  Character (Credit Bureau / SLIK OJK)
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "8px" }}>
                  <span style={{ fontSize: "11.5px", color: "var(--muted)", fontFamily: "inherit" }}>
                    30-59 Days Past Due (DPD):
                  </span>
                  <div style={{ display: "flex", gap: "6px" }}>
                    {[0, 1, 2, 3].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setAppState((p) => ({ ...p, pastDelinquencyCodesCount: cnt }))}
                        style={{
                          padding: "3px 9px",
                          fontFamily: "var(--font-mono), monospace",
                          fontSize: "11px",
                          fontWeight: 600,
                          border: appState.pastDelinquencyCodesCount === cnt ? "1px solid var(--accent)" : "1px solid var(--line)",
                          backgroundColor: appState.pastDelinquencyCodesCount === cnt ? "var(--accent-subtle)" : "var(--surface-secondary)",
                          color: appState.pastDelinquencyCodesCount === cnt ? "var(--ink-heading)" : "var(--muted)",
                          borderRadius: "2px",
                          cursor: "pointer",
                        }}
                      >
                        {cnt}x
                      </button>
                    ))}
                  </div>
                </div>

                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "11.5px", fontFamily: "inherit", color: "var(--ink)", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={appState.hasSevereDelinquency}
                    onChange={(e) => setAppState((p) => ({ ...p, hasSevereDelinquency: e.target.checked }))}
                  />
                  <span>Prior 90+ DPD Default / Bureau Anomaly Code 96-98</span>
                </label>
              </div>

              {/* Condition: Macro Shock Slider */}
              <div style={{ padding: "12px 14px", backgroundColor: "var(--surface)", border: "1px solid var(--line)", borderRadius: "3px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                  <span style={{ fontFamily: "inherit", fontSize: "11px", fontWeight: 700, letterSpacing: "0.02em", textTransform: "uppercase", color: "var(--ink-heading)" }}>
                    Condition: ESDM HBA Commodity Shock
                  </span>
                  <span style={{ fontFamily: "var(--font-mono), monospace", fontSize: "11px", color: appState.hbaCommodityShockPct < 0 ? "var(--cas-red)" : "var(--cas-emerald)", fontWeight: 700 }}>
                    {appState.hbaCommodityShockPct}% Drop
                  </span>
                </div>
                <input
                  type="range"
                  min={-35}
                  max={0}
                  step={5}
                  value={appState.hbaCommodityShockPct}
                  onChange={(e) => setAppState((p) => ({ ...p, hbaCommodityShockPct: Number(e.target.value) }))}
                  style={{ width: "100%" }}
                />
              </div>
            </div>

            {/* Right Column: Scorecard Gauge & Underwriting Verdict */}
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ fontFamily: "var(--font-mono), monospace", fontSize: "11px", fontWeight: 700, letterSpacing: "0.04em", color: "var(--ink-heading)", borderBottom: "1px solid var(--line)", paddingBottom: "6px" }}>
                UNDERWRITING SCORECARD VERDICT
              </div>

              {/* Main Score & Recommendation Card */}
              <div
                style={{
                  padding: "18px",
                  backgroundColor: "var(--surface)",
                  border: "1px solid var(--line)",
                  borderRadius: "4px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  position: "relative",
                }}
              >
                <div style={{ fontFamily: "inherit", fontSize: "11px", fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", color: "var(--muted)", marginBottom: "4px" }}>
                  BASEL II CREDIT SCORE (SCALE 300 - 850)
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: "52px",
                    fontWeight: 800,
                    lineHeight: 1.1,
                    color:
                      evalResult.score >= 750
                        ? "var(--cas-emerald)"
                        : evalResult.score >= 680
                        ? "var(--cas-blue)"
                        : evalResult.score >= 620
                        ? "var(--cas-amber)"
                        : evalResult.score >= 550
                        ? "var(--cas-orange)"
                        : "var(--cas-red)",
                  }}
                >
                  {evalResult.score}
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "8px", marginTop: "8px", alignItems: "center" }}>
                  <span
                    style={{
                      padding: "3px 10px",
                      borderRadius: "2px",
                      fontFamily: "var(--font-mono), monospace",
                      fontSize: "11px",
                      fontWeight: 700,
                      backgroundColor: "var(--surface-secondary)",
                      color: "var(--ink)",
                      border: "1px solid var(--line)",
                    }}
                  >
                    TIER: {evalResult.ratingTier}
                  </span>
                  <span
                    style={{
                      padding: "3px 10px",
                      borderRadius: "2px",
                      fontFamily: "var(--font-mono), monospace",
                      fontSize: "11px",
                      fontWeight: 700,
                      border: "1px solid var(--line)",
                      backgroundColor:
                        evalResult.ratingTier === "AAA" || evalResult.ratingTier === "AA"
                          ? "var(--cas-emerald-bg)"
                          : evalResult.ratingTier === "A"
                          ? "var(--cas-amber-bg)"
                          : evalResult.ratingTier === "BBB"
                          ? "var(--cas-orange-bg)"
                          : "var(--cas-red-bg)",
                      color:
                        evalResult.ratingTier === "AAA" || evalResult.ratingTier === "AA"
                          ? "var(--cas-emerald)"
                          : evalResult.ratingTier === "A"
                          ? "var(--cas-amber)"
                          : evalResult.ratingTier === "BBB"
                          ? "var(--cas-orange)"
                          : "var(--cas-red)",
                    }}
                  >
                    {evalResult.recommendation.toUpperCase()}
                  </span>
                </div>

                <p style={{ fontSize: "11.5px", fontFamily: "inherit", color: "var(--muted)", marginTop: "12px", marginBottom: 0, maxWidth: "340px", lineHeight: 1.5 }}>
                  Calibrated via Logistic &amp; HistGradientBoosting with PDO=20, Base=600 at 50:1.
                  Stressed PD: <strong style={{ color: "var(--ink-heading)", fontFamily: "var(--font-mono), monospace" }}>{evalResult.stressedPdPct}%</strong> | LGD: <strong style={{ color: "var(--ink-heading)", fontFamily: "var(--font-mono), monospace" }}>{evalResult.lgdPct}%</strong>
                </p>
              </div>

              {/* 5C Covenant Checks Grid */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "10px" }}>
                {/* DSCR */}
                <div style={{ padding: "10px 12px", backgroundColor: "var(--surface)", border: "1px solid var(--line)", borderRadius: "3px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px" }}>
                    <span style={{ fontFamily: "inherit", fontSize: "10.5px", fontWeight: 600, letterSpacing: "0.02em", color: "var(--muted)" }}>
                      CAPACITY (DSCR)
                    </span>
                    <span
                      style={{
                        fontSize: "10px",
                        fontFamily: "var(--font-mono), monospace",
                        fontWeight: 700,
                        color: evalResult.isDscrCompliant ? "var(--cas-emerald)" : "var(--cas-red)",
                      }}
                    >
                      {evalResult.isDscrCompliant ? "PASS (>=1.15x)" : "FAIL (<1.15x)"}
                    </span>
                  </div>
                  <div style={{ fontFamily: "var(--font-mono), monospace", fontSize: "20px", fontWeight: 700, marginTop: "4px", color: "var(--ink-heading)" }}>
                    {evalResult.dscr}x
                  </div>
                </div>

                {/* DER */}
                <div style={{ padding: "10px 12px", backgroundColor: "var(--surface)", border: "1px solid var(--line)", borderRadius: "3px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px" }}>
                    <span style={{ fontFamily: "inherit", fontSize: "10.5px", fontWeight: 600, letterSpacing: "0.02em", color: "var(--muted)" }}>
                      CAPITAL (DER)
                    </span>
                    <span
                      style={{
                        fontSize: "10px",
                        fontFamily: "var(--font-mono), monospace",
                        fontWeight: 700,
                        color: evalResult.isDerCompliant ? "var(--cas-emerald)" : "var(--cas-red)",
                      }}
                    >
                      {evalResult.isDerCompliant ? "PASS (<=2.0x)" : "FAIL (>2.0x)"}
                    </span>
                  </div>
                  <div style={{ fontFamily: "var(--font-mono), monospace", fontSize: "20px", fontWeight: 700, marginTop: "4px", color: "var(--ink-heading)" }}>
                    {evalResult.der}x
                  </div>
                </div>

                {/* CCR Day 0 */}
                <div style={{ padding: "10px 12px", backgroundColor: "var(--surface)", border: "1px solid var(--line)", borderRadius: "3px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px" }}>
                    <span style={{ fontFamily: "inherit", fontSize: "10.5px", fontWeight: 600, letterSpacing: "0.02em", color: "var(--muted)" }}>
                      COLLATERAL (DAY 0 CCR)
                    </span>
                    <span
                      style={{
                        fontSize: "10px",
                        fontFamily: "var(--font-mono), monospace",
                        fontWeight: 700,
                        color: evalResult.isCcrCompliant ? "var(--cas-emerald)" : "var(--cas-red)",
                      }}
                    >
                      {evalResult.isCcrCompliant ? "PASS (>=120%)" : "FAIL (<120%)"}
                    </span>
                  </div>
                  <div style={{ fontFamily: "var(--font-mono), monospace", fontSize: "20px", fontWeight: 700, marginTop: "4px", color: "var(--ink-heading)" }}>
                    {evalResult.ccrDay0Pct}%
                  </div>
                </div>

                {/* Expected Loss */}
                <div style={{ padding: "10px 12px", backgroundColor: "var(--surface)", border: "1px solid var(--line)", borderRadius: "3px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px" }}>
                    <span style={{ fontFamily: "inherit", fontSize: "10.5px", fontWeight: 600, letterSpacing: "0.02em", color: "var(--muted)" }}>
                      EXPECTED LOSS (EL)
                    </span>
                    <span style={{ fontSize: "10px", fontFamily: "var(--font-mono), monospace", color: "var(--muted)" }}>
                      {evalResult.elRatioPct}% EAD
                    </span>
                  </div>
                  <div style={{ fontFamily: "var(--font-mono), monospace", fontSize: "16px", fontWeight: 700, marginTop: "4px", color: "var(--ink-heading)" }}>
                    {formatIdr(evalResult.expectedLossIdr)}
                  </div>
                </div>
              </div>

              {/* Exposure Summary Strip */}
              <div
                style={{
                  padding: "10px 14px",
                  backgroundColor: "var(--surface-secondary)",
                  border: "1px solid var(--line)",
                  borderRadius: "3px",
                  fontFamily: "var(--font-mono), monospace",
                  fontSize: "11px",
                  color: "var(--muted)",
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  gap: "8px 16px",
                }}
              >
                <span>TOTAL OTR: <strong style={{ color: "var(--ink-heading)" }}>{formatIdr(totalInvoice)}</strong></span>
                <span>DP: <strong style={{ color: "var(--ink-heading)" }}>{formatIdr(downPaymentIdr)} ({appState.downPaymentPct}%)</strong></span>
                <span>EAD: <strong style={{ color: "var(--ink-heading)" }}>{formatIdr(loanPrincipal)}</strong></span>
              </div>
            </div>
          </div>
        )}

        {activeTab === "collateral" && (
          <div>
            <div style={{ marginBottom: "16px" }}>
              <h3 style={{ fontSize: "14px", fontFamily: "inherit", fontWeight: 700, letterSpacing: "-0.02em", color: "var(--ink-heading)", margin: "0 0 6px 0" }}>
                COLLATERAL DEPRECIATION VS PRINCIPAL AMORTIZATION (36-MONTH TRACK)
              </h3>
              <p style={{ fontSize: "12px", fontFamily: "inherit", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                Heavy equipment undergoes a ~15% annual declining balance market depreciation. Because loan principal amortizes at a faster linear rate,
                the Collateral Coverage Ratio (CCR) strengthens over time, mitigating secondary market liquidation risk.
              </p>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                <thead>
                  <tr style={{ backgroundColor: "var(--surface)", borderBottom: "1px solid var(--line)" }}>
                    <th style={{ textAlign: "left", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em", color: "var(--ink-heading)" }}>TIMELINE</th>
                    <th style={{ textAlign: "right", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em", color: "var(--ink-heading)" }}>APPRAISED MARKET VALUE</th>
                    <th style={{ textAlign: "right", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em", color: "var(--ink-heading)" }}>REMAINING PRINCIPAL</th>
                    <th style={{ textAlign: "right", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em", color: "var(--ink-heading)" }}>COLLATERAL COVERAGE (CCR)</th>
                    <th style={{ textAlign: "center", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em", color: "var(--ink-heading)" }}>RISK BUFFER STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {collateralSchedule.map((row) => (
                    <tr key={row.month} style={{ borderBottom: "1px solid var(--line)" }}>
                      <td style={{ padding: "8px 12px", fontFamily: "inherit", color: "var(--ink)" }}>
                        {row.month === 0 ? "Month 0 (Origination)" : `Month ${row.month} (${row.month / 12} Yrs)`}
                      </td>
                      <td style={{ textAlign: "right", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", color: "var(--ink)" }}>{formatIdr(row.marketValue)}</td>
                      <td style={{ textAlign: "right", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", color: "var(--ink)" }}>{formatIdr(row.remainingPrincipal)}</td>
                      <td style={{ textAlign: "right", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", fontWeight: 700, color: row.ccrPct >= 120 ? "var(--cas-emerald)" : "var(--cas-red)" }}>
                        {row.ccrPct}%
                      </td>
                      <td style={{ textAlign: "center", padding: "8px 12px" }}>
                        <span
                          style={{
                            padding: "2px 8px",
                            borderRadius: "2px",
                            fontSize: "10px",
                            fontFamily: "var(--font-mono), monospace",
                            fontWeight: 700,
                            border: "1px solid var(--line)",
                            backgroundColor: row.ccrPct >= 140 ? "var(--cas-emerald-bg)" : "var(--cas-blue-bg)",
                            color: row.ccrPct >= 140 ? "var(--cas-emerald)" : "var(--cas-blue)",
                          }}
                        >
                          {row.ccrPct >= 140 ? "ADEQUATE BUFFER" : "BASELINE SECURED"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "macro" && (
          <div>
            <div style={{ marginBottom: "16px" }}>
              <h3 style={{ fontSize: "14px", fontFamily: "inherit", fontWeight: 700, letterSpacing: "-0.02em", color: "var(--ink-heading)", margin: "0 0 6px 0" }}>
                ESDM HBA &amp; COMMODITY CYCLE SENSITIVITY STRESS TEST
              </h3>
              <p style={{ fontSize: "12px", fontFamily: "inherit", color: "var(--muted)", margin: 0, lineHeight: 1.5 }}>
                Simulates default probability (PD) escalation and credit score degradation across sectors under severe commodity downturns.
                Mining contractors exhibit the highest sensitivity (elasticity ~1.75x) to coal price contractions.
              </p>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                <thead>
                  <tr style={{ backgroundColor: "var(--surface)", borderBottom: "1px solid var(--line)" }}>
                    <th style={{ textAlign: "left", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em", color: "var(--ink-heading)" }}>COMMODITY SHOCK SCENARIO</th>
                    <th style={{ textAlign: "right", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em", color: "var(--ink-heading)" }}>MINING PD (%)</th>
                    <th style={{ textAlign: "right", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em", color: "var(--ink-heading)" }}>MINING SCORE</th>
                    <th style={{ textAlign: "right", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em", color: "var(--ink-heading)" }}>AGRO PD (%)</th>
                    <th style={{ textAlign: "right", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em", color: "var(--ink-heading)" }}>AGRO SCORE</th>
                    <th style={{ textAlign: "right", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em", color: "var(--ink-heading)" }}>CONSTRUCTION PD (%)</th>
                    <th style={{ textAlign: "right", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", fontSize: "11px", fontWeight: 700, letterSpacing: "0.06em", color: "var(--ink-heading)" }}>CONSTRUCTION SCORE</th>
                  </tr>
                </thead>
                <tbody>
                  {macroScenarios.map((scen) => (
                    <tr key={scen.shock} style={{ borderBottom: "1px solid var(--line)" }}>
                      <td style={{ padding: "8px 12px", fontFamily: "inherit", fontWeight: 600, color: "var(--ink)" }}>
                        {scen.shock === 0 ? "Baseline (Current HBA)" : `Stressed (${scen.shock}% Drop)`}
                      </td>
                      <td style={{ textAlign: "right", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", color: "var(--cas-red)" }}>{scen.miningPd}%</td>
                      <td style={{ textAlign: "right", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", fontWeight: 700, color: "var(--ink-heading)" }}>{scen.miningScore}</td>
                      <td style={{ textAlign: "right", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", color: "var(--cas-amber)" }}>{scen.agroPd}%</td>
                      <td style={{ textAlign: "right", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", fontWeight: 700, color: "var(--ink-heading)" }}>{scen.agroScore}</td>
                      <td style={{ textAlign: "right", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", color: "var(--cas-blue)" }}>{scen.civilPd}%</td>
                      <td style={{ textAlign: "right", padding: "8px 12px", fontFamily: "var(--font-mono), monospace", fontWeight: 700, color: "var(--ink-heading)" }}>{scen.civilScore}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "memo" && (
          <div style={{ fontFamily: "inherit", fontSize: "12px", lineHeight: 1.6 }}>
            <div style={{ border: "1px solid var(--line)", padding: "18px", backgroundColor: "var(--surface)", borderRadius: "3px" }}>
              <div style={{ borderBottom: "1px solid var(--line)", paddingBottom: "10px", marginBottom: "14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong style={{ fontFamily: "var(--font-mono), monospace", fontSize: "12px", color: "var(--ink-heading)" }}>
                  NOTA ANALISIS KREDIT (NAK) — CREDIT COMMITTEE MEMO
                </strong>
                <span style={{ fontFamily: "var(--font-mono), monospace", fontSize: "11px", color: "var(--muted)" }}>
                  REF: CR-ALAT-BERAT/2026/MEMO-AUTO
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginBottom: "16px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <div>BORROWER: <strong style={{ color: "var(--ink-heading)" }}>{appState.companyName}</strong></div>
                  <div>SECTOR: <strong style={{ color: "var(--ink-heading)" }}>{appState.sector.toUpperCase()}</strong></div>
                  <div>EQUIPMENT: <strong style={{ color: "var(--ink-heading)" }}>{appState.unitCount}x {appState.equipmentType.toUpperCase()}</strong></div>
                  <div>OTR VALUE: <strong style={{ fontFamily: "var(--font-mono), monospace", color: "var(--ink-heading)" }}>{formatIdr(totalInvoice)}</strong></div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <div>DP ({appState.downPaymentPct}%): <strong style={{ fontFamily: "var(--font-mono), monospace", color: "var(--ink-heading)" }}>{formatIdr(downPaymentIdr)}</strong></div>
                  <div>PRINCIPAL (EAD): <strong style={{ fontFamily: "var(--font-mono), monospace", color: "var(--ink-heading)" }}>{formatIdr(loanPrincipal)}</strong></div>
                  <div>TENOR: <strong style={{ color: "var(--ink-heading)" }}>{appState.tenorMonths} MONTHS ({appState.interestRateAnnualPct}% P.A.)</strong></div>
                  <div>COLLATERAL DAY 0 CCR: <strong style={{ fontFamily: "var(--font-mono), monospace", color: "var(--ink-heading)" }}>{evalResult.ccrDay0Pct}%</strong></div>
                </div>
              </div>

              <div style={{ borderTop: "1px solid var(--line)", paddingTop: "14px", marginBottom: "16px" }}>
                <strong style={{ display: "block", marginBottom: "6px", color: "var(--ink-heading)", fontFamily: "inherit" }}>
                  5C UNDERWRITING EVALUATION:
                </strong>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px", color: "var(--ink)" }}>
                  <div>• <strong>Character</strong>: {appState.hasSevereDelinquency ? "REJECT (90+ DPD default / Bureau code 96-98 detected)" : `${appState.pastDelinquencyCodesCount}x minor arrears; SLIK OJK compliant.`}</div>
                  <div>• <strong>Capacity</strong>: DSCR = <strong style={{ fontFamily: "var(--font-mono), monospace" }}>{evalResult.dscr}x</strong> ({evalResult.isDscrCompliant ? "Meets >= 1.15x covenant" : "Cash flow coverage breach"})</div>
                  <div>• <strong>Capital</strong>: DER = <strong style={{ fontFamily: "var(--font-mono), monospace" }}>{evalResult.der}x</strong> ({evalResult.isDerCompliant ? "Meets <= 2.00x covenant" : "Over-leveraged balance sheet"})</div>
                  <div>• <strong>Collateral</strong>: CCR Day 0 = <strong style={{ fontFamily: "var(--font-mono), monospace" }}>{evalResult.ccrDay0Pct}%</strong>; LGD = <strong style={{ fontFamily: "var(--font-mono), monospace" }}>{evalResult.lgdPct}%</strong></div>
                  <div>• <strong>Condition</strong>: Macro shock overlay = <strong style={{ fontFamily: "var(--font-mono), monospace" }}>{appState.hbaCommodityShockPct}%</strong></div>
                </div>
              </div>

              <div style={{ borderTop: "1px solid var(--line)", paddingTop: "14px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                <div style={{ fontFamily: "inherit" }}>
                  SCORE: <strong style={{ fontFamily: "var(--font-mono), monospace", fontSize: "14px", color: "var(--ink-heading)" }}>{evalResult.score}</strong> | TIER: <strong style={{ fontFamily: "var(--font-mono), monospace", color: "var(--ink-heading)" }}>{evalResult.ratingTier}</strong> | EXPECTED LOSS: <strong style={{ fontFamily: "var(--font-mono), monospace", color: "var(--ink-heading)" }}>{formatIdr(evalResult.expectedLossIdr)}</strong>
                </div>
                <div
                  style={{
                    fontFamily: "var(--font-mono), monospace",
                    fontWeight: 700,
                    fontSize: "11px",
                    letterSpacing: "0.04em",
                    padding: "5px 14px",
                    backgroundColor:
                      evalResult.ratingTier === "AAA" || evalResult.ratingTier === "AA"
                        ? "var(--cas-solid-emerald)"
                        : evalResult.ratingTier === "A"
                        ? "var(--cas-solid-amber)"
                        : "var(--cas-solid-red)",
                    color: "#ffffff",
                    borderRadius: "2px",
                  }}
                >
                  VERDICT: {evalResult.recommendation.toUpperCase()}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
