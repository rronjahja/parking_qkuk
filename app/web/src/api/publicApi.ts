import { API } from '../config';
import { requestList } from './http';
import type { MapElement, ParkingSpot, ParkingZone } from '../types/parking';

/** Anonymous read-only API for the visitor view. */
export const publicApi = {
  fetchSpots: () => requestList<ParkingSpot>(`${API.public}/Spots?$top=500`),
  fetchZones: () => requestList<ParkingZone>(`${API.public}/Zones`),
  fetchElements: () => requestList<MapElement>(`${API.public}/Elements?$top=500`),
};
