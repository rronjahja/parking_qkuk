import * as THREE from 'three';

/** Asphalt slab sized for the full campus. The returned mesh is the raycast
 *  target for ground clicks. The grid overlay is owned by ParkingScene so it
 *  can be recolored when the theme changes. */
export function addGround(scene: THREE.Scene): THREE.Mesh {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(190, 130),
    new THREE.MeshStandardMaterial({ color: 0x151b28, roughness: 0.95 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  return ground;
}
