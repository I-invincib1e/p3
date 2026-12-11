import * as THREE from 'three';
import type { SolarBodyId } from '@/config/lab/types';

type RGB = [number, number, number];

type CachedPlanetCanvases = {
  surface: HTMLCanvasElement;
  cloud?: HTMLCanvasElement;
  ring?: HTMLCanvasElement;
};

export type OwnedPlanetTextures = {
  map: THREE.CanvasTexture;
  cloudMap?: THREE.CanvasTexture;
  ringMap?: THREE.CanvasTexture;
  markNeedsUpdate: () => void;
  dispose: () => void;
};

// Cache only CPU-generated 2D canvases so each WebGLRenderer owns & disposes its own GPU textures cleanly
const canvasCache = new Map<SolarBodyId, CachedPlanetCanvases>();

// Fast deterministic 3D value noise evaluated on unit-sphere coords for zero UV seams
function hash3(x: number, y: number, z: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function noise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;

  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;

  return nxy0 + (nxy1 - nxy0) * uz;
}

function fbm3(x: number, y: number, z: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * noise3(x * freq, y * freq, z * freq);
    freq *= 2.04;
    amp *= 0.5;
  }
  return value;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function mixRgb(a: RGB, b: RGB, t: number): RGB {
  const k = clamp01(t);
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
}

function samplePalette(stops: [number, RGB][], t: number): RGB {
  const x = clamp01(t);
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, c0] = stops[i];
    const [t1, c1] = stops[i + 1];
    if (x >= t0 && x <= t1) {
      return mixRgb(c0, c1, (x - t0) / Math.max(0.0001, t1 - t0));
    }
  }
  return stops[stops.length - 1][1];
}

function createCanvasTexture(
  canvas: HTMLCanvasElement,
  isColor = true,
  anisotropy = 4,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.max(1, Math.min(4, anisotropy));
  tex.needsUpdate = true;
  return tex;
}

function buildSurfaceCanvas(body: SolarBodyId): HTMLCanvasElement {
  const W = 512;
  const H = 256;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(W, H);
  const data = img.data;

  // Deterministic craters for Mercury & Mars
  const craters =
    body === 'mercury' || body === 'mars'
      ? Array.from({ length: body === 'mercury' ? 36 : 18 }, (_, i) => {
          const theta = hash3(i * 1.7, 3.1, 7.2) * Math.PI * 2;
          const phi = Math.acos(2 * hash3(2.3, i * 2.9, 5.4) - 1);
          return {
            x: Math.sin(phi) * Math.cos(theta),
            y: Math.cos(phi),
            z: Math.sin(phi) * Math.sin(theta),
            r: 0.08 + hash3(9.1, 4.7, i * 3.3) * 0.22,
          };
        })
      : [];

  for (let py = 0; py < H; py++) {
    const v = py / (H - 1);
    const lat = (0.5 - v) * Math.PI; // +PI/2 north pole to -PI/2 south pole
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    const absLat = Math.abs(sinLat);

    for (let px = 0; px < W; px++) {
      const u = px / W;
      const lon = u * Math.PI * 2;
      const sx = cosLat * Math.cos(lon);
      const sy = sinLat;
      const sz = cosLat * Math.sin(lon);

      let rgb: RGB = [180, 180, 190];

      if (body === 'sun') {
        const w1 = fbm3(sx * 3.2, sy * 3.2, sz * 3.2, 4);
        const gran = fbm3(sx * 9.5 + w1 * 1.6, sy * 9.5 - w1 * 1.4, sz * 9.5 + w1, 4);
        const spot = fbm3(sx * 2.4 + 4.1, sy * 2.4, sz * 2.4 - 2.3, 3);
        const t = clamp01(gran * 1.15 - (spot > 0.72 ? (spot - 0.72) * 2.6 : 0));
        rgb = samplePalette(
          [
            [0.0, [95, 22, 6]],
            [0.32, [205, 68, 12]],
            [0.62, [252, 148, 36]],
            [0.86, [255, 214, 118]],
            [1.0, [255, 248, 224]],
          ],
          t,
        );
      } else if (body === 'mercury') {
        let base = fbm3(sx * 3.4, sy * 3.4, sz * 3.4, 4);
        const fine = fbm3(sx * 11, sy * 11, sz * 11, 3);
        let craterDelta = 0;
        for (const c of craters) {
          const d = Math.hypot(sx - c.x, sy - c.y, sz - c.z);
          if (d < c.r) {
            const k = d / c.r;
            if (k < 0.78) craterDelta -= (1 - k / 0.78) * 0.22;
            else craterDelta += Math.sin(((k - 0.78) / 0.22) * Math.PI) * 0.16;
          }
        }
        base = clamp01(base * 0.75 + fine * 0.28 + craterDelta);
        rgb = samplePalette(
          [
            [0.0, [48, 45, 44]],
            [0.45, [118, 112, 108]],
            [0.78, [178, 170, 162]],
            [1.0, [224, 218, 210]],
          ],
          base,
        );
      } else if (body === 'venus') {
        const swirl = fbm3(sx * 2.4, sy * 3.8, sz * 2.4, 4);
        const band = Math.sin(sy * 12 + swirl * 4.2) * 0.5 + 0.5;
        const haze = fbm3(sx * 5.2 + swirl, sy * 5.2, sz * 5.2 - swirl, 3);
        const t = clamp01(band * 0.52 + haze * 0.48);
        rgb = samplePalette(
          [
            [0.0, [112, 74, 34]],
            [0.35, [186, 134, 68]],
            [0.7, [230, 188, 116]],
            [1.0, [252, 234, 188]],
          ],
          t,
        );
      } else if (body === 'earth') {
        const cont = fbm3(sx * 2.1 + 1.4, sy * 2.1 - 0.6, sz * 2.1 + 0.8, 5);
        const detail = fbm3(sx * 7.5, sy * 7.5, sz * 7.5, 3);
        const elev = cont + detail * 0.16 - 0.54;
        if (absLat > 0.86 - detail * 0.08) {
          rgb = [234, 240, 248];
        } else if (elev < 0) {
          const depth = clamp01(-elev * 3.5);
          rgb = mixRgb([36, 118, 172], [11, 34, 78], depth);
        } else {
          const h = clamp01(elev * 3.4);
          const arid = fbm3(sx * 3.5 - 2.1, sy * 3.5, sz * 3.5, 3);
          const lush: RGB = [52, 112, 66];
          const desert: RGB = [174, 148, 98];
          const mountain: RGB = [132, 124, 118];
          const land = mixRgb(lush, desert, clamp01((arid - 0.36) * 2.6 - absLat * 0.5));
          rgb = h > 0.68 ? mixRgb(land, mountain, (h - 0.68) / 0.32) : land;
        }
      } else if (body === 'mars') {
        const terrain = fbm3(sx * 2.6, sy * 2.6, sz * 2.6, 5);
        const dust = fbm3(sx * 7.2 + 2, sy * 7.2, sz * 7.2, 3);
        let t = clamp01(terrain * 0.72 + dust * 0.28);
        for (const c of craters) {
          const d = Math.hypot(sx - c.x, sy - c.y, sz - c.z);
          if (d < c.r) t -= (1 - d / c.r) * 0.14;
        }
        if (absLat > 0.89 - dust * 0.05) {
          rgb = [236, 224, 214];
        } else {
          rgb = samplePalette(
            [
              [0.0, [68, 28, 18]],
              [0.38, [148, 62, 34]],
              [0.72, [206, 108, 64]],
              [1.0, [238, 166, 116]],
            ],
            t,
          );
        }
      } else if (body === 'jupiter') {
        const turb = fbm3(sx * 3.5, sy * 6.5, sz * 3.5, 4);
        const yWarp = sy + (turb - 0.5) * 0.16;
        const zone = Math.sin(yWarp * 20) * 0.5 + 0.5;
        const fine = Math.cos(yWarp * 42 + turb * 5.2) * 0.5 + 0.5;
        const t = clamp01(zone * 0.62 + fine * 0.24 + turb * 0.18);

        // Great Red Spot near southern tropic
        const dxSpot = (lon - 2.2) / 0.36;
        const dySpot = (lat + 0.36) / 0.16;
        const spotDist = Math.hypot(dxSpot, dySpot);

        rgb = samplePalette(
          [
            [0.0, [96, 62, 42]],
            [0.3, [172, 114, 74]],
            [0.58, [224, 192, 154]],
            [0.82, [242, 226, 202]],
            [1.0, [196, 134, 92]],
          ],
          t,
        );
        if (spotDist < 1) {
          const swirlSpot = Math.sin(spotDist * 9) * 0.12;
          rgb = mixRgb(rgb, [196, 76, 48], clamp01((1 - spotDist) * 1.15 + swirlSpot));
        }
      } else if (body === 'saturn') {
        const turb = fbm3(sx * 2.5, sy * 5.2, sz * 2.5, 3);
        const yWarp = sy + (turb - 0.5) * 0.06;
        const band = Math.sin(yWarp * 18) * 0.5 + 0.5;
        const fine = Math.sin(yWarp * 38) * 0.5 + 0.5;
        const t = clamp01(band * 0.55 + fine * 0.2 + turb * 0.25 - absLat * 0.16);
        rgb = samplePalette(
          [
            [0.0, [122, 104, 76]],
            [0.35, [186, 162, 118]],
            [0.7, [228, 206, 158]],
            [1.0, [248, 236, 202]],
          ],
          t,
        );
      } else if (body === 'uranus') {
        const haze = fbm3(sx * 2.2, sy * 4.0, sz * 2.2, 3);
        const band = Math.sin(sy * 9 + haze * 1.1) * 0.5 + 0.5;
        const t = clamp01(band * 0.38 + haze * 0.32 + (1 - absLat) * 0.28);
        rgb = samplePalette(
          [
            [0.0, [74, 158, 174]],
            [0.5, [132, 214, 224]],
            [1.0, [198, 242, 246]],
          ],
          t,
        );
      } else if (body === 'neptune') {
        const turb = fbm3(sx * 3.0, sy * 5.8, sz * 3.0, 4);
        const band = Math.sin(sy * 14 + turb * 2.4) * 0.5 + 0.5;
        const cirrus = fbm3(sx * 8.5 + turb * 2, sy * 16, sz * 8.5, 3);
        const darkSpot = Math.hypot((lon - 3.6) / 0.28, (lat + 0.24) / 0.14);
        const t = clamp01(band * 0.55 + turb * 0.45);
        rgb = samplePalette(
          [
            [0.0, [22, 42, 128]],
            [0.45, [44, 86, 204]],
            [0.85, [86, 146, 246]],
            [1.0, [164, 208, 255]],
          ],
          t,
        );
        if (darkSpot < 1) {
          rgb = mixRgb(rgb, [14, 24, 76], (1 - darkSpot) * 0.65);
        }
        if (cirrus > 0.72) {
          rgb = mixRgb(rgb, [220, 240, 255], clamp01((cirrus - 0.72) * 4.2));
        }
      }

      const idx = (py * W + px) * 4;
      data[idx] = Math.round(rgb[0]);
      data[idx + 1] = Math.round(rgb[1]);
      data[idx + 2] = Math.round(rgb[2]);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas;
}

function buildEarthCloudCanvas(): HTMLCanvasElement {
  const W = 512;
  const H = 256;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(W, H);
  const data = img.data;

  for (let py = 0; py < H; py++) {
    const lat = (0.5 - py / (H - 1)) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    for (let px = 0; px < W; px++) {
      const lon = (px / W) * Math.PI * 2;
      const sx = cosLat * Math.cos(lon);
      const sy = sinLat;
      const sz = cosLat * Math.sin(lon);
      const swirl = fbm3(sx * 2.8, sy * 3.4, sz * 2.8, 3);
      const c = fbm3(sx * 4.6 + swirl * 1.4, sy * 4.6, sz * 4.6 - swirl, 4);
      const alpha = clamp01((c - 0.5) * 3.2);
      const idx = (py * W + px) * 4;
      data[idx] = 246;
      data[idx + 1] = 250;
      data[idx + 2] = 255;
      data[idx + 3] = Math.round(alpha * 205);
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function buildRingCanvas(body: 'saturn' | 'uranus'): HTMLCanvasElement {
  const W = 512;
  const H = 16;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  for (let x = 0; x < W; x++) {
    const t = x / (W - 1);
    let alpha = 0;
    let rgb: RGB = [220, 200, 165];

    if (body === 'saturn') {
      const fine = Math.sin(t * 145) * 0.14 + Math.cos(t * 62) * 0.1;
      if (t < 0.04 || t > 0.98) {
        alpha = 0;
      } else if (t < 0.22) {
        // C Ring (dusky translucent inner ring)
        alpha = 0.24 + fine * 0.3;
        rgb = [152, 138, 118];
      } else if (t < 0.62) {
        // B Ring (bright dense central band)
        alpha = 0.86 + fine * 0.28;
        rgb = mixRgb([238, 222, 186], [202, 180, 140], Math.sin(t * 28) * 0.5 + 0.5);
      } else if (t < 0.7) {
        // Cassini Division (signature dark gap)
        alpha = 0.06;
        rgb = [80, 74, 68];
      } else {
        // A Ring (crisp outer band with Encke dip)
        const encke = Math.abs(t - 0.91) < 0.012 ? 0.14 : 1;
        alpha = (0.64 + fine * 0.22) * encke;
        rgb = [214, 198, 168];
      }
    } else {
      // Uranus delicate translucent ice rings
      const bands =
        (Math.abs(t - 0.22) < 0.04 ? 0.32 : 0) +
        (Math.abs(t - 0.52) < 0.06 ? 0.45 : 0) +
        (Math.abs(t - 0.84) < 0.05 ? 0.58 : 0);
      alpha = bands;
      rgb = [168, 232, 240];
    }

    ctx.fillStyle = `rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}, ${clamp01(alpha).toFixed(3)})`;
    ctx.fillRect(x, 0, 1, H);
  }

  return canvas;
}

function getPlanetCanvases(body: SolarBodyId): CachedPlanetCanvases {
  const existing = canvasCache.get(body);
  if (existing) return existing;

  const entry: CachedPlanetCanvases = {
    surface: buildSurfaceCanvas(body),
  };

  if (body === 'earth') {
    entry.cloud = buildEarthCloudCanvas();
  }
  if (body === 'saturn' || body === 'uranus') {
    entry.ring = buildRingCanvas(body);
  }

  canvasCache.set(body, entry);
  return entry;
}

/**
 * Returns fresh `THREE.CanvasTexture` wrappers backed by cached procedural 2D canvases
 * so each WebGL renderer owns, re-uploads, and disposes its own GPU textures cleanly.
 */
export function createPlanetTextures(body: SolarBodyId, maxAnisotropy = 4): OwnedPlanetTextures {
  const sources = getPlanetCanvases(body);
  const map = createCanvasTexture(sources.surface, true, maxAnisotropy);
  const cloudMap = sources.cloud ? createCanvasTexture(sources.cloud, true, maxAnisotropy) : undefined;
  let ringMap: THREE.CanvasTexture | undefined;
  if (sources.ring) {
    ringMap = createCanvasTexture(sources.ring, true, maxAnisotropy);
    ringMap.wrapS = THREE.ClampToEdgeWrapping;
    ringMap.wrapT = THREE.ClampToEdgeWrapping;
  }

  return {
    map,
    cloudMap,
    ringMap,
    markNeedsUpdate() {
      map.needsUpdate = true;
      if (cloudMap) cloudMap.needsUpdate = true;
      if (ringMap) ringMap.needsUpdate = true;
    },
    dispose() {
      map.dispose();
      cloudMap?.dispose();
      ringMap?.dispose();
    },
  };
}

export function getPlanetTextures(body: SolarBodyId): OwnedPlanetTextures {
  return createPlanetTextures(body, 4);
}
