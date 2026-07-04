import * as THREE from 'three';

/** Bright, friendly daylight: strong hemisphere fill + a warm sun with soft
 *  shadows that give the flat view its "fake 3D" depth. */
export function addLights(scene: THREE.Scene): void {
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8e4c8, 1.1));

  const sun = new THREE.DirectionalLight(0xfff2dc, 1.35);
  sun.position.set(45, 85, 35);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  const cam = sun.shadow.camera;
  cam.left = -105; cam.right = 105; cam.top = 95; cam.bottom = -95;
  cam.far = 300;
  scene.add(sun);
}
