namespace hospital.parking;

using { cuid, managed } from '@sap/cds/common';
using { hospital.parking.types as t } from './types';

/** The hospital parking area as a whole. */
entity ParkingLots : cuid, managed {
  name        : String(100);
  description : String(255);
  zones       : Composition of many ParkingZones on zones.lot = $self;
}

/** A logical zone inside a lot, e.g. Zone A, Emergency Area. */
entity ParkingZones : cuid, managed {
  name    : String(50);
  color   : String(9);   // optional hex tint used by the UI
  lot     : Association to ParkingLots;
  spots   : Composition of many ParkingSpots on spots.zone = $self;
  cameras : Association to many Cameras on cameras.zone = $self;
}

/** One physical parking spot placed in the 3D scene. */
entity ParkingSpots : cuid, managed {
  spotNumber    : String(20);
  zone          : Association to ParkingZones;
  status        : t.SpotStatus default #FREE;
  type          : t.SpotType   default #STANDARD;
  positionX     : Double default 0;
  positionY     : Double default 0;
  positionZ     : Double default 0;
  rotation      : Double default 0;   // radians around Y
  width         : Double default 2.5; // meters
  length        : Double default 5.0; // meters
  floorLevel    : Integer default 0;
  lastChangedAt : Timestamp;
  lastChangedBy : String(100);
  events        : Association to many OccupancyEvents on events.spot = $self;
}

/** Static scenery placed by the layout designer: roads, buildings, trees, ... */
entity MapElements : cuid, managed {
  elementType  : t.ElementType;
  label        : String(100);
  lot          : Association to ParkingLots;
  positionX    : Double default 0;
  positionY    : Double default 0;
  positionZ    : Double default 0;
  rotation     : Double default 0;
  scaleX       : Double default 1;
  scaleY       : Double default 1;
  scaleZ       : Double default 1;
  floorLevel   : Integer default 0;
  metadataJSON : LargeString;
}

/** Immutable snapshot of the layout, kept for history and audit. */
entity LayoutVersions : cuid {
  versionNumber : Integer;
  status        : t.LayoutStatus default #DRAFT;
  snapshotJSON  : LargeString;    // full spots + elements at publish time
  createdAt     : Timestamp @cds.on.insert: $now;
  publishedAt   : Timestamp;
  publishedBy   : String(100);
}

/** Audit log entry for every single status change of a spot. */
entity OccupancyEvents : cuid {
  spot      : Association to ParkingSpots;
  oldStatus : t.SpotStatus;
  newStatus : t.SpotStatus;
  changedBy : String(100);
  changedAt : Timestamp @cds.on.insert: $now;
  source    : t.EventSource default #ADMIN_MANUAL;
}

/** Optional camera metadata: which camera covers which zone. */
entity Cameras : cuid, managed {
  name        : String(50);
  description : String(255);
  streamUrl   : String(255);
  zone        : Association to ParkingZones;
  positionX   : Double default 0;
  positionY   : Double default 0;
  rotation    : Double default 0;
}
