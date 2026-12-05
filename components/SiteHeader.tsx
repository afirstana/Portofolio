"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CommandPalette } from "./GlobalUX";
import { LogoBadge } from "./LogoBadge";
import { ThemeToggle } from "./ThemeToggle";

const navLinks = [
  { label: "Solutions", href: "/#work" },
  { label: "Approach", href: "/#method" },
  { label: "Credentials", href: "/learning/" },
  { label: "Essays", href: "/opinion/" },
  { label: "Contact", href: "/#contact" },
] as const;

export function SiteHeader() {
  const pathname = usePathname() || "/";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cvOpen, setCvOpen] = useState(false);

  const isNavItemActive = (href: string) => {
    if (href === "/#work") return pathname.startsWith("/projects");
    if (href === "/learning/") return pathname.startsWith("/learning") || pathname.startsWith("/certifications");
    if (href === "/opinion/") return pathname.startsWith("/opinion");
    return false;
  };

  const headerRef = useRef<HTMLElement>(null);
  const cvTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCvOpen(false);
        setMobileMenuOpen(false);
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setCvOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      if (cvTimeoutRef.current) clearTimeout(cvTimeoutRef.current);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const openCv = () => {
    if (cvTimeoutRef.current) clearTimeout(cvTimeoutRef.current);
    setCvOpen(true);
  };

  const scheduleCloseCv = () => {
    cvTimeoutRef.current = setTimeout(() => {
      setCvOpen(false);
    }, 160);
  };

  const closeAll = () => {
    setCvOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <header className="site-header" ref={headerRef}>
      <Link
        className="brand mono"
        href="/#top"
        style={{ display: "inline-flex", alignItems: "center", gap: "9px" }}
        onClick={closeAll}
      >
        <LogoBadge size={22} />
        <span>
          ABIMAEL<span>.DATA</span>
        </span>
      </Link>

      {/* Flat, Minimalist Desktop Navigation */}
      <nav
        id="site-navigation"
        className={`site-nav ${mobileMenuOpen ? "open" : ""}`}
        aria-label="Primary navigation"
      >
        {navLinks.map((item) => {
          const active = isNavItemActive(item.href);
          return (
            <Link
              key={item.label}
              className={`nav-direct-link mono ${active ? "is-active" : ""}`}
              href={item.href}
              aria-current={active ? "page" : undefined}
              onClick={closeAll}
            >
              {item.label}
            </Link>
          );
        })}

        {/* Mobile Drawer */}
        <div className="mobile-drawer-content mono">
          <div className="mobile-section">
            <span className="mobile-section-title">NAVIGATION</span>
            {navLinks.map((item, idx) => {
              const active = isNavItemActive(item.href);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={closeAll}
                  aria-current={active ? "page" : undefined}
                  className={`mobile-nav-link ${active ? "is-active" : ""}`}
                >
                  <span>
                    0{idx + 1}. {item.label}
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="mobile-cv-group">
            <span className="mobile-section-title">RESUME PDF</span>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginTop: "6px" }}>
              <a
                href="/cv/Abimael_Firstana_Ultimate_General_Data_CV_EN.pdf"
                download="Abimael_Firstana_CV_EN.pdf"
                className="mobile-cv-button mono"
                onClick={closeAll}
              >
                English (EN) ↓
              </a>
              <a
                href="/cv/Abimael_Firstana_Ultimate_General_Data_CV_ID.pdf"
                download="Abimael_Firstana_CV_ID.pdf"
                className="mobile-cv-button mono"
                onClick={closeAll}
              >
                Indonesia (ID) ↓
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Header Utility Actions */}
      <div className="header-actions" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <div
          className="cv-dropdown-wrapper"
          onMouseEnter={openCv}
          onMouseLeave={scheduleCloseCv}
        >
          <button
            type="button"
            className={`header-cv-trigger mono ${cvOpen ? "active" : ""}`}
            onClick={() => setCvOpen((prev) => !prev)}
            aria-expanded={cvOpen}
            aria-haspopup="true"
          >
            <span>CV</span>
            <span style={{ fontSize: "8px", opacity: 0.7 }}>{cvOpen ? "▲" : "▼"}</span>
          </button>

          <div className={`cv-popover ${cvOpen ? "is-visible" : ""}`}>
            <a
              href="/cv/Abimael_Firstana_Ultimate_General_Data_CV_EN.pdf"
              download="Abimael_Firstana_CV_EN.pdf"
              className="cv-popover-link mono"
              onClick={() => setCvOpen(false)}
            >
              <span className="mono">Resume (EN)</span>
              <small className="mono">↓</small>
            </a>
            <a
              href="/cv/Abimael_Firstana_Ultimate_General_Data_CV_ID.pdf"
              download="Abimael_Firstana_CV_ID.pdf"
              className="cv-popover-link mono"
              onClick={() => setCvOpen(false)}
            >
              <span className="mono">Resume (ID)</span>
              <small className="mono">↓</small>
            </a>
          </div>
        </div>

        <ThemeToggle />
        <CommandPalette />

        <button
          className="menu-button mono"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          type="button"
          aria-expanded={mobileMenuOpen}
          aria-controls="site-navigation"
        >
          {mobileMenuOpen ? "✕" : "MENU"}
        </button>
      </div>
    </header>
  );
}
