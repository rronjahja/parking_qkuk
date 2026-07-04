import { useEffect, useState } from 'react';
import { SceneCanvas } from '../../three/SceneCanvas';
import { LoginGate } from './LoginGate';
import { EventLog } from './EventLog';
import { useApp } from '../../store';
import { monitorApi } from '../../api/monitorApi';
import { T } from '../../i18n/sq';

function MonitorTools() {
  const zones = useApp((s) => s.zones);
  const spots = useApp((s) => s.spots);
  const zoneFilter = useApp((s) => s.zoneFilter);
  const setZoneFilter = useApp((s) => s.setZoneFilter);
  const setEvents = useApp((s) => s.setEvents);
  const select = useApp((s) => s.select);
  const focusOn = useApp((s) => s.focusOn);
  const showToast = useApp((s) => s.showToast);
  const [query, setQuery] = useState('');

  useEffect(() => {
    monitorApi.fetchEvents().then(setEvents).catch(() => showToast(T.eventsLoadFailed, 'error'));
  }, [setEvents, showToast]);

  const search = () => {
    const spot = spots.find((sp) => sp.spotNumber.toLowerCase() === query.trim().toLowerCase());
    if (!spot) {
      showToast(T.spotNotFound(query), 'error');
      return;
    }
    select({ kind: 'spot', id: spot.ID });
    focusOn(spot.positionX, spot.positionZ);
  };

  const undo = async () => {
    try {
      await monitorApi.undoLastChange();
      showToast(T.undone, 'success');
    } catch {
      showToast(T.nothingToUndo, 'error');
    }
  };

  return (
    <>
      <aside className="panel left-panel">
        <p className="hint" style={{ margin: '0 0 10px' }}>{T.clickToggles}</p>
        <h3>{T.zones}</h3>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <button className={`chip ${zoneFilter === null ? 'active' : ''}`} onClick={() => setZoneFilter(null)}>
            {T.all}
          </button>
          {zones.map((zone) => (
            <button
              key={zone.ID}
              className={`chip ${zoneFilter === zone.ID ? 'active' : ''}`}
              onClick={() => setZoneFilter(zone.ID)}
            >
              {zone.name}
            </button>
          ))}
        </div>
        <hr style={{ border: 'none', borderTop: '1px solid var(--line)', margin: '12px 0' }} />
        <div className="field">
          <label htmlFor="spot-search">{T.findSpot}</label>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              id="spot-search"
              placeholder="A-07"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && search()}
            />
            <button className="btn small" onClick={search}>{T.go}</button>
          </div>
        </div>
        <button className="btn" style={{ width: '100%' }} onClick={undo}>{T.undo}</button>
      </aside>
      <aside className="panel side-panel">
        <EventLog />
      </aside>
    </>
  );
}

/** Operator view: one-tap FREE ⇄ OCCUPIED on the live map. */
export function MonitorPage() {
  return (
    <LoginGate role="monitor">
      <div className="stage">
        <SceneCanvas />
        <MonitorTools />
      </div>
    </LoginGate>
  );
}
