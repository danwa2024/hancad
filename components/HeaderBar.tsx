"use client";

import { useCADStore } from "@/lib/store";

export default function HeaderBar({ onExport }: { onExport: () => void }) {
  const projectName = useCADStore((s) => s.projectName);
  const setProjectName = useCADStore((s) => s.setProjectName);
  const objectCount = useCADStore((s) => s.objects.length);

  return (
    <header
      style={{
        height: 48,
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "0 16px",
        borderBottom: "1px solid var(--line)",
        background: "var(--bg-panel)",
        flexShrink: 0,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span
          style={{
            width: 20,
            height: 20,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            border: "1.5px solid var(--accent)",
            borderRadius: 4,
            color: "var(--accent)",
            fontSize: 11,
            fontFamily: "var(--font-mono)",
            fontWeight: 600,
          }}
        >
          H
        </span>
        <span style={{ fontWeight: 700, fontSize: 15, letterSpacing: 0.3 }}>HanCAD</span>
      </div>

      <div style={{ width: 1, height: 20, background: "var(--line)" }} />

      <input
        value={projectName}
        onChange={(e) => setProjectName(e.target.value)}
        style={{
          background: "transparent",
          border: "none",
          color: "var(--text-muted)",
          fontSize: 13,
          outline: "none",
          width: 220,
        }}
      />

      <div style={{ flex: 1 }} />

      <span style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--text-faint)" }}>
        {objectCount} object{objectCount === 1 ? "" : "s"}
      </span>

      <button
        onClick={onExport}
        style={{
          background: "var(--accent)",
          color: "var(--bg-void)",
          border: "none",
          borderRadius: 6,
          padding: "7px 14px",
          fontSize: 12,
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        Export STL
      </button>
    </header>
  );
}
