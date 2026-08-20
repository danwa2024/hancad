"use client";

import { useCADStore, type ToolMode, type PrimitiveType } from "@/lib/store";

const tools: { mode: ToolMode; label: string; glyph: string }[] = [
  { mode: "select", label: "Select", glyph: "▢" },
  { mode: "translate", label: "Move", glyph: "✛" },
  { mode: "rotate", label: "Rotate", glyph: "↻" },
  { mode: "scale", label: "Scale", glyph: "⤢" },
];

const primitives: { type: PrimitiveType; label: string; glyph: string }[] = [
  { type: "box", label: "Box", glyph: "◻" },
  { type: "cylinder", label: "Cylinder", glyph: "⬭" },
  { type: "sphere", label: "Sphere", glyph: "○" },
  { type: "cone", label: "Cone", glyph: "▲" },
];

export default function ToolRail() {
  const tool = useCADStore((s) => s.tool);
  const setTool = useCADStore((s) => s.setTool);
  const addPrimitive = useCADStore((s) => s.addPrimitive);
  const applyBoolean = useCADStore((s) => s.applyBoolean);

  return (
    <aside
      style={{
        width: 64,
        background: "var(--bg-panel)",
        borderRight: "1px solid var(--line)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: 12,
        gap: 4,
      }}
    >
      <Section label="Tool">
        {tools.map((t) => (
          <RailButton
            key={t.mode}
            glyph={t.glyph}
            label={t.label}
            active={tool === t.mode}
            onClick={() => setTool(t.mode)}
          />
        ))}
      </Section>

      <Divider />

      <Section label="Add">
        {primitives.map((p) => (
          <RailButton key={p.type} glyph={p.glyph} label={p.label} onClick={() => addPrimitive(p.type)} />
        ))}
      </Section>

      <Divider />

      <Section label="Boolean">
        <RailButton glyph="∪" label="Union" onClick={() => applyBoolean("union")} />
        <RailButton glyph="−" label="Subtract" onClick={() => applyBoolean("subtract")} />
        <RailButton glyph="∩" label="Intersect" onClick={() => applyBoolean("intersect")} />
      </Section>
    </aside>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      {children}
    </div>
  );
}

function Divider() {
  return <div style={{ width: 32, height: 1, background: "var(--line)", margin: "8px 0" }} />;
}

function RailButton({
  glyph,
  label,
  active,
  onClick,
}: {
  glyph: string;
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      title={label}
      onClick={onClick}
      style={{
        width: 44,
        height: 44,
        borderRadius: 6,
        border: `1px solid ${active ? "var(--accent)" : "transparent"}`,
        background: active ? "rgba(74,158,255,0.14)" : "transparent",
        color: active ? "var(--accent)" : "var(--text-muted)",
        fontSize: 18,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transition: "all 0.12s ease",
      }}
      onMouseEnter={(e) => {
        if (!active) e.currentTarget.style.background = "var(--bg-panel-raised)";
      }}
      onMouseLeave={(e) => {
        if (!active) e.currentTarget.style.background = "transparent";
      }}
    >
      {glyph}
    </button>
  );
}
