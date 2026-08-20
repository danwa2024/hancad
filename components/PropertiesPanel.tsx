"use client";

import { useCADStore } from "@/lib/store";

function NumberField({
  label,
  value,
  onChange,
  step = 0.1,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
}) {
  return (
    <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
      <span style={{ width: 14, color: "var(--text-faint)", fontFamily: "var(--font-mono)" }}>{label}</span>
      <input
        type="number"
        step={step}
        value={Number.isFinite(value) ? Number(value.toFixed(3)) : 0}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        style={{
          flex: 1,
          background: "var(--bg-void)",
          border: "1px solid var(--line)",
          borderRadius: 4,
          color: "var(--text)",
          fontFamily: "var(--font-mono)",
          fontSize: 12,
          padding: "5px 8px",
        }}
      />
    </label>
  );
}

function Vec3Editor({
  title,
  value,
  onChange,
}: {
  title: string;
  value: [number, number, number];
  onChange: (v: [number, number, number]) => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ fontSize: 11, color: "var(--text-muted)", letterSpacing: 0.5, textTransform: "uppercase" }}>
        {title}
      </div>
      <NumberField label="X" value={value[0]} onChange={(v) => onChange([v, value[1], value[2]])} />
      <NumberField label="Y" value={value[1]} onChange={(v) => onChange([value[0], v, value[2]])} />
      <NumberField label="Z" value={value[2]} onChange={(v) => onChange([value[0], value[1], v])} />
    </div>
  );
}

export default function PropertiesPanel() {
  const objects = useCADStore((s) => s.objects);
  const selectedId = useCADStore((s) => s.selectedId);
  const selectObject = useCADStore((s) => s.selectObject);
  const updateTransform = useCADStore((s) => s.updateTransform);
  const updateColor = useCADStore((s) => s.updateColor);
  const renameObject = useCADStore((s) => s.renameObject);
  const removeObject = useCADStore((s) => s.removeObject);

  const selected = objects.find((o) => o.id === selectedId);

  return (
    <aside
      style={{
        width: 260,
        background: "var(--bg-panel)",
        borderLeft: "1px solid var(--line)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <div style={{ flex: "0 0 auto", maxHeight: "40%", overflowY: "auto", borderBottom: "1px solid var(--line)" }}>
        <PanelHeader>Objects — {objects.length}</PanelHeader>
        {objects.length === 0 && (
          <div style={{ padding: "12px 14px", fontSize: 12, color: "var(--text-faint)" }}>
            Nothing in the scene yet. Add a primitive from the left rail.
          </div>
        )}
        {objects
          .slice()
          .reverse()
          .map((o) => (
            <div
              key={o.id}
              onClick={() => selectObject(o.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "7px 14px",
                fontSize: 12,
                cursor: "pointer",
                background: o.id === selectedId ? "rgba(74,158,255,0.12)" : "transparent",
                borderLeft: `2px solid ${o.id === selectedId ? "var(--accent)" : "transparent"}`,
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: 2, background: o.color, flexShrink: 0 }} />
              <span style={{ flex: 1, color: o.id === selectedId ? "var(--text)" : "var(--text-muted)" }}>
                {o.name}
              </span>
              <span style={{ fontSize: 10, color: "var(--text-faint)", fontFamily: "var(--font-mono)" }}>
                {o.type}
              </span>
            </div>
          ))}
      </div>

      <div style={{ flex: 1, overflowY: "auto" }}>
        {selected ? (
          <>
            <PanelHeader>Properties</PanelHeader>
            <div style={{ padding: "12px 14px", display: "flex", flexDirection: "column", gap: 16 }}>
              <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Name</span>
                <input
                  value={selected.name}
                  onChange={(e) => renameObject(selected.id, e.target.value)}
                  style={{
                    background: "var(--bg-void)",
                    border: "1px solid var(--line)",
                    borderRadius: 4,
                    color: "var(--text)",
                    fontSize: 13,
                    padding: "6px 8px",
                  }}
                />
              </label>

              <Vec3Editor
                title="Position"
                value={selected.position}
                onChange={(v) => updateTransform(selected.id, "position", v)}
              />
              <Vec3Editor
                title="Rotation"
                value={selected.rotation}
                onChange={(v) => updateTransform(selected.id, "rotation", v)}
              />
              <Vec3Editor
                title="Scale"
                value={selected.scale}
                onChange={(v) => updateTransform(selected.id, "scale", v)}
              />

              <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 11, color: "var(--text-muted)", flex: 1 }}>Color</span>
                <input
                  type="color"
                  value={selected.color}
                  onChange={(e) => updateColor(selected.id, e.target.value)}
                  style={{ width: 32, height: 24, border: "1px solid var(--line)", borderRadius: 4, background: "none" }}
                />
              </label>

              <button
                onClick={() => removeObject(selected.id)}
                style={{
                  marginTop: 8,
                  background: "transparent",
                  border: "1px solid var(--line)",
                  color: "var(--warn)",
                  borderRadius: 4,
                  padding: "8px 10px",
                  fontSize: 12,
                  cursor: "pointer",
                }}
              >
                Delete object
              </button>
            </div>
          </>
        ) : (
          <div style={{ padding: "12px 14px", fontSize: 12, color: "var(--text-faint)" }}>
            Select an object to edit its properties.
          </div>
        )}
      </div>
    </aside>
  );
}

function PanelHeader({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        padding: "10px 14px",
        fontSize: 11,
        letterSpacing: 0.8,
        textTransform: "uppercase",
        color: "var(--text-muted)",
        fontFamily: "var(--font-mono)",
        borderBottom: "1px solid var(--line-soft)",
      }}
    >
      {children}
    </div>
  );
}
