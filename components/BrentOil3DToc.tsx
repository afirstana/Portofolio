"use client";

import { useEffect, useState } from "react";

const sections = [
  { id: "manifold-studio", label: "3D Studio" },
  { id: "pipeline", label: "Architecture" },
  { id: "formulation", label: "Formulation" },
  { id: "topography", label: "Topography" },
  { id: "projection", label: "3D Math" },
  { id: "diagnostics", label: "Diagnostics" },
  { id: "impact", label: "Impact" },
  { id: "lessons", label: "Lessons" },
];

export function BrentOil3DToc() {
  const [activeSection, setActiveSection] = useState<string>("manifold-studio");

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY < 120) {
        setActiveSection(sections[0].id);
        return;
      }

      const scrollPos = window.scrollY + 180;
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i].id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(sections[i].id);
          break;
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
