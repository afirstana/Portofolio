"use client";

import { useEffect, useState } from "react";

const sections = [
  { id: "predictive-dispatch-studio", label: "Studio" },
  { id: "operational-crisis", label: "Crisis" },
  { id: "target-formulation", label: "Target" },
  { id: "feature-pipeline", label: "Pipeline" },
  { id: "model-tournament", label: "Models" },
  { id: "explainable-shap", label: "SHAP" },
  { id: "threshold-economics", label: "Economics" },
  { id: "production-mlops", label: "MLOps" },
];

export function FlightDelayMLToc() {
  const [activeSection, setActiveSection] = useState<string>("predictive-dispatch-studio");

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY < 120) {
        setActiveSection(sections[0].id);
        return;
      }

      const scrollPos = window.scrollY + 180;
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i].id);
        if (el && el.getBoundingClientRect().top + window.scrollY <= scrollPos) {
          setActiveSection(sections[i].id);
          break;
        }
      }
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className="case-toc fdml-toc" aria-label="On this page navigation">
      <p className="mono">On this page</p>
      <div className="case-toc-links">
        {sections.map((section, index) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            className={activeSection === section.id ? "active" : ""}
          >
            <span>{index < 9 ? `0${index + 1}` : index + 1}</span>
            {section.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
