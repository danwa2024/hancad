import * as THREE from "three";
import { Brush, Evaluator, SUBTRACTION, ADDITION, INTERSECTION } from "three-bvh-csg";
import type { CADObject, BooleanOp } from "./store";

export function buildPrimitiveGeometry(obj: CADObject): THREE.BufferGeometry {
  const p = obj.params;
  switch (obj.type) {
    case "box":
      return new THREE.BoxGeometry(p.width, p.height, p.depth);
    case "cylinder":
      return new THREE.CylinderGeometry(p.radius, p.radius, p.height, p.segments ?? 32);
    case "sphere":
      return new THREE.SphereGeometry(p.radius, p.segments ?? 32, p.segments ?? 32);
    case "cone":
      return new THREE.ConeGeometry(p.radius, p.height, p.segments ?? 32);
    default:
      return new THREE.BoxGeometry(1, 1, 1);
  }
}

const opMap: Record<BooleanOp, number> = {
  union: ADDITION,
  subtract: SUBTRACTION,
  intersect: INTERSECTION,
};

/**
 * Runs a CSG boolean between two source CADObjects (must be primitives with
 * their own transforms already applied) and returns a merged BufferGeometry
 * in local space, centered at the origin of objA.
 */
export function computeBoolean(
  objA: CADObject,
  objB: CADObject,
  op: BooleanOp
): THREE.BufferGeometry {
  const geomA = buildPrimitiveGeometry(objA);
  const geomB = buildPrimitiveGeometry(objB);

  const brushA = new Brush(geomA);
  brushA.position.set(...objA.position);
  brushA.rotation.set(...objA.rotation);
  brushA.scale.set(...objA.scale);
  brushA.updateMatrixWorld();

  const brushB = new Brush(geomB);
  brushB.position.set(...objB.position);
  brushB.rotation.set(...objB.rotation);
  brushB.scale.set(...objB.scale);
  brushB.updateMatrixWorld();

  const evaluator = new Evaluator();
  const result = evaluator.evaluate(brushA, brushB, opMap[op]);
  result.geometry.computeVertexNormals();
  return result.geometry;
}
