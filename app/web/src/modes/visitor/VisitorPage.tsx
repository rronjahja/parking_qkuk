import { SceneCanvas } from '../../three/SceneCanvas';
import { StatusLegend } from '../../components/StatusLegend';
import { EntrancePicker } from './EntrancePicker';
import { SpotInfoPanel } from './SpotInfoPanel';
import { guideToNearestFreeSpot } from './guidance';
import { T } from '../../i18n/sq';

/** Public view: live map, entrance picker, nearest-free guidance. */
export function VisitorPage() {
  return (
    <div className="stage">
      <SceneCanvas />
      <EntrancePicker />
      <StatusLegend />
      <SpotInfoPanel />
      <div className="bottom-center">
        <button className="btn primary" onClick={guideToNearestFreeSpot}>
          {T.nearestFree}
        </button>
      </div>
    </div>
  );
}
