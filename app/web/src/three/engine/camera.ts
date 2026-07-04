import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/** Real 3D perspective view of the campus — tilted like a drone shot, so
 *  building facades, windows and cars read as volumes. */
export function createCamera(aspect: number): THREE.PerspectiveCamera {
  const camera = new THREE.PerspectiveCamera(42, aspect, 0.1, 800);
  camera.position.set(38, 64, 96);
  return camera;
}

/** Free orbit with guardrails: full rotation, but never below the ground
 *  and never inside the scene. Standard touch: one finger orbits, two
 *  fingers zoom/pan. */
export function createControls(
  camera: THREE.PerspectiveCamera,
  dom: HTMLElement,
): OrbitControls {
  const controls = new OrbitControls(camera, dom);
  controls.target.set(4, 0, 6);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 22;
  controls.maxDistance = 230;
  controls.minPolarAngle = 0.12;  // almost top-down is allowed
  controls.maxPolarAngle = 1.25;  // ~72° — never under the ground
  controls.screenSpacePanning = false;
  controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
  return controls;
}
