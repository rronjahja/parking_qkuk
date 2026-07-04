import * as THREE from 'three';
import type { MapElement } from '../../types/parking';
import { activePalette } from '../palette';
import { makeTextSprite } from './textSprite';

const mat = (color: number, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...opts });

/** One scenery element, clip-art style. Group carries picking metadata. */
export function buildElement(el: MapElement): THREE.Group {
  const group = new THREE.Group();
  group.position.set(el.positionX, 0, el.positionZ);
  group.rotation.y = el.rotation;
  group.userData = { kind: 'element', id: el.ID, draggable: true };

  switch (el.elementType) {
    case 'ROAD': addRoad(group, el); break;
    case 'PATH': addSlab(group, el.scaleX, el.scaleZ, activePalette().path, 0.05); break;
    case 'CROSSWALK': addCrosswalk(group, el); break;
    case 'BUILDING': addBuilding(group, el); break;
    case 'GRASS': addGrass(group, el); break;
    case 'TREE': addTree(group); break;
    case 'ENTRANCE': addGate(group, 0x0d9488, el.label ?? 'Hyrja'); break;
    case 'EXIT': addGate(group, 0xe0662a, el.label ?? 'Dalja'); break;
    case 'BARRIER': addBarrier(group); break;
    case 'CONE': addCone(group); break;
    case 'CONSTRUCTION': addConstruction(group, el); break;
    case 'FENCE': addFence(group, el); break;
    case 'SIGN': addSign(group, el.label ?? 'P'); break;
    case 'WARNING': addWarning(group); break;
    case 'LABEL': addFloatingLabel(group, el.label ?? 'Etiketë'); break;
    case 'HELIPAD': addHelipad(group, el); break;
    case 'LAMP': addLamp(group); break;
    case 'BENCH': addBench(group); break;
    case 'HYDRANT': addHydrant(group); break;
    case 'AMBULANCE': addAmbulance(group); break;
  }
  return group;
}

function addSlab(group: THREE.Group, sx: number, sz: number, color: number, h: number): void {
  const slab = new THREE.Mesh(new THREE.BoxGeometry(sx, h, sz), mat(color));
  slab.position.y = h / 2;
  slab.receiveShadow = true;
  group.add(slab);
}

/** Asphalt + white dashed centerline along the long axis. */
function addRoad(group: THREE.Group, el: MapElement): void {
  const p = activePalette();
  addSlab(group, el.scaleX, el.scaleZ, p.road, 0.06);
  const horizontal = el.scaleX >= el.scaleZ;
  const length = horizontal ? el.scaleX : el.scaleZ;
  const dashMat = mat(p.roadLine, { roughness: 0.5 });
  const dash = new THREE.BoxGeometry(horizontal ? 1.4 : 0.2, 0.02, horizontal ? 0.2 : 1.4);
  for (let d = -length / 2 + 1.2; d < length / 2 - 1.2; d += 2.8) {
    const seg = new THREE.Mesh(dash, dashMat);
    seg.position.set(horizontal ? d : 0, 0.075, horizontal ? 0 : d);
    group.add(seg);
  }
  if (el.label) {
    const tag = makeTextSprite(el.label, { scale: 1.1, color: p.labelText, background: p.labelBg });
    tag.position.y = 1.1;
    group.add(tag);
  }
}

/** Zebra stripes across the road. */
function addCrosswalk(group: THREE.Group, el: MapElement): void {
  const p = activePalette();
  addSlab(group, el.scaleX, el.scaleZ, p.road, 0.065);
  const stripeMat = mat(p.roadLine, { roughness: 0.5 });
  const stripe = new THREE.BoxGeometry(el.scaleX * 0.85, 0.02, 0.55);
  for (let z = -el.scaleZ / 2 + 0.6; z < el.scaleZ / 2 - 0.3; z += 1.2) {
    const seg = new THREE.Mesh(stripe, stripeMat);
    seg.position.set(0, 0.085, z);
    group.add(seg);
  }
}

/** Cream body, terracotta roof with overhang, blue window bands, dark door. */
function addBuilding(group: THREE.Group, el: MapElement): void {
  const p = activePalette();
  const body = new THREE.Mesh(new THREE.BoxGeometry(el.scaleX, el.scaleY, el.scaleZ), mat(p.building));
  body.position.y = el.scaleY / 2;
  body.castShadow = body.receiveShadow = true;
  group.add(body);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(el.scaleX + 0.7, 0.45, el.scaleZ + 0.7),
    mat(p.buildingRoof, { roughness: 0.6 }),
  );
  roof.position.y = el.scaleY + 0.22;
  roof.castShadow = true;
  group.add(roof);

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(el.scaleX + 0.2, 0.4, el.scaleZ + 0.2), mat(p.buildingBand));
  base.position.y = 0.2;
  group.add(base);

  // individual windows on all four facades, instanced (one draw call)
  const floors = Math.max(1, Math.min(4, Math.round(el.scaleY / 2.4)));
  const winMat = mat(p.buildingWindow, { roughness: 0.2, emissive: p.buildingWindow, emissiveIntensity: 0.14 });
  const winGeo = new THREE.BoxGeometry(0.9, 0.6, 0.08);
  const transforms: THREE.Matrix4[] = [];
  const quarter = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
  for (let f = 0; f < floors; f++) {
    const y = 1.15 + (f * (el.scaleY - 1.5)) / floors;
    const nx = Math.max(1, Math.floor((el.scaleX * 0.8) / 1.7));
    for (let i = 0; i < nx; i++) {
      const x = -((nx - 1) * 1.7) / 2 + i * 1.7;
      for (const side of [-1, 1]) {
        transforms.push(new THREE.Matrix4().setPosition(x, y, side * (el.scaleZ / 2 + 0.05)));
      }
    }
    const nz = Math.max(1, Math.floor((el.scaleZ * 0.7) / 1.7));
    for (let i = 0; i < nz; i++) {
      const z = -((nz - 1) * 1.7) / 2 + i * 1.7;
      for (const side of [-1, 1]) {
        transforms.push(new THREE.Matrix4()
          .makeRotationFromQuaternion(quarter)
          .setPosition(side * (el.scaleX / 2 + 0.05), y, z));
      }
    }
  }
  const windows = new THREE.InstancedMesh(winGeo, winMat, transforms.length);
  transforms.forEach((m, i) => windows.setMatrixAt(i, m));
  group.add(windows);

  const door = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.7, 0.12), mat(0x475569));
  door.position.set(0, 0.85, el.scaleZ / 2 + 0.07);
  group.add(door);

  // entrance canopy
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 1.1), mat(p.buildingRoof));
  canopy.position.set(0, 2.05, el.scaleZ / 2 + 0.55);
  canopy.castShadow = true;
  group.add(canopy);

  // rooftop AC units
  const unitGeo = new THREE.BoxGeometry(1, 0.6, 1);
  const unitMat = mat(0xb9c0cc, { roughness: 0.95 });
  const units = Math.max(1, Math.min(3, Math.round(el.scaleX / 6)));
  for (let i = 0; i < units; i++) {
    const box = new THREE.Mesh(unitGeo, unitMat);
    box.position.set((i - (units - 1) / 2) * 2.4, el.scaleY + 0.75, -el.scaleZ / 5);
    box.castShadow = true;
    group.add(box);
  }

  // red cross on the main hospital block
  if (el.label?.includes('QKUK')) {
    const red = mat(0xe5484d, { emissive: 0xe5484d, emissiveIntensity: 0.4 });
    const beamA = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.28, 2.6), red);
    const beamB = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.28, 0.8), red);
    beamA.position.set(el.scaleX / 4, el.scaleY + 0.6, el.scaleZ / 5);
    beamB.position.copy(beamA.position);
    group.add(beamA, beamB);
  }

  if (el.label) {
    const label = makeTextSprite(el.label, { scale: 1.9, color: p.labelText, background: p.labelBg });
    label.position.y = el.scaleY + 1.6;
    group.add(label);
  }
}

/** Rounded vivid green patch. */
function addGrass(group: THREE.Group, el: MapElement): void {
  const p = activePalette();
  const shape = new THREE.Shape();
  const hx = el.scaleX / 2, hz = el.scaleZ / 2, r = Math.min(1.4, hx, hz);
  shape.moveTo(-hx + r, -hz);
  shape.lineTo(hx - r, -hz); shape.quadraticCurveTo(hx, -hz, hx, -hz + r);
  shape.lineTo(hx, hz - r); shape.quadraticCurveTo(hx, hz, hx - r, hz);
  shape.lineTo(-hx + r, hz); shape.quadraticCurveTo(-hx, hz, -hx, hz - r);
  shape.lineTo(-hx, -hz + r); shape.quadraticCurveTo(-hx, -hz, -hx + r, -hz);
  const patch = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.09, bevelEnabled: false }),
    mat(p.grass, { roughness: 1 }),
  );
  patch.rotation.x = -Math.PI / 2;
  patch.position.y = 0.09;
  patch.receiveShadow = true;
  group.add(patch);
}

function addTree(group: THREE.Group): void {
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.3, 8), mat(0x8a5a3b));
  trunk.position.y = 0.65; trunk.castShadow = true; group.add(trunk);
  const big = new THREE.Mesh(new THREE.SphereGeometry(1.2, 12, 10), mat(0x3ba55d, { roughness: 1 }));
  big.position.y = 2.1; big.castShadow = true; group.add(big);
  const small = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 10), mat(0x2c8a4b, { roughness: 1 }));
  small.position.set(0.55, 2.7, 0.3); group.add(small);
}

function addGate(group: THREE.Group, color: number, label: string): void {
  const p = activePalette();
  const postMat = mat(color, { emissive: color, emissiveIntensity: 0.25 });
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3, 0.4), postMat);
    post.position.set(0, 1.5, side * 3.2); post.castShadow = true; group.add(post);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 6.8), postMat);
  beam.position.y = 3; group.add(beam);
  const sprite = makeTextSprite(label, { scale: 1.6, color: p.labelText, background: p.labelBg });
  sprite.position.y = 4.2; group.add(sprite);
}

function addBarrier(group: THREE.Group): void {
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.1, 0.35), mat(0x6b7280));
  post.position.y = 0.55; group.add(post);
  for (let i = 0; i < 5; i++) {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.8),
      mat(i % 2 === 0 ? 0xe5484d : 0xffffff));
    seg.position.set(0, 1.05, 0.5 + i * 0.8);
    group.add(seg);
  }
}

function addCone(group: THREE.Group): void {
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.26, 0.75, 12), mat(0xff7a1a));
  cone.position.y = 0.42; cone.castShadow = true; group.add(cone);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.14, 12), mat(0xffffff));
  band.position.y = 0.45; group.add(band);
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.55), mat(0xff7a1a));
  foot.position.y = 0.03; group.add(foot);
}

/** Works area: dirt patch, striped boards on posts, one mini cone. */
function addConstruction(group: THREE.Group, el: MapElement): void {
  addSlab(group, el.scaleX, el.scaleZ, 0xc9a36a, 0.07);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const seg = new THREE.Mesh(
        new THREE.BoxGeometry(el.scaleX / 4 - 0.1, 0.5, 0.1),
        mat(i % 2 === 0 ? 0xff7a1a : 0xffffff),
      );
      seg.position.set(-el.scaleX / 2 + el.scaleX / 8 + i * (el.scaleX / 4), 0.85, (side * el.scaleZ) / 2);
      group.add(seg);
    }
    for (const px of [-el.scaleX / 2 + 0.2, el.scaleX / 2 - 0.2]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 0.14), mat(0x8a5a3b));
      post.position.set(px, 0.55, (side * el.scaleZ) / 2);
      group.add(post);
    }
  }
  const mini = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.2, 0.55, 10), mat(0xff7a1a));
  mini.position.set(0, 0.3, 0);
  group.add(mini);
}

/** Posts + two rails along the X axis. */
function addFence(group: THREE.Group, el: MapElement): void {
  const steel = mat(0x9aa4b2);
  for (let x = -el.scaleX / 2; x <= el.scaleX / 2; x += 2.4) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.1, 0.14), steel);
    post.position.set(x, 0.55, 0);
    group.add(post);
  }
  for (const y of [0.5, 0.95]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(el.scaleX, 0.08, 0.08), steel);
    rail.position.y = y;
    group.add(rail);
  }
}

function addSign(group: THREE.Group, label: string): void {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 8), mat(0x8a94a7));
  pole.position.y = 1.3; group.add(pole);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 0.12),
    mat(0x1d4ed8, { emissive: 0x1d4ed8, emissiveIntensity: 0.25 }));
  panel.position.y = 3; group.add(panel);
  const sprite = makeTextSprite(label, { scale: 1.25, color: '#ffffff' });
  sprite.position.set(0, 3, 0.15); group.add(sprite);
}

/** Yellow warning triangle on a pole. */
function addWarning(group: THREE.Group): void {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.9, 8), mat(0x8a94a7));
  pole.position.y = 0.95; group.add(pole);
  const tri = new THREE.Mesh(
    new THREE.CylinderGeometry(0, 0.85, 0.12, 3),
    mat(0xffcc00, { emissive: 0xffcc00, emissiveIntensity: 0.2 }),
  );
  tri.rotation.x = Math.PI / 2;
  tri.position.y = 2.2;
  group.add(tri);
  const mark = makeTextSprite('!', { scale: 0.8, color: '#1d2a38' });
  mark.position.set(0, 2.2, 0.12);
  group.add(mark);
}

function addFloatingLabel(group: THREE.Group, label: string): void {
  const p = activePalette();
  const sprite = makeTextSprite(label, { scale: 1.8, color: p.labelText, background: p.labelBg });
  sprite.position.y = 1.6;
  group.add(sprite);
}

/** Dark disc, white ring, big H. */
function addHelipad(group: THREE.Group, el: MapElement): void {
  const r = el.scaleX / 2;
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.1, 36), mat(0x3d4757));
  pad.position.y = 0.05; pad.receiveShadow = true; group.add(pad);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.78, 0.14, 8, 40), mat(0xffffff));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.11; group.add(ring);
  const h = makeTextSprite('H', { scale: 2.6, color: '#ffffff' });
  h.position.y = 0.6; group.add(h);
}

/** Street lamp: pole, arm, warm head. Rotate so the arm reaches over the road. */
function addLamp(group: THREE.Group): void {
  const steel = mat(0x6b7280);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.4, 8), steel);
  pole.position.y = 1.7; pole.castShadow = true; group.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.08), steel);
  arm.position.set(0.55, 3.36, 0); group.add(arm);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.26),
    mat(0xfff1c4, { emissive: 0xffd66e, emissiveIntensity: 0.5 }));
  head.position.set(1.1, 3.3, 0); group.add(head);
}

/** Park bench facing -Z. */
function addBench(group: THREE.Group): void {
  const wood = mat(0x9a6a45, { roughness: 0.9 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.09, 0.5), wood);
  seat.position.y = 0.45; group.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 0.08), wood);
  back.position.set(0, 0.75, 0.24); group.add(back);
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.46), mat(0x374151));
    leg.position.set(side * 0.78, 0.22, 0); group.add(leg);
  }
}

/** Little red fire hydrant. */
function addHydrant(group: THREE.Group): void {
  const red = mat(0xd33b40, { roughness: 0.5 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.55, 10), red);
  body.position.y = 0.28; group.add(body);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), red);
  cap.position.y = 0.6; group.add(cap);
  for (const side of [-1, 1]) {
    const nub = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.12), red);
    nub.position.set(side * 0.2, 0.42, 0); group.add(nub);
  }
}

/** Parked ambulance: white van, red stripe, side crosses, light bar. */
function addAmbulance(group: THREE.Group): void {
  const white = mat(0xf8fafc, { roughness: 0.4 });
  const glass = mat(0xbfe3ff, { roughness: 0.15 });
  const red = mat(0xe5484d, { emissive: 0xe5484d, emissiveIntensity: 0.2 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.15, 4.6), white);
  body.position.y = 0.85; body.castShadow = true; group.add(body);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.6, 1.1), glass);
  cab.position.set(0, 1.15, 1.85); group.add(cab);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.2, 4.62), red);
  stripe.position.y = 0.78; group.add(stripe);
  for (const side of [-1, 1]) {
    const beamA = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 0.16), red);
    const beamB = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.55), red);
    beamA.position.set(side * 1.14, 1.15, -0.6);
    beamB.position.copy(beamA.position);
    group.add(beamA, beamB);
  }
  const lightBar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 0.3),
    mat(0x1d4ed8, { emissive: 0x2563eb, emissiveIntensity: 0.6 }));
  lightBar.position.set(0, 1.5, 1.7); group.add(lightBar);
  const rubber = mat(0x1f2937, { roughness: 0.9 });
  for (const dx of [-1, 1]) for (const dz of [-1, 1]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 12), rubber);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(dx * 1.12, 0.3, dz * 1.5);
    group.add(wheel);
  }
}
