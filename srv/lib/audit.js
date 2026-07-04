'use strict';

const cds = require('@sap/cds');

/**
 * Records one occupancy change in the audit log.
 * Every status change — manual, undo, or (later) camera AI — goes through here.
 *
 * @returns the inserted event, including its generated ID and timestamp.
 */
async function recordStatusChange({ spotId, oldStatus, newStatus, changedBy, source }) {
  const { OccupancyEvents } = cds.entities('hospital.parking');
  const event = {
    ID: cds.utils.uuid(),
    spot_ID: spotId,
    oldStatus,
    newStatus,
    changedBy,
    changedAt: new Date().toISOString(),
    source: source ?? 'ADMIN_MANUAL',
  };
  await INSERT.into(OccupancyEvents).entries(event);
  return event;
}

module.exports = { recordStatusChange };
