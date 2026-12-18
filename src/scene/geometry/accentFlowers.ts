import * as THREE from 'three';
import { BOUQUET_CONFIG } from '../../config/bouquetConfig';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function appendGeometry(
  source: THREE.BufferGeometry,
  matrix: THREE.Matrix4,
  positions: number[],
  colors: number[],
  uvs: number[],
  indices: number[],
  baseOffset: number
): number {
  const posAttr = source.getAttribute('position');
  const colAttr = source.getAttribute('color');
  const uvAttr = source.getAttribute('uv');
  const idx = source.getIndex();
  const v = new THREE.Vector3();

  for (let i = 0; i < posAttr.count; i++) {
    v.fromBufferAttribute(posAttr, i).applyMatrix4(matrix);
    positions.push(v.x, v.y, v.z);
    if (colAttr) {
      colors.push(colAttr.getX(i), colAttr.getY(i), colAttr.getZ(i));
    } else {
      colors.push(1, 1, 1);
    }
    if (uvAttr) {
      uvs.push(uvAttr.getX(i), uvAttr.getY(i));
    } else {
      uvs.push(0.5, 0.5);
    }
  }

  if (idx) {
    for (let i = 0; i < idx.count; i++) {
      indices.push(baseOffset + idx.getX(i));
    }
  } else {
    for (let i = 0; i < posAttr.count; i++) {
      indices.push(baseOffset + i);
    }
  }

  return baseOffset + posAttr.count;
}

/**
 * Tek bir küçük krem sprey gül (24 spiral kıvrımlı yaprak).
 */
function createSingleSprayRoseGeometry(seed: number): THREE.BufferGeometry {
  const rand = mulberry32(seed);
  const creamOuter = new THREE.Color('#FFF6E5');
  const coreWarm = new THREE.Color('#E8C68E');
  const tmpColor = new THREE.Color();

  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let offset = 0;

  const petalCount = 26;
  const segU = 8;
  const segV = 8;
  const golden = 2.3999632;

  for (let p = 0; p < petalCount; p++) {
    const t = p / (petalCount - 1);
    const theta = p * golden + (rand() - 0.5) * 0.20;
    const cosA = Math.cos(theta);
    const sinA = Math.sin(theta);

    const rOff = 0.015 + t * 0.068;
    const width = 0.088 + t * 0.115;
    const height = 0.098 + t * 0.088;
    const tilt = -0.16 + Math.pow(Math.max(0, t), 1.15) * 0.96;
    const curl = 0.010 + Math.pow(Math.max(0, t), 1.45) * 0.040;
    const cup = 0.036 + (1 - t) * 0.018;
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);

    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      // Yuvarlak sprey gül yaprağı profili (sivri değil!)
      const wp = v < 0.65
        ? 0.36 + 0.64 * Math.sin((v / 0.65) * Math.PI * 0.5)
        : 1.0 - 0.20 * Math.pow((v - 0.65) / 0.35, 2);
      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        const uc = u * 2 - 1;
        const crown = Math.sqrt(Math.max(0.22, 1 - uc * uc * 0.45));
        const lx = uc * width * 0.5 * wp;
        const ly = v * height * (0.86 + 0.14 * crown);
        const lz = (1 - uc * uc) * cup * v + Math.pow(Math.max(0, v - 0.52) / 0.48, 2) * curl;

        const ry = ly * cosT - lz * sinT;
        const rz = ly * sinT + lz * cosT;

        const wx = cosA * (rOff + rz) - sinA * lx;
        const wy = ry - t * 0.025;
        const wz = sinA * (rOff + rz) + cosA * lx;

        positions.push(wx, wy, wz);
        uvs.push(u, v);

        const warmMix = Math.min(1, t * 0.65 + v * 0.50);
        tmpColor.lerpColors(coreWarm, creamOuter, warmMix);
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

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * 7 adet krem sprey gülü referanstaki boşluklara yerleştirip tek BufferGeometry olarak döndürür.
 */
export function createSprayRosesGroupGeometry(): THREE.BufferGeometry {
  const placements: Array<{ pos: [number, number, number]; rot: [number, number, number]; scale: number; seed: number }> = [
    { pos: [-0.42, 0.96, 0.42], rot: [0.42, -0.35, 0.14], scale: 1.08, seed: 401 },
    { pos: [-0.50, 0.78, 0.56], rot: [0.58, -0.52, 0.1], scale: 0.95, seed: 402 },
    { pos: [-0.54, 0.58, 0.64], rot: [0.74, -0.54, 0.18], scale: 1.04, seed: 403 },
    { pos: [-0.66, 0.44, 0.56], rot: [0.82, -0.72, 0.22], scale: 0.96, seed: 404 },
    { pos: [-0.22, 0.50, 0.76], rot: [0.78, -0.22, 0.08], scale: 0.9, seed: 405 },
    { pos: [0.56, 0.72, 0.48], rot: [0.52, 0.56, -0.14], scale: 1.0, seed: 406 },
    { pos: [0.06, 0.66, -0.70], rot: [-0.68, 2.95, 0.08], scale: 0.96, seed: 407 },
  ];

  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let offset = 0;

  const dummy = new THREE.Object3D();
  for (const p of placements) {
    const rose = createSingleSprayRoseGeometry(p.seed);
    dummy.position.set(...p.pos);
    dummy.rotation.set(...p.rot);
    dummy.scale.setScalar(p.scale);
    dummy.updateMatrix();
    offset = appendGeometry(rose, dummy.matrix, positions, colors, uvs, indices, offset);
    rose.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  merged.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  merged.setIndex(indices);
  merged.computeVertexNormals();
  return merged;
}

/**
 * Tek bir yıldız formunda beyaz alstroemeria çiçeği (6 zarif taç yaprak + uçlarda çok hafif fıstık yeşili).
 */
function createSingleAlstroemeriaBloom(): THREE.BufferGeometry {
  const white = new THREE.Color(BOUQUET_CONFIG.palette.alstroemeriaWhite);
  const pistachio = new THREE.Color('#CBE0B2');
  const throat = new THREE.Color('#F3DEC0');
  const tmp = new THREE.Color();

  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let offset = 0;

  const segU = 6;
  const segV = 8;

  for (let p = 0; p < 6; p++) {
    const az = (p / 6) * Math.PI * 2;
    const isInner = p % 2 === 1;
    const cosA = Math.cos(az);
    const sinA = Math.sin(az);
    const width = isInner ? 0.072 : 0.092;
    const length = isInner ? 0.15 : 0.17;
    const flare = isInner ? 0.72 : 0.96;

    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const wp = Math.sin(Math.pow(Math.max(0, v), 0.72) * Math.PI) * (0.30 + 0.80 * Math.sin(v * Math.PI * 0.65));
      const r = 0.01 + Math.sin(v * Math.PI * 0.52) * length * flare;
      const y = Math.pow(Math.max(0, v), 0.78) * length * (1.12 - flare * 0.45) - Math.pow(Math.max(0, v), 2.5) * 0.028;

      for (let iu = 0; iu <= segU; iu++) {
        const u = iu / segU;
        const uc = u * 2 - 1;
        const tx = uc * width * 0.5 * wp;
        const cup = (1 - uc * uc) * 0.016 * Math.sin(v * Math.PI);

        const wx = cosA * r - sinA * tx;
        const wy = y + cup;
        const wz = sinA * r + cosA * tx;

        positions.push(wx, wy, wz);
        uvs.push(u, v);

        if (v < 0.25) {
          tmp.lerpColors(throat, white, v / 0.25);
        } else if (v > 0.78) {
          tmp.lerpColors(white, pistachio, (v - 0.78) / 0.22 * (isInner ? 0.85 : 0.45));
        } else {
          tmp.copy(white);
        }
        colors.push(tmp.r, tmp.g, tmp.b);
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

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * 4 küçük demet beyaz alstroemeria (her demette 2–3 zarif yıldız çiçek).
 */
export function createAlstroemeriaGroupGeometry(): THREE.BufferGeometry {
  const clusters: Array<{ pos: [number, number, number]; rot: [number, number, number]; scale: number }> = [
    // Merkez yıldız dokunuşu
    { pos: [0.04, 0.68, 0.68], rot: [0.64, 0.08, -0.12], scale: 1.25 },
    { pos: [0.22, 0.62, 0.70], rot: [0.72, 0.28, 0.14], scale: 1.08 },
    // Üst sağ demet
    { pos: [0.52, 1.12, 0.12], rot: [0.18, 0.65, -0.22], scale: 1.18 },
    { pos: [0.62, 1.18, 0.02], rot: [0.08, 0.82, -0.08], scale: 1.02 },
    // Sağ orta zarif dokunuş
    { pos: [0.80, 0.68, 0.42], rot: [0.58, 0.92, -0.2], scale: 1.12 },
    { pos: [0.72, 0.58, 0.52], rot: [0.72, 0.72, -0.12], scale: 0.95 },
    // Arka denge demeti
    { pos: [-0.34, 0.98, -0.54], rot: [-0.52, -2.5, 0.18], scale: 1.08 },
    { pos: [-0.22, 1.08, -0.48], rot: [-0.42, -2.2, 0.12], scale: 0.95 },
  ];

  const bloom = createSingleAlstroemeriaBloom();
  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let offset = 0;

  const dummy = new THREE.Object3D();
  for (const c of clusters) {
    dummy.position.set(...c.pos);
    dummy.rotation.set(...c.rot);
    dummy.scale.setScalar(c.scale);
    dummy.updateMatrix();
    offset = appendGeometry(bloom, dummy.matrix, positions, colors, uvs, indices, offset);
  }
  bloom.dispose();

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  merged.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  merged.setIndex(indices);
  merged.computeVertexNormals();
  return merged;
}

/**
 * Madeni para formunda hafif çanaklı, orta damarlı tek bir okaliptüs yaprağı.
 */
function createEucalyptusLeafGeometry(radiusX: number, radiusY: number, cup: number): THREE.BufferGeometry {
  const sage = new THREE.Color('#5D7D73');
  const sageLight = new THREE.Color('#97B9AE');
  const tmp = new THREE.Color();

  const segU = 10;
  const segV = 10;
  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const yn = v * 2 - 1;
    const ovalWidth = Math.sqrt(Math.max(0, 1 - yn * yn * 0.94));
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const xn = u * 2 - 1;
      const undulate = Math.sin(v * Math.PI * 2.5 + xn * 1.4) * 0.006;
      const x = xn * radiusX * ovalWidth;
      const y = v * radiusY * 2.0;
      const midrib = Math.abs(xn) * cup * 0.7;
      const arch = Math.sin(v * Math.PI) * cup * 0.65;
      const z = midrib - arch + undulate;

      positions.push(x, y, z);
      uvs.push(u, v);

      const mixT = Math.min(1, v * 0.55 + Math.abs(xn) * 0.35);
      tmp.lerpColors(sage, sageLight, mixT);
      colors.push(tmp.r, tmp.g, tmp.b);
    }
  }

  const stride = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * 6 dal gümüş-yeşil yuvarlak yapraklı okaliptüs (referans fotoğraftaki silüete birebir uyumlu).
 */
export function createEucalyptusGroupGeometry(): {
  leaves: THREE.BufferGeometry;
  stems: THREE.BufferGeometry;
} {
  const branches: Array<{
    points: [number, number, number][];
    leafCount: number;
    leafScale: number;
    seed: number;
  }> = [
    // 1. Üst merkez yükselen okaliptüs dalı
    {
      points: [
        [-0.08, 0.75, -0.18],
        [-0.06, 1.18, -0.2],
        [-0.02, 1.56, -0.26],
      ],
      leafCount: 7,
      leafScale: 0.95,
      seed: 501,
    },
    // 2. Sol üst köşeden taşan dal
    {
      points: [
        [-0.66, 0.68, 0.14],
        [-0.86, 0.96, 0.24],
        [-1.08, 1.18, 0.2],
      ],
      leafCount: 7,
      leafScale: 1.0,
      seed: 502,
    },
    // 3. Sağ orta belirgin gümüş yapraklı ana dal (referanstaki ikonik büyük yapraklar!)
    {
      points: [
        [0.62, 0.56, 0.36],
        [0.92, 0.74, 0.44],
        [1.16, 0.88, 0.34],
      ],
      leafCount: 8,
      leafScale: 1.24,
      seed: 503,
    },
    // 4. Ön alt merkez küçük çift yaprak (ambalajın üstünde temiz)
    {
      points: [
        [0.32, 0.56, 0.62],
        [0.38, 0.66, 0.74],
        [0.44, 0.74, 0.80],
      ],
      leafCount: 4,
      leafScale: 0.86,
      seed: 504,
    },
    // 5. Sağ alt kenar dalı (ambalajın üstünde temiz)
    {
      points: [
        [0.70, 0.50, 0.28],
        [0.94, 0.60, 0.42],
        [1.08, 0.70, 0.48],
      ],
      leafCount: 6,
      leafScale: 0.92,
      seed: 505,
    },
    // 6. Arka sol denge dalı
    {
      points: [
        [-0.58, 0.74, -0.42],
        [-0.82, 1.02, -0.58],
        [-0.96, 1.24, -0.68],
      ],
      leafCount: 6,
      leafScale: 0.96,
      seed: 506,
    },
  ];

  const leafPos: number[] = [];
  const leafCol: number[] = [];
  const leafUv: number[] = [];
  const leafIdx: number[] = [];
  let leafOffset = 0;

  const stemPos: number[] = [];
  const stemCol: number[] = [];
  const stemUv: number[] = [];
  const stemIdx: number[] = [];
  let stemOffset = 0;

  const baseLeaf = createEucalyptusLeafGeometry(0.115, 0.11, 0.025);
  const dummy = new THREE.Object3D();
  const identity = new THREE.Matrix4();
  const stemDark = new THREE.Color('#57766A');

  for (const b of branches) {
    const rand = mulberry32(b.seed);
    const curve = new THREE.CatmullRomCurve3(b.points.map((p) => new THREE.Vector3(...p)));
    const tube = new THREE.TubeGeometry(curve, 12, 0.014, 6, false);

    // Stem color fill
    const tubeCount = tube.getAttribute('position').count;
    const tColors = new Float32Array(tubeCount * 3);
    for (let i = 0; i < tubeCount; i++) {
      tColors[i * 3] = stemDark.r;
      tColors[i * 3 + 1] = stemDark.g;
      tColors[i * 3 + 2] = stemDark.b;
    }
    tube.setAttribute('color', new THREE.BufferAttribute(tColors, 3));
    stemOffset = appendGeometry(tube, identity, stemPos, stemCol, stemUv, stemIdx, stemOffset);
    tube.dispose();

    // Dal boyunca karşılıklı/hafif şaşırtmalı yuvarlak yapraklar
    for (let i = 0; i < b.leafCount; i++) {
      const t = 0.22 + (i / Math.max(1, b.leafCount - 1)) * 0.76;
      const pt = curve.getPoint(t);
      const tan = curve.getTangent(t);
      const side = i % 2 === 0 ? 1 : -1;

      dummy.position.copy(pt);
      dummy.lookAt(
        pt.x + tan.x + side * 0.65 + (rand() - 0.5) * 0.3,
        pt.y + tan.y + 0.35 + (rand() - 0.5) * 0.25,
        pt.z + tan.z + 0.65 + (rand() - 0.5) * 0.3
      );
      dummy.rotateZ((rand() - 0.5) * 0.8 + side * 0.35);
      dummy.rotateX(0.28 + (rand() - 0.5) * 0.45);
      const s = b.leafScale * (0.72 + (1 - Math.abs(t - 0.62)) * 0.48) * (0.9 + rand() * 0.2);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();

      leafOffset = appendGeometry(baseLeaf, dummy.matrix, leafPos, leafCol, leafUv, leafIdx, leafOffset);
    }
  }

  baseLeaf.dispose();

  const leaves = new THREE.BufferGeometry();
  leaves.setAttribute('position', new THREE.Float32BufferAttribute(leafPos, 3));
  leaves.setAttribute('color', new THREE.Float32BufferAttribute(leafCol, 3));
  leaves.setAttribute('uv', new THREE.Float32BufferAttribute(leafUv, 2));
  leaves.setIndex(leafIdx);
  leaves.computeVertexNormals();

  const stems = new THREE.BufferGeometry();
  stems.setAttribute('position', new THREE.Float32BufferAttribute(stemPos, 3));
  stems.setAttribute('color', new THREE.Float32BufferAttribute(stemCol, 3));
  stems.setAttribute('uv', new THREE.Float32BufferAttribute(stemUv, 2));
  stems.setIndex(stemIdx);
  stems.computeVertexNormals();

  return { leaves, stems };
}

/**
 * Çiçekler arasındaki karanlık derinliği organik dolduran iç yeşillik yaprakları.
 */
export function createFillerFoliageGeometry(): THREE.BufferGeometry {
  const leaf = createEucalyptusLeafGeometry(0.18, 0.22, 0.04);
  const rand = mulberry32(9903);
  const darkLeaf = new THREE.Color('#426152');
  const colAttr = leaf.getAttribute('color');
  for (let i = 0; i < colAttr.count; i++) {
    colAttr.setXYZ(i, darkLeaf.r * 0.92, darkLeaf.g * 0.96, darkLeaf.b * 0.92);
  }

  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let offset = 0;

  const dummy = new THREE.Object3D();
  const count = 20;
  for (let i = 0; i < count; i++) {
    const theta = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.2;
    const r = 0.68 + rand() * 0.28;
    const y = 0.04 + rand() * 0.42;
    dummy.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
    dummy.rotation.set(0.6 + rand() * 0.5, -theta + Math.PI / 2, (rand() - 0.5) * 0.45);
    dummy.scale.setScalar(0.85 + rand() * 0.4);
    dummy.updateMatrix();
    offset = appendGeometry(leaf, dummy.matrix, positions, colors, uvs, indices, offset);
  }
  leaf.dispose();

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  merged.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  merged.setIndex(indices);
  merged.computeVertexNormals();
  return merged;
}

/**
 * Ambalajın altından zarifçe görünen 14 doğal kesme şakayık sapı (bel noktasında toplanır).
 */
export function createStemsGeometry(): THREE.BufferGeometry {
  const rand = mulberry32(7741);
  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  let offset = 0;

  const identity = new THREE.Matrix4();
  const stemCount = 14;

  for (let i = 0; i < stemCount; i++) {
    const theta = (i / stemCount) * Math.PI * 2 + (rand() - 0.5) * 0.24;
    const topR = 0.22 + rand() * 0.48;
    const waistR = 0.06 + rand() * 0.1;
    const botR = 0.16 + rand() * 0.24;
    const botY = -1.36 - rand() * 0.24;

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(theta) * topR, 0.25 + rand() * 0.22, Math.sin(theta) * topR),
      new THREE.Vector3(Math.cos(theta) * waistR, -0.62, Math.sin(theta) * waistR),
      new THREE.Vector3(Math.cos(theta + 0.16) * botR, botY, Math.sin(theta + 0.16) * botR),
    ]);

    const tube = new THREE.TubeGeometry(curve, 12, 0.022 + rand() * 0.008, 6, false);
    offset = appendGeometry(tube, identity, positions, colors, uvs, indices, offset);
    tube.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  merged.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  merged.setIndex(indices);
  merged.computeVertexNormals();
  return merged;
}
