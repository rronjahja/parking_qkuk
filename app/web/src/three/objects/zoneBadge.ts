import * as THREE from 'three';

/** Two-line billboard badge floating over a parking zone:
 *  line 1 = zone name, line 2 = "X të lira · Y të zëna". */
export function makeZoneBadge(title: string, counts: string, freeCount: number): THREE.Sprite {
  const canvas = document.createElement('canvas');
  const measure = canvas.getContext('2d')!;
  const titleFont = '700 42px "Barlow Semi Condensed", sans-serif';
  const countFont = '600 38px "IBM Plex Mono", monospace';
  measure.font = titleFont;
  const w1 = measure.measureText(title).width;
  measure.font = countFont;
  const w2 = measure.measureText(counts).width;

  const pad = 26;
  canvas.width = Math.ceil(Math.max(w1, w2)) + pad * 2;
  canvas.height = 42 + 38 + pad * 2;

  const c = canvas.getContext('2d')!;
  c.fillStyle = 'rgba(255,255,255,0.95)';
  c.strokeStyle = freeCount > 0 ? '#22c55e' : '#ef4444';
  c.lineWidth = 6;
  c.beginPath();
  c.roundRect(3, 3, canvas.width - 6, canvas.height - 6, 20);
  c.fill();
  c.stroke();

  c.textAlign = 'center';
  c.fillStyle = '#1d2a38';
  c.font = titleFont;
  c.fillText(title, canvas.width / 2, pad + 34);
  c.fillStyle = freeCount > 0 ? '#15803d' : '#b91c1c';
  c.font = countFont;
  c.fillText(counts, canvas.width / 2, pad + 42 + 34);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false }),
  );
  const k = 5.4 / canvas.height;
  sprite.scale.set(canvas.width * k, canvas.height * k, 1);
  sprite.renderOrder = 10;
  return sprite;
}
