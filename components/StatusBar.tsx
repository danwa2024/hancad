"use client";

import { useCADStore } from "@/lib/store";

export default function StatusBar() {
  const tool = useCADStore((s) => s.tool);
  const units = useCADStore((s) => s.units);

  return (
    <footer
      style={{
        height: 26,
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "0 14px",
        borderTop: "1px solid var(--line)",
        background: "var(--bg-panel)",
        fontFamily: "var(--font-mono)",
        fontSize: 11,
        color: "var(--text-faint)",
        flexShrink: 0,
      }}
    >
      <span>TOOL: <span style={{ color: "var(--accent)" }}>{tool.toUpperCase()}</span></span>
      <span>UNITS: {units}</span>
      <span style={{ flex: 1 }} />
      <span>LMB drag: orbit · RMB drag: pan · scroll: zoom</span>
    </footer>
  );
}
