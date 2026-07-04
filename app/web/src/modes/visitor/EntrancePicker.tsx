import { useApp } from '../../store';
import { T } from '../../i18n/sq';
import { chooseEntrance, entrances } from './guidance';

/** "Which gate did you come through?" — sets the you-are-here pin. */
export function EntrancePicker() {
  const entranceId = useApp((s) => s.entranceId);
  const elements = useApp((s) => s.elements);
  void elements; // re-render when the layout loads
  const gates = entrances();
  if (!gates.length) return null;

  return (
    <div className="panel left-panel entrance-panel">
      <h3>{T.whereEnter}</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {gates.map((gate) => (
          <button
            key={gate.ID}
            className={`chip ${entranceId === gate.ID ? 'active' : ''}`}
            onClick={() => chooseEntrance(gate.ID)}
          >
            {gate.label}
          </button>
        ))}
      </div>
    </div>
  );
}
