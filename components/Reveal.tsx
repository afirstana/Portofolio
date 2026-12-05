"use client";

import { useEffect, useRef } from "react";

type RevealProps = {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  threshold?: number;
  direction?: "up" | "down" | "left" | "right" | "none";
  stagger?: boolean;
};

export function Reveal({
  children,
  delay = 0,
  className = "",
  threshold = 0.05,
  direction = "up",
  stagger = false,
}: RevealProps) {
  const reference = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = reference.current;
    if (!node) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      node.classList.add("is-visible");
      return;
    }

    let timeoutId: number | undefined;

    const reveal = () => {
      if (delay > 0) {
        timeoutId = window.setTimeout(() => {
          node.classList.add("is-visible");
        }, delay);
      } else {
        node.classList.add("is-visible");
      }
    };

    if (typeof IntersectionObserver === "undefined") {
      reveal();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          reveal();
          observer.unobserve(node);
        }
      },
      { threshold, rootMargin: "0px" }
    );

    observer.observe(node);
    return () => {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      observer.disconnect();
    };
  }, [delay, threshold]);

  const classes = [
    "reveal",
    direction !== "none" ? `reveal-${direction}` : "",
    stagger ? "stagger-children" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={reference} className={classes}>
      {children}
    </div>
  );
}
