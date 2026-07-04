import { useEffect, useRef } from 'react';
import { ParkingScene } from './ParkingScene';
import { useApp } from '../store';
import {
  handleElementClick, handleGroundClick, handleObjectMoved, handleSpotClick,
} from '../store/sceneActions';

/** Thin React wrapper: mounts the imperative scene once, then mirrors store
 *  state (spots, elements, badges, selection, route, theme) into it. */
export function SceneCanvas({ editable = false }: { editable?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<ParkingScene | null>(null);

  const spots = useApp((s) => s.spots);
  const zones = useApp((s) => s.zones);
  const elements = useApp((s) => s.elements);
  const selected = useApp((s) => s.selected);
  const routePoints = useApp((s) => s.routePoints);
  const userPin = useApp((s) => s.userPin);
  const zoneFilter = useApp((s) => s.zoneFilter);
  const focusTarget = useApp((s) => s.focusTarget);
  const theme = useApp((s) => s.theme);

  useEffect(() => {
    if (!containerRef.current) return;
    const scene = new ParkingScene(containerRef.current, {
      onSpotClick: handleSpotClick,
      onElementClick: handleElementClick,
      onGroundClick: handleGroundClick,
      onObjectMoved: handleObjectMoved,
    }, useApp.getState().theme);
    sceneRef.current = scene;
    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => { sceneRef.current?.setSpots(spots); }, [spots]);
  useEffect(() => { sceneRef.current?.setElements(elements); }, [elements]);
  useEffect(() => { sceneRef.current?.setZoneBadges(zones, spots); }, [zones, spots]);
  useEffect(() => { sceneRef.current?.setSelected(selected); }, [selected, spots, elements]);
  useEffect(() => { sceneRef.current?.setRoute(routePoints); }, [routePoints]);
  useEffect(() => { sceneRef.current?.setUserPin(userPin); }, [userPin]);
  useEffect(() => { sceneRef.current?.setEditable(editable); }, [editable]);
  useEffect(() => { sceneRef.current?.setZoneFilter(zoneFilter, spots); }, [zoneFilter, spots]);
  useEffect(() => {
    if (focusTarget) sceneRef.current?.focusOn(focusTarget.x, focusTarget.z);
  }, [focusTarget]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    scene.setTheme(theme);
    scene.setSpots(spots);
    scene.setElements(elements);
    scene.setZoneBadges(zones, spots);
    scene.setSelected(selected);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme]);

  return <div ref={containerRef} className="scene-canvas" />;
}
