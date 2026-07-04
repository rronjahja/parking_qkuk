import * as THREE from 'three';
import { ndcFromEvent } from './groundPlane';

export type PickResult =
  | { kind: 'spot' | 'element'; id: string; object: THREE.Object3D }
  | { kind: 'ground'; x: number; z: number }
  | null;

const raycaster = new THREE.Raycaster();

/** Raycasts scene objects first, then the ground. Walks up the parent chain to
 *  find the owning group (meshes inside a spot/element carry no ids themselves). */
export function pick(
  event: PointerEvent,
  dom: HTMLElement,
  camera: THREE.Camera,
  candidates: THREE.Object3D[],
  ground: THREE.Mesh,
): PickResult {
  const ndc = ndcFromEvent(event, dom);
  raycaster.setFromCamera(ndc, camera);

  for (const intersection of raycaster.intersectObjects(candidates, true)) {
    let node: THREE.Object3D | null = intersection.object;
    while (node) {
      const { kind, id } = node.userData as { kind?: 'spot' | 'element'; id?: string };
      if (kind && id) return { kind, id, object: node };
      node = node.parent;
    }
  }

  const [groundHit] = raycaster.intersectObject(ground);
  if (groundHit) return { kind: 'ground', x: groundHit.point.x, z: groundHit.point.z };
  return null;
}
