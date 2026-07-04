import { API } from '../config';
import { request, requestList } from './http';
import type { Camera, OccupancyEvent, ParkingSpot, SpotStatus } from '../types/parking';

/** Role-protected API for parking monitors (ParkingMonitor). */
export const monitorApi = {
  /** Cheap authenticated GET used by the login form to verify credentials + role. */
  probe: () => requestList<ParkingSpot>(`${API.monitor}/Spots?$top=1`),

  setSpotStatus: (spotId: string, status: SpotStatus) =>
    request<ParkingSpot>(`${API.monitor}/setSpotStatus`, {
      method: 'POST',
      body: JSON.stringify({ spotId, status }),
    }),

  undoLastChange: () =>
    request<ParkingSpot>(`${API.monitor}/undoLastChange`, { method: 'POST', body: '{}' }),

  fetchEvents: (top = 25) =>
    requestList<OccupancyEvent>(`${API.monitor}/Events?$top=${top}&$orderby=changedAt desc`),

  fetchCameras: () => requestList<Camera>(`${API.monitor}/Cameras`),
};
