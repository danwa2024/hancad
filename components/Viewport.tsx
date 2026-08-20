"use client";

import { useMemo, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Grid, OrbitControls, TransformControls, GizmoHelper, GizmoViewport } from "@react-three/drei";
import * as THREE from "three";
import { useCADStore, type CADObject } from "@/lib/store";
import { buildPrimitiveGeometry, computeBoolean } from "@/lib/geometry";

function SceneObject({ obj }: { obj: CADObject }) {
  const selectedId = useCADStore((s) => s.selectedId);
  const selectObject = useCADStore((s) => s.selectObject);
  const objects = useCADStore((s) => s.objects);

  const geometry = useMemo(() => {
    if (obj.type === "boolean" && obj.sources && obj.booleanOp) {
      const [a, b] = obj.sources;
      const geom = computeBoolean(a, b, obj.booleanOp);
      // The CSG result already bakes in the sources' own world transforms,
      // so it should render un-transformed at the origin.
      geom.center();
      return geom;
    }
    return buildPrimitiveGeometry(obj);
  }, [obj]);

  const isSelected = obj.id === selectedId;

  return (
    <mesh
      geometry={geometry}
      position={obj.position}
      rotation={obj.rotation}
      scale={obj.scale}
      visible={obj.visible}
      castShadow
      receiveShadow
      onClick={(e) => {
        e.stopPropagation();
        selectObject(obj.id);
      }}
    >
      <meshStandardMaterial
        color={obj.color}
        metalness={0.15}
        roughness={0.5}
        emissive={isSelected ? new THREE.Color("#4a9eff") : new THREE.Color("#000000")}
        emissiveIntensity={isSelected ? 0.25 : 0}
      />
      {isSelected && (
        <lineSegments>
          <edgesGeometry args={[geometry]} />
          <lineBasicMaterial color="#ff8a3d" linewidth={2} />
        </lineSegments>
      )}
    </mesh>
  );
}

function SelectedGizmo() {
  const selectedId = useCADStore((s) => s.selectedId);
  const objects = useCADStore((s) => s.objects);
  const tool = useCADStore((s) => s.tool);
  const updateTransform = useCADStore((s) => s.updateTransform);
  const controlsRef = useRef<any>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  const obj = objects.find((o) => o.id === selectedId);
  if (!obj || tool === "select") return null;

  return (
    <TransformControls
      ref={controlsRef}
      mode={tool}
      position={obj.position}
      rotation={obj.rotation}
      scale={obj.scale}
      onObjectChange={() => {
        const target = controlsRef.current?.object;
        if (!target) return;
        updateTransform(obj.id, "position", [target.position.x, target.position.y, target.position.z]);
        updateTransform(obj.id, "rotation", [target.rotation.x, target.rotation.y, target.rotation.z]);
        updateTransform(obj.id, "scale", [target.scale.x, target.scale.y, target.scale.z]);
      }}
    >
      <mesh ref={meshRef} visible={false}>
        <boxGeometry args={[0.01, 0.01, 0.01]} />
      </mesh>
    </TransformControls>
  );
}

function SceneRefBridge({ onReady }: { onReady: (scene: THREE.Scene) => void }) {
  const { scene } = useThree();
  useMemo(() => onReady(scene), [scene]);
  return null;
}

export default function Viewport({ onSceneReady }: { onSceneReady?: (scene: THREE.Scene) => void }) {
  const objects = useCADStore((s) => s.objects);
  const selectObject = useCADStore((s) => s.selectObject);
  const tool = useCADStore((s) => s.tool);

  return (
    <Canvas
      shadows
      camera={{ position: [6, 5, 8], fov: 45 }}
      onPointerMissed={() => selectObject(null)}
      gl={{ antialias: true }}
    >
      {onSceneReady && <SceneRefBridge onReady={onSceneReady} />}
      <color attach="background" args={["#0a1622"]} />
      <fog attach="fog" args={["#0a1622", 20, 45]} />

      <ambientLight intensity={0.4} />
      <directionalLight
        position={[8, 12, 6]}
        intensity={1.1}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[-6, 4, -6]} intensity={0.3} color="#4a9eff" />

      <Grid
        args={[40, 40]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#1e3a5c"
        sectionSize={5}
        sectionThickness={1}
        sectionColor="#2c5f8f"
        fadeDistance={35}
        fadeStrength={1}
        infiniteGrid
        position={[0, 0, 0]}
      />

      {objects.map((obj) => (
        <SceneObject key={obj.id} obj={obj} />
      ))}

      <SelectedGizmo />

      <OrbitControls makeDefault enableDamping dampingFactor={0.08} />

      <GizmoHelper alignment="bottom-right" margin={[70, 70]}>
        <GizmoViewport axisColors={["#ff6b6b", "#5fd68a", "#4a9eff"]} labelColor="#0a1622" />
      </GizmoHelper>
    </Canvas>
  );
}
