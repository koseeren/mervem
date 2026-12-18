import * as THREE from 'three';
import { BOUQUET_CONFIG } from '../../config/bouquetConfig';

export type PeonyStage = 'bud' | 'semi' | 'full';
export type PeonyColorVariant = 'deepRose' | 'classicPink' | 'softBlush';

export interface PeonyPlacement {
  id: string;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  stage: PeonyStage;
  colorVariant: PeonyColorVariant;
  seed: number;
}

const GOLDEN_ANGLE = 2.399963229728653;

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface PetalBuildParams {
  width: number;
  height: number;
  cupDepth: number;
  rimCurl: number;
  ruffleAmp: number;
  ruffleFreq: number;
  rufflePhase: number;
  asymmetry: number;
  notchDepth: number;
  baseColor: THREE.Color;
  midColor: THREE.Color;
  tipColor: THREE.Color;
  baseTilt: number;
  azimuth: number;
  radialOffset: number;
  verticalOffset: number;
  openAngle: number;
  colorJitter: number;
  ringAO: number;
}

/**
 * Geniş, yumuşak yuvarlak obovate formda, pürüzsüz kadife kıvrımlı (ruffled)
 * ve içten dışa derin renk geçişli tek bir Sarah Bernhardt şakayık taç yaprağı.
 */
function buildSinglePeonyPetalData(
  params: PetalBuildParams,
  positions: number[],
  uvs: number[],
  colors: number[],
  pivots: number[],
  tiltAxes: number[],
  openAngles: number[],
  indices: number[],
  vertexOffset: number
): number {
  // Yüksek FPS (60 FPS kilitli) pürüzsüz obovate ızgara (~%42 daha az üçgen, aynı kadife kıvrım!)
  const segU = 11;
  const segV = 9;

  const {
    width,
    height,
    cupDepth,
    rimCurl,
    ruffleAmp,
    ruffleFreq,
    rufflePhase,
    asymmetry,
    notchDepth,
    baseColor,
    midColor,
    tipColor,
    baseTilt,
    azimuth,
    radialOffset,
    verticalOffset,
    openAngle,
    colorJitter,
    ringAO,
  } = params;

  const cosA = Math.cos(azimuth);
  const sinA = Math.sin(azimuth);
  const pivotX = cosA * radialOffset;
  const pivotY = verticalOffset;
  const pivotZ = sinA * radialOffset;

  // Pozitif rotasyon yaprağı DIŞA açar: eksen = (sinA, 0, -cosA)
  const axisX = sinA;
  const axisY = 0;
  const axisZ = -cosA;

  const cosT = Math.cos(baseTilt);
  const sinT = Math.sin(baseTilt);
  const tmpColor = new THREE.Color();

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = dip, 1 = üst kenar

    // Gerçek obovate şakayık yaprağı profili:
    // Dipte 0.24, gövdede (v≈0.68) 1.0'a şişer, taç kenarda (v=1.0) geniş ve yumuşak yuvarlak kalır (~0.84)
    let widthProfile: number;
    if (v < 0.68) {
      const t = v / 0.68;
      widthProfile = 0.24 + 0.76 * Math.sin(Math.pow(Math.max(0, t), 0.72) * (Math.PI / 2));
    } else {
      const t = (v - 0.68) / 0.32;
      widthProfile = 1.0 - 0.16 * (t * t);
    }

    // Uzunlamasına yumuşak kupa eğrisi
    const longCurve =
      Math.sin(v * Math.PI * 0.94) * cupDepth * 0.78 -
      Math.pow(Math.max(0, v), 2.3) * cupDepth * 0.22;

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const uCentered = u * 2 - 1; // -1..+1

      // Doğal asimetri
      const asymShift = asymmetry * (v * 0.065) * (1 - uCentered * uCentered);
      const lx = uCentered * (width * 0.5) * widthProfile + asymShift * width;

      // Geniş yuvarlak taç + yumuşak köşe yuvarlaması (sıfır sivri üçgen uç!)
      const crownArch = Math.sqrt(Math.max(0.15, 1 - uCentered * uCentered * 0.55));
      const cornerRound =
        0.08 * Math.pow(Math.abs(uCentered), 3.0) * Math.pow(Math.max(0, v), 2.0) * height;
      const upperWeight = Math.pow(Math.max(0, v), 2.0);
      const centerDip =
        Math.exp(-uCentered * uCentered * 6.5) * notchDepth * height * upperWeight;
      const lobeWave =
        Math.sin(uCentered * Math.PI * 1.15 + rufflePhase) *
        ruffleAmp *
        0.24 *
        height *
        upperWeight;

      const ly = v * height * (0.82 + 0.18 * crownArch) - cornerRound - centerDip + lobeWave;

      // Enine derin kaşık/kupa kavis
      const bowl =
        (1 - uCentered * uCentered * 0.94) *
        cupDepth *
        Math.sin(Math.pow(Math.max(0, v), 0.74) * Math.PI * 0.92);

      // Yumuşak, düşük frekanslı ipek kıvrımlar (asla testere dişi gibi görünmez)
      const ruffle =
        upperWeight *
        ruffleAmp *
        (Math.sin(uCentered * ruffleFreq * Math.PI + rufflePhase) * 0.74 +
          Math.sin(uCentered * (ruffleFreq * 1.55 + 0.35) * Math.PI - rufflePhase * 0.9) * 0.26);

      // Zarif dudak kıvrımı
      const curl = Math.pow(Math.max(0, v - 0.54) / 0.46, 2.0) * rimCurl;

      const lz = bowl + longCurve + ruffle + curl;

      const ry = ly * cosT - lz * sinT;
      const rz = ly * sinT + lz * cosT;
      const rx = lx;

      const wx = pivotX - sinA * rx + cosA * rz;
      const wy = pivotY + ry;
      const wz = pivotZ + cosA * rx + sinA * rz;

      positions.push(wx, wy, wz);
      uvs.push(u, v);

      // Zengin mum ışığı uyumlu dip -> orta -> uç renk geçişi
      if (v < 0.48) {
        tmpColor.lerpColors(baseColor, midColor, v / 0.48);
      } else {
        const edgeMix = (v - 0.48) / 0.52;
        const rimMix = Math.min(1, edgeMix * 0.92 + Math.abs(uCentered) * 0.08);
        tmpColor.lerpColors(midColor, tipColor, rimMix);
      }

      // İç kıvrımlarda derin gül kadifesi gölgesi (baked AO)
      const petalAO = (0.58 + 0.42 * Math.pow(Math.max(0, v), 0.65)) * ringAO;
      const j = (1.0 + colorJitter * (0.3 + 0.7 * v)) * petalAO;
      colors.push(
        Math.min(1, Math.max(0, tmpColor.r * j)),
        Math.min(1, Math.max(0, tmpColor.g * j)),
        Math.min(1, Math.max(0, tmpColor.b * j))
      );

      pivots.push(pivotX, pivotY, pivotZ);
      tiltAxes.push(axisX, axisY, axisZ);
      openAngles.push(openAngle);
    }
  }

  const rowStride = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = vertexOffset + iv * rowStride + iu;
      const b = a + 1;
      const c = a + rowStride;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  return vertexOffset + (segU + 1) * (segV + 1);
}

interface RingSpec {
  count: number;
  radialOffset: number;
  verticalOffset: number;
  width: number;
  height: number;
  baseTilt: number;
  cupDepth: number;
  rimCurl: number;
  ruffleAmp: number;
  ruffleFreq: number;
  openAngle: number;
  ringAO: number;
}

function getColorRamp(variant: PeonyColorVariant): {
  base: THREE.Color;
  mid: THREE.Color;
  tip: THREE.Color;
} {
  const p = BOUQUET_CONFIG.palette;
  if (variant === 'deepRose') {
    return {
      base: new THREE.Color('#7A1E4A'),
      mid: new THREE.Color('#C65288'),
      tip: new THREE.Color('#F5B7D4'),
    };
  }
  if (variant === 'softBlush') {
    return {
      base: new THREE.Color('#B85A87'),
      mid: new THREE.Color('#F0ADC9'),
      tip: new THREE.Color(p.peonyCreamCore),
    };
  }
  // classicPink
  return {
    base: new THREE.Color('#963062'),
    mid: new THREE.Color('#DE7CA9'),
    tip: new THREE.Color('#FCE0EE'),
  };
}

function getStageRings(stage: PeonyStage): RingSpec[] {
  if (stage === 'bud') {
    // 5 halka, yumuşak yuvarlak kapalı Sarah Bernhardt tomurcuğu
    return [
      { count: 6, radialOffset: 0.022, verticalOffset: 0.028, width: 0.21, height: 0.22, baseTilt: -0.22, cupDepth: 0.105, rimCurl: -0.028, ruffleAmp: 0.008, ruffleFreq: 1.5, openAngle: 0.08, ringAO: 0.80 },
      { count: 7, radialOffset: 0.048, verticalOffset: 0.018, width: 0.25, height: 0.25, baseTilt: -0.06, cupDepth: 0.12, rimCurl: -0.022, ruffleAmp: 0.011, ruffleFreq: 1.7, openAngle: 0.12, ringAO: 0.86 },
      { count: 8, radialOffset: 0.074, verticalOffset: 0.006, width: 0.29, height: 0.28, baseTilt: 0.14, cupDepth: 0.125, rimCurl: -0.012, ruffleAmp: 0.014, ruffleFreq: 1.8, openAngle: 0.16, ringAO: 0.92 },
      { count: 9, radialOffset: 0.100, verticalOffset: -0.008, width: 0.32, height: 0.30, baseTilt: 0.38, cupDepth: 0.115, rimCurl: 0.006, ruffleAmp: 0.016, ruffleFreq: 1.9, openAngle: 0.20, ringAO: 0.97 },
      { count: 10, radialOffset: 0.124, verticalOffset: -0.024, width: 0.34, height: 0.29, baseTilt: 0.62, cupDepth: 0.095, rimCurl: 0.022, ruffleAmp: 0.018, ruffleFreq: 1.7, openAngle: 0.23, ringAO: 1.0 },
    ];
  }

  if (stage === 'semi') {
    // 10 yapraklı yumuşak kalp rozet + 6 dış katman -> peluş, katmanlı yarı açık şakayık
    return [
      { count: 10, radialOffset: 0.018, verticalOffset: 0.040, width: 0.14, height: 0.16, baseTilt: -0.26, cupDepth: 0.072, rimCurl: -0.018, ruffleAmp: 0.016, ruffleFreq: 2.2, openAngle: 0.07, ringAO: 0.72 },
      { count: 7, radialOffset: 0.036, verticalOffset: 0.030, width: 0.21, height: 0.22, baseTilt: -0.10, cupDepth: 0.092, rimCurl: -0.014, ruffleAmp: 0.018, ruffleFreq: 2.1, openAngle: 0.11, ringAO: 0.80 },
      { count: 8, radialOffset: 0.058, verticalOffset: 0.020, width: 0.25, height: 0.25, baseTilt: 0.08, cupDepth: 0.108, rimCurl: -0.006, ruffleAmp: 0.020, ruffleFreq: 2.0, openAngle: 0.16, ringAO: 0.87 },
      { count: 9, radialOffset: 0.082, verticalOffset: 0.008, width: 0.29, height: 0.28, baseTilt: 0.28, cupDepth: 0.11, rimCurl: 0.010, ruffleAmp: 0.022, ruffleFreq: 1.9, openAngle: 0.20, ringAO: 0.93 },
      { count: 10, radialOffset: 0.108, verticalOffset: -0.008, width: 0.32, height: 0.30, baseTilt: 0.50, cupDepth: 0.10, rimCurl: 0.026, ruffleAmp: 0.024, ruffleFreq: 1.8, openAngle: 0.24, ringAO: 0.97 },
      { count: 11, radialOffset: 0.136, verticalOffset: -0.024, width: 0.35, height: 0.30, baseTilt: 0.74, cupDepth: 0.085, rimCurl: 0.040, ruffleAmp: 0.022, ruffleFreq: 1.6, openAngle: 0.28, ringAO: 1.0 },
      { count: 12, radialOffset: 0.158, verticalOffset: -0.040, width: 0.36, height: 0.28, baseTilt: 0.98, cupDepth: 0.07, rimCurl: 0.048, ruffleAmp: 0.020, ruffleFreq: 1.5, openAngle: 0.31, ringAO: 1.0 },
    ];
  }

  // full: 12 yapraklı peluş iç kalp rozet + 7 katmanlı ipeksi tam açılmış hero şakayık
  return [
    { count: 12, radialOffset: 0.018, verticalOffset: 0.044, width: 0.135, height: 0.155, baseTilt: -0.18, cupDepth: 0.068, rimCurl: 0.006, ruffleAmp: 0.022, ruffleFreq: 2.4, openAngle: 0.06, ringAO: 0.70 },
    { count: 8, radialOffset: 0.036, verticalOffset: 0.034, width: 0.19, height: 0.20, baseTilt: -0.02, cupDepth: 0.080, rimCurl: 0.012, ruffleAmp: 0.024, ruffleFreq: 2.3, openAngle: 0.10, ringAO: 0.78 },
    { count: 9, radialOffset: 0.056, verticalOffset: 0.024, width: 0.24, height: 0.24, baseTilt: 0.14, cupDepth: 0.092, rimCurl: 0.018, ruffleAmp: 0.026, ruffleFreq: 2.1, openAngle: 0.14, ringAO: 0.85 },
    { count: 10, radialOffset: 0.082, verticalOffset: 0.012, width: 0.28, height: 0.27, baseTilt: 0.34, cupDepth: 0.098, rimCurl: 0.028, ruffleAmp: 0.028, ruffleFreq: 2.0, openAngle: 0.18, ringAO: 0.91 },
    { count: 11, radialOffset: 0.108, verticalOffset: -0.002, width: 0.32, height: 0.29, baseTilt: 0.56, cupDepth: 0.092, rimCurl: 0.038, ruffleAmp: 0.028, ruffleFreq: 1.9, openAngle: 0.22, ringAO: 0.95 },
    { count: 12, radialOffset: 0.134, verticalOffset: -0.018, width: 0.35, height: 0.31, baseTilt: 0.78, cupDepth: 0.080, rimCurl: 0.048, ruffleAmp: 0.026, ruffleFreq: 1.7, openAngle: 0.27, ringAO: 0.98 },
    { count: 13, radialOffset: 0.160, verticalOffset: -0.034, width: 0.37, height: 0.30, baseTilt: 1.00, cupDepth: 0.068, rimCurl: 0.056, ruffleAmp: 0.024, ruffleFreq: 1.5, openAngle: 0.32, ringAO: 1.0 },
    { count: 13, radialOffset: 0.180, verticalOffset: -0.048, width: 0.38, height: 0.28, baseTilt: 1.18, cupDepth: 0.052, rimCurl: 0.062, ruffleAmp: 0.020, ruffleFreq: 1.4, openAngle: 0.35, ringAO: 1.0 },
  ];
}

/**
 * Tek bir şakayığın tüm katmanlarını pürüzsüz, kadifemsi normallerle tek BufferGeometry olarak üretir.
 */
export function createPeonyFlowerGeometry(
  stage: PeonyStage,
  colorVariant: PeonyColorVariant,
  seed: number
): THREE.BufferGeometry {
  const rand = mulberry32(seed);
  const ramp = getColorRamp(colorVariant);
  const rings = getStageRings(stage);

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const pivots: number[] = [];
  const tiltAxes: number[] = [];
  const openAngles: number[] = [];
  const indices: number[] = [];

  let vertexOffset = 0;

  for (let r = 0; r < rings.length; r++) {
    const ring = rings[r];
    const ringProgress = r / Math.max(1, rings.length - 1);

    // İç katmanlar daha koyu bordo-gül tonlu, dış katmanlar yumuşak pudra ışıltılı
    const ringBase = ramp.base.clone().multiplyScalar(0.84 + ringProgress * 0.18);
    const ringMid = ramp.mid.clone().multiplyScalar(0.90 + ringProgress * 0.12);
    const ringTip = ramp.tip.clone().multiplyScalar(0.94 + ringProgress * 0.08);

    for (let i = 0; i < ring.count; i++) {
      const baseAngle =
        (i / ring.count) * Math.PI * 2 +
        r * GOLDEN_ANGLE +
        (rand() - 0.5) * (0.42 / Math.sqrt(ring.count));

      const sizeJitter = 0.93 + rand() * 0.14;
      const tiltJitter = (rand() - 0.5) * 0.12;

      vertexOffset = buildSinglePeonyPetalData(
        {
          width: ring.width * sizeJitter,
          height: ring.height * (0.95 + rand() * 0.10),
          cupDepth: ring.cupDepth * (0.92 + rand() * 0.16),
          rimCurl: ring.rimCurl + (rand() - 0.5) * 0.012,
          ruffleAmp: ring.ruffleAmp * (0.85 + rand() * 0.30),
          ruffleFreq: ring.ruffleFreq + (rand() - 0.5) * 0.35,
          rufflePhase: rand() * Math.PI * 2,
          asymmetry: (rand() - 0.5) * 0.55,
          notchDepth: 0.02 + rand() * 0.04,
          baseColor: ringBase,
          midColor: ringMid,
          tipColor: ringTip,
          baseTilt: ring.baseTilt + tiltJitter,
          azimuth: baseAngle,
          radialOffset: ring.radialOffset * (0.93 + rand() * 0.14),
          verticalOffset: ring.verticalOffset + (rand() - 0.5) * 0.012,
          openAngle: ring.openAngle * (0.88 + rand() * 0.24),
          colorJitter: (rand() - 0.5) * 0.09,
          ringAO: ring.ringAO,
        },
        positions,
        uvs,
        colors,
        pivots,
        tiltAxes,
        openAngles,
        indices,
        vertexOffset
      );
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('aPivot', new THREE.Float32BufferAttribute(pivots, 3));
  geometry.setAttribute('aTiltAxis', new THREE.Float32BufferAttribute(tiltAxes, 3));
  geometry.setAttribute('aOpenAngle', new THREE.Float32BufferAttribute(openAngles, 1));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  // İpeksi kadife ışık sarılması için normalleri %14 oranında çiçek merkezinden dışa harmanla
  const posAttr = geometry.getAttribute('position');
  const normAttr = geometry.getAttribute('normal');
  const n = new THREE.Vector3();
  const outward = new THREE.Vector3();
  for (let i = 0; i < posAttr.count; i++) {
    n.fromBufferAttribute(normAttr, i);
    outward.set(posAttr.getX(i), posAttr.getY(i) + 0.08, posAttr.getZ(i));
    if (outward.lengthSq() > 0.0001) {
      outward.normalize();
      n.lerp(outward, 0.14).normalize();
      normAttr.setXYZ(i, n.x, n.y, n.z);
    }
  }
  normAttr.needsUpdate = true;
  geometry.computeBoundingSphere();

  return geometry;
}

/**
 * Her şakayığın altında yer alan 5 sivri çanak yapraklı (calyx/sepal) yeşil taban.
 */
export function createPeonyCalyxGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const sageDark = new THREE.Color('#395244');
  const sageLight = new THREE.Color('#648676');
  const tmpColor = new THREE.Color();

  const sepalCount = 5;
  const segU = 5;
  const segV = 6;
  let offset = 0;

  for (let s = 0; s < sepalCount; s++) {
    const az = (s / sepalCount) * Math.PI * 2 + 0.3;
    const cosA = Math.cos(az);
    const sinA = Math.sin(az);

    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const w = 0.16 * Math.sin(Math.pow(Math.max(0, v), 0.5) * Math.PI * 0.92) * (1 - v * 0.35);
      const len = 0.24 * v;
      const radial = 0.08 + len * 0.92;
      const y = -0.09 + Math.sin(v * Math.PI * 0.72) * 0.08 - v * 0.02;

      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        const uc = u * 2 - 1;
        const tx = uc * w;
        const cup = (1 - uc * uc) * 0.028;

        const wx = cosA * (radial + cup) - sinA * tx;
        const wz = sinA * (radial + cup) + cosA * tx;

        positions.push(wx, y, wz);
        tmpColor.lerpColors(sageDark, sageLight, v * 0.8 + (1 - Math.abs(uc)) * 0.2);
        colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
      }
    }

    const stride = segU + 1;
    for (let iv = 0; iv < segV; iv++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = offset + iv * stride + iu;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }
    offset += (segU + 1) * (segV + 1);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Tam açılmış hero şakayıkların merkezine yerleşen 26 kıvrımlı altın stamen (erkek organ) & polen başları.
 */
export function createPeonyStamensGeometry(): THREE.BufferGeometry {
  const rand = mulberry32(6061);
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const filamentCol = new THREE.Color('#D89B3C');
  const antherCol = new THREE.Color('#FFE896');
  const tmp = new THREE.Color();
  let offset = 0;

  const count = 26;
  for (let i = 0; i < count; i++) {
    const a = i * GOLDEN_ANGLE + (rand() - 0.5) * 0.25;
    const r0 = 0.012 + (i / count) * 0.048;
    const len = 0.075 + rand() * 0.045;
    const spread = 0.032 + rand() * 0.042;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * r0, 0.025, Math.sin(a) * r0),
      new THREE.Vector3(Math.cos(a) * (r0 + spread * 0.55), 0.025 + len * 0.62, Math.sin(a) * (r0 + spread * 0.55)),
      new THREE.Vector3(Math.cos(a) * (r0 + spread), 0.025 + len, Math.sin(a) * (r0 + spread)),
    ]);

    const tube = new THREE.TubeGeometry(curve, 5, 0.0045, 5, false);
    const pAttr = tube.getAttribute('position');
    const idx = tube.getIndex();
    for (let k = 0; k < pAttr.count; k++) {
      positions.push(pAttr.getX(k), pAttr.getY(k), pAttr.getZ(k));
      const t = Math.min(1, k / Math.max(1, pAttr.count - 1));
      tmp.lerpColors(filamentCol, antherCol, t);
      colors.push(tmp.r, tmp.g, tmp.b);
    }
    if (idx) {
      for (let k = 0; k < idx.count; k++) indices.push(offset + idx.getX(k));
    }
    offset += pAttr.count;
    tube.dispose();

    // Uçtaki minik polen başı (anther)
    const tip = curve.getPoint(1);
    const tipGeo = new THREE.OctahedronGeometry(0.011, 0);
    const tp = tipGeo.getAttribute('position');
    const ti = tipGeo.getIndex();
    for (let k = 0; k < tp.count; k++) {
      positions.push(tp.getX(k) + tip.x, tp.getY(k) * 1.4 + tip.y, tp.getZ(k) + tip.z);
      colors.push(antherCol.r, antherCol.g, antherCol.b);
    }
    if (ti) {
      for (let k = 0; k < ti.count; k++) indices.push(offset + ti.getX(k));
    } else {
      for (let k = 0; k < tp.count; k++) indices.push(offset + k);
    }
    offset += tp.count;
    tipGeo.dispose();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Referans fotoğraftaki kompozisyona sadık 15 şakayık yerleşimi.
 * 4 tam açılmış hero (full), 6 yarı açık (semi), 5 küremsi tomurcuk (bud).
 */
export const PEONY_PLACEMENTS: PeonyPlacement[] = [
  // --- 4 HERO FULL ŞAKAYIK ---
  {
    id: 'peony-full-center',
    position: [0.22, 0.90, 0.30],
    rotation: [0.36, 0.25, -0.08],
    scale: 1.07,
    stage: 'full',
    colorVariant: 'softBlush',
    seed: 101,
  },
  {
    id: 'peony-full-lower-center',
    position: [0.16, 0.38, 0.72],
    rotation: [0.76, 0.14, 0.05],
    scale: 1.01,
    stage: 'full',
    colorVariant: 'classicPink',
    seed: 102,
  },
  {
    id: 'peony-full-lower-right',
    position: [0.58, 0.56, 0.36],
    rotation: [0.58, 0.58, -0.14],
    scale: 0.88,
    stage: 'full',
    colorVariant: 'softBlush',
    seed: 103,
  },
  {
    id: 'peony-full-upper-right',
    position: [0.68, 0.98, 0.08],
    rotation: [0.22, 0.85, -0.22],
    scale: 0.97,
    stage: 'full',
    colorVariant: 'deepRose',
    seed: 104,
  },

  // --- 6 YARI AÇIK (SEMI) ŞAKAYIK ---
  {
    id: 'peony-semi-top-center',
    position: [-0.08, 1.22, 0.02],
    rotation: [-0.08, -0.15, 0.08],
    scale: 0.96,
    stage: 'semi',
    colorVariant: 'classicPink',
    seed: 201,
  },
  {
    id: 'peony-semi-mid-left',
    position: [-0.30, 0.68, 0.58],
    rotation: [0.54, -0.45, 0.14],
    scale: 0.96,
    stage: 'semi',
    colorVariant: 'softBlush',
    seed: 202,
  },
  {
    id: 'peony-semi-front-left-upper',
    position: [-0.72, 0.92, 0.22],
    rotation: [0.34, -0.78, 0.22],
    scale: 0.93,
    stage: 'semi',
    colorVariant: 'classicPink',
    seed: 203,
  },
  {
    id: 'peony-semi-mid-right',
    position: [0.50, 0.66, 0.42],
    rotation: [0.50, 0.58, -0.14],
    scale: 0.88,
    stage: 'semi',
    colorVariant: 'classicPink',
    seed: 204,
  },
  {
    id: 'peony-semi-back-right',
    position: [0.60, 0.82, -0.52],
    rotation: [-0.42, 2.2, -0.18],
    scale: 0.94,
    stage: 'semi',
    colorVariant: 'classicPink',
    seed: 205,
  },
  {
    id: 'peony-semi-back-left',
    position: [-0.56, 0.88, -0.50],
    rotation: [-0.46, -2.3, 0.16],
    scale: 0.94,
    stage: 'semi',
    colorVariant: 'softBlush',
    seed: 206,
  },

  // --- 5 KÜREMSİ TOMURCUK (BUD) ŞAKAYIK ---
  {
    id: 'peony-bud-top-left',
    position: [-0.36, 1.18, -0.18],
    rotation: [-0.14, -0.55, 0.22],
    scale: 0.94,
    stage: 'bud',
    colorVariant: 'softBlush',
    seed: 301,
  },
  {
    id: 'peony-bud-top-right',
    position: [0.32, 1.21, -0.22],
    rotation: [-0.16, 0.52, -0.18],
    scale: 0.92,
    stage: 'bud',
    colorVariant: 'deepRose',
    seed: 302,
  },
  {
    id: 'peony-bud-outer-left',
    position: [-0.88, 0.58, 0.26],
    rotation: [0.52, -1.02, 0.30],
    scale: 0.92,
    stage: 'bud',
    colorVariant: 'classicPink',
    seed: 303,
  },
  {
    id: 'peony-bud-front-bottom-left',
    position: [-0.42, 0.42, 0.68],
    rotation: [0.76, -0.48, 0.20],
    scale: 0.94,
    stage: 'bud',
    colorVariant: 'deepRose',
    seed: 304,
  },
  {
    id: 'peony-bud-back-center',
    position: [0.02, 0.88, -0.74],
    rotation: [-0.62, Math.PI, 0.04],
    scale: 0.96,
    stage: 'bud',
    colorVariant: 'deepRose',
    seed: 305,
  },
];
