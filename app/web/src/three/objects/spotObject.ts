import * as THREE from 'three';
import type { ParkingSpot } from '../../types/parking';
import { STATUS_COLOR } from '../../types/status';
import { activePalette } from '../palette';
import { makeTextSprite } from './textSprite';

/** Vivid toy-car colors — deterministic per spot. */
const CAR_COLORS = [0x3b82f6, 0xf59e0b, 0xf8fafc, 0x14b8a6, 0x8b5cf6, 0x334155];

/** One parking spot: green (free) or red (occupied) bay with white paint
 *  markings; occupied bays get a cute low-poly car. */
export function buildSpot(spot: ParkingSpot): THREE.Group {
  const p = activePalette();
  const group = new THREE.Group();
  group.position.set(spot.positionX, 0, spot.positionZ);
  group.rotation.y = spot.rotation;
  group.userData = { kind: 'spot', id: spot.ID, draggable: true };

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(spot.width - 0.18, 0.08, spot.length - 0.18),
    new THREE.MeshStandardMaterial({
      color: STATUS_COLOR[spot.status],
      roughness: 0.55,
      transparent: true,
      opacity: spot.status === 'FREE' ? 0.95 : 0.85,
    }),
  );
  base.position.y = 0.04;
  base.receiveShadow = true;
  group.add(base);

  const outline = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(spot.width, 0.02, spot.length)),
    new THREE.LineBasicMaterial({ color: p.spotEdge, transparent: true, opacity: p.spotEdgeOpacity }),
  );
  outline.position.y = 0.06;
  group.add(outline);

  const prefix = spot.type === 'DISABLED' ? '♿ ' : spot.type === 'EMERGENCY' ? '✚ ' : '';
  const label = makeTextSprite(`${prefix}${spot.spotNumber}`, { scale: 0.95, color: p.spotLabel });
  label.position.set(0, 0.8, 0);
  group.add(label);

  if (spot.status === 'OCCUPIED') group.add(buildCar(spot));
  return group;
}

/** Chunky clip-art car: body, cabin with windows, four wheels. */
function buildCar(spot: ParkingSpot): THREE.Group {
  const car = new THREE.Group();
  const hash = [...spot.ID].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const paint = new THREE.MeshStandardMaterial({
    color: CAR_COLORS[hash % CAR_COLORS.length], roughness: 0.35, metalness: 0.15,
  });
  const glass = new THREE.MeshStandardMaterial({ color: 0xbfe3ff, roughness: 0.15 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.9 });

  const w = spot.width * 0.62, l = spot.length * 0.66;
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, 0.5, l), paint);
  body.position.y = 0.42; body.castShadow = true; car.add(body);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 0.4, l * 0.5), glass);
  cabin.position.set(0, 0.84, -l * 0.04); cabin.castShadow = true; car.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.08, l * 0.54), paint);
  roof.position.set(0, 1.06, -l * 0.04); car.add(roof);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.32, 0.06), glass);
  windshield.position.set(0, 0.86, l * 0.24);
  windshield.rotation.x = -0.35;
  car.add(windshield);
  const lightMat = new THREE.MeshStandardMaterial({
    color: 0xfff3c2, emissive: 0xffe28a, emissiveIntensity: 0.5,
  });
  for (const side of [-1, 1]) {
    const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.06), lightMat);
    headlight.position.set(side * w * 0.32, 0.5, l * 0.51);
    car.add(headlight);
  }

  for (const dx of [-1, 1]) for (const dz of [-1, 1]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.18, 12), rubber);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(dx * w * 0.52, 0.22, dz * l * 0.32);
    car.add(wheel);
  }
  return car;
}
