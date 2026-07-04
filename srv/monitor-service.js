'use strict';

const cds = require('@sap/cds');
const hub = require('./lib/hub');
const { recordStatusChange } = require('./lib/audit');

module.exports = class MonitorService extends cds.ApplicationService {
  async init() {
    const { ParkingSpots, OccupancyEvents } = cds.entities('hospital.parking');

    /** Applies a status to a spot, logs it, broadcasts it, returns the updated spot. */
    const applyStatus = async (spotId, status, changedBy, source) => {
      const spot = await SELECT.one.from(ParkingSpots).where({ ID: spotId });
      if (!spot) return cds.error(404, `Parking spot ${spotId} not found`);
      if (spot.status === status) return spot; // idempotent no-op

      const lastChangedAt = new Date().toISOString();
      await UPDATE(ParkingSpots, spotId).with({ status, lastChangedAt, lastChangedBy: changedBy });
      const event = await recordStatusChange({
        spotId, oldStatus: spot.status, newStatus: status, changedBy, source,
      });

      const updated = { ...spot, status, lastChangedAt, lastChangedBy: changedBy };
      hub.broadcast('spot.updated', { spot: updated, event: { ...event, spotNumber: spot.spotNumber } });
      return updated;
    };

    this.on('setSpotStatus', async (req) => {
      const { spotId, status } = req.data;
      return applyStatus(spotId, status, req.user.id, 'ADMIN_MANUAL');
    });

    this.on('undoLastChange', async (req) => {
      const last = await SELECT.one.from(OccupancyEvents).orderBy('changedAt desc');
      if (!last) return req.reject(404, 'Nothing to undo');
      return applyStatus(last.spot_ID, last.oldStatus, req.user.id, 'SYSTEM');
    });

    return super.init();
  }
};
