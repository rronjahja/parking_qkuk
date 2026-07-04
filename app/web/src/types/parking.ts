/** Domain types mirroring the CAP data model (db/schema.cds). */

export const SPOT_STATUSES = ['FREE', 'OCCUPIED'] as const;
export type SpotStatus = (typeof SPOT_STATUSES)[number];

export const SPOT_TYPES = ['STANDARD', 'DISABLED', 'EMERGENCY', 'STAFF', 'EV_CHARGING'] as const;
export type SpotType = (typeof SPOT_TYPES)[number];

export const ELEMENT_TYPES = [
  'ROAD', 'PATH', 'CROSSWALK', 'BUILDING', 'GRASS', 'TREE', 'ENTRANCE', 'EXIT',
  'BARRIER', 'CONE', 'CONSTRUCTION', 'FENCE', 'SIGN', 'WARNING', 'LABEL', 'HELIPAD', 'LAMP', 'BENCH', 'HYDRANT', 'AMBULANCE',
] as const;
export type ElementType = (typeof ELEMENT_TYPES)[number];

export interface ParkingSpot {
  ID: string;
  spotNumber: string;
  zone_ID: string;
  zoneName?: string;
  status: SpotStatus;
  type: SpotType;
  positionX: number;
  positionY: number;
  positionZ: number;
  rotation: number;
  width: number;
  length: number;
  floorLevel: number;
  lastChangedAt?: string;
  lastChangedBy?: string;
}

export interface MapElement {
  ID: string;
  elementType: ElementType;
  label?: string;
  positionX: number;
  positionY: number;
  positionZ: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  floorLevel: number;
}

export interface ParkingZone {
  ID: string;
  name: string;
  color?: string;
}

export interface OccupancyEvent {
  ID: string;
  spot_ID: string;
  spotNumber?: string;
  oldStatus: SpotStatus;
  newStatus: SpotStatus;
  changedBy: string;
  changedAt: string;
  source: string;
}

export interface LayoutVersion {
  ID: string;
  versionNumber: number;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  createdAt: string;
  publishedAt?: string;
  publishedBy?: string;
}

export interface Camera {
  ID: string;
  name: string;
  description?: string;
  zone_ID?: string;
}
