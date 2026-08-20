"use client";

import dynamic from "next/dynamic";
import { useRef, useCallback } from "react";
import type * as THREE from "three";
import HeaderBar from "@/components/HeaderBar";
import ToolRail from "@/components/ToolRail";
import PropertiesPanel from "@/components/PropertiesPanel";
import StatusBar from "@/components/StatusBar";
import { useCADStore } from "@/lib/store";
import { downloadSceneAsSTL } from "@/lib/exportSTL";

const Viewport = dynamic(() => import("@/components/Viewport"), { ssr: false });

export default function Home() {
  const sceneRef = useRef<THREE.Scene | null>(null);
  const projectName = useCADStore((s) => s.projectName);

  const handleSceneReady = useCallback((scene: THREE.Scene) => {
    sceneRef.current = scene;
  }, []);

  const handleExport = useCallback(() => {
    if (!sceneRef.current) return;
    downloadSceneAsSTL(sceneRef.current, projectName || "hancad-model");
  }, [projectName]);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <HeaderBar onExport={handleExport} />
      <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
        <ToolRail />
        <main style={{ flex: 1, position: "relative" }}>
          <Viewport onSceneReady={handleSceneReady} />
        </main>
        <PropertiesPanel />
      </div>
      <StatusBar />
    </div>
  );
}
