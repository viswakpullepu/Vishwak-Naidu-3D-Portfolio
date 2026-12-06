import * as THREE from "three";
import type { AchievementItem } from "@/data/achievements";
import type { Certificate } from "@/data/certificates";
import type { Deployment } from "@/data/deployments";
import type { FlagshipProject } from "@/data/projects";
import type { SkillGroupId, SkillTool } from "@/data/skills";

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function hash2(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function configureTexture(
  tex: THREE.CanvasTexture,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
  anisotropy = 2
) {
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = anisotropy;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

interface PBRCanvasCacheEntry {
  colorCanvas: HTMLCanvasElement;
  roughCanvas: HTMLCanvasElement;
  normalCanvas: HTMLCanvasElement;
}

const basePbrCache = new Map<string, PBRCanvasCacheEntry>();
const pbrCache = new Map<string, PBRTextureSet>();

function buildNormalCanvas(
  heightCanvas: HTMLCanvasElement,
  strength: number
): HTMLCanvasElement {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const hCtx = heightCanvas.getContext("2d")!;
  const src = hCtx.getImageData(0, 0, w, h).data;

  const nCanvas = document.createElement("canvas");
  nCanvas.width = w;
  nCanvas.height = h;
  const nCtx = nCanvas.getContext("2d")!;
  const dst = nCtx.createImageData(w, h);

  const sample = (x: number, y: number) => {
    const cx = (x + w) % w;
    const cy = (y + h) % h;
    return src[(cy * w + cx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) * strength;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) * strength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
      const idx = (y * w + x) * 4;
      dst.data[idx] = Math.round(((nx / len) * 0.5 + 0.5) * 255);
      dst.data[idx + 1] = Math.round(((ny / len) * 0.5 + 0.5) * 255);
      dst.data[idx + 2] = Math.round(((nz / len) * 0.5 + 0.5) * 255);
      dst.data[idx + 3] = 255;
    }
  }
  nCtx.putImageData(dst, 0, 0);
  return nCanvas;
}

function instantiatePbrSet(
  entry: PBRCanvasCacheEntry,
  repeatX: number,
  repeatY: number
): PBRTextureSet {
  return {
    map: configureTexture(new THREE.CanvasTexture(entry.colorCanvas), true, repeatX, repeatY),
    roughnessMap: configureTexture(new THREE.CanvasTexture(entry.roughCanvas), false, repeatX, repeatY),
    normalMap: configureTexture(new THREE.CanvasTexture(entry.normalCanvas), false, repeatX, repeatY),
  };
}

export function getOakFloorTextures(repeatX = 5, repeatY = 5): PBRTextureSet {
  const key = `oak-${repeatX}-${repeatY}`;
  if (pbrCache.has(key)) return pbrCache.get(key)!;

  let base = basePbrCache.get("oak");
  if (!base) {
    const logical = 1024;
    const texSize = 256;
    const scale = texSize / logical;
    const colorCanvas = document.createElement("canvas");
    const roughCanvas = document.createElement("canvas");
    const heightCanvas = document.createElement("canvas");
    colorCanvas.width = roughCanvas.width = heightCanvas.width = texSize;
    colorCanvas.height = roughCanvas.height = heightCanvas.height = texSize;

    const cCtx = colorCanvas.getContext("2d")!;
    const rCtx = roughCanvas.getContext("2d")!;
    const hCtx = heightCanvas.getContext("2d")!;
    cCtx.scale(scale, scale);
    rCtx.scale(scale, scale);
    hCtx.scale(scale, scale);

    const rows = 8;
    const plankH = logical / rows;

    for (let row = 0; row < rows; row++) {
      const y0 = row * plankH;
      const stagger = ((row * 313) % 512) + 80;
      const joints = [0, stagger, logical];

      for (let j = 0; j < joints.length - 1; j++) {
        const x0 = joints[j];
        const w = joints[j + 1] - x0;
        const tone = hash2(row, j);
        // Richer honeyed European oak tone
        const baseR = Math.round(186 + (tone - 0.5) * 22);
        const baseG = Math.round(152 + (tone - 0.5) * 18);
        const baseB = Math.round(112 + (tone - 0.5) * 14);

        cCtx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
        cCtx.fillRect(x0, y0, w, plankH);

        const roughVal = Math.round(108 + (tone - 0.5) * 28);
        rCtx.fillStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
        rCtx.fillRect(x0, y0, w, plankH);

        hCtx.fillStyle = "rgb(200,200,200)";
        hCtx.fillRect(x0, y0, w, plankH);

        for (let g = 0; g < 44; g++) {
          const gy = y0 + (g / 44) * plankH;
          const alpha = 0.04 + hash2(row * 17 + g, j) * 0.06;
          cCtx.strokeStyle =
            g % 3 === 0 ? `rgba(92, 64, 38, ${alpha})` : `rgba(222, 196, 160, ${alpha * 0.75})`;
          cCtx.lineWidth = 1 + (g % 2);
          cCtx.beginPath();
          cCtx.moveTo(x0, gy);
          const wave = (hash2(g, row) - 0.5) * 4;
          cCtx.bezierCurveTo(x0 + w * 0.33, gy + wave, x0 + w * 0.66, gy - wave, x0 + w, gy);
          cCtx.stroke();

          hCtx.strokeStyle = "rgba(170,170,170,0.24)";
          hCtx.lineWidth = 1;
          hCtx.beginPath();
          hCtx.moveTo(x0, gy);
          hCtx.lineTo(x0 + w, gy);
          hCtx.stroke();
        }
      }

      cCtx.fillStyle = "rgba(68, 48, 30, 0.5)";
      cCtx.fillRect(0, y0, logical, 2.5);
      hCtx.fillStyle = "rgb(45,45,45)";
      hCtx.fillRect(0, y0, logical, 3);
      rCtx.fillStyle = "rgb(215,215,215)";
      rCtx.fillRect(0, y0, logical, 3);

      cCtx.fillStyle = "rgba(68, 48, 30, 0.46)";
      cCtx.fillRect(stagger, y0, 2.5, plankH);
      hCtx.fillStyle = "rgb(45,45,45)";
      hCtx.fillRect(stagger, y0, 3, plankH);
    }

    base = {
      colorCanvas,
      roughCanvas,
      normalCanvas: buildNormalCanvas(heightCanvas, 1.8),
    };
    basePbrCache.set("oak", base);
  }

  const set = instantiatePbrSet(base, repeatX, repeatY);
  pbrCache.set(key, set);
  return set;
}

export function getTravertineTextures(repeatX = 3, repeatY = 3): PBRTextureSet {
  const key = `travertine-${repeatX}-${repeatY}`;
  if (pbrCache.has(key)) return pbrCache.get(key)!;

  let base = basePbrCache.get("travertine");
  if (!base) {
    const logical = 1024;
    const texSize = 256;
    const scale = texSize / logical;
    const colorCanvas = document.createElement("canvas");
    const roughCanvas = document.createElement("canvas");
    const heightCanvas = document.createElement("canvas");
    colorCanvas.width = roughCanvas.width = heightCanvas.width = texSize;
    colorCanvas.height = roughCanvas.height = heightCanvas.height = texSize;

    const cCtx = colorCanvas.getContext("2d")!;
    const rCtx = roughCanvas.getContext("2d")!;
    const hCtx = heightCanvas.getContext("2d")!;
    cCtx.scale(scale, scale);
    rCtx.scale(scale, scale);
    hCtx.scale(scale, scale);

    cCtx.fillStyle = "#DFD5C5";
    cCtx.fillRect(0, 0, logical, logical);
    rCtx.fillStyle = "rgb(162,162,162)";
    rCtx.fillRect(0, 0, logical, logical);
    hCtx.fillStyle = "rgb(195,195,195)";
    hCtx.fillRect(0, 0, logical, logical);

    for (let i = 0; i < 160; i++) {
      const y = (i / 160) * logical;
      const h = 2 + hash2(i, 4) * 6;
      const light = i % 2 === 0;
      cCtx.fillStyle = light ? "rgba(246, 240, 230, 0.24)" : "rgba(182, 168, 148, 0.2)";
      cCtx.fillRect(0, y, logical, h);
      hCtx.fillStyle = light ? "rgba(215,215,215,0.25)" : "rgba(165,165,165,0.2)";
      hCtx.fillRect(0, y, logical, h);
    }

    const step = logical / 2;
    cCtx.strokeStyle = "rgba(138, 126, 108, 0.5)";
    cCtx.lineWidth = 3;
    hCtx.strokeStyle = "rgb(85,85,85)";
    hCtx.lineWidth = 4;
    for (let k = 0; k <= 2; k++) {
      const p = k * step;
      cCtx.beginPath();
      cCtx.moveTo(p, 0);
      cCtx.lineTo(p, logical);
      cCtx.moveTo(0, p);
      cCtx.lineTo(logical, p);
      cCtx.stroke();

      hCtx.beginPath();
      hCtx.moveTo(p, 0);
      hCtx.lineTo(p, logical);
      hCtx.moveTo(0, p);
      hCtx.lineTo(logical, p);
      hCtx.stroke();
    }

    base = {
      colorCanvas,
      roughCanvas,
      normalCanvas: buildNormalCanvas(heightCanvas, 1.4),
    };
    basePbrCache.set("travertine", base);
  }

  const set = instantiatePbrSet(base, repeatX, repeatY);
  pbrCache.set(key, set);
  return set;
}

export function getLimewashPlasterTextures(repeatX = 2, repeatY = 1): PBRTextureSet {
  return getVenetianPlasterTextures("#EFE9DC", "#E6DFD2", `sandstone-${repeatX}-${repeatY}`, repeatX, repeatY);
}

// Rich tinted Venetian plaster PBR generator with toroidal wrapping for zero tiling seams
export function getVenetianPlasterTextures(
  baseHex: string,
  cloudHex: string,
  nameKey: string,
  repeatX = 2,
  repeatY = 1
): PBRTextureSet {
  const key = `venetian-${nameKey}-${repeatX}-${repeatY}`;
  if (pbrCache.has(key)) return pbrCache.get(key)!;

  const baseKey = `venetian-${nameKey}`;
  let base = basePbrCache.get(baseKey);
  if (!base) {
    const logical = 512;
    const size = 256;
    const scale = size / logical;
    const colorCanvas = document.createElement("canvas");
    const roughCanvas = document.createElement("canvas");
    const heightCanvas = document.createElement("canvas");
    colorCanvas.width = roughCanvas.width = heightCanvas.width = size;
    colorCanvas.height = roughCanvas.height = heightCanvas.height = size;

    const cCtx = colorCanvas.getContext("2d")!;
    const rCtx = roughCanvas.getContext("2d")!;
    const hCtx = heightCanvas.getContext("2d")!;
    cCtx.scale(scale, scale);
    rCtx.scale(scale, scale);
    hCtx.scale(scale, scale);

    cCtx.fillStyle = baseHex;
    cCtx.fillRect(0, 0, logical, logical);
    rCtx.fillStyle = "rgb(194,194,194)";
    rCtx.fillRect(0, 0, logical, logical);
    hCtx.fillStyle = "rgb(186,186,186)";
    hCtx.fillRect(0, 0, logical, logical);

    const cloudCol = new THREE.Color(cloudHex);
    const baseCol = new THREE.Color(baseHex);
    const highlightCol = baseCol.clone().lerp(new THREE.Color("#FFFFFF"), 0.065);

    const offsets = [-logical, 0, logical];

    for (let i = 0; i < 90; i++) {
      const cx = hash2(i, 1) * logical;
      const cy = hash2(i, 2) * logical;
      const rad = 42 + hash2(i, 3) * 76;
      const col = i % 2 === 0 ? cloudCol : highlightCol;
      const r = Math.round(col.r * 255);
      const g = Math.round(col.g * 255);
      const b = Math.round(col.b * 255);
      const rShade = i % 2 === 0 ? "rgba(168,168,168,0.12)" : "rgba(216,216,216,0.12)";
      const hShade = i % 2 === 0 ? "rgba(170,170,170,0.08)" : "rgba(204,204,204,0.08)";

      for (const ox of offsets) {
        const wx = cx + ox;
        if (wx + rad < 0 || wx - rad > logical) continue;
        for (const oy of offsets) {
          const wy = cy + oy;
          if (wy + rad < 0 || wy - rad > logical) continue;

          const grad = cCtx.createRadialGradient(wx, wy, 2, wx, wy, rad);
          grad.addColorStop(0, `rgba(${r},${g},${b},0.15)`);
          grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
          cCtx.fillStyle = grad;
          cCtx.fillRect(wx - rad, wy - rad, rad * 2, rad * 2);

          rCtx.fillStyle = rShade;
          rCtx.beginPath();
          rCtx.arc(wx, wy, rad * 0.45, 0, Math.PI * 2);
          rCtx.fill();

          hCtx.fillStyle = hShade;
          hCtx.beginPath();
          hCtx.arc(wx, wy, rad * 0.38, 0, Math.PI * 2);
          hCtx.fill();
        }
      }
    }

    base = {
      colorCanvas,
      roughCanvas,
      normalCanvas: buildNormalCanvas(heightCanvas, 0.55),
    };
    basePbrCache.set(baseKey, base);
  }

  const set = instantiatePbrSet(base, repeatX, repeatY);
  pbrCache.set(key, set);
  return set;
}

export function getWalnutTextures(repeatX = 1, repeatY = 1): PBRTextureSet {
  const key = `walnut-${repeatX}-${repeatY}`;
  if (pbrCache.has(key)) return pbrCache.get(key)!;

  let base = basePbrCache.get("walnut");
  if (!base) {
    const size = 256;
    const logical = 512;
    const scale = size / logical;
    const colorCanvas = document.createElement("canvas");
    const roughCanvas = document.createElement("canvas");
    const heightCanvas = document.createElement("canvas");
    colorCanvas.width = roughCanvas.width = heightCanvas.width = size;
    colorCanvas.height = roughCanvas.height = heightCanvas.height = size;

    const cCtx = colorCanvas.getContext("2d")!;
    const rCtx = roughCanvas.getContext("2d")!;
    const hCtx = heightCanvas.getContext("2d")!;
    cCtx.scale(scale, scale);
    rCtx.scale(scale, scale);
    hCtx.scale(scale, scale);

    cCtx.fillStyle = "#533A28";
    cCtx.fillRect(0, 0, logical, logical);
    rCtx.fillStyle = "rgb(106,106,106)";
    rCtx.fillRect(0, 0, logical, logical);
    hCtx.fillStyle = "rgb(180,180,180)";
    hCtx.fillRect(0, 0, logical, logical);

    for (let i = 0; i < 120; i++) {
      const y = (i / 120) * logical;
      cCtx.strokeStyle = i % 3 === 0 ? "rgba(38, 24, 15, 0.28)" : "rgba(116, 82, 58, 0.18)";
      cCtx.lineWidth = 1.5 + (i % 3);
      cCtx.beginPath();
      cCtx.moveTo(0, y);
      const wave = (hash2(i, 9) - 0.5) * 6;
      cCtx.bezierCurveTo(logical * 0.35, y + wave, logical * 0.65, y - wave, logical, y);
      cCtx.stroke();

      hCtx.strokeStyle = "rgba(152,152,152,0.22)";
      hCtx.lineWidth = 1;
      hCtx.beginPath();
      hCtx.moveTo(0, y);
      hCtx.lineTo(logical, y);
      hCtx.stroke();
    }

    base = {
      colorCanvas,
      roughCanvas,
      normalCanvas: buildNormalCanvas(heightCanvas, 1.0),
    };
    basePbrCache.set("walnut", base);
  }

  const set = instantiatePbrSet(base, repeatX, repeatY);
  pbrCache.set(key, set);
  return set;
}

// Architectural Fluted Walnut Slat Paneling (softened grooves prevent distance moire)
export function getFlutedWalnutTextures(repeatX = 3, repeatY = 1): PBRTextureSet {
  const key = `fluted-${repeatX}-${repeatY}`;
  if (pbrCache.has(key)) return pbrCache.get(key)!;

  let base = basePbrCache.get("fluted");
  if (!base) {
    const size = 256;
    const logical = 512;
    const scale = size / logical;
    const colorCanvas = document.createElement("canvas");
    const roughCanvas = document.createElement("canvas");
    const heightCanvas = document.createElement("canvas");
    colorCanvas.width = roughCanvas.width = heightCanvas.width = size;
    colorCanvas.height = roughCanvas.height = heightCanvas.height = size;

    const cCtx = colorCanvas.getContext("2d")!;
    const rCtx = roughCanvas.getContext("2d")!;
    const hCtx = heightCanvas.getContext("2d")!;
    cCtx.scale(scale, scale);
    rCtx.scale(scale, scale);
    hCtx.scale(scale, scale);

    const slats = 10;
    const slatW = logical / slats;
    for (let i = 0; i < slats; i++) {
      const x = i * slatW;
      // Recessed acoustic felt shadow gap
      cCtx.fillStyle = "#2A221D";
      cCtx.fillRect(x, 0, slatW * 0.24, logical);
      rCtx.fillStyle = "rgb(225,225,225)";
      rCtx.fillRect(x, 0, slatW * 0.24, logical);
      hCtx.fillStyle = "rgb(75,75,75)";
      hCtx.fillRect(x, 0, slatW * 0.24, logical);

      // Warm oiled walnut slat face
      const tone = hash2(i, 7);
      const r = Math.round(96 + (tone - 0.5) * 10);
      const g = Math.round(68 + (tone - 0.5) * 8);
      const b = Math.round(47 + (tone - 0.5) * 6);
      cCtx.fillStyle = `rgb(${r},${g},${b})`;
      cCtx.fillRect(x + slatW * 0.24, 0, slatW * 0.76, logical);
      rCtx.fillStyle = "rgb(116,116,116)";
      rCtx.fillRect(x + slatW * 0.24, 0, slatW * 0.76, logical);
      hCtx.fillStyle = "rgb(220,220,220)";
      hCtx.fillRect(x + slatW * 0.24, 0, slatW * 0.76, logical);
    }

    base = {
      colorCanvas,
      roughCanvas,
      normalCanvas: buildNormalCanvas(heightCanvas, 1.8),
    };
    basePbrCache.set("fluted", base);
  }

  const set = instantiatePbrSet(base, repeatX, repeatY);
  pbrCache.set(key, set);
  return set;
}

// Luxury veined marble (Nero Marquina dark or Calacatta Gold light)
export function getMarbleTextures(dark = false): PBRTextureSet {
  const key = `marble-${dark ? "nero" : "calacatta"}`;
  if (pbrCache.has(key)) return pbrCache.get(key)!;

  const logical = 1024;
  const size = 256;
  const scale = size / logical;
  const colorCanvas = document.createElement("canvas");
  const roughCanvas = document.createElement("canvas");
  const heightCanvas = document.createElement("canvas");
  colorCanvas.width = roughCanvas.width = heightCanvas.width = size;
  colorCanvas.height = roughCanvas.height = heightCanvas.height = size;

  const cCtx = colorCanvas.getContext("2d")!;
  const rCtx = roughCanvas.getContext("2d")!;
  const hCtx = heightCanvas.getContext("2d")!;
  cCtx.scale(scale, scale);
  rCtx.scale(scale, scale);
  hCtx.scale(scale, scale);

  cCtx.fillStyle = dark ? "#1C1B1A" : "#F3EFE7";
  cCtx.fillRect(0, 0, logical, logical);
  rCtx.fillStyle = "rgb(46,46,46)";
  rCtx.fillRect(0, 0, logical, logical);
  hCtx.fillStyle = "rgb(200,200,200)";
  hCtx.fillRect(0, 0, logical, logical);

  // Soft mineral clouding
  for (let i = 0; i < 40; i++) {
    const x = hash2(i, 11) * logical;
    const y = hash2(i, 13) * logical;
    const rad = 80 + hash2(i, 17) * 140;
    const grad = cCtx.createRadialGradient(x, y, 4, x, y, rad);
    grad.addColorStop(
      0,
      dark ? "rgba(58, 52, 46, 0.18)" : "rgba(214, 204, 188, 0.25)"
    );
    grad.addColorStop(1, "rgba(0,0,0,0)");
    cCtx.fillStyle = grad;
    cCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  // Organic diagonal marble veins
  for (let v = 0; v < 18; v++) {
    cCtx.strokeStyle = dark
      ? v % 3 === 0
        ? "rgba(210, 178, 118, 0.48)"
        : "rgba(232, 226, 215, 0.34)"
      : v % 3 === 0
        ? "rgba(180, 146, 94, 0.42)"
        : "rgba(145, 138, 128, 0.32)";
    cCtx.lineWidth = 1.5 + (v % 3) * 1.2;
    cCtx.beginPath();
    let vx = hash2(v, 31) * logical;
    let vy = 0;
    cCtx.moveTo(vx, vy);
    for (let s = 1; s <= 12; s++) {
      vx += (hash2(v * 13 + s, 5) - 0.35) * 140;
      vy = (s / 12) * logical;
      cCtx.lineTo(vx, vy);
    }
    cCtx.stroke();
  }

  const set: PBRTextureSet = {
    map: configureTexture(new THREE.CanvasTexture(colorCanvas), true, 1, 1),
    roughnessMap: configureTexture(new THREE.CanvasTexture(roughCanvas), false, 1, 1),
    normalMap: configureTexture(new THREE.CanvasTexture(buildNormalCanvas(heightCanvas, 0.5)), false, 1, 1),
  };
  pbrCache.set(key, set);
  return set;
}

// Woven luxury architectural bordered rug texture
export function getWovenRugTextures(
  baseHex: string,
  borderHex: string,
  accentHex: string,
  nameKey: string
): PBRTextureSet {
  const key = `rug-${nameKey}`;
  if (pbrCache.has(key)) return pbrCache.get(key)!;

  const logical = 1024;
  const size = 256;
  const scale = size / logical;
  const colorCanvas = document.createElement("canvas");
  const roughCanvas = document.createElement("canvas");
  const heightCanvas = document.createElement("canvas");
  colorCanvas.width = roughCanvas.width = heightCanvas.width = size;
  colorCanvas.height = roughCanvas.height = heightCanvas.height = size;

  const cCtx = colorCanvas.getContext("2d")!;
  const rCtx = roughCanvas.getContext("2d")!;
  const hCtx = heightCanvas.getContext("2d")!;
  cCtx.scale(scale, scale);
  rCtx.scale(scale, scale);
  hCtx.scale(scale, scale);

  cCtx.fillStyle = baseHex;
  cCtx.fillRect(0, 0, logical, logical);
  rCtx.fillStyle = "rgb(236,236,236)";
  rCtx.fillRect(0, 0, logical, logical);
  hCtx.fillStyle = "rgb(180,180,180)";
  hCtx.fillRect(0, 0, logical, logical);

  // Fine woven weft/warp threads
  for (let i = 0; i < logical; i += 6) {
    cCtx.fillStyle = i % 12 === 0 ? "rgba(0,0,0,0.035)" : "rgba(255,255,255,0.04)";
    cCtx.fillRect(0, i, logical, 2.5);
    cCtx.fillRect(i, 0, 2.5, logical);
    hCtx.fillStyle = i % 12 === 0 ? "rgba(130,130,130,0.35)" : "rgba(220,220,220,0.35)";
    hCtx.fillRect(0, i, logical, 2.5);
  }

  // Architectural double frame border
  cCtx.strokeStyle = borderHex;
  cCtx.lineWidth = 44;
  cCtx.strokeRect(56, 56, logical - 112, logical - 112);

  cCtx.strokeStyle = accentHex;
  cCtx.lineWidth = 8;
  cCtx.strokeRect(108, 108, logical - 216, logical - 216);

  const set: PBRTextureSet = {
    map: configureTexture(new THREE.CanvasTexture(colorCanvas), true, 1, 1),
    roughnessMap: configureTexture(new THREE.CanvasTexture(roughCanvas), false, 1, 1),
    normalMap: configureTexture(new THREE.CanvasTexture(buildNormalCanvas(heightCanvas, 1.3)), false, 2, 2),
  };
  pbrCache.set(key, set);
  return set;
}

// Crisp high-DPI CanvasTexture helper for architectural signage & exhibit cards
function makeScaledCanvas(logicalW: number, logicalH: number, scale = 0.55) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(logicalW * scale);
  canvas.height = Math.round(logicalH * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  return { canvas, ctx };
}

function makeCrispCanvasTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 2;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

const plaqueCache = new Map<string, THREE.CanvasTexture>();

export function createArchPlaqueTexture(opts: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  body?: string;
  meta?: string;
  dark?: boolean;
  width?: number;
  height?: number;
}): THREE.CanvasTexture {
  const key = JSON.stringify(opts);
  if (plaqueCache.has(key)) return plaqueCache.get(key)!;

  const w = opts.width ?? 1536;
  const h = opts.height ?? 960;
  const { canvas, ctx } = makeScaledCanvas(w, h, 0.65);

  const bg = opts.dark ? "#1B1917" : "#F8F6F1";
  const fg = opts.dark ? "#F6F4EF" : "#181614";
  const muted = opts.dark ? "#B8AEA0" : "#5C564E";
  const accent = opts.dark ? "#D4A359" : "#92400E";
  const rule = opts.dark ? "#34302C" : "#DED7CA";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = rule;
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, w - 56, h - 56);

  ctx.fillStyle = accent;
  ctx.font = "600 28px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText(opts.eyebrow.toUpperCase(), 76, 108);

  ctx.fillStyle = rule;
  ctx.fillRect(76, 134, w - 152, 2);

  ctx.fillStyle = fg;
  ctx.font = "700 68px Georgia, 'Times New Roman', serif";
  const words = opts.title.split(" ");
  let line = "";
  let y = 232;
  const maxWidth = w - 152;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, 76, y);
      line = word;
      y += 80;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, 76, y);
    y += 66;
  }

  if (opts.subtitle) {
    ctx.fillStyle = accent;
    ctx.font = "600 34px system-ui, -apple-system, sans-serif";
    ctx.fillText(opts.subtitle, 76, y + 10);
    y += 64;
  }

  if (opts.body) {
    ctx.fillStyle = muted;
    ctx.font = "400 32px system-ui, -apple-system, sans-serif";
    const bodyWords = opts.body.split(" ");
    let bLine = "";
    let by = y + 26;
    for (const word of bodyWords) {
      const test = bLine ? `${bLine} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && bLine) {
        ctx.fillText(bLine, 76, by);
        bLine = word;
        by += 46;
      } else {
        bLine = test;
      }
    }
    if (bLine) ctx.fillText(bLine, 76, by);
  }

  if (opts.meta) {
    ctx.fillStyle = rule;
    ctx.fillRect(76, h - 134, w - 152, 2);
    ctx.fillStyle = muted;
    ctx.font = "500 26px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(opts.meta, 76, h - 78);
  }

  const tex = makeCrispCanvasTexture(canvas);
  plaqueCache.set(key, tex);
  return tex;
}

export function createDeploymentScreenTexture(dep: Deployment): THREE.CanvasTexture {
  const key = `dep-${dep.id}`;
  if (plaqueCache.has(key)) return plaqueCache.get(key)!;

  const w = 1536;
  const h = 960;
  const { canvas, ctx } = makeScaledCanvas(w, h, 0.65);

  ctx.fillStyle = "#FAFAF7";
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "#F0EDE6";
  ctx.fillRect(0, 0, w, 84);
  ctx.fillStyle = "#DDD6C9";
  ctx.fillRect(0, 84, w, 2);

  const dotColors = ["#C7BFA9", "#D4CCC0", "#B45309"];
  dotColors.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(48 + i * 28, 42, 8, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(160, 20, w - 420, 44);
  ctx.strokeStyle = "#DED8CC";
  ctx.lineWidth = 2;
  ctx.strokeRect(160, 20, w - 420, 44);
  ctx.fillStyle = "#44403C";
  ctx.font = "500 24px ui-monospace, Menlo, monospace";
  ctx.fillText(`https://${dep.domain}`, 184, 50);

  ctx.fillStyle = "#15803D";
  ctx.beginPath();
  ctx.arc(w - 208, 42, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#166534";
  ctx.font = "600 22px ui-monospace, Menlo, monospace";
  ctx.fillText("LIVE EDGE", w - 188, 50);

  ctx.fillStyle = dep.accent;
  ctx.fillRect(72, 148, 88, 7);

  ctx.fillStyle = "#78716C";
  ctx.font = "600 26px ui-monospace, Menlo, monospace";
  ctx.fillText(`${dep.category.toUpperCase()}  ·  ${dep.region}`, 72, 206);

  ctx.fillStyle = "#181614";
  ctx.font = "700 66px Georgia, serif";
  ctx.fillText(dep.name, 72, 294);

  ctx.fillStyle = "#EFECE4";
  ctx.fillRect(72, 336, 560, 52);
  ctx.fillStyle = "#44403C";
  ctx.font = "600 26px ui-monospace, Menlo, monospace";
  ctx.fillText(`STACK: ${dep.framework}`, 94, 371);

  ctx.fillStyle = "#57534E";
  ctx.font = "400 32px system-ui, sans-serif";
  const words = dep.summary.split(" ");
  let line = "";
  let y = 468;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > w - 144 && line) {
      ctx.fillText(line, 72, y);
      line = word;
      y += 46;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 72, y);

  let hy = 668;
  dep.highlights.slice(0, 3).forEach((hl) => {
    ctx.fillStyle = dep.accent;
    ctx.fillRect(72, hy - 14, 16, 4);
    ctx.fillStyle = "#292524";
    ctx.font = "500 28px system-ui, sans-serif";
    ctx.fillText(hl, 108, hy - 4);
    hy += 54;
  });

  ctx.fillStyle = "#E7E2D8";
  ctx.fillRect(72, h - 102, w - 144, 2);
  ctx.fillStyle = "#78716C";
  ctx.font = "500 24px ui-monospace, Menlo, monospace";
  ctx.fillText("CLICK MONITOR TO OPEN LIVE APP & GITHUB SOURCE", 72, h - 52);

  const tex = makeCrispCanvasTexture(canvas);
  plaqueCache.set(key, tex);
  return tex;
}

export function createCertFallbackTexture(cert: Certificate): THREE.CanvasTexture {
  const key = `cert-plaque-${cert.id}`;
  if (plaqueCache.has(key)) return plaqueCache.get(key)!;

  const w = 1400;
  const h = 1000;
  const { canvas, ctx } = makeScaledCanvas(w, h, 0.65);

  ctx.fillStyle = "#FAF8F2";
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "#C9B99B";
  ctx.lineWidth = 8;
  ctx.strokeRect(36, 36, w - 72, h - 72);
  ctx.strokeStyle = "#E5DDD0";
  ctx.lineWidth = 2;
  ctx.strokeRect(54, 54, w - 108, h - 108);

  ctx.fillStyle = "#92400E";
  ctx.font = "600 28px ui-monospace, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.fillText("VERIFIED CREDENTIAL", w / 2, 170);

  ctx.fillStyle = "#181614";
  ctx.font = "700 44px system-ui, sans-serif";
  ctx.fillText(cert.issuer, w / 2, 260);

  ctx.fillStyle = "#78716C";
  ctx.font = "400 28px Georgia, serif";
  ctx.fillText("certifies that Vishwak Pullepu completed", w / 2, 345);

  ctx.fillStyle = "#181614";
  ctx.font = "700 58px Georgia, serif";
  const words = cert.title.split(" ");
  let line = "";
  let y = 460;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > w - 220 && line) {
      ctx.fillText(line, w / 2, y);
      line = word;
      y += 72;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, w / 2, y);

  ctx.strokeStyle = "#B45309";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(w / 2, 735, 58, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#92400E";
  ctx.font = "700 26px ui-monospace, Menlo, monospace";
  ctx.fillText("VERIFIED", w / 2, 744);

  ctx.fillStyle = "#57534E";
  ctx.font = "500 24px ui-monospace, Menlo, monospace";
  ctx.fillText(`${cert.date}  ·  ${cert.serial}`, w / 2, 875);

  ctx.textAlign = "left";
  const tex = makeCrispCanvasTexture(canvas);
  plaqueCache.set(key, tex);
  return tex;
}

function drawWrappedLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 8
): number {
  const words = text.split(" ");
  let line = "";
  let y = startY;
  let lineCount = 0;

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      lineCount += 1;
      y += lineHeight;
      line = word;
      if (lineCount >= maxLines - 1) break;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

export function createProjectPanelTexture(project: FlagshipProject): THREE.CanvasTexture {
  const key = `proj-${project.id}`;
  if (plaqueCache.has(key)) return plaqueCache.get(key)!;

  const w = 1400;
  const h = 1000;
  const { canvas, ctx } = makeScaledCanvas(w, h, 0.68);

  ctx.fillStyle = "#F8F6F0";
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "#D8CEBC";
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.fillStyle = "#92400E";
  ctx.font = "600 24px ui-monospace, Menlo, monospace";
  ctx.fillText(`${project.badge}  ·  ${project.year}`, 72, 94);

  ctx.fillStyle = "#181614";
  ctx.font = "700 60px Georgia, serif";
  let y = drawWrappedLines(ctx, project.title, 72, 174, w - 144, 68, 2);

  ctx.fillStyle = "#44403C";
  ctx.font = "600 30px system-ui, sans-serif";
  y = drawWrappedLines(ctx, project.subtitle, 72, y + 6, w - 144, 38, 2);

  ctx.fillStyle = "#DED6C8";
  ctx.fillRect(72, y + 8, w - 144, 2);

  ctx.fillStyle = "#57534E";
  ctx.font = "400 28px system-ui, sans-serif";
  y = drawWrappedLines(ctx, project.summary, 72, y + 54, w - 144, 40, 4);

  let ay = Math.max(y + 22, 575);
  project.architecture.slice(0, 3).forEach((pt) => {
    ctx.fillStyle = "#92400E";
    ctx.fillRect(72, ay - 12, 14, 4);
    ctx.fillStyle = "#1C1917";
    ctx.font = "500 26px system-ui, sans-serif";
    ay = drawWrappedLines(ctx, pt, 104, ay - 2, w - 176, 34, 2) + 12;
  });

  ctx.fillStyle = "#E8E2D7";
  ctx.fillRect(72, h - 148, w - 144, 58);
  ctx.fillStyle = "#292524";
  ctx.font = "600 24px ui-monospace, Menlo, monospace";
  ctx.fillText(`STACK: ${project.stack.join("  ·  ")}`, 94, h - 110);

  ctx.fillStyle = "#78716C";
  ctx.font = "500 22px ui-monospace, Menlo, monospace";
  ctx.fillText("CLICK PEDESTAL OR PANEL TO INSPECT CASE STUDY", 72, h - 46);

  const tex = makeCrispCanvasTexture(canvas);
  plaqueCache.set(key, tex);
  return tex;
}

export function createAchievementPanelTexture(item: FlagshipProject): THREE.CanvasTexture {
  return createProjectPanelTexture(item);
}

export function createAchievementHonorTexture(item: AchievementItem): THREE.CanvasTexture {
  const key = `honor-${item.id}`;
  if (plaqueCache.has(key)) return plaqueCache.get(key)!;

  const w = 1400;
  const h = 960;
  const { canvas, ctx } = makeScaledCanvas(w, h, 0.68);

  ctx.fillStyle = "#FAF7F0";
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "#C9B99B";
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, w - 56, h - 56);
  ctx.strokeStyle = "#E4DDD0";
  ctx.lineWidth = 2;
  ctx.strokeRect(46, 46, w - 92, h - 92);

  ctx.fillStyle = "#92400E";
  ctx.font = "600 24px ui-monospace, Menlo, monospace";
  ctx.fillText(`${item.badge}  ·  ${item.year}`, 82, 110);

  ctx.fillStyle = "#EFE9DD";
  ctx.fillRect(w - 370, 76, 288, 44);
  ctx.fillStyle = "#5C564E";
  ctx.font = "600 20px ui-monospace, Menlo, monospace";
  ctx.textAlign = "center";
  ctx.fillText(item.category.toUpperCase(), w - 226, 105);
  ctx.textAlign = "left";

  ctx.fillStyle = "#181614";
  ctx.font = "700 56px Georgia, serif";
  let y = drawWrappedLines(ctx, item.title, 82, 188, w - 164, 66, 2);

  ctx.fillStyle = "#92400E";
  ctx.font = "600 29px system-ui, sans-serif";
  y = drawWrappedLines(ctx, item.subtitle, 82, y + 6, w - 164, 38, 2);

  ctx.fillStyle = "#DED6C8";
  ctx.fillRect(82, y + 10, w - 164, 2);

  ctx.fillStyle = "#57534E";
  ctx.font = "400 28px system-ui, sans-serif";
  y = drawWrappedLines(ctx, item.summary, 82, y + 56, w - 164, 40, 4);

  let hy = Math.max(y + 22, 575);
  item.highlights.slice(0, 3).forEach((hl) => {
    ctx.fillStyle = "#B45309";
    ctx.fillRect(82, hy - 12, 14, 4);
    ctx.fillStyle = "#1C1917";
    ctx.font = "500 26px system-ui, sans-serif";
    hy = drawWrappedLines(ctx, hl, 114, hy - 2, w - 196, 34, 2) + 12;
  });

  ctx.fillStyle = "#E4DDD0";
  ctx.fillRect(82, h - 116, w - 164, 2);
  ctx.fillStyle = "#78716C";
  ctx.font = "500 22px ui-monospace, Menlo, monospace";
  ctx.fillText("CLICK HONOR PLAQUE TO INSPECT FULL CREDENTIAL & TIMELINE", 82, h - 66);

  const tex = makeCrispCanvasTexture(canvas);
  plaqueCache.set(key, tex);
  return tex;
}

export function createSkillBayTexture(
  groupId: SkillGroupId,
  title: string,
  subtitle: string,
  tools: SkillTool[]
): THREE.CanvasTexture {
  const key = `skills-bay-${groupId}`;
  if (plaqueCache.has(key)) return plaqueCache.get(key)!;

  const w = 1536;
  const h = 1152;
  const { canvas, ctx } = makeScaledCanvas(w, h, 0.65);

  ctx.fillStyle = "#FAF8F3";
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "#DCD4C6";
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  ctx.fillStyle = "#92400E";
  ctx.font = "600 26px ui-monospace, Menlo, monospace";
  ctx.fillText("WORKSHOP SPECIFICATION BAY", 72, 92);

  ctx.fillStyle = "#181614";
  ctx.font = "700 54px Georgia, serif";
  ctx.fillText(title, 72, 160);

  ctx.fillStyle = "#57534E";
  ctx.font = "400 28px system-ui, sans-serif";
  ctx.fillText(subtitle, 72, 208);

  ctx.fillStyle = "#DFD8CA";
  ctx.fillRect(72, 238, w - 144, 2);

  const cols = 2;
  const cardW = (w - 144 - 36) / cols;
  const cardH = 122;

  tools.slice(0, 12).forEach((tool, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = 72 + col * (cardW + 36);
    const y = 276 + row * (cardH + 22);

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(x, y, cardW, cardH);
    ctx.strokeStyle = "#E4DDD0";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, cardW, cardH);

    ctx.fillStyle = tool.accent;
    ctx.fillRect(x, y, 8, cardH);

    ctx.fillStyle = "#181614";
    ctx.font = "700 30px system-ui, sans-serif";
    ctx.fillText(tool.label, x + 28, y + 46);

    ctx.fillStyle = "#57534E";
    ctx.font = "400 22px system-ui, sans-serif";
    const desc =
      tool.description.length > 54 ? tool.description.slice(0, 52) + "..." : tool.description;
    ctx.fillText(desc, x + 28, y + 88);
  });

  const tex = makeCrispCanvasTexture(canvas);
  plaqueCache.set(key, tex);
  return tex;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function createSingleToolPlaqueTexture(tool: SkillTool): THREE.CanvasTexture {
  const key = `single-tool-${tool.id}`;
  if (plaqueCache.has(key)) return plaqueCache.get(key)!;

  const w = 768;
  const h = 600;
  const { canvas, ctx } = makeScaledCanvas(w, h, 0.65);

  ctx.fillStyle = "#FAF7F1";
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural border & accent bar
  ctx.strokeStyle = "#DED5C5";
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  ctx.fillStyle = tool.accent;
  ctx.fillRect(46, 46, w - 92, 10);

  // Category eyebrow
  ctx.fillStyle = "#6B645B";
  ctx.font = "600 20px ui-monospace, Menlo, monospace";
  ctx.fillText(tool.groupTitle.toUpperCase(), 46, 94);

  // Icon badge container (dark charcoal so crisp white SVG pops cleanly)
  const badgeX = 46;
  const badgeY = 126;
  const badgeSize = 152;
  drawRoundedRectPath(ctx, badgeX, badgeY, badgeSize, badgeSize, 26);
  ctx.fillStyle = "#1E1C19";
  ctx.fill();
  ctx.strokeStyle = tool.accent;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Crisp fallback monogram before SVG bitmap finishes loading
  ctx.fillStyle = "#FAF7F1";
  ctx.font = "700 54px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const initials = tool.label
    .replace(/[^A-Za-z0-9+/# ]/g, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || tool.label.slice(0, 2).toUpperCase();
  ctx.fillText(initials, badgeX + badgeSize / 2, badgeY + badgeSize / 2 + 2);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // Tool display name beside icon badge
  ctx.fillStyle = "#181614";
  ctx.font = "700 50px Georgia, serif";
  drawWrappedLines(ctx, tool.label, badgeX + badgeSize + 30, 198, w - (badgeX + badgeSize + 76), 54, 2);

  // Technical capability summary
  ctx.fillStyle = "#44403C";
  ctx.font = "400 27px system-ui, -apple-system, sans-serif";
  drawWrappedLines(ctx, tool.description, 46, 336, w - 92, 38, 3);

  // Bottom rule & official destination domain
  ctx.fillStyle = "#E4DDD0";
  ctx.fillRect(46, h - 98, w - 92, 2);

  let hostLabel = tool.url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  try {
    hostLabel = new URL(tool.url).hostname.replace(/^www\./, "");
  } catch {
    // Fallback string already stripped
  }

  ctx.fillStyle = tool.accent;
  ctx.font = "600 22px ui-monospace, Menlo, monospace";
  ctx.fillText(`VISIT SITE  ->  ${hostLabel}`, 46, h - 48);

  const tex = makeCrispCanvasTexture(canvas);
  plaqueCache.set(key, tex);

  // Asynchronously draw authentic vector SVG icon over badge and refresh texture
  if (typeof Image !== "undefined" && tool.icon) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      ctx.save();
      drawRoundedRectPath(ctx, badgeX, badgeY, badgeSize, badgeSize, 26);
      ctx.fillStyle = "#1E1C19";
      ctx.fill();
      ctx.strokeStyle = tool.accent;
      ctx.lineWidth = 4;
      ctx.stroke();

      const pad = 28;
      ctx.drawImage(img, badgeX + pad, badgeY + pad, badgeSize - pad * 2, badgeSize - pad * 2);
      ctx.restore();
      tex.needsUpdate = true;
    };
    img.src = tool.icon;
  }

  return tex;
}
