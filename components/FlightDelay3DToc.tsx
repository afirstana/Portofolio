"use client";

import { useEffect, useState } from "react";

const sections = [
  { id: "3d-airspace", label: "3D Studio" },
  { id: "geodesic-math", label: "Geodesic" },
  { id: "surface-elevation", label: "Elevation" },
  { id: "ripple-propagation", label: "Corridors" },
  { id: "hub-scorecard", label: "Hubs" },
  { id: "webgl-engine", label: "WebGL" },
  { id: "methodology", label: "Architecture" },
  { id: "takeaways", label: "Takeaways" },
];

export function FlightDelay3DToc() {
  const [activeSection, setActiveSection] = useState<string>("3d-airspace");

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
