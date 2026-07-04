'use strict';

const cds = require('@sap/cds');
const hub = require('./lib/hub');

module.exports = class DesignerService extends cds.ApplicationService {
  async init() {
    const { ParkingSpots, MapElements, LayoutVersions, OccupancyEvents } =
      cds.entities('hospital.parking');

    /**
     * Bulk save from the 3D editor.
     * Spots are upserted (their audit history must survive); spots removed in the
     * editor are deleted together with their events. Scenery elements are simply
     * replaced — they carry no history of their own.
     */
    this.on('saveLayout', async (req) => {
      const { spots = [], elements = [] } = req.data;

      const keptIds = spots.map((s) => s.ID);
      const orphaned = await SELECT.from(ParkingSpots).columns('ID')
        .where(keptIds.length ? { ID: { 'not in': keptIds } } : {});
      if (orphaned.length) {
        const ids = orphaned.map((s) => s.ID);
        await DELETE.from(OccupancyEvents).where({ spot_ID: { in: ids } });
        await DELETE.from(ParkingSpots).where({ ID: { in: ids } });
      }
      if (spots.length) await UPSERT.into(ParkingSpots).entries(spots);

      await DELETE.from(MapElements);
      if (elements.length) await INSERT.into(MapElements).entries(elements);

      hub.broadcast('layout.updated', { spots: spots.length, elements: elements.length });
      return `Saved ${spots.length} spots and ${elements.length} elements`;
    });

    /**
     * Publishes the current layout: archives the previously published version and
     * stores a full JSON snapshot for audit/history.
     */
    this.on('publishLayout', async (req) => {
      const [spots, elements, latest] = await Promise.all([
        SELECT.from(ParkingSpots),
        SELECT.from(MapElements),
        SELECT.one.from(LayoutVersions).orderBy('versionNumber desc'),
      ]);

      await UPDATE(LayoutVersions).with({ status: 'ARCHIVED' }).where({ status: 'PUBLISHED' });

      const version = {
        ID: cds.utils.uuid(),
        versionNumber: (latest?.versionNumber ?? 0) + 1,
        status: 'PUBLISHED',
        snapshotJSON: JSON.stringify({ spots, elements }),
        publishedAt: new Date().toISOString(),
        publishedBy: req.user.id,
      };
      await INSERT.into(LayoutVersions).entries(version);

      hub.broadcast('layout.published', { versionNumber: version.versionNumber });
      const { snapshotJSON, ...meta } = version;
      return meta;
    });

    return super.init();
  }
};
