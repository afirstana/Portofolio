"use client";

import { useEffect, useState } from "react";

const sections = [
  { id: "simulator", label: "Interactive Lab" },
  { id: "foundations", label: "Foundations" },
  { id: "pillars", label: "Four Pillars" },
  { id: "case-study", label: "Case Study" },
  { id: "contracts", label: "Contracts" },
  { id: "compliance", label: "Compliance" },
  { id: "adrs", label: "ADRs" },
  { id: "interview-qa", label: "Principal Q&A" },
];

export function DataMeshToc() {
  const [activeSection, setActiveSection] = useState<string>("simulator");

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY < 120) {
        setActiveSection(sections[0].id);
        return;
      }

      const scrollPos = window.scrollY + 180;
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i].id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (top <= scrollPos) {
            setActiveSection(sections[i].id);
            break;
          }
        }
      }
    };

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
