import { useApp } from '../../store';
import { SPOT_STATUSES, SPOT_TYPES } from '../../types/parking';
import { STATUS_LABEL } from '../../types/status';
import { ELEMENT_NAME, T } from '../../i18n/sq';

const DEG = 180 / Math.PI;

/** Edit fields for the selected spot or element, plus delete. */
export function PropertyPanel() {
  const selected = useApp((s) => s.selected);
  const spots = useApp((s) => s.spots);
  const elements = useApp((s) => s.elements);
  const zones = useApp((s) => s.zones);
  const updateSpot = useApp((s) => s.updateSpot);
  const updateElement = useApp((s) => s.updateElement);
  const removeSpot = useApp((s) => s.removeSpot);
  const removeElement = useApp((s) => s.removeElement);
  const select = useApp((s) => s.select);

  if (!selected) {
    return (
      <div>
        <h3>{T.properties}</h3>
        <p className="hint">{T.selectHint}</p>
      </div>
    );
  }

  const num = (v: string) => Number.parseFloat(v) || 0;

  if (selected.kind === 'spot') {
    const spot = spots.find((s) => s.ID === selected.id);
    if (!spot) return null;
    const patch = (p: Parameters<typeof updateSpot>[1]) => updateSpot(spot.ID, p);
    return (
      <div>
        <h3>{T.spot} {spot.spotNumber}</h3>
        <div className="field">
          <label>{T.number}</label>
          <input value={spot.spotNumber} onChange={(e) => patch({ spotNumber: e.target.value })} />
        </div>
        <div className="field">
          <label>{T.zone}</label>
          <select value={spot.zone_ID} onChange={(e) => patch({ zone_ID: e.target.value })}>
            {zones.map((z) => <option key={z.ID} value={z.ID}>{z.name}</option>)}
          </select>
        </div>
        <div className="field-row">
          <div className="field">
            <label>{T.type}</label>
            <select value={spot.type} onChange={(e) => patch({ type: e.target.value as typeof spot.type })}>
              {SPOT_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="field">
            <label>{T.statusLbl}</label>
            <select value={spot.status} onChange={(e) => patch({ status: e.target.value as typeof spot.status })}>
              {SPOT_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
            </select>
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label>X</label>
            <input type="number" step="0.5" value={spot.positionX}
              onChange={(e) => patch({ positionX: num(e.target.value) })} />
          </div>
          <div className="field">
            <label>Z</label>
            <input type="number" step="0.5" value={spot.positionZ}
              onChange={(e) => patch({ positionZ: num(e.target.value) })} />
          </div>
        </div>
        <div className="field-row">
          <div className="field">
            <label>{T.widthLbl}</label>
            <input type="number" step="0.1" value={spot.width}
              onChange={(e) => patch({ width: num(e.target.value) })} />
          </div>
          <div className="field">
            <label>{T.lengthLbl}</label>
            <input type="number" step="0.1" value={spot.length}
              onChange={(e) => patch({ length: num(e.target.value) })} />
          </div>
        </div>
        <div className="field">
          <label>{T.rotationLbl}</label>
          <input type="number" step="15" value={Math.round(spot.rotation * DEG)}
            onChange={(e) => patch({ rotation: num(e.target.value) / DEG })} />
        </div>
        <button className="btn" style={{ width: '100%', borderColor: 'var(--danger)' }}
          onClick={() => { removeSpot(spot.ID); select(null); }}>
          {T.deleteSpot}
        </button>
      </div>
    );
  }

  const element = elements.find((e) => e.ID === selected.id);
  if (!element) return null;
  const patch = (p: Parameters<typeof updateElement>[1]) => updateElement(element.ID, p);
  return (
    <div>
      <h3>{ELEMENT_NAME[element.elementType]}</h3>
      <div className="field">
        <label>{T.labelLbl}</label>
        <input value={element.label ?? ''} onChange={(e) => patch({ label: e.target.value })} />
      </div>
      <div className="field-row">
        <div className="field">
          <label>X</label>
          <input type="number" step="0.5" value={element.positionX}
            onChange={(e) => patch({ positionX: num(e.target.value) })} />
        </div>
        <div className="field">
          <label>Z</label>
          <input type="number" step="0.5" value={element.positionZ}
            onChange={(e) => patch({ positionZ: num(e.target.value) })} />
        </div>
      </div>
      <div className="field-row">
        <div className="field">
          <label>{T.widthLbl} X</label>
          <input type="number" step="0.5" value={element.scaleX}
            onChange={(e) => patch({ scaleX: num(e.target.value) })} />
        </div>
        <div className="field">
          <label>{T.widthLbl} Z</label>
          <input type="number" step="0.5" value={element.scaleZ}
            onChange={(e) => patch({ scaleZ: num(e.target.value) })} />
        </div>
      </div>
      <div className="field-row">
        <div className="field">
          <label>{T.heightLbl}</label>
          <input type="number" step="0.5" value={element.scaleY}
            onChange={(e) => patch({ scaleY: num(e.target.value) })} />
        </div>
        <div className="field">
          <label>{T.rotationLbl}</label>
          <input type="number" step="15" value={Math.round(element.rotation * DEG)}
            onChange={(e) => patch({ rotation: num(e.target.value) / DEG })} />
        </div>
      </div>
      <button className="btn" style={{ width: '100%', borderColor: 'var(--danger)' }}
        onClick={() => { removeElement(element.ID); select(null); }}>
        {T.deleteElement}
      </button>
    </div>
  );
}
