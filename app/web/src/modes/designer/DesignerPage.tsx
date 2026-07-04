import { useEffect, useState } from 'react';
import { SceneCanvas } from '../../three/SceneCanvas';
import { LoginGate } from '../monitor/LoginGate';
import { Toolbox } from './Toolbox';
import { PropertyPanel } from './PropertyPanel';
import { useApp } from '../../store';
import { designerApi } from '../../api/designerApi';
import { T } from '../../i18n/sq';

const DEG15 = Math.PI / 12;

function DesignerTools() {
  const dirty = useApp((s) => s.dirty);
  const showToast = useApp((s) => s.showToast);
  const markSaved = useApp((s) => s.markSaved);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'r') return;
      if ((event.target as HTMLElement).tagName === 'INPUT') return;
      const s = useApp.getState();
      if (!s.selected) return;
      if (s.selected.kind === 'spot') {
        const spot = s.spots.find((sp) => sp.ID === s.selected!.id);
        if (spot) s.updateSpot(spot.ID, { rotation: spot.rotation + DEG15 });
      } else {
        const el = s.elements.find((e) => e.ID === s.selected!.id);
        if (el) s.updateElement(el.ID, { rotation: el.rotation + DEG15 });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const save = async () => {
    const s = useApp.getState();
    setBusy(true);
    try {
      await designerApi.saveLayout(s.spots, s.elements);
      markSaved();
      showToast(T.draftSaved, 'success');
    } catch {
      showToast(T.saveFailed, 'error');
    } finally {
      setBusy(false);
    }
  };

  const publish = async () => {
    setBusy(true);
    try {
      const s = useApp.getState();
      await designerApi.saveLayout(s.spots, s.elements);
      markSaved();
      const version = await designerApi.publishLayout();
      showToast(T.publishedAs(version.versionNumber), 'success');
    } catch {
      showToast(T.publishFailed, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <aside className="panel left-panel">
        <Toolbox />
        <hr style={{ border: 'none', borderTop: '1px solid var(--line)', margin: '12px 0' }} />
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" onClick={save} disabled={busy || !dirty}>
            {dirty ? `${T.saveDraft}*` : T.saved}
          </button>
          <button className="btn primary" onClick={publish} disabled={busy}>
            {T.publish}
          </button>
        </div>
      </aside>
      <aside className="panel side-panel">
        <PropertyPanel />
      </aside>
    </>
  );
}

/** Layout builder: place, move, rotate and edit everything on the map. */
export function DesignerPage() {
  return (
    <LoginGate role="designer">
      <div className="stage">
        <SceneCanvas editable />
        <DesignerTools />
      </div>
    </LoginGate>
  );
}
