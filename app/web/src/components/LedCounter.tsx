import { useApp } from '../store';
import { T } from '../i18n/sq';

/** Garage-entrance style live counter — the app's signature element. */
export function LedCounter() {
  const spots = useApp((s) => s.spots);
  const free = spots.filter((s) => s.status === 'FREE').length;
  const occupied = spots.length - free;

  return (
    <div className="led" role="status" aria-label={`${free} ${T.ledFree}, ${occupied} ${T.ledBusy}`}>
      <div className="free"><span>{T.ledFree}</span> <b>{String(free).padStart(2, '0')}</b></div>
      <div className="occ"><span>{T.ledBusy}</span> <b>{String(occupied).padStart(2, '0')}</b></div>
    </div>
  );
}
