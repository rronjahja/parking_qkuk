import { useApp } from '../../store';
import { ELEMENT_TYPES, type ElementType } from '../../types/parking';
import { ELEMENT_NAME, T } from '../../i18n/sq';

const ICONS: Record<ElementType, string> = {
  ROAD: '🛣', PATH: '🚶', CROSSWALK: '🦓', BUILDING: '🏥', GRASS: '🌿', TREE: '🌳',
  ENTRANCE: '⬇', EXIT: '⬆', BARRIER: '🚧', CONE: '🔶', CONSTRUCTION: '🏗',
  FENCE: '🚸', SIGN: '🅿', WARNING: '⚠', LABEL: '🔤', HELIPAD: '🚁',
  LAMP: '💡', BENCH: '🪑', HYDRANT: '🧯', AMBULANCE: '🚑',
};

/** Rich object palette: tap a tool, then tap the ground to place it. */
export function Toolbox() {
  const tool = useApp((s) => s.tool);
  const setTool = useApp((s) => s.setTool);

  const isElement = (t: ElementType) => tool.kind === 'add-element' && tool.elementType === t;

  return (
    <div>
      <h3>{T.toolbox}</h3>
      <div className="tool-grid">
        <button
          className={`tool ${tool.kind === 'select' ? 'active' : ''}`}
          onClick={() => setTool({ kind: 'select' })}
        >
          ↖ {T.toolSelect}
        </button>
        <button
          className={`tool ${tool.kind === 'add-spot' ? 'active' : ''}`}
          onClick={() => setTool({ kind: 'add-spot' })}
        >
          ▭ {T.toolSpot}
        </button>
        {ELEMENT_TYPES.map((elementType) => (
          <button
            key={elementType}
            className={`tool ${isElement(elementType) ? 'active' : ''}`}
            onClick={() => setTool({ kind: 'add-element', elementType })}
          >
            {ICONS[elementType]} {ELEMENT_NAME[elementType]}
          </button>
        ))}
      </div>
      <p className="hint" style={{ marginTop: 10 }}>{T.placeHint}</p>
    </div>
  );
}
