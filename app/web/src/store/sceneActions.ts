import { useApp } from './index';
import { monitorApi } from '../api/monitorApi';
import { T } from '../i18n/sq';
import type { ElementType, MapElement, ParkingSpot } from '../types/parking';

/** Default footprints for elements dropped from the designer toolbox. */
const ELEMENT_DEFAULTS: Partial<Record<ElementType, { sx: number; sy: number; sz: number }>> = {
  ROAD: { sx: 12, sy: 1, sz: 5 },
  PATH: { sx: 8, sy: 1, sz: 1.8 },
  CROSSWALK: { sx: 3, sy: 1, sz: 6.5 },
  BUILDING: { sx: 10, sy: 6, sz: 6 },
  GRASS: { sx: 8, sy: 1, sz: 6 },
  FENCE: { sx: 8, sy: 1, sz: 1 },
  CONSTRUCTION: { sx: 10, sy: 1, sz: 6 },
  HELIPAD: { sx: 9, sy: 1, sz: 9 },
  AMBULANCE: { sx: 2.4, sy: 1, sz: 4.8 },
};

/** Tap on a parking spot — behavior depends on the active mode. */
export function handleSpotClick(id: string): void {
  const s = useApp.getState();
  if (s.mode === 'monitor') {
    const spot = s.spots.find((sp) => sp.ID === id);
    if (spot) void toggleSpot(spot);
  }
  s.select({ kind: 'spot', id });
  if (s.mode === 'visitor') s.setRoute(null);
}

export function handleElementClick(id: string): void {
  const s = useApp.getState();
  if (s.mode === 'designer') s.select({ kind: 'element', id });
}

/** Tap on empty ground — in designer mode with an add-tool this places a new object. */
export function handleGroundClick(x: number, z: number): void {
  const s = useApp.getState();
  if (s.mode !== 'designer') {
    s.select(null);
    return;
  }
  if (s.tool.kind === 'add-spot') {
    s.addSpot(newSpot(x, z));
  } else if (s.tool.kind === 'add-element') {
    s.addElement(newElement(s.tool.elementType, x, z));
  } else {
    s.select(null);
  }
}

/** Object dropped after dragging in the designer. */
export function handleObjectMoved(kind: 'spot' | 'element', id: string, x: number, z: number): void {
  const s = useApp.getState();
  if (s.mode !== 'designer') return;
  if (kind === 'spot') s.updateSpot(id, { positionX: x, positionZ: z });
  else s.updateElement(id, { positionX: x, positionZ: z });
}

/** Monitor one-tap toggle FREE ⇄ OCCUPIED, optimistic with rollback. */
async function toggleSpot(spot: ParkingSpot): Promise<void> {
  const s = useApp.getState();
  const target = spot.status === 'FREE' ? 'OCCUPIED' : 'FREE';
  const previous = spot.status;
  s.patchSpot({ ID: spot.ID, status: target });
  try {
    await monitorApi.setSpotStatus(spot.ID, target);
  } catch {
    useApp.getState().patchSpot({ ID: spot.ID, status: previous });
    useApp.getState().showToast(T.couldNotUpdate(spot.spotNumber), 'error');
  }
}

function newSpot(x: number, z: number): ParkingSpot {
  const s = useApp.getState();
  const count = s.spots.filter((sp) => sp.spotNumber.startsWith('N-')).length;
  return {
    ID: crypto.randomUUID(),
    spotNumber: `N-${String(count + 1).padStart(2, '0')}`,
    zone_ID: s.zones[0]?.ID ?? '',
    status: 'FREE',
    type: 'STANDARD',
    positionX: x, positionY: 0, positionZ: z,
    rotation: 0, width: 2.5, length: 5, floorLevel: 0,
  };
}

function newElement(elementType: ElementType, x: number, z: number): MapElement {
  const d = ELEMENT_DEFAULTS[elementType] ?? { sx: 1, sy: 1, sz: 1 };
  return {
    ID: crypto.randomUUID(),
    elementType,
    label: elementType === 'LABEL' ? 'Etiketë e re' : '',
    positionX: x, positionY: 0, positionZ: z,
    rotation: 0, scaleX: d.sx, scaleY: d.sy, scaleZ: d.sz, floorLevel: 0,
  };
}
