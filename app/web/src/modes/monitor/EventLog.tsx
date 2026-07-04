import { useApp } from '../../store';
import { STATUS_HEX } from '../../types/status';
import { T } from '../../i18n/sq';

/** Live audit trail: who set which spot to what, and when. */
export function EventLog() {
  const events = useApp((s) => s.events);

  return (
    <div>
      <h3>{T.recentChanges}</h3>
      {events.length === 0 && <p className="hint">{T.changesAppear}</p>}
      <div className="event-log">
        {events.map((event) => (
          <div className="event-row" key={event.ID}>
            <span className="event-time">
              {new Date(event.changedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            <span className="event-spot">{event.spotNumber ?? '—'}</span>
            <span style={{ color: STATUS_HEX[event.oldStatus] ?? 'inherit' }}>●</span>
            <span className="arrow">→</span>
            <span style={{ color: STATUS_HEX[event.newStatus] ?? 'inherit' }}>●</span>
            <span className="hint">{event.changedBy}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
