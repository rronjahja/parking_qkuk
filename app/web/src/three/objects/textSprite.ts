import * as THREE from 'three';

interface SpriteOptions {
  fontSize?: number;
  color?: string;
  background?: string | null;
  scale?: number;
}

/** Canvas-based text label rendered as a billboard sprite. */
export function makeTextSprite(text: string, options: SpriteOptions = {}): THREE.Sprite {
  const { fontSize = 44, color = '#eaeef6', background = null, scale = 1 } = options;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const font = `600 ${fontSize}px "IBM Plex Mono", monospace`;
  ctx.font = font;
  const pad = background ? 18 : 4;
  canvas.width = Math.ceil(ctx.measureText(text).width) + pad * 2;
  canvas.height = fontSize + pad * 2;

  const c = canvas.getContext('2d')!;
  if (background) {
    c.fillStyle = background;
    c.beginPath();
    c.roundRect(0, 0, canvas.width, canvas.height, 10);
    c.fill();
  }
  c.font = font;
  c.fillStyle = color;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(text, canvas.width / 2, canvas.height / 2 + 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }),
  );
  const k = (scale * 1.1) / canvas.height;
  sprite.scale.set(canvas.width * k, canvas.height * k, 1);
  return sprite;
}
