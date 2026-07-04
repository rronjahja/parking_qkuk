using {
  hospital.parking.ParkingSpots    as ParkingSpots,
  hospital.parking.ParkingZones    as ParkingZones,
  hospital.parking.Cameras         as CamerasEntity,
  hospital.parking.OccupancyEvents as OccupancyEvents
} from '../db/schema';
using {hospital.parking.types.SpotStatus as SpotStatus} from '../db/types';

/**
 * Operational API for parking monitors.
 * Requires the `ParkingMonitor` role (XSUAA in production, mocked locally).
 */
@path    : '/api/monitor'
@requires: 'ParkingMonitor'
service MonitorService {

  @readonly
  entity Spots   as projection on ParkingSpots;

  @readonly
  entity Zones   as
    projection on ParkingZones {
      ID,
      name,
      color
    };

  @readonly
  entity Cameras as projection on CamerasEntity;

  @readonly
  entity Events  as
    projection on OccupancyEvents {
      *,
      spot.spotNumber as spotNumber
    }
    order by
      changedAt desc;

  /** One-click status change. Writes an OccupancyEvent and broadcasts via WebSocket. */
  action setSpotStatus(spotId: UUID, status: SpotStatus) returns Spots;

  /** Reverts the most recent status change (audit-logged as SYSTEM). */
  action undoLastChange()                                returns Spots;
}
