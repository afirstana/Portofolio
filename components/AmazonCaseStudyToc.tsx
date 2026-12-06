"use client";

import { useEffect, useState } from "react";

const sections = [
  ["overview", "Overview"],
  ["dashboard", "Data Lab"],
  ["case-study", "Analysis"],
  ["system", "Architecture"],
  ["lessons", "Lessons"],
] as const;

export function AmazonCaseStudyToc() {
  const [activeSection, setActiveSection] = useState<string>("overview");

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY < 120) {
        setActiveSection(sections[0][0]);
        return;
      }

      const scrollPos = window.scrollY + 180;
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i][0]);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(sections[i][0]);
          break;
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className="case-toc fdml-toc" aria-label="Amazon case study sections">
      <p className="mono">On this page</p>
      <div className="case-toc-links">
        {sections.map(([id, label], index) => (
          <a
            href={`#${id}`}
            key={id}
            className={activeSection === id ? "active" : ""}
          >
            <span>{index < 9 ? `0${index + 1}` : index + 1}</span>
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
}
