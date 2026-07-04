using {
  hospital.parking.ParkingSpots as ParkingSpots,
  hospital.parking.ParkingZones as ParkingZones,
  hospital.parking.MapElements  as MapElements,
  hospital.parking.ParkingLots  as ParkingLots
} from '../db/schema';

/**
 * Anonymous, read-only API consumed by the public visitor app.
 * No authentication required. Exposes no personal data:
 * `lastChangedBy` is deliberately excluded from the projection.
 */
@path: '/api/public'
service PublicService {

  @readonly
  entity Spots    as
    projection on ParkingSpots {
      ID,
      spotNumber,
      zone.ID   as zone_ID,
      zone.name as zoneName,
      status,
      type,
      positionX,
      positionY,
      positionZ,
      rotation,
      width,
      length,
      floorLevel,
      lastChangedAt
    };

  @readonly
  entity Zones    as
    projection on ParkingZones {
      ID,
      name,
      color
    };

  @readonly
  entity Elements as projection on MapElements;

  @readonly
  entity Lots     as
    projection on ParkingLots {
      ID,
      name,
      description
    };
}
