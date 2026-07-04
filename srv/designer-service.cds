using {
  hospital.parking.ParkingSpots   as ParkingSpots,
  hospital.parking.MapElements    as MapElements,
  hospital.parking.ParkingZones   as ParkingZones,
  hospital.parking.LayoutVersions as LayoutVersions
} from '../db/schema';
using {
  hospital.parking.types.SpotStatus  as SpotStatus,
  hospital.parking.types.SpotType    as SpotType,
  hospital.parking.types.ElementType as ElementType
} from '../db/types';

/**
 * Layout builder API for system administrators.
 * Requires the `LayoutDesigner` role.
 */
@path    : '/api/designer'
@requires: 'LayoutDesigner'
service DesignerService {

  entity Spots    as projection on ParkingSpots;
  entity Elements as projection on MapElements;
  entity Zones    as projection on ParkingZones;

  @readonly
  entity Versions as
    projection on LayoutVersions {
      ID,
      versionNumber,
      status,
      createdAt,
      publishedAt,
      publishedBy
    }
    order by
      versionNumber desc;

  /** Everything needed to persist one spot from the 3D editor. */
  type SpotDraft {
    ID         : UUID;
    spotNumber : String(20);
    zone_ID    : UUID;
    status     : SpotStatus;
    type       : SpotType;
    positionX  : Double;
    positionY  : Double;
    positionZ  : Double;
    rotation   : Double;
    width      : Double;
    length     : Double;
    floorLevel : Integer;
  }

  /** Everything needed to persist one scenery element from the 3D editor. */
  type ElementDraft {
    ID          : UUID;
    elementType : ElementType;
    label       : String(100);
    positionX   : Double;
    positionY   : Double;
    positionZ   : Double;
    rotation    : Double;
    scaleX      : Double;
    scaleY      : Double;
    scaleZ      : Double;
    floorLevel  : Integer;
  }

  /** Bulk-saves the current draft layout (upserts spots, replaces elements). */
  action saveLayout(spots: many SpotDraft, elements: many ElementDraft) returns String;

  /** Freezes the current layout as a new published version and archives the previous one. */
  action publishLayout()                                                returns Versions;
}
