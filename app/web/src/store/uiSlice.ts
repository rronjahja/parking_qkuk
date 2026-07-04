import type { StateCreator } from 'zustand';
import type { ElementType } from '../types/parking';

export type AppMode = 'visitor' | 'monitor' | 'designer';
export type Theme = 'light' | 'dark';
export type Selection = { kind: 'spot' | 'element'; id: string } | null;
export type DesignerTool = { kind: 'select' } | { kind: 'add-spot' } | { kind: 'add-element'; elementType: ElementType };
export type Toast = { message: string; tone: 'info' | 'success' | 'error' } | null;

const THEME_KEY = 'parking-theme';

/** Light is the product default; a saved choice wins. */
export function initialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch { /* storage unavailable */ }
  return 'light';
}

function applyTheme(theme: Theme): void {
  if (typeof document !== 'undefined') document.documentElement.dataset.theme = theme;
  try { localStorage.setItem(THEME_KEY, theme); } catch { /* ignore */ }
}

/** Cross-cutting UI state: mode, theme, selection, entrance, route, toasts. */
export interface UiSlice {
  mode: AppMode;
  theme: Theme;
  selected: Selection;
  entranceId: string | null;    // which of the 4 gates the visitor came through
  routePoints: Array<[number, number]> | null;
  userPin: { x: number; z: number } | null;
  wsConnected: boolean;
  tool: DesignerTool;
  zoneFilter: string | null;
  focusTarget: { x: number; z: number; nonce: number } | null;
  toast: Toast;

  setMode(mode: AppMode): void;
  toggleTheme(): void;
  select(sel: Selection): void;
  setEntrance(id: string | null): void;
  setRoute(points: Array<[number, number]> | null): void;
  setUserPin(pin: UiSlice['userPin']): void;
  setWsConnected(up: boolean): void;
  setTool(tool: DesignerTool): void;
  setZoneFilter(zoneId: string | null): void;
  focusOn(x: number, z: number): void;
  showToast(message: string, tone?: 'info' | 'success' | 'error'): void;
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const createUiSlice: StateCreator<UiSlice, [], [], UiSlice> = (set, get) => ({
  mode: 'visitor',
  theme: initialTheme(),
  selected: null,
  entranceId: null,
  routePoints: null,
  userPin: null,
  wsConnected: false,
  tool: { kind: 'select' },
  zoneFilter: null,
  focusTarget: null,
  toast: null,

  setMode(mode) {
    set({ mode, selected: null, routePoints: null, tool: { kind: 'select' }, zoneFilter: null });
  },
  toggleTheme() {
    const theme: Theme = get().theme === 'dark' ? 'light' : 'dark';
    applyTheme(theme);
    set({ theme });
  },
  select(selected) { set({ selected }); },
  setEntrance(entranceId) { set({ entranceId }); },
  setRoute(routePoints) { set({ routePoints }); },
  setUserPin(userPin) { set({ userPin }); },
  setWsConnected(wsConnected) { set({ wsConnected }); },
  setTool(tool) { set({ tool }); },
  setZoneFilter(zoneFilter) { set({ zoneFilter }); },
  focusOn(x, z) { set({ focusTarget: { x, z, nonce: Date.now() } }); },
  showToast(message, tone = 'info') {
    clearTimeout(toastTimer);
    set({ toast: { message, tone } });
    toastTimer = setTimeout(() => set({ toast: null }), 3500);
  },
});
