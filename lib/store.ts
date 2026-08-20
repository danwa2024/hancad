import { create } from "zustand";
import { nanoid } from "nanoid";

export type PrimitiveType = "box" | "cylinder" | "sphere" | "cone";
export type ToolMode = "select" | "translate" | "rotate" | "scale";
export type BooleanOp = "union" | "subtract" | "intersect";

export interface CADObject {
  id: string;
  name: string;
  type: PrimitiveType | "boolean" | "imported";
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  color: string;
  visible: boolean;
  // For primitives, base dimensions
  params: Record<string, number>;
  // For boolean results, frozen snapshots of the two source objects (with
  // their own transforms) so the CSG can be recomputed deterministically.
  sources?: [CADObject, CADObject];
  booleanOp?: BooleanOp;
}

interface HanCADState {
  objects: CADObject[];
  selectedId: string | null;
  tool: ToolMode;
  units: "mm" | "cm" | "in";
  projectName: string;

  addPrimitive: (type: PrimitiveType) => void;
  removeObject: (id: string) => void;
  selectObject: (id: string | null) => void;
  setTool: (tool: ToolMode) => void;
  updateTransform: (
    id: string,
    field: "position" | "rotation" | "scale",
    value: [number, number, number]
  ) => void;
  updateColor: (id: string, color: string) => void;
  renameObject: (id: string, name: string) => void;
  applyBoolean: (op: BooleanOp) => void;
  setProjectName: (name: string) => void;
  loadProject: (objects: CADObject[], name: string) => void;
  clearProject: () => void;
}

const defaultParams: Record<PrimitiveType, Record<string, number>> = {
  box: { width: 1, height: 1, depth: 1 },
  cylinder: { radius: 0.5, height: 1, segments: 32 },
  sphere: { radius: 0.5, segments: 32 },
  cone: { radius: 0.5, height: 1, segments: 32 },
};

const palette = ["#4A9EFF", "#FF8A3D", "#5FD68A", "#C77DFF", "#FFD65F", "#FF6B6B"];

export const useCADStore = create<HanCADState>((set, get) => ({
  objects: [],
  selectedId: null,
  tool: "select",
  units: "mm",
  projectName: "Untitled Project",

  addPrimitive: (type) => {
    const count = get().objects.length;
    const newObj: CADObject = {
      id: nanoid(8),
      name: `${type[0].toUpperCase()}${type.slice(1)} ${count + 1}`,
      type,
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: palette[count % palette.length],
      visible: true,
      params: { ...defaultParams[type] },
    };
    set((s) => ({ objects: [...s.objects, newObj], selectedId: newObj.id }));
  },

  removeObject: (id) =>
    set((s) => ({
      objects: s.objects.filter((o) => o.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
    })),

  selectObject: (id) => set({ selectedId: id }),

  setTool: (tool) => set({ tool }),

  updateTransform: (id, field, value) =>
    set((s) => ({
      objects: s.objects.map((o) => (o.id === id ? { ...o, [field]: value } : o)),
    })),

  updateColor: (id, color) =>
    set((s) => ({
      objects: s.objects.map((o) => (o.id === id ? { ...o, color } : o)),
    })),

  renameObject: (id, name) =>
    set((s) => ({
      objects: s.objects.map((o) => (o.id === id ? { ...o, name } : o)),
    })),

  applyBoolean: (op) => {
    // Boolean ops require exactly 2 objects selected; for MVP we operate on
    // the selected object plus the most-recently-added other object.
    const { objects, selectedId } = get();
    if (!selectedId) return;
    const others = objects.filter((o) => o.id !== selectedId);
    if (others.length === 0) return;
    const target = objects.find((o) => o.id === selectedId)!;
    const other = others[others.length - 1];

    const merged: CADObject = {
      id: nanoid(8),
      name: `${op[0].toUpperCase()}${op.slice(1)} Result`,
      type: "boolean",
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: target.color,
      visible: true,
      params: {},
      sources: [target, other],
      booleanOp: op,
    };

    set((s) => ({
      objects: [...s.objects.filter((o) => o.id !== target.id && o.id !== other.id), merged],
      selectedId: merged.id,
    }));
  },

  setProjectName: (name) => set({ projectName: name }),

  loadProject: (objects, name) => set({ objects, projectName: name, selectedId: null }),

  clearProject: () => set({ objects: [], selectedId: null, projectName: "Untitled Project" }),
}));
