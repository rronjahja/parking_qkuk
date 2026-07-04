import type { StateCreator } from 'zustand';
import { publicApi } from '../api/publicApi';
import type { MapElement, OccupancyEvent, ParkingSpot, ParkingZone } from '../types/parking';

/** Live parking data plus the designer's local edits (single source of truth). */
export interface ParkingSlice {
  spots: ParkingSpot[];
  zones: ParkingZone[];
  elements: MapElement[];
  events: OccupancyEvent[];
  loaded: boolean;
  dirty: boolean; // unsaved designer edits

  loadAll(): Promise<void>;
  patchSpot(patch: Partial<ParkingSpot> & { ID: string }): void;
  pushEvent(event: OccupancyEvent): void;
  setEvents(events: OccupancyEvent[]): void;

  // Designer edits (local until "Save draft")
  addSpot(spot: ParkingSpot): void;
  removeSpot(id: string): void;
  updateSpot(id: string, patch: Partial<ParkingSpot>): void;
  addElement(element: MapElement): void;
  removeElement(id: string): void;
  updateElement(id: string, patch: Partial<MapElement>): void;
  markSaved(): void;
}

export const createParkingSlice: StateCreator<ParkingSlice, [], [], ParkingSlice> = (set) => ({
  spots: [],
  zones: [],
  elements: [],
  events: [],
  loaded: false,
  dirty: false,

  async loadAll() {
    const [spots, zones, elements] = await Promise.all([
      publicApi.fetchSpots(), publicApi.fetchZones(), publicApi.fetchElements(),
    ]);
    set({ spots, zones, elements, loaded: true, dirty: false });
  },

  patchSpot(patch) {
    set((s) => ({
      spots: s.spots.map((sp) => (sp.ID === patch.ID ? { ...sp, ...patch } : sp)),
    }));
  },

  pushEvent(event) {
    set((s) => ({ events: [event, ...s.events].slice(0, 50) }));
  },

  setEvents(events) {
    set({ events });
  },

  addSpot(spot) {
    set((s) => ({ spots: [...s.spots, spot], dirty: true }));
  },
  removeSpot(id) {
    set((s) => ({ spots: s.spots.filter((sp) => sp.ID !== id), dirty: true }));
  },
  updateSpot(id, patch) {
    set((s) => ({
      spots: s.spots.map((sp) => (sp.ID === id ? { ...sp, ...patch } : sp)),
      dirty: true,
    }));
  },
  addElement(element) {
    set((s) => ({ elements: [...s.elements, element], dirty: true }));
  },
  removeElement(id) {
    set((s) => ({ elements: s.elements.filter((el) => el.ID !== id), dirty: true }));
  },
  updateElement(id, patch) {
    set((s) => ({
      elements: s.elements.map((el) => (el.ID === id ? { ...el, ...patch } : el)),
      dirty: true,
    }));
  },
  markSaved() {
    set({ dirty: false });
  },
});
