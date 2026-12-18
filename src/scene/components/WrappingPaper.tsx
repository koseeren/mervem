import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import type { BouquetStage } from '../../types/bouquet';
import {
  getPaperBumpTexture,
  getPaperRoughnessTexture,
  getSealBadgeTexture,
} from '../materials/proceduralTextures';

interface WrappingPaperProps {
  stage: BouquetStage;
  onUnwrapPaper: () => void;
  onUnwrapComplete: () => void;
}

interface PanelConfig {
  id: number;
  azimuth: number;
  widthTop: number;
  widthBot: number;
  heightOuter: number;
  heightInner: number;
  radiusTop: number;
  radiusBot: number;
  openAngle: number;
  cornerFold: number;
  hasSeal?: boolean;
}

const WAIST_Y = -0.62;
const FRONT_PANEL_HEIGHT = 1.04;
const FRONT_PANEL_R_BOT = 0.31;
const FRONT_PANEL_R_TOP = 1.26;
const PANEL_ARC = 0.74;

// 8 cömertçe üst üste binen couture Kore dut kağıdı (açıldığında bile boşluksuz kesintisiz taç yaka!)
const UPPER_PANELS: PanelConfig[] = [
  {
    id: 0,
    azimuth: 0, // Ön merkez oval mühürlü yaka
    widthTop: 2.02,
    widthBot: 0.62,
    heightOuter: FRONT_PANEL_HEIGHT,
    heightInner: FRONT_PANEL_HEIGHT + 0.10,
    radiusTop: FRONT_PANEL_R_TOP,
    radiusBot: FRONT_PANEL_R_BOT,
    openAngle: 0.48, // ~27.5°
    cornerFold: 0.06,
    hasSeal: true,
  },
  {
    id: 1,
    azimuth: Math.PI * 0.25,
    widthTop: 1.96,
    widthBot: 0.58,
    heightOuter: 1.48,
    heightInner: 1.62,
    radiusTop: 1.32,
    radiusBot: 0.32,
    openAngle: 0.46,
    cornerFold: 0.10,
  },
  {
    id: 2,
    azimuth: Math.PI * 0.50,
    widthTop: 2.00,
    widthBot: 0.58,
    heightOuter: 1.76,
    heightInner: 1.92,
    radiusTop: 1.34,
    radiusBot: 0.33,
    openAngle: 0.42,
    cornerFold: 0.11,
  },
  {
    id: 3,
    azimuth: Math.PI * 0.75,
    widthTop: 2.08,
    widthBot: 0.58,
    heightOuter: 1.94,
    heightInner: 2.12,
    radiusTop: 1.35,
    radiusBot: 0.335,
    openAngle: 0.38,
    cornerFold: 0.12,
  },
  {
    id: 4,
    azimuth: Math.PI,
    widthTop: 2.16,
    widthBot: 0.60,
    heightOuter: 2.04,
    heightInner: 2.22,
    radiusTop: 1.37,
    radiusBot: 0.34,
    openAngle: 0.37,
    cornerFold: 0.12,
  },
  {
    id: 5,
    azimuth: Math.PI * 1.25,
    widthTop: 2.08,
    widthBot: 0.58,
    heightOuter: 1.94,
    heightInner: 2.12,
    radiusTop: 1.35,
    radiusBot: 0.335,
    openAngle: 0.39,
    cornerFold: 0.12,
  },
  {
    id: 6,
    azimuth: Math.PI * 1.50,
    widthTop: 2.00,
    widthBot: 0.58,
    heightOuter: 1.76,
    heightInner: 1.92,
    radiusTop: 1.34,
    radiusBot: 0.33,
    openAngle: 0.43,
    cornerFold: 0.11,
  },
  {
    id: 7,
    azimuth: Math.PI * 1.75,
    widthTop: 1.96,
    widthBot: 0.58,
    heightOuter: 1.48,
    heightInner: 1.62,
    radiusTop: 1.32,
    radiusBot: 0.32,
    openAngle: 0.47,
    cornerFold: 0.10,
  },
];

function panelRadiusAt(v: number, rBot: number, rTop: number): number {
  return THREE.MathUtils.lerp(rBot, rTop, Math.pow(Math.max(0, v), 0.78));
}

/**
 * Yumuşak yuvarlatılmış üst köşeli ve dikey bel pileli (fluted) couture Kore dut kağıdı paneli.
 */
function createWrapPanelGeometry(
  widthBot: number,
  widthTop: number,
  height: number,
  radiusBot: number,
  radiusTop: number,
  cornerFold: number,
  archHeight: number,
  arcAngle: number,
  radialShift = 0
): THREE.BufferGeometry {
  const segU = 24;
  const segV = 16;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const easeV = Math.pow(Math.max(0, v), 0.84);
    const width = THREE.MathUtils.lerp(widthBot, widthTop, easeV);
    const radius = panelRadiusAt(v, radiusBot, radiusTop) + radialShift;

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const uc = u * 2 - 1;

      const angle = uc * arcAngle * (0.48 + 0.52 * easeV);
      const halfSpan = width * 0.5;
      const denom = Math.max(0.05, Math.sin(arcAngle));
      const x = (Math.sin(angle) / denom) * halfSpan * 0.90;
      const zCurve = (Math.cos(angle) - Math.cos(arcAngle)) * (0.14 + 0.20 * easeV);

      // Belden yukarı yumuşakça sönümlenen dikey pileler (dokunulabilir kağıt hissi!)
      const waistFlute = Math.sin(uc * Math.PI * 3.0) * 0.022 * (1 - v * 0.45);
      // Yumuşak yuvarlak üst köşeler (karton gibi keskin dikdörtgen değil)
      const roundedCorner = Math.pow(Math.abs(uc), 3.2) * Math.pow(Math.max(0, v), 2.4);
      const edgeArch = Math.cos(uc * Math.PI * 0.5) * archHeight * Math.pow(Math.max(0, v), 1.3);

      const y = v * height + edgeArch - roundedCorner * (0.11 + cornerFold * 0.4);
      const z = radius + zCurve + waistFlute + roundedCorner * cornerFold * 0.35;

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  const stride = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Tek parça pileli alt etek (iç/dış kesin ayrılmış, sıfır z-fighting).
 */
function createSkirtGeometry(isInner: boolean): THREE.BufferGeometry {
  const segU = 64;
  const segV = 12;
  const height = isInner ? 0.72 : 0.84;
  const rTopBase = isInner ? 0.245 : 0.305;
  const rBotBase = isInner ? 0.49 : 0.59;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const baseR = THREE.MathUtils.lerp(rTopBase, rBotBase, Math.pow(Math.max(0, v), 0.86));
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const theta = u * Math.PI * 2;
      const pleat = Math.sin(theta * 6.0) * 0.036 * v + Math.cos(theta * 12.0) * 0.011 * v;
      const r = baseR + pleat;
      const y = -v * height + Math.sin(theta * 6.0 + 0.6) * 0.042 * v;
      positions.push(Math.sin(theta) * r, y, Math.cos(theta) * r);
      uvs.push(u * 2, v);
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
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Ön merkez panelin dış eğimine uyumlu kavisli oval mühür.
 */
function createCurvedSealGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(0.68, 0.42, 20, 12);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const zCurve = -(x * x) * 0.14 + y * y * 0.035;
    pos.setZ(i, zCurve);
  }
  geo.computeVertexNormals();
  return geo;
}

export const WrappingPaper: React.FC<WrappingPaperProps> = ({
  stage,
  onUnwrapPaper,
  onUnwrapComplete,
}) => {
  const panelPivotRefs = useRef<Array<THREE.Group | null>>([]);
  const [hovered, setHovered] = useState(false);

  const paperBump = useMemo(() => getPaperBumpTexture(), []);
  const paperRough = useMemo(() => getPaperRoughnessTexture(), []);
  const sealTexture = useMemo(() => getSealBadgeTexture(), []);

  // Akşam mum ışığına özel zengin mürdüm-gül kurusu dut kağıdı
  const outerMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#C68D9E'),
        roughness: 0.86,
        roughnessMap: paperRough,
        bumpMap: paperBump,
        bumpScale: 0.010,
        metalness: 0.0,
        sheen: 0.36,
        sheenRoughness: 0.78,
        sheenColor: new THREE.Color('#F5D2DE'),
        emissive: new THREE.Color('#E8A6BA'),
        emissiveIntensity: 0,
        side: THREE.DoubleSide,
      }),
    [paperBump, paperRough]
  );

  // Sıcak şampanya-fildişi pelür iç astar
  const innerMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#F4E3CE'),
        roughness: 0.84,
        roughnessMap: paperRough,
        bumpMap: paperBump,
        bumpScale: 0.007,
        metalness: 0.0,
        sheen: 0.28,
        sheenRoughness: 0.82,
        sheenColor: new THREE.Color('#FFF5E8'),
        side: THREE.DoubleSide,
      }),
    [paperBump, paperRough]
  );

  const sealMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: sealTexture,
        emissiveMap: sealTexture,
        emissive: new THREE.Color('#FFE8EE'),
        emissiveIntensity: 0.28,
        transparent: true,
        alphaTest: 0.05,
        roughness: 0.30,
        metalness: 0.14,
        clearcoat: 0.32,
        clearcoatRoughness: 0.26,
        side: THREE.FrontSide,
      }),
    [sealTexture]
  );

  const panelGeometries = useMemo(
    () =>
      UPPER_PANELS.map((p) => ({
        outer: createWrapPanelGeometry(
          p.widthBot,
          p.widthTop,
          p.heightOuter,
          p.radiusBot,
          p.radiusTop,
          p.cornerFold,
          p.hasSeal ? -0.04 : 0.10,
          PANEL_ARC,
          0
        ),
        inner: createWrapPanelGeometry(
          p.widthBot * 0.96,
          p.widthTop * 0.96,
          p.heightInner,
          p.radiusBot,
          p.radiusTop,
          p.cornerFold * 0.85,
          p.hasSeal ? -0.03 : 0.12,
          PANEL_ARC,
          -0.055
        ),
      })),
    []
  );

  const skirtOuterGeo = useMemo(() => createSkirtGeometry(false), []);
  const skirtInnerGeo = useMemo(() => createSkirtGeometry(true), []);
  const sealGeometry = useMemo(() => createCurvedSealGeometry(), []);

  // Ön merkez panel üzerinde mührün (+atan2 sağ el kuralıyla) tam yüzeye paralel konumu
  const sealPlacement = useMemo(() => {
    const v1 = 0.45;
    const v2 = 0.61;
    const vm = 0.53;
    const zCurve = (v: number) => {
      const easeV = Math.pow(v, 0.84);
      return (1 - Math.cos(PANEL_ARC)) * (0.14 + 0.20 * easeV);
    };
    const r = (v: number) => panelRadiusAt(v, FRONT_PANEL_R_BOT, FRONT_PANEL_R_TOP) + zCurve(v);
    const ym = vm * FRONT_PANEL_HEIGHT - 0.04 * Math.pow(vm, 1.3);
    const y1 = v1 * FRONT_PANEL_HEIGHT - 0.04 * Math.pow(v1, 1.3);
    const y2 = v2 * FRONT_PANEL_HEIGHT - 0.04 * Math.pow(v2, 1.3);
    const z1 = r(v1);
    const z2 = r(v2);
    const zm = r(vm);
    const dy = y2 - y1;
    const dz = z2 - z1;
    const nLen = Math.hypot(dz, dy);
    const ny = -dz / nLen;
    const nz = dy / nLen;
    const tiltX = Math.atan2(dz, dy);
    return {
      position: [0, ym + ny * 0.042, zm + nz * 0.042] as [number, number, number],
      rotation: [tiltX, 0, 0] as [number, number, number],
    };
  }, []);

  useEffect(() => {
    return () => {
      outerMaterial.dispose();
      innerMaterial.dispose();
      sealMaterial.dispose();
      sealGeometry.dispose();
      skirtOuterGeo.dispose();
      skirtInnerGeo.dispose();
      panelGeometries.forEach((g) => {
        g.outer.dispose();
        g.inner.dispose();
      });
    };
  }, [outerMaterial, innerMaterial, sealMaterial, sealGeometry, skirtOuterGeo, skirtInnerGeo, panelGeometries]);

  useEffect(() => {
    if (stage === 'RIBBON_UNTIED' && hovered) {
      document.body.style.cursor = 'pointer';
    } else if (hovered) {
      document.body.style.cursor = 'auto';
    }
    return () => {
      if (stage === 'RIBBON_UNTIED') {
        document.body.style.cursor = 'auto';
      }
    };
  }, [hovered, stage]);

  useEffect(() => {
    const pivots = panelPivotRefs.current;
    gsap.killTweensOf(pivots.filter(Boolean).map((g) => g!.rotation));

    if (stage === 'WRAPPED' || stage === 'UNTYING_RIBBON') {
      pivots.forEach((g) => {
        if (!g) return;
        gsap.to(g.rotation, { x: 0, duration: 0.72, ease: 'power2.inOut' });
      });
      return;
    }

    if (stage === 'RIBBON_UNTIED') {
      pivots.forEach((g, idx) => {
        if (!g) return;
        gsap.to(g.rotation, {
          x: 0.085 + (idx === 0 ? 0.02 : 0),
          duration: 0.75,
          delay: idx * 0.025,
          ease: 'power2.out',
        });
      });
      return;
    }

    if (stage === 'UNWRAPPING_PAPER') {
      let maxDelay = 0;
      UPPER_PANELS.forEach((cfg, seq) => {
        const g = pivots[seq];
        if (!g) return;
        const delay = seq * 0.065;
        maxDelay = Math.max(maxDelay, delay);
        gsap.to(g.rotation, {
          x: cfg.openAngle,
          duration: 1.45,
          delay,
          ease: 'elastic.out(1, 0.78)',
        });
      });

      const timer = window.setTimeout(() => {
        onUnwrapComplete();
      }, (maxDelay + 1.1) * 1000);
      return () => window.clearTimeout(timer);
    }

    if (stage === 'BLOOMED_INSPECT' || stage === 'READING_NOTE') {
      pivots.forEach((g, idx) => {
        if (!g) return;
        gsap.set(g.rotation, { x: UPPER_PANELS[idx].openAngle });
      });
    }
  }, [stage, onUnwrapComplete]);

  useFrame(({ clock }) => {
    if (stage === 'RIBBON_UNTIED') {
      const pulse = 0.055 + Math.sin(clock.elapsedTime * 3.0) * 0.038;
      outerMaterial.emissiveIntensity = hovered ? pulse + 0.08 : pulse;
    } else {
      outerMaterial.emissiveIntensity = THREE.MathUtils.lerp(
        outerMaterial.emissiveIntensity,
        0,
        0.12
      );
    }
  });

  const handlePanelClick = (e: ThreeEvent<MouseEvent>) => {
    if (stage !== 'RIBBON_UNTIED') return;
    e.stopPropagation();
    onUnwrapPaper();
  };

  return (
    <group name="korean-wrapping-paper" position={[0, WAIST_Y, 0]}>
      {UPPER_PANELS.map((panel, i) => (
        <group key={panel.id} rotation={[0, panel.azimuth, 0]}>
          <group
            ref={(el) => {
              panelPivotRefs.current[i] = el;
            }}
          >
            <mesh
              geometry={panelGeometries[i].outer}
              material={outerMaterial}
              castShadow
              receiveShadow
              onPointerOver={(e) => {
                if (stage === 'RIBBON_UNTIED') {
                  e.stopPropagation();
                  setHovered(true);
                }
              }}
              onPointerOut={() => setHovered(false)}
              onClick={handlePanelClick}
            />
            <mesh
              geometry={panelGeometries[i].inner}
              material={innerMaterial}
              receiveShadow
              onClick={handlePanelClick}
            />
            {panel.hasSeal && (
              <mesh
                geometry={sealGeometry}
                material={sealMaterial}
                position={sealPlacement.position}
                rotation={sealPlacement.rotation}
                onClick={handlePanelClick}
              />
            )}
          </group>
        </group>
      ))}

      {/* Tek parça temiz pileli alt etek + iç bel boğum halkası */}
      <group name="lower-paper-skirt">
        <mesh geometry={skirtOuterGeo} material={outerMaterial} castShadow receiveShadow />
        <mesh geometry={skirtInnerGeo} material={innerMaterial} />
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.32, 0.29, 0.08, 40]} />
          <meshStandardMaterial color="#8E5B6D" roughness={0.82} />
        </mesh>
      </group>
    </group>
  );
};
