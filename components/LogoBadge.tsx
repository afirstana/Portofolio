import React from "react";

export function LogoBadge({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <img
      src="/brand-logo.png"
      alt="Abimael Logo"
      width={size}
      height={size}
      className={className}
      style={{
        display: "inline-block",
        verticalAlign: "middle",
        flexShrink: 0,
        borderRadius: "2px",
      }}
    />
  );
}
