import { useApp } from '../../store';
import { T } from '../../i18n/sq';
import type { MapElement, ParkingSpot } from '../../types/parking';

const MAIN_ROAD_Z = 13; // Qendra Spitalore — the campus spine

export function entrances(): MapElement[] {
  return useApp.getState().elements.filter((e) => e.elementType === 'ENTRANCE');
}

/** The gate the visitor said they used, else the first one. */
export function activeEntrance(): MapElement | undefined {
  const s = useApp.getState();
  const all = entrances();
  return all.find((e) => e.ID === s.entranceId) ?? all[0];
}

/** Route: entrance → along its own road → along the main road → into the bay.
 *  Consecutive duplicate points are removed. */
export function routeToSpot(spot: ParkingSpot): Array<[number, number]> {
  const gate = activeEntrance();
  const ex = gate?.positionX ?? -72;
  const ez = gate?.positionZ ?? MAIN_ROAD_Z;
  const raw: Array<[number, number]> = [
    [ex, ez],
    [ex, MAIN_ROAD_Z],
    [spot.positionX, MAIN_ROAD_Z],
    [spot.positionX, spot.positionZ],
  ];
  return raw.filter(([x, z], i) => i === 0 || x !== raw[i - 1][0] || z !== raw[i - 1][1]);
}

/** Nearest FREE spot to the chosen entrance: select, route, focus. */
export function guideToNearestFreeSpot(): void {
  const s = useApp.getState();
  const gate = activeEntrance();
  const ex = gate?.positionX ?? -72;
  const ez = gate?.positionZ ?? MAIN_ROAD_Z;
  const free = s.spots
    .filter((sp) => sp.status === 'FREE' && sp.type !== 'EMERGENCY')
    .sort(
      (a, b) =>
        Math.hypot(a.positionX - ex, a.positionZ - ez) -
        Math.hypot(b.positionX - ex, b.positionZ - ez),
    );
  const nearest = free[0];
  if (!nearest) {
    s.showToast(T.noFreeSpots, 'error');
    return;
  }
  s.select({ kind: 'spot', id: nearest.ID });
  s.setRoute(routeToSpot(nearest));
  s.focusOn(nearest.positionX, nearest.positionZ);
  s.showToast(`${T.spot} ${nearest.spotNumber} ${T.followLine}`, 'success');
}

/** Visitor picked a gate: remember it, pin them there, focus there. */
export function chooseEntrance(id: string): void {
  const s = useApp.getState();
  const gate = entrances().find((e) => e.ID === id);
  if (!gate) return;
  s.setEntrance(id);
  s.setUserPin({ x: gate.positionX, z: gate.positionZ });
  s.focusOn(gate.positionX, gate.positionZ);
  s.showToast(`${gate.label} — ${T.youAreHere}`);
}
