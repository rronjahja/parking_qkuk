/** Color palettes for the 3D scene. Light is the default and is deliberately
 *  vivid (clip-art / city-builder look). Status colors are theme-independent. */

export type Theme = 'light' | 'dark';

export interface ScenePalette {
  background: number;
  ground: number;
  gridMajor: number;
  gridMinor: number;
  gridOpacity: number;
  spotEdge: number;
  spotEdgeOpacity: number;
  spotLabel: string;
  labelText: string;
  labelBg: string;
  building: number;
  buildingRoof: number;
  buildingWindow: number;
  buildingBand: number;
  road: number;
  roadLine: number;
  path: number;
  grass: number;
}

const LIGHT: ScenePalette = {
  background: 0xeef2e8,
  ground: 0xe4e9da,
  gridMajor: 0xc3ccb8,
  gridMinor: 0xd4dcc9,
  gridOpacity: 0.25,
  spotEdge: 0xffffff,
  spotEdgeOpacity: 0.95,
  spotLabel: '#1d2a38',
  labelText: '#1d2a38',
  labelBg: 'rgba(255,255,255,0.9)',
  building: 0xf6efe1,
  buildingRoof: 0xcf6b4c,
  buildingWindow: 0x9fc4e8,
  buildingBand: 0xded5c2,
  road: 0x4a5160,
  roadLine: 0xffffff,
  path: 0xd9d4c8,
  grass: 0x7cc95f,
};

const DARK: ScenePalette = {
  background: 0x0d1119,
  ground: 0x151b28,
  gridMajor: 0x2a3450,
  gridMinor: 0x1d2536,
  gridOpacity: 0.3,
  spotEdge: 0xdfe6f2,
  spotEdgeOpacity: 0.5,
  spotLabel: '#eaeef6',
  labelText: '#eaeef6',
  labelBg: 'rgba(13,17,25,0.78)',
  building: 0x2b3547,
  buildingRoof: 0x8a4a35,
  buildingWindow: 0xe6c568,
  buildingBand: 0x3d4a63,
  road: 0x1c2434,
  roadLine: 0x8a94a7,
  path: 0x39435a,
  grass: 0x24513c,
};

export const PALETTES: Record<Theme, ScenePalette> = { light: LIGHT, dark: DARK };
export function getPalette(theme: Theme): ScenePalette { return PALETTES[theme]; }

let active: ScenePalette = LIGHT;
export function setActiveTheme(theme: Theme): void { active = PALETTES[theme]; }
export function activePalette(): ScenePalette { return active; }
