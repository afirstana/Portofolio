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
