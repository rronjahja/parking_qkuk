import * as THREE from 'three';

/** Animated dashed guide line following ground-plane waypoints. */
export function buildRoute(points: Array<[number, number]>): THREE.Line {
  const vectors = points.map(([x, z]) => new THREE.Vector3(x, 0.15, z));
  const geometry = new THREE.BufferGeometry().setFromPoints(vectors);
  const line = new THREE.Line(
    geometry,
    new THREE.LineDashedMaterial({
      color: 0x2dd4bf, dashSize: 0.9, gapSize: 0.5, linewidth: 2,
      transparent: true, opacity: 0.95,
    }),
  );
  line.computeLineDistances();
  return line;
}

/** Pulsing destination ring (animated by the render loop via scale). */
export function buildPulseRing(color = 0x2dd4bf): THREE.Mesh {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.45, 40),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, side: THREE.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.1;
  return ring;
}
