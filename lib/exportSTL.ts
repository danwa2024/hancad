import * as THREE from "three";
import { STLExporter } from "three/examples/jsm/exporters/STLExporter.js";

export function downloadSceneAsSTL(scene: THREE.Object3D, filename: string) {
  const exporter = new STLExporter();
  const result = exporter.parse(scene, { binary: true }) as unknown as DataView;
  const blob = new Blob([result as any], { type: "application/octet-stream" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename.endsWith(".stl") ? filename : `${filename}.stl`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}
