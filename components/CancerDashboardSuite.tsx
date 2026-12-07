"use client";

import { useState } from "react";
import { CancerEpidemiologyDashboard } from "./CancerEpidemiologyDashboard";
import { CancerGdpScatterShowcase } from "./CancerGdpScatterShowcase";
import { CancerSiteMixShowcase } from "./CancerSiteMixShowcase";
import { CancerTobaccoRiskShowcase } from "./CancerTobaccoRiskShowcase";
import { CancerTobaccoTableShowcase } from "./CancerTobaccoTableShowcase";
import { CancerTrendAsdrShowcase } from "./CancerTrendAsdrShowcase";

type CancerTabId =
  | "overview"
  | "trend"
  | "sitemix"
  | "gdp"
  | "tobacco"
  | "matrix"
  | "all";

const TABS: { id: CancerTabId; label: string }[] = [
  { id: "overview", label: "01. Global Survival" },
  { id: "trend", label: "02. 30-Yr ASDR Trend" },
  { id: "sitemix", label: "03. Site Mix" },
  { id: "gdp", label: "04. GDP Elasticity" },
  { id: "tobacco", label: "05. Tobacco Risk" },
  { id: "matrix", label: "06. Country Matrix" },
];

export function CancerDashboardSuite() {
  const [activeTab, setActiveTab] = useState<CancerTabId>("overview");

  return (
    <div className="cancer-suite-shell" aria-label="Cancer Surveillance Interactive Suite">
      <style>{`
        .cancer-suite-shell {
          --c-success: #34d399;
          --c-success-bg: rgba(16, 185, 129, 0.14);
          --c-success-border: rgba(16, 185, 129, 0.34);
          --c-danger: #fb7185;
          --c-danger-bg: rgba(244, 63, 94, 0.14);
          --c-danger-border: rgba(244, 63, 94, 0.34);
          --c-info: #38bdf8;
          --c-info-bg: rgba(56, 189, 248, 0.14);
          --c-info-border: rgba(56, 189, 248, 0.34);
          --c-warning: #fbbf24;
          --c-warning-bg: rgba(245, 158, 11, 0.14);
          --c-warning-border: rgba(245, 158, 11, 0.34);
          --c-purple: #c084fc;
          --c-pink: #f472b6;
        }
        html[data-theme="light"] .cancer-suite-shell,
        [data-theme="light"] .cancer-suite-shell {
          --c-success: #047857;
          --c-success-bg: rgba(4, 120, 87, 0.10);
          --c-success-border: rgba(4, 120, 87, 0.30);
          --c-danger: #be123c;
          --c-danger-bg: rgba(190, 18, 60, 0.09);
          --c-danger-border: rgba(190, 18, 60, 0.28);
          --c-info: #0369a1;
          --c-info-bg: rgba(3, 105, 161, 0.09);
          --c-info-border: rgba(3, 105, 161, 0.28);
          --c-warning: #b45309;
          --c-warning-bg: rgba(180, 83, 9, 0.09);
          --c-warning-border: rgba(180, 83, 9, 0.28);
          --c-purple: #7e22ce;
          --c-pink: #be185d;
        }
        .cancer-sitemix-grid {
          display: grid;
          grid-template-columns: minmax(250px, 320px) 1fr;
          gap: 24px;
          align-items: center;
        }
        @media (max-width: 768px) {
          .cancer-sitemix-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
      <div className="cancer-suite-header">
        <div className="cancer-suite-tabs" role="tablist" aria-label="Select cancer surveillance view">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`cancer-suite-tab ${activeTab === tab.id ? "is-active" : ""}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setActiveTab(activeTab === "all" ? "overview" : "all")}
          className={`cancer-suite-tab ${activeTab === "all" ? "is-active" : ""}`}
        >
          {activeTab === "all" ? "Single View" : "Show All 6"}
        </button>
      </div>

      <div className="cancer-suite-body">
        {(activeTab === "overview" || activeTab === "all") && <CancerEpidemiologyDashboard />}
        {(activeTab === "trend" || activeTab === "all") && <CancerTrendAsdrShowcase />}
        {(activeTab === "sitemix" || activeTab === "all") && <CancerSiteMixShowcase />}
        {(activeTab === "gdp" || activeTab === "all") && <CancerGdpScatterShowcase />}
        {(activeTab === "tobacco" || activeTab === "all") && <CancerTobaccoRiskShowcase />}
        {(activeTab === "matrix" || activeTab === "all") && <CancerTobaccoTableShowcase />}
      </div>
    </div>
  );
}
