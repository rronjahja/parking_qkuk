import { create } from 'zustand';
import { createParkingSlice, type ParkingSlice } from './parkingSlice';
import { createUiSlice, type UiSlice } from './uiSlice';
import { createAuthSlice, type AuthSlice } from './authSlice';

export type AppState = ParkingSlice & UiSlice & AuthSlice;

/** Single app store composed of focused slices. */
export const useApp = create<AppState>()((...args) => ({
  ...createParkingSlice(...args),
  ...createUiSlice(...args),
  ...createAuthSlice(...args),
}));
