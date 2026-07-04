import { API } from '../config';
import { request, requestList } from './http';
import type { LayoutVersion, MapElement, ParkingSpot } from '../types/parking';

const spotDraft = (s: ParkingSpot) => ({
  ID: s.ID, spotNumber: s.spotNumber, zone_ID: s.zone_ID, status: s.status, type: s.type,
  positionX: s.positionX, positionY: s.positionY, positionZ: s.positionZ,
  rotation: s.rotation, width: s.width, length: s.length, floorLevel: s.floorLevel,
});

const elementDraft = (e: MapElement) => ({
  ID: e.ID, elementType: e.elementType, label: e.label ?? '',
  positionX: e.positionX, positionY: e.positionY, positionZ: e.positionZ,
  rotation: e.rotation, scaleX: e.scaleX, scaleY: e.scaleY, scaleZ: e.scaleZ,
  floorLevel: e.floorLevel,
});

/** Role-protected API for layout designers (LayoutDesigner). */
export const designerApi = {
  probe: () => requestList<LayoutVersion>(`${API.designer}/Versions?$top=1`),

  saveLayout: (spots: ParkingSpot[], elements: MapElement[]) =>
    request<{ value: string }>(`${API.designer}/saveLayout`, {
      method: 'POST',
      body: JSON.stringify({ spots: spots.map(spotDraft), elements: elements.map(elementDraft) }),
    }),

  publishLayout: () =>
    request<LayoutVersion>(`${API.designer}/publishLayout`, { method: 'POST', body: '{}' }),

  fetchVersions: () => requestList<LayoutVersion>(`${API.designer}/Versions?$top=10`),
};
