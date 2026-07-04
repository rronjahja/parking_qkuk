import * as THREE from 'three';

const PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const raycaster = new THREE.Raycaster();
const hit = new THREE.Vector3();

/** Normalized device coordinates for a pointer event on a canvas. */
export function ndcFromEvent(event: PointerEvent, dom: HTMLElement): THREE.Vector2 {
  const rect = dom.getBoundingClientRect();
  return new THREE.Vector2(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1,
  );
}

/** Where the pointer ray meets the ground plane (y = 0), or null. */
export function intersectGround(
  ndc: THREE.Vector2,
  camera: THREE.Camera,
): THREE.Vector3 | null {
  raycaster.setFromCamera(ndc, camera);
  return raycaster.ray.intersectPlane(PLANE, hit) ? hit.clone() : null;
}

/** Snap a coordinate to the editing grid. */
export const snap = (value: number, step = 0.25): number => Math.round(value / step) * step;
