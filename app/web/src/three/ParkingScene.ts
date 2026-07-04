import * as THREE from 'three';
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createScene } from './engine/scene';
import { createCamera, createControls } from './engine/camera';
import { addLights } from './engine/lights';
import { addGround } from './engine/ground';
import { buildSpot } from './objects/spotObject';
import { buildElement } from './objects/elementObject';
import { buildRoute, buildPulseRing } from './objects/routeLine';
import { makeZoneBadge } from './objects/zoneBadge';
import { pick } from './interaction/pointerPicker';
import { intersectGround, ndcFromEvent, snap } from './interaction/groundPlane';
import { getPalette, setActiveTheme, type Theme } from './palette';
import { T } from '../i18n/sq';
import type { MapElement, ParkingSpot, ParkingZone } from '../types/parking';

export interface SceneCallbacks {
  onSpotClick(id: string): void;
  onElementClick(id: string): void;
  onGroundClick(x: number, z: number): void;
  onObjectMoved(kind: 'spot' | 'element', id: string, x: number, z: number): void;
}

/** Owns the Three.js world. React only talks to this class through setters. */
export class ParkingScene {
  private renderer: THREE.WebGLRenderer;
  private scene = createScene();
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private ground: THREE.Mesh;
  private grid: THREE.GridHelper | null = null;
  private theme: Theme = 'light';

  private spotGroups = new Map<string, THREE.Group>();
  private elementGroups = new Map<string, THREE.Group>();
  private spotsRoot = new THREE.Group();
  private elementsRoot = new THREE.Group();
  private routeRoot = new THREE.Group();
  private badgeRoot = new THREE.Group();
  private selectionRing = buildPulseRing(0x1d4ed8);
  private userPinRing = buildPulseRing(0x0d9488);

  private editable = false;
  private dragTarget: THREE.Group | null = null;
  private downAt: { x: number; y: number } | null = null;
  private dragged = false;
  private clock = new THREE.Clock();
  private resizeObserver: ResizeObserver;

  constructor(
    private container: HTMLElement,
    private callbacks: SceneCallbacks,
    theme: Theme = 'light',
  ) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.camera = createCamera(1);
    this.controls = createControls(this.camera, this.renderer.domElement);
    addLights(this.scene);
    this.ground = addGround(this.scene);
    this.scene.add(this.spotsRoot, this.elementsRoot, this.routeRoot, this.badgeRoot);

    this.selectionRing.visible = false;
    this.userPinRing.visible = false;
    this.scene.add(this.selectionRing, this.userPinRing);

    this.setTheme(theme);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDown);
    dom.addEventListener('pointermove', this.onPointerMove);
    dom.addEventListener('pointerup', this.onPointerUp);

    this.renderer.setAnimationLoop(() => this.tick());
  }

  // ------------------------------------------------------------------ theme

  setTheme(theme: Theme): void {
    this.theme = theme;
    setActiveTheme(theme);
    const p = getPalette(theme);
    this.scene.background = new THREE.Color(p.background);
    (this.ground.material as THREE.MeshStandardMaterial).color.setHex(p.ground);
    this.buildGrid();
  }

  private buildGrid(): void {
    const p = getPalette(this.theme);
    if (this.grid) {
      this.scene.remove(this.grid);
      this.grid.geometry.dispose();
      (this.grid.material as THREE.Material).dispose();
    }
    const grid = new THREE.GridHelper(190, 76, p.gridMajor, p.gridMinor);
    const material = grid.material as THREE.Material;
    material.transparent = true;
    material.opacity = p.gridOpacity;
    grid.position.y = 0.005;
    this.scene.add(grid);
    this.grid = grid;
  }

  // ------------------------------------------------------------- data sync

  setSpots(spots: ParkingSpot[]): void {
    this.rebuild(this.spotsRoot, this.spotGroups, spots.map((s) => [s.ID, () => buildSpot(s)]));
  }

  setElements(elements: MapElement[]): void {
    this.rebuild(this.elementsRoot, this.elementGroups, elements.map((e) => [e.ID, () => buildElement(e)]));
  }

  /** Floating per-zone overview: "Parkingu Qendror — 5 të lira". */
  setZoneBadges(zones: ParkingZone[], spots: ParkingSpot[]): void {
    this.badgeRoot.clear();
    for (const zone of zones) {
      const zoneSpots = spots.filter((s) => s.zone_ID === zone.ID);
      if (!zoneSpots.length) continue;
      const cx = zoneSpots.reduce((a, s) => a + s.positionX, 0) / zoneSpots.length;
      const cz = zoneSpots.reduce((a, s) => a + s.positionZ, 0) / zoneSpots.length;
      const free = zoneSpots.filter((s) => s.status === 'FREE').length;
      const badge = makeZoneBadge(zone.name, `${free} ${T.freeWord}`, free);
      badge.position.set(cx, 7.5, cz);
      this.badgeRoot.add(badge);
    }
  }

  private rebuild(
    root: THREE.Group,
    registry: Map<string, THREE.Group>,
    builders: Array<[string, () => THREE.Group]>,
  ): void {
    root.clear();
    registry.clear();
    for (const [id, build] of builders) {
      const group = build();
      registry.set(id, group);
      root.add(group);
    }
  }

  // ---------------------------------------------------------------- state

  setSelected(selection: { kind: 'spot' | 'element'; id: string } | null): void {
    const group = selection
      ? (selection.kind === 'spot' ? this.spotGroups : this.elementGroups).get(selection.id)
      : undefined;
    this.selectionRing.visible = Boolean(group);
    if (group) this.selectionRing.position.set(group.position.x, 0.1, group.position.z);
  }

  setRoute(points: Array<[number, number]> | null): void {
    this.routeRoot.clear();
    if (points && points.length > 1) {
      this.routeRoot.add(buildRoute(points));
      const ring = buildPulseRing();
      const [x, z] = points[points.length - 1];
      ring.position.set(x, 0.1, z);
      this.routeRoot.add(ring);
    }
  }

  setUserPin(pin: { x: number; z: number } | null): void {
    this.userPinRing.visible = Boolean(pin);
    if (pin) this.userPinRing.position.set(pin.x, 0.1, pin.z);
  }

  setEditable(editable: boolean): void {
    this.editable = editable;
  }

  setZoneFilter(zoneId: string | null, spots: ParkingSpot[]): void {
    for (const spot of spots) {
      const group = this.spotGroups.get(spot.ID);
      if (!group) continue;
      const dimmed = zoneId !== null && spot.zone_ID !== zoneId;
      group.traverse((node) => {
        const material = (node as THREE.Mesh).material as THREE.Material | undefined;
        if (material && 'opacity' in material) {
          material.transparent = true;
          material.opacity = dimmed ? 0.12 : material instanceof THREE.SpriteMaterial ? 1 : 0.92;
        }
      });
    }
  }

  /** Slides the view to a point, keeping the current slant and zoom. */
  focusOn(x: number, z: number): void {
    const offset = this.camera.position.clone().sub(this.controls.target);
    this.controls.target.set(x, 0, z);
    this.camera.position.copy(new THREE.Vector3(x, 0, z).add(offset));
  }

  // -------------------------------------------------------------- pointer

  private onPointerDown = (event: PointerEvent): void => {
    this.downAt = { x: event.clientX, y: event.clientY };
    this.dragged = false;
    if (!this.editable) return;

    const result = pick(event, this.renderer.domElement, this.camera,
      [this.spotsRoot, this.elementsRoot], this.ground);
    if (result && result.kind !== 'ground') {
      this.dragTarget = result.object as THREE.Group;
      this.controls.enabled = false;
      this.renderer.domElement.setPointerCapture(event.pointerId);
    }
  };

  private onPointerMove = (event: PointerEvent): void => {
    if (this.downAt) {
      const dx = event.clientX - this.downAt.x;
      const dy = event.clientY - this.downAt.y;
      if (dx * dx + dy * dy > 25) this.dragged = true;
    }
    if (!this.dragTarget) return;
    const point = intersectGround(ndcFromEvent(event, this.renderer.domElement), this.camera);
    if (point) this.dragTarget.position.set(snap(point.x), 0, snap(point.z));
  };

  private onPointerUp = (event: PointerEvent): void => {
    if (this.dragTarget) {
      const { kind, id } = this.dragTarget.userData as { kind: 'spot' | 'element'; id: string };
      const { x, z } = this.dragTarget.position;
      const moved = this.dragged;
      this.dragTarget = null;
      this.controls.enabled = true;
      if (moved) {
        this.callbacks.onObjectMoved(kind, id, x, z);
        return;
      }
    }
    if (this.dragged) return; // pan gesture, not a tap

    const result = pick(event, this.renderer.domElement, this.camera,
      [this.spotsRoot, this.elementsRoot], this.ground);
    if (!result) return;
    if (result.kind === 'ground') this.callbacks.onGroundClick(snap(result.x), snap(result.z));
    else if (result.kind === 'spot') this.callbacks.onSpotClick(result.id);
    else this.callbacks.onElementClick(result.id);
  };

  // ---------------------------------------------------------------- loop

  private tick(): void {
    const t = this.clock.getElapsedTime();
    const pulse = 1 + Math.sin(t * 3.2) * 0.12;
    for (const ring of [this.selectionRing, this.userPinRing]) {
      if (ring.visible) ring.scale.setScalar(pulse);
    }
    this.routeRoot.children.forEach((child) => {
      if (child instanceof THREE.Mesh) child.scale.setScalar(pulse);
    });
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  private resize(): void {
    const { clientWidth, clientHeight } = this.container;
    if (!clientWidth || !clientHeight) return;
    this.renderer.setSize(clientWidth, clientHeight);
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.updateProjectionMatrix();
  }

  dispose(): void {
    this.renderer.setAnimationLoop(null);
    this.resizeObserver.disconnect();
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('pointermove', this.onPointerMove);
    dom.removeEventListener('pointerup', this.onPointerUp);
    this.renderer.dispose();
    dom.remove();
  }
}