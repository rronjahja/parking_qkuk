import { useApp } from '../../store';
import { STATUS_HEX, STATUS_LABEL } from '../../types/status';
import { T } from '../../i18n/sq';
import { routeToSpot } from './guidance';

/** Details for the selected spot + "Guide me here". */
export function SpotInfoPanel() {
  const selected = useApp((s) => s.selected);
  const spots = useApp((s) => s.spots);
  const setRoute = useApp((s) => s.setRoute);
  const focusOn = useApp((s) => s.focusOn);

  const spot = selected?.kind === 'spot' ? spots.find((sp) => sp.ID === selected.id) : undefined;
  if (!spot) return null;

  return (
    <aside className="panel side-panel">
      <h3>{T.spot} {spot.spotNumber}</h3>
      <p style={{ margin: '0 0 10px' }}>
        <span
          className="status-chip"
          style={{ background: `${STATUS_HEX[spot.status]}22`, color: STATUS_HEX[spot.status] }}
        >
          ● {STATUS_LABEL[spot.status]}
        </span>
      </p>
      <p className="hint" style={{ margin: '0 0 4px' }}>{T.zone}: {spot.zoneName ?? '—'}</p>
      <p className="hint" style={{ margin: '0 0 12px' }}>
        {T.updated}: {spot.lastChangedAt ? new Date(spot.lastChangedAt).toLocaleTimeString() : '—'}
      </p>
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          className="btn primary"
          disabled={spot.status !== 'FREE'}
          onClick={() => {
            setRoute(routeToSpot(spot));
            focusOn(spot.positionX, spot.positionZ);
          }}
        >
          {T.guideMe}
        </button>
        <button className="btn" onClick={() => setRoute(null)}>{T.clearRoute}</button>
      </div>
      {spot.status !== 'FREE' && (
        <p className="hint" style={{ marginTop: 10 }}>{T.onlyFreeGuide}</p>
      )}
    </aside>
  );
}
