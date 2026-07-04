import { SPOT_STATUSES } from '../types/parking';
import { STATUS_HEX, STATUS_LABEL } from '../types/status';

export function StatusLegend() {
  return (
    <div className="panel legend" aria-label="Legjenda">
      {SPOT_STATUSES.map((status) => (
        <div className="legend-row" key={status}>
          <span className="swatch" style={{ background: STATUS_HEX[status] }} />
          {STATUS_LABEL[status]}
        </div>
      ))}
    </div>
  );
}
