import * as THREE from 'three';

const textureCache = new Map<string, THREE.CanvasTexture>();

function makeCanvas(w = 512, h = 512): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  key: string,
  opts?: { repeatX?: number; repeatY?: number; srgb?: boolean },
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  if (opts?.repeatX || opts?.repeatY) {
    tex.repeat.set(opts.repeatX ?? 1, opts.repeatY ?? 1);
  }
  tex.colorSpace = opts?.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type FacadeKind = 'academic' | 'glass' | 'hostel' | 'warm' | 'concrete';

export interface FacadeTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
}

/**
 * Generates paired procedural PBR maps (diffuse, bump, roughness, night emissive)
 * for realistic architectural walls with mullions, recessed glass, slab bands, and plaster grain.
 */
export function getFacadePBR(kind: FacadeKind, isEvening: boolean): FacadeTextureSet {
  const baseKey = `facade-pbr-${kind}-${isEvening ? 'eve' : 'day'}`;
  const existingMap = textureCache.get(`${baseKey}-map`);
  if (existingMap) {
    return {
      map: existingMap,
      bumpMap: textureCache.get(`facade-pbr-${kind}-bump`)!,
      roughnessMap: textureCache.get(`facade-pbr-${kind}-rough`)!,
      emissiveMap: textureCache.get(`facade-pbr-${kind}-emit`)!,
    };
  }

  const size = 512;
  const [diffC, diff] = makeCanvas(size, size);
  const [bumpC, bump] = makeCanvas(size, size);
  const [roughC, rough] = makeCanvas(size, size);
  const [emitC, emit] = makeCanvas(size, size);

  const rand = mulberry32(
    kind === 'glass' ? 101 : kind === 'hostel' ? 202 : kind === 'warm' ? 303 : kind === 'concrete' ? 404 : 505,
  );

  // Authentic muted Indian university architectural palettes
  const wallBg: Record<FacadeKind, string> = {
    academic: isEvening ? '#c8c4bc' : '#dfd9ce',
    glass: isEvening ? '#243447' : '#3a556e',
    hostel: isEvening ? '#c7bab0' : '#e3d6c8',
    warm: isEvening ? '#b89a82' : '#d2b498',
    concrete: isEvening ? '#93979c' : '#b7bcc1',
  };

  const rows = kind === 'glass' ? 6 : kind === 'concrete' ? 3 : 4;
  const cols = kind === 'glass' ? 8 : kind === 'hostel' ? 5 : 6;
  const rowH = size / rows;
  const colW = size / cols;

  if (diff && bump && rough && emit) {
    diff.fillStyle = wallBg[kind];
    diff.fillRect(0, 0, size, size);

    // Base plaster bump (mid-gray) and matte roughness (high = bright in roughnessMap)
    bump.fillStyle = '#9a9a9a';
    bump.fillRect(0, 0, size, size);

    rough.fillStyle = kind === 'glass' ? '#484848' : '#d8d8d8';
    rough.fillRect(0, 0, size, size);

    emit.fillStyle = '#000000';
    emit.fillRect(0, 0, size, size);

    // Subtle concrete / plaster noise grain
    for (let i = 0; i < 4800; i++) {
      const gx = rand() * size;
      const gy = rand() * size;
      const gs = 1 + rand() * 3.2;
      const alpha = 0.02 + rand() * 0.035;
      diff.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(40,38,34,${alpha})`;
      diff.fillRect(gx, gy, gs, gs);

      bump.fillStyle = rand() > 0.5 ? 'rgba(200,200,200,0.08)' : 'rgba(80,80,80,0.08)';
      bump.fillRect(gx, gy, gs, gs);
    }

    for (let r = 0; r < rows; r++) {
      const y0 = r * rowH;

      // Floor slab horizontal cornice band & ambient shadow below slab
      const slabH = kind === 'glass' ? 12 : 16;
      diff.fillStyle = kind === 'glass' ? '#1f2933' : isEvening ? '#9f9b93' : '#c6bfb3';
      diff.fillRect(0, y0, size, slabH);
      diff.fillStyle = 'rgba(15, 23, 35, 0.22)';
      diff.fillRect(0, y0 + slabH, size, 6);

      bump.fillStyle = '#e0e0e0';
      bump.fillRect(0, y0, size, slabH);
      rough.fillStyle = '#c0c0c0';
      rough.fillRect(0, y0, size, slabH);

      // Subtle vertical concrete pilaster joints
      for (let c = 0; c < cols; c++) {
        const x0 = c * colW;
        if (kind !== 'glass') {
          diff.fillStyle = 'rgba(30, 35, 42, 0.08)';
          diff.fillRect(x0, y0, 2, rowH);
        }

        const padX = kind === 'glass' ? 3 : 10;
        const padTop = slabH + (kind === 'glass' ? 3 : 10);
        const padBot = kind === 'glass' ? 4 : 20;
        const wx = x0 + padX;
        const wy = y0 + padTop;
        const ww = colW - padX * 2;
        const wh = rowH - padTop - padBot;

        // Window reveal / recessed dark frame
        diff.fillStyle = '#252d36';
        diff.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
        bump.fillStyle = '#383838'; // deeply recessed
        bump.fillRect(wx, wy, ww, wh);
        rough.fillStyle = '#1f1f1f'; // crisp reflective glass
        rough.fillRect(wx, wy, ww, wh);

        // Interior glass gradient (realistic dark depth + sky reflection tint)
        const litProb = kind === 'glass' ? 0.48 : kind === 'hostel' ? 0.36 : 0.32;
        const isLit = rand() < litProb;

        const g = diff.createLinearGradient(wx, wy, wx, wy + wh);
        if (kind === 'glass') {
          g.addColorStop(0, isEvening ? '#274363' : '#5882a3');
          g.addColorStop(0.55, isEvening ? '#182b40' : '#355975');
          g.addColorStop(1, isEvening ? '#0f1b29' : '#263f54');
        } else {
          g.addColorStop(0, isEvening ? '#1e2c3d' : '#3e5468');
          g.addColorStop(0.65, isEvening ? '#15202e' : '#2a3c4d');
          g.addColorStop(1, '#18222c');
        }
        diff.fillStyle = g;
        diff.fillRect(wx, wy, ww, wh);

        // Subtle venetian blind / interior room variation
        if (rand() > 0.55) {
          diff.fillStyle = isEvening ? 'rgba(20, 28, 36, 0.32)' : 'rgba(235, 230, 220, 0.22)';
          diff.fillRect(wx, wy, ww, wh * (0.25 + rand() * 0.3));
        }

        // Crisp diagonal daylight glass sheen
        if (!isEvening) {
          diff.fillStyle = 'rgba(215, 236, 255, 0.14)';
          diff.beginPath();
          diff.moveTo(wx, wy);
          diff.lineTo(wx + ww * 0.55, wy);
          diff.lineTo(wx + ww * 0.18, wy + wh);
          diff.lineTo(wx, wy + wh);
          diff.closePath();
          diff.fill();
        }

        // Aluminum window mullions
        diff.fillStyle = kind === 'glass' ? '#1c242e' : '#4a5562';
        diff.fillRect(wx + ww * 0.5 - 1, wy, 2, wh);
        if (kind !== 'glass') {
          diff.fillRect(wx, wy + wh * 0.55, ww, 2);
          // Sill highlight
          diff.fillStyle = '#e6e0d6';
          diff.fillRect(wx - 3, wy + wh + 1, ww + 6, 4);
          bump.fillStyle = '#f0f0f0';
          bump.fillRect(wx - 3, wy + wh + 1, ww + 6, 4);
        }

        // Subtle warm interior lighting for Evening/Twilight mode
        if (isLit) {
          const warmPalette =
            kind === 'glass'
              ? ['#ffdca2', '#ffe6b8', '#cbe5ff', '#f5cf90']
              : ['#ffcf87', '#ffdca2', '#f7be72', '#ffe8be'];
          emit.fillStyle = warmPalette[Math.floor(rand() * warmPalette.length)];
          emit.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);

          // Dim mullion shadow in emissive map
          emit.fillStyle = '#000000';
          emit.fillRect(wx + ww * 0.5 - 1, wy, 2, wh);
        }

        // Hostel recessed balcony rail band
        if (kind === 'hostel') {
          diff.fillStyle = 'rgba(20, 24, 30, 0.35)';
          diff.fillRect(wx - 4, wy + wh - 10, ww + 8, 3);
          for (let bx = wx; bx < wx + ww; bx += 7) {
            diff.fillRect(bx, wy + wh - 10, 1.2, 12);
          }
        }
      }
    }

    // Subtle ground-floor darker stone weathering gradient at bottom
    const grime = diff.createLinearGradient(0, size - 48, 0, size);
    grime.addColorStop(0, 'rgba(30,28,24,0)');
    grime.addColorStop(1, 'rgba(30,28,24,0.22)');
    diff.fillStyle = grime;
    diff.fillRect(0, size - 48, size, 48);
  }

  const map = finalizeTexture(diffC, `${baseKey}-map`, { srgb: true });
  const bumpMap =
    textureCache.get(`facade-pbr-${kind}-bump`) ??
    finalizeTexture(bumpC, `facade-pbr-${kind}-bump`, { srgb: false });
  const roughnessMap =
    textureCache.get(`facade-pbr-${kind}-rough`) ??
    finalizeTexture(roughC, `facade-pbr-${kind}-rough`, { srgb: false });
  const emissiveMap =
    textureCache.get(`facade-pbr-${kind}-emit`) ??
    finalizeTexture(emitC, `facade-pbr-${kind}-emit`, { srgb: true });

  return { map, bumpMap, roughnessMap, emissiveMap };
}

/**
 * Weathered asphalt road surface with fine mineral aggregate and subtle wear.
 */
export function getAsphaltPBR(isEvening: boolean): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const key = `asphalt-${isEvening ? 'eve' : 'day'}`;
  const existing = textureCache.get(`${key}-map`);
  if (existing) {
    return { map: existing, bumpMap: textureCache.get('asphalt-bump')! };
  }

  const [c, ctx] = makeCanvas(256, 256);
  const [bc, bctx] = makeCanvas(256, 256);
  const rand = mulberry32(777);

  if (ctx && bctx) {
    ctx.fillStyle = isEvening ? '#22262e' : '#353a42';
    ctx.fillRect(0, 0, 256, 256);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 6500; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      const v = Math.floor(38 + rand() * 44);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      ctx.fillRect(x, y, 1.4, 1.4);

      const bv = Math.floor(90 + rand() * 80);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.fillRect(x, y, 1.4, 1.4);
    }

    // Subtle tire wear bands
    ctx.fillStyle = 'rgba(12,14,18,0.16)';
    ctx.fillRect(48, 0, 32, 256);
    ctx.fillRect(176, 0, 32, 256);
  }

  return {
    map: finalizeTexture(c, `${key}-map`, { repeatX: 1, repeatY: 6, srgb: true }),
    bumpMap:
      textureCache.get('asphalt-bump') ??
      finalizeTexture(bc, 'asphalt-bump', { repeatX: 1, repeatY: 6, srgb: false }),
  };
}

/**
 * Interlocking concrete paver walkway texture for pedestrian paths and plazas.
 */
export function getPaverTexture(isEvening: boolean): THREE.CanvasTexture {
  const key = `paver-${isEvening ? 'eve' : 'day'}`;
  const existing = textureCache.get(key);
  if (existing) return existing;

  const [c, ctx] = makeCanvas(256, 256);
  const rand = mulberry32(314);
  if (ctx) {
    ctx.fillStyle = isEvening ? '#525861' : '#b8b2a6';
    ctx.fillRect(0, 0, 256, 256);

    const tileW = 32;
    const tileH = 16;
    for (let r = 0; r < 256 / tileH; r++) {
      const offset = r % 2 === 0 ? 0 : tileW / 2;
      for (let col = -1; col <= 256 / tileW; col++) {
        const x = col * tileW + offset;
        const y = r * tileH;
        const shade = Math.floor((isEvening ? 72 : 168) + (rand() - 0.5) * 28);
        ctx.fillStyle = `rgb(${shade + 4},${shade + 1},${shade - 5})`;
        ctx.fillRect(x + 1, y + 1, tileW - 2, tileH - 2);
      }
    }
  }

  return finalizeTexture(c, key, { repeatX: 1, repeatY: 6, srgb: true });
}

/**
 * Natural organic campus turf texture (olive, sage, deep green variation + subtle mowing bands).
 */
export function getGrassPBR(isEvening: boolean): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const key = `grass-arch-${isEvening ? 'eve' : 'day'}`;
  const existing = textureCache.get(`${key}-map`);
  if (existing) {
    return { map: existing, bumpMap: textureCache.get('grass-arch-bump')! };
  }

  const [c, ctx] = makeCanvas(512, 512);
  const [bc, bctx] = makeCanvas(512, 512);
  const rand = mulberry32(999);

  if (ctx && bctx) {
    ctx.fillStyle = isEvening ? '#213627' : '#567846';
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 512, 512);

    // Subtle organic meadow mottling
    for (let i = 0; i < 1400; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      const r = 4 + rand() * 24;
      if (isEvening) {
        ctx.fillStyle =
          rand() > 0.5 ? 'rgba(42, 68, 46, 0.24)' : 'rgba(20, 34, 26, 0.28)';
      } else {
        const pick = rand();
        ctx.fillStyle =
          pick < 0.33
            ? 'rgba(105, 134, 72, 0.22)'
            : pick < 0.66
              ? 'rgba(66, 98, 52, 0.22)'
              : 'rgba(128, 126, 86, 0.14)'; // subtle dry Coimbatore grass warmth
      }
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fine grass blade texture
    for (let i = 0; i < 6000; i++) {
      const x = rand() * 512;
      const y = rand() * 512;
      ctx.fillStyle =
        rand() > 0.5 ? 'rgba(220,235,190,0.06)' : 'rgba(25,40,20,0.08)';
      ctx.fillRect(x, y, 2, 2);
      bctx.fillStyle = rand() > 0.5 ? 'rgba(220,220,220,0.12)' : 'rgba(40,40,40,0.12)';
      bctx.fillRect(x, y, 2, 2);
    }
  }

  return {
    map: finalizeTexture(c, `${key}-map`, { repeatX: 16, repeatY: 10, srgb: true }),
    bumpMap:
      textureCache.get('grass-arch-bump') ??
      finalizeTexture(bc, 'grass-arch-bump', { repeatX: 16, repeatY: 10, srgb: false }),
  };
}

/**
 * Crisp architectural signboard texture for the Main Entrance Gate.
 */
export function getGateSignTexture(): THREE.CanvasTexture {
  const key = 'rathinam-gate-sign';
  const existing = textureCache.get(key);
  if (existing) return existing;

  const [c, ctx] = makeCanvas(1024, 192);
  if (ctx) {
    // Brushed dark charcoal architectural fascia
    const g = ctx.createLinearGradient(0, 0, 0, 192);
    g.addColorStop(0, '#141c24');
    g.addColorStop(1, '#0e141a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 192);

    // Subtle brass accent border
    ctx.strokeStyle = '#c89b54';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 1004, 172);

    // Subtle Rathinam-inspired trio ring emblem
    const drawRing = (cx: number, cy: number, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(cx, cy, 20, 0, Math.PI * 2);
      ctx.stroke();
    };
    drawRing(104, 82, '#e89038');
    drawRing(132, 82, '#3a9fc9');
    drawRing(118, 108, '#c63b5a');

    // Title text
    ctx.fillStyle = '#f8f5ee';
    ctx.font = '700 58px "Space Grotesk", Inter, Arial, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('RATHINAM TECHNICAL CAMPUS', 178, 82);

    ctx.fillStyle = '#c8d2dc';
    ctx.font = '500 26px Inter, Arial, sans-serif';
    ctx.fillText('TECHZONE · EACHANARI · COIMBATORE', 180, 134);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Football field mowed turf stripes with authentic pitch markings.
 */
export function getFootballPitchTexture(): THREE.CanvasTexture {
  const key = 'football-pitch';
  const existing = textureCache.get(key);
  if (existing) return existing;

  const [c, ctx] = makeCanvas(512, 384);
  if (ctx) {
    const stripes = 10;
    const sw = 512 / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#45763a' : '#3d6b33';
      ctx.fillRect(i * sw, 0, sw, 384);
    }

    ctx.strokeStyle = 'rgba(248, 250, 248, 0.88)';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 472, 344);
    // Halfway line
    ctx.beginPath();
    ctx.moveTo(256, 20);
    ctx.lineTo(256, 364);
    ctx.stroke();
    // Center circle
    ctx.beginPath();
    ctx.arc(256, 192, 46, 0, Math.PI * 2);
    ctx.stroke();
    // Penalty boxes
    ctx.strokeRect(20, 108, 66, 168);
    ctx.strokeRect(426, 108, 66, 168);
    ctx.strokeRect(20, 144, 24, 96);
    ctx.strokeRect(468, 144, 24, 96);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Regulation-style basketball acrylic court texture.
 */
export function getBasketballCourtTexture(): THREE.CanvasTexture {
  const key = 'basketball-court';
  const existing = textureCache.get(key);
  if (existing) return existing;

  const [c, ctx] = makeCanvas(256, 160);
  if (ctx) {
    ctx.fillStyle = '#335c7d';
    ctx.fillRect(0, 0, 256, 160);
    ctx.strokeStyle = 'rgba(245,247,250,0.9)';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, 236, 140);
    ctx.beginPath();
    ctx.moveTo(128, 10);
    ctx.lineTo(128, 150);
    ctx.stroke();
    ctx.fillStyle = '#9c4e38';
    ctx.fillRect(10, 56, 44, 48);
    ctx.fillRect(202, 56, 44, 48);
    ctx.strokeRect(10, 56, 44, 48);
    ctx.strokeRect(202, 56, 44, 48);
    ctx.beginPath();
    ctx.arc(128, 80, 22, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Clay tennis court texture.
 */
export function getTennisCourtTexture(): THREE.CanvasTexture {
  const key = 'tennis-court';
  const existing = textureCache.get(key);
  if (existing) return existing;

  const [c, ctx] = makeCanvas(256, 160);
  if (ctx) {
    ctx.fillStyle = '#486a52';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#a6543d';
    ctx.fillRect(22, 22, 212, 116);
    ctx.strokeStyle = 'rgba(248,250,248,0.9)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(22, 22, 212, 116);
    ctx.strokeRect(22, 36, 212, 88);
    ctx.beginPath();
    ctx.moveTo(128, 22);
    ctx.lineTo(128, 138);
    ctx.stroke();
    ctx.strokeRect(72, 36, 112, 88);
    ctx.beginPath();
    ctx.moveTo(72, 80);
    ctx.lineTo(184, 80);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Solar panel array texture for realistic university rooftops.
 */
export function getSolarPanelTexture(): THREE.CanvasTexture {
  const key = 'solar-panel';
  const existing = textureCache.get(key);
  if (existing) return existing;

  const [c, ctx] = makeCanvas(128, 128);
  if (ctx) {
    ctx.fillStyle = '#182b47';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = 'rgba(180, 200, 225, 0.35)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= 128; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 128);
      ctx.stroke();
    }
    for (let y = 0; y <= 128; y += 21.3) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(128, y);
      ctx.stroke();
    }
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, 128, 128);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Muted terracotta clay tile texture for residential villas.
 */
export function getRoofTileTexture(): THREE.CanvasTexture {
  const key = 'roof-tile';
  const existing = textureCache.get(key);
  if (existing) return existing;

  const [c, ctx] = makeCanvas(128, 128);
  if (ctx) {
    ctx.fillStyle = '#8b4b38';
    ctx.fillRect(0, 0, 128, 128);
    for (let r = 0; r < 128; r += 12) {
      ctx.fillStyle = r % 24 === 0 ? 'rgba(0,0,0,0.16)' : 'rgba(255,210,180,0.08)';
      ctx.fillRect(0, r, 128, 4);
    }
    for (let x = 0; x < 128; x += 16) {
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillRect(x, 0, 2, 128);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}
