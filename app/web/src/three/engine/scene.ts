import * as THREE from 'three';

/** No fog: with an orthographic top view it only muddies colors. */
export function createScene(): THREE.Scene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xeef2e8);
  return scene;
}
