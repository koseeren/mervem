import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import type { BouquetStage } from '../../types/bouquet';
import { getPaperBumpTexture, getStarSparkTexture } from '../materials/proceduralTextures';

interface LuxuryGiftBoxProps {
  stage: BouquetStage;
  onRequestUnlock: () => void;
  onLockUnlocked: () => void;
  onBoxOpened: () => void;
}

const BOX_RADIUS = 1.16;
const BOX_HEIGHT = 2.02;
const WALL_THICKNESS = 0.085;
const LID_RADIUS = 1.235;
const LID_HEIGHT = 0.34;
const STARDUST_COUNT = 24;

/**
 * GERÇEK İÇİ OYUK (hollow), 48 dikey kadife nervürlü couture şapka kutusu dış gövdesi!
 */
function createFlutedOuterWall(radius: number, height: number): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(radius, radius * 0.985, height, 144, 1, true);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.2) {
      const theta = Math.atan2(x, z);
      const flute = Math.sin(theta * 48) * 0.009;
      const scale = (r + flute) / r;
      pos.setX(i, x * scale);
      pos.setZ(i, z * scale);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * 3 kademeli klasik pahlı (ogee molding) şampanya-altın kaide profili (LatheGeometry).
 */
function createBrassPlinthGeometry(): THREE.BufferGeometry {
  const r = BOX_RADIUS;
  const pts = [
    new THREE.Vector2(r - 0.04, 0.0),
    new THREE.Vector2(r + 0.078, 0.0),
    new THREE.Vector2(r + 0.078, 0.032),
    new THREE.Vector2(r + 0.056, 0.062),
    new THREE.Vector2(r + 0.042, 0.085),
    new THREE.Vector2(r + 0.022, 0.118),
    new THREE.Vector2(r + 0.010, 0.145),
    new THREE.Vector2(r - 0.015, 0.155),
  ];
  return new THREE.LatheGeometry(pts, 64);
}

/**
 * Yumuşak kubbeli (domed) couture kadife kapak profili (LatheGeometry).
 */
function createDomedLidGeometry(): THREE.BufferGeometry {
  const r = LID_RADIUS;
  const pts = [
    new THREE.Vector2(r - 0.08, 0.0),
    new THREE.Vector2(r, 0.0),
    new THREE.Vector2(r, LID_HEIGHT * 0.82),
    new THREE.Vector2(r - 0.018, LID_HEIGHT * 0.94),
    new THREE.Vector2(r - 0.09, LID_HEIGHT + 0.035),
    new THREE.Vector2(r * 0.56, LID_HEIGHT + 0.095),
    new THREE.Vector2(r * 0.25, LID_HEIGHT + 0.125),
    new THREE.Vector2(0.0, LID_HEIGHT + 0.132),
  ];
  return new THREE.LatheGeometry(pts, 64);
}

/**
 * Çift katmanlı yastıklı, pahlı antik şampanya-altın asma kilit gövdesi.
 */
function createPadlockChassisGeometry(scale = 1, depth = 0.11): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const w = 0.22 * scale;
  const h = 0.25 * scale;
  const r = 0.068 * scale;
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r * 1.15);
  shape.quadraticCurveTo(w, h, w - r * 1.15, h);
  shape.quadraticCurveTo(0, h + 0.034 * scale, -w + r * 1.15, h);
  shape.quadraticCurveTo(-w, h, -w, h - r * 1.15);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.024 * scale,
    bevelSize: 0.020 * scale,
    bevelSegments: 4,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

/**
 * Sağ ayağında pivotlanan, kilitleme çentikli U-formunda pirinç halka (shackle).
 */
function createPadlockShackleGeometry(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.07, 0),
    new THREE.Vector3(0, 0.13, 0),
    new THREE.Vector3(-0.04, 0.24, 0),
    new THREE.Vector3(-0.14, 0.28, 0),
    new THREE.Vector3(-0.24, 0.24, 0),
    new THREE.Vector3(-0.28, 0.13, 0),
    new THREE.Vector3(-0.28, -0.03, 0),
  ]);
  return new THREE.TubeGeometry(curve, 28, 0.034, 10, false);
}

/**
 * Kilit anahtar deliği (daire + aşağı daralan yarık).
 */
function createKeyholeGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0.034, 0.040, -Math.PI * 0.28, Math.PI * 1.28, false);
  shape.lineTo(-0.020, -0.092);
  shape.quadraticCurveTo(0, -0.105, 0.020, -0.092);
  shape.closePath();

  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.02,
    bevelEnabled: false,
    curveSegments: 12,
  });
}

/**
 * Anahtar deliğini örten, dokunulduğunda yana kayan gözyaşı pirinç kapakçık.
 */
function createKeyholeCoverGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 0.026, 0, Math.PI, false);
  shape.quadraticCurveTo(-0.062, -0.095, -0.048, -0.165);
  shape.quadraticCurveTo(0, -0.205, 0.048, -0.165);
  shape.quadraticCurveTo(0.062, -0.095, 0.026, 0);
  shape.closePath();

  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 12,
  });
}

/**
 * Minyatür rose-gold kalp tılsımı (zincir ucunda sallanır).
 */
function createTinyHeartGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.052);
  shape.bezierCurveTo(-0.068, -0.006, -0.068, 0.055, -0.026, 0.055);
  shape.bezierCurveTo(-0.006, 0.055, 0, 0.036, 0, 0.028);
  shape.bezierCurveTo(0, 0.036, 0.006, 0.055, 0.026, 0.055);
  shape.bezierCurveTo(0.068, 0.055, 0.068, -0.006, 0, -0.052);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.009,
    bevelSize: 0.006,
    bevelSegments: 3,
    curveSegments: 12,
  });
  geo.center();
  return geo;
}

/**
 * Kubbeli kapak üstü burkulmasız, dolgun couture saten fiyonk halkası.
 */
function createLidBowLoop(side: -1 | 1): THREE.BufferGeometry {
  const segU = 28;
  const segV = 6;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iu = 0; iu <= segU; iu++) {
    const t = iu / segU;
    const phi = t * Math.PI * 2;
    const reach = Math.sin(phi * 0.5);
    const x = side * (0.035 + Math.pow(Math.max(0, reach), 0.72) * 0.48);
    const y = 0.03 + Math.sin(phi) * (0.05 + 0.14 * reach) + Math.pow(Math.max(0, reach), 0.9) * 0.08;
    const z = Math.cos(phi) * 0.035;
    const width = 0.062 + Math.pow(Math.max(0, reach), 0.65) * 0.135;

    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const s = v * 2 - 1;
      const camber = (1 - s * s) * 0.024 * (0.4 + 0.6 * reach);
      positions.push(x, y + s * width * 0.5, z + camber);
      uvs.push(t, v);
    }
  }
  const stride = segV + 1;
  for (let iu = 0; iu < segU; iu++) {
    for (let iv = 0; iv < segV; iv++) {
      const a = iu * stride + iv;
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
 * Kapak kenarından zarifçe sarkan kısa 3D fiyonk ucu.
 */
function createLidBowTail(side: -1 | 1): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(side * 0.03, 0.05, 0.02),
    new THREE.Vector3(side * 0.16, 0.01, 0.34),
    new THREE.Vector3(side * 0.24, -0.05, 0.72),
  ]);
  return new THREE.TubeGeometry(curve, 16, 0.032, 6, false);
}

export const LuxuryGiftBox: React.FC<LuxuryGiftBoxProps> = ({
  stage,
  onRequestUnlock,
  onLockUnlocked,
  onBoxOpened,
}) => {
  const rootRef = useRef<THREE.Group | null>(null);
  const bodyGroupRef = useRef<THREE.Group | null>(null);
  const lidGroupRef = useRef<THREE.Group | null>(null);
  const padlockGroupRef = useRef<THREE.Group | null>(null);
  const shacklePivotRef = useRef<THREE.Group | null>(null);
  const keyholeCoverRef = useRef<THREE.Group | null>(null);
  const charmRef = useRef<THREE.Group | null>(null);
  const innerLightRef = useRef<THREE.PointLight | null>(null);
  const stardustRef = useRef<THREE.InstancedMesh | null>(null);
  const [hovered, setHovered] = useState(false);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const stardustStateRef = useRef({ active: false, age: 0 });
  const lidAnimRef = useRef({ opacity: 1 });
  const bodyAnimRef = useRef({ opacity: 1 });
  const lockAnimRef = useRef({ opacity: 1 });

  const paperBump = useMemo(() => getPaperBumpTexture(), []);
  const starTex = useMemo(() => getStarSparkTexture(), []);

  // Derin kadife mürdüm-bordo dış materyaller
  const velvetBodyMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#240C1A'),
        roughness: 0.88,
        metalness: 0.0,
        sheen: 1.0,
        sheenRoughness: 0.48,
        sheenColor: new THREE.Color('#964E6E'),
        bumpMap: paperBump,
        bumpScale: 0.004,
        transparent: true,
        opacity: 1,
      }),
    [paperBump]
  );

  // Kutu içi koyu bordo-kızıl saten astar (oyuk derinlik!)
  const interiorSatinMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#2C0A18'),
        roughness: 0.46,
        metalness: 0.05,
        sheen: 0.9,
        sheenRoughness: 0.35,
        sheenColor: new THREE.Color('#7C2D48'),
        side: THREE.BackSide,
        transparent: true,
        opacity: 1,
      }),
    []
  );

  const velvetLidMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#2C1021'),
        roughness: 0.85,
        metalness: 0.0,
        sheen: 1.0,
        sheenRoughness: 0.44,
        sheenColor: new THREE.Color('#A85C7E'),
        bumpMap: paperBump,
        bumpScale: 0.004,
        transparent: true,
        opacity: 1,
      }),
    [paperBump]
  );

  // Şampanya-altın ve rose-altın mücevher donanımları
  const goldBodyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#E8C698'),
        metalness: 0.90,
        roughness: 0.20,
        transparent: true,
        opacity: 1,
      }),
    []
  );

  const goldLidMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#ECCAA0'),
        metalness: 0.90,
        roughness: 0.20,
        transparent: true,
        opacity: 1,
      }),
    []
  );

  const lockGoldMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#E6BE8A'),
        metalness: 0.92,
        roughness: 0.18,
        clearcoat: 0.45,
        clearcoatRoughness: 0.18,
        emissive: new THREE.Color('#FFCD8C'),
        emissiveIntensity: 0.06,
        transparent: true,
        opacity: 1,
      }),
    []
  );

  const lockRoseMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#DCA390'),
        metalness: 0.90,
        roughness: 0.22,
        clearcoat: 0.4,
        transparent: true,
        opacity: 1,
      }),
    []
  );

  const keyholeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#180710'),
        roughness: 0.4,
        metalness: 0.3,
        emissive: new THREE.Color('#FFBE70'),
        emissiveIntensity: 0.85,
        transparent: true,
        opacity: 1,
      }),
    []
  );

  const strapBodyMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#C98FA1'),
        roughness: 0.28,
        metalness: 0.06,
        sheen: 1.0,
        sheenRoughness: 0.22,
        sheenColor: new THREE.Color('#FFEAF0'),
        clearcoat: 0.30,
        transparent: true,
        opacity: 1,
      }),
    []
  );

  const strapLidMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#E6B2C3'),
        roughness: 0.22,
        metalness: 0.08,
        sheen: 1.0,
        sheenRoughness: 0.18,
        sheenColor: new THREE.Color('#FFF0F4'),
        clearcoat: 0.40,
        emissive: new THREE.Color('#FFD2E0'),
        emissiveIntensity: 0.05,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 1,
      }),
    []
  );

  const stardustMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: starTex,
        color: new THREE.Color('#FFE2AE'),
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [starTex]
  );

  // Sculpted 3D Geometriler
  const flutedWallGeo = useMemo(() => createFlutedOuterWall(BOX_RADIUS, BOX_HEIGHT), []);
  const brassPlinthGeo = useMemo(() => createBrassPlinthGeometry(), []);
  const domedLidGeo = useMemo(() => createDomedLidGeometry(), []);
  const padlockChassisGeo = useMemo(() => createPadlockChassisGeometry(1.0, 0.11), []);
  const padlockFaceplateGeo = useMemo(() => createPadlockChassisGeometry(0.76, 0.02), []);
  const padlockShackleGeo = useMemo(() => createPadlockShackleGeometry(), []);
  const keyholeGeo = useMemo(() => createKeyholeGeometry(), []);
  const keyholeCoverGeo = useMemo(() => createKeyholeCoverGeometry(), []);
  const tinyHeartGeo = useMemo(() => createTinyHeartGeometry(), []);
  const bowLoopL = useMemo(() => createLidBowLoop(-1), []);
  const bowLoopR = useMemo(() => createLidBowLoop(1), []);
  const bowTailL = useMemo(() => createLidBowTail(-1), []);
  const bowTailR = useMemo(() => createLidBowTail(1), []);
  const stardustGeo = useMemo(() => new THREE.PlaneGeometry(0.18, 0.18), []);

  const stardustData = useMemo(
    () =>
      Array.from({ length: STARDUST_COUNT }, (_, i) => ({
        angle: (i / STARDUST_COUNT) * Math.PI * 2 + Math.random() * 0.4,
        radius: 0.18 + Math.random() * 0.92,
        speed: 1.05 + Math.random() * 1.15,
        drift: 0.25 + Math.random() * 0.45,
        scale: 0.55 + Math.random() * 1.05,
        phase: Math.random() * Math.PI * 2,
      })),
    []
  );

  useEffect(() => {
    return () => {
      velvetBodyMat.dispose();
      interiorSatinMat.dispose();
      velvetLidMat.dispose();
      goldBodyMat.dispose();
      goldLidMat.dispose();
      lockGoldMat.dispose();
      lockRoseMat.dispose();
      keyholeMat.dispose();
      strapBodyMat.dispose();
      strapLidMat.dispose();
      stardustMat.dispose();
      flutedWallGeo.dispose();
      brassPlinthGeo.dispose();
      domedLidGeo.dispose();
      padlockChassisGeo.dispose();
      padlockFaceplateGeo.dispose();
      padlockShackleGeo.dispose();
      keyholeGeo.dispose();
      keyholeCoverGeo.dispose();
      tinyHeartGeo.dispose();
      bowLoopL.dispose();
      bowLoopR.dispose();
      bowTailL.dispose();
      bowTailR.dispose();
      stardustGeo.dispose();
    };
  }, [
    velvetBodyMat,
    interiorSatinMat,
    velvetLidMat,
    goldBodyMat,
    goldLidMat,
    lockGoldMat,
    lockRoseMat,
    keyholeMat,
    strapBodyMat,
    strapLidMat,
    stardustMat,
    flutedWallGeo,
    brassPlinthGeo,
    domedLidGeo,
    padlockChassisGeo,
    padlockFaceplateGeo,
    padlockShackleGeo,
    keyholeGeo,
    keyholeCoverGeo,
    tinyHeartGeo,
    bowLoopL,
    bowLoopR,
    bowTailL,
    bowTailR,
    stardustGeo,
  ]);

  useEffect(() => {
    if (stage === 'IN_BOX' && hovered) {
      document.body.style.cursor = 'pointer';
    } else if (stage === 'IN_BOX') {
      document.body.style.cursor = 'auto';
    }
    return () => {
      if (stage === 'IN_BOX') document.body.style.cursor = 'auto';
    };
  }, [hovered, stage]);

  // GSAP Koreografi
  useEffect(() => {
    const root = rootRef.current;
    const body = bodyGroupRef.current;
    const lid = lidGroupRef.current;
    const lock = padlockGroupRef.current;
    const shackle = shacklePivotRef.current;
    const cover = keyholeCoverRef.current;
    const light = innerLightRef.current;
    if (!root || !body || !lid || !lock || !shackle || !cover) return;

    gsap.killTweensOf([
      body.position,
      body.rotation,
      lid.position,
      lid.rotation,
      lock.position,
      lock.rotation,
      shackle.position,
      shackle.rotation,
      cover.rotation,
      lidAnimRef.current,
      bodyAnimRef.current,
      lockAnimRef.current,
      keyholeMat,
    ]);
    if (light) gsap.killTweensOf(light);

    if (stage === 'IN_BOX') {
      root.visible = true;
      lock.visible = true;
      body.position.set(0, 0, 0);
      body.rotation.set(0, 0, 0);
      lid.position.set(0, BOX_HEIGHT - 0.04, 0);
      lid.rotation.set(0, 0, 0);
      lock.position.set(0, BOX_HEIGHT - 0.44, BOX_RADIUS + 0.14);
      lock.rotation.set(0, 0, 0);
      shackle.position.set(0.14, 0.22, 0);
      shackle.rotation.set(0, 0, 0);
      cover.rotation.set(0, 0, 0);

      lidAnimRef.current.opacity = 1;
      bodyAnimRef.current.opacity = 1;
      lockAnimRef.current.opacity = 1;
      velvetBodyMat.opacity = 1;
      interiorSatinMat.opacity = 1;
      goldBodyMat.opacity = 1;
      strapBodyMat.opacity = 1;
      velvetLidMat.opacity = 1;
      goldLidMat.opacity = 1;
      strapLidMat.opacity = 1;
      lockGoldMat.opacity = 1;
      lockRoseMat.opacity = 1;
      keyholeMat.opacity = 1;
      keyholeMat.emissiveIntensity = 0.85;
      if (light) light.intensity = 0;
      stardustStateRef.current = { active: false, age: 0 };
      if (stardustRef.current) stardustRef.current.visible = false;
      return;
    }

    if (stage === 'UNLOCKING_LOCK') {
      root.visible = true;
      lock.visible = true;

      const tl = gsap.timeline({
        onComplete: () => {
          lock.visible = false;
          onLockUnlocked();
        },
      });

      // 1. Anahtar deliği kapağı zarifçe yana döner -> içinden altın parıltı çıkar!
      tl.to(cover.rotation, { z: -0.92, duration: 0.22, ease: 'back.out(1.7)' }, 0);
      tl.to(keyholeMat, { emissiveIntensity: 3.4, duration: 0.22, ease: 'power2.out' }, 0.08);
      // 2. U-halka yukarı sıçrayıp yana açılır!
      tl.to(shackle.position, { y: 0.37, duration: 0.28, ease: 'back.out(2.0)' }, 0.14);
      tl.to(shackle.rotation, { y: 1.25, duration: 0.38, ease: 'back.out(1.7)' }, 0.26);
      // 3. Kilit + zincir kalp tılsımı aşağı-sola süzülüp kaybolur
      tl.to(
        lock.position,
        { x: -0.62, y: BOX_HEIGHT - 1.38, z: BOX_RADIUS + 0.45, duration: 0.62, ease: 'power2.inOut' },
        0.52
      );
      tl.to(
        lock.rotation,
        { x: 0.44, z: -0.45, y: -0.32, duration: 0.62, ease: 'power2.inOut' },
        0.52
      );
      tl.to(
        lockAnimRef.current,
        {
          opacity: 0,
          duration: 0.48,
          ease: 'power2.in',
          onUpdate: () => {
            const o = lockAnimRef.current.opacity;
            lockGoldMat.opacity = o;
            lockRoseMat.opacity = o;
            keyholeMat.opacity = o;
          },
        },
        0.66
      );

      return () => {
        tl.kill();
      };
    }

    if (stage === 'OPENING_BOX') {
      root.visible = true;
      lock.visible = false;
      stardustStateRef.current = { active: true, age: 0 };

      const tl = gsap.timeline({
        onComplete: () => {
          root.visible = false;
          stardustStateRef.current.active = false;
          if (stardustRef.current) stardustRef.current.visible = false;
          onBoxOpened();
        },
      });

      // Kubbeli kapak kalkıp sağa süzülür
      tl.to(
        lid.position,
        { y: BOX_HEIGHT + 1.35, x: 2.4, z: -1.25, duration: 0.92, ease: 'power3.inOut' },
        0
      );
      tl.to(lid.rotation, { x: -0.62, z: -0.34, duration: 0.88, ease: 'power2.inOut' }, 0);
      tl.to(
        lidAnimRef.current,
        {
          opacity: 0,
          duration: 0.55,
          ease: 'power2.in',
          onUpdate: () => {
            const o = lidAnimRef.current.opacity;
            velvetLidMat.opacity = o;
            goldLidMat.opacity = o;
            strapLidMat.opacity = o;
          },
        },
        0.38
      );

      // Oyuk bordo saten hazneden sıcak altın mum ışığı yayılır
      if (light) {
        tl.to(light, { intensity: 9.0, duration: 0.44, ease: 'power2.out' }, 0.08);
        tl.to(light, { intensity: 0, duration: 0.92, ease: 'power2.inOut' }, 0.72);
      }

      // Buket üst kenardan çıkarken içi oyuk kutu yumuşakça aşağı inip kaybolur
      tl.to(body.position, { y: -1.55, duration: 1.15, ease: 'power2.inOut' }, 0.42);
      tl.to(
        bodyAnimRef.current,
        {
          opacity: 0,
          duration: 0.82,
          ease: 'power2.inOut',
          onUpdate: () => {
            const o = bodyAnimRef.current.opacity;
            velvetBodyMat.opacity = o;
            interiorSatinMat.opacity = o;
            goldBodyMat.opacity = o;
            strapBodyMat.opacity = o;
          },
        },
        0.92
      );

      return () => {
        tl.kill();
      };
    }

    root.visible = false;
    if (light) light.intensity = 0;
  }, [
    stage,
    velvetBodyMat,
    interiorSatinMat,
    velvetLidMat,
    goldBodyMat,
    goldLidMat,
    lockGoldMat,
    lockRoseMat,
    keyholeMat,
    strapBodyMat,
    strapLidMat,
    onLockUnlocked,
    onBoxOpened,
  ]);

  useFrame(({ clock, camera }, delta) => {
    const t = clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (stage === 'IN_BOX') {
      const lock = padlockGroupRef.current;
      const cover = keyholeCoverRef.current;
      const charm = charmRef.current;
      if (lock) {
        lock.rotation.z = Math.sin(t * 1.35) * 0.022;
        const targetY = BOX_HEIGHT - 0.44 + (hovered ? 0.028 : 0);
        lock.position.y = THREE.MathUtils.lerp(lock.position.y, targetY, 0.14);
      }
      // Üzerine gelindiğinde anahtar deliği kapağı merak uyandırarak hafifçe aralanır!
      if (cover) {
        cover.rotation.z = THREE.MathUtils.lerp(cover.rotation.z, hovered ? -0.52 : 0, 0.12);
      }
      // Zincir ucundaki kalp tılsımı nazikçe salınır
      if (charm) {
        charm.rotation.z = Math.sin(t * 1.85 + 0.6) * 0.08;
        charm.rotation.y = Math.sin(t * 1.1) * 0.25;
      }
      keyholeMat.emissiveIntensity =
        (hovered ? 1.85 : 0.78) + Math.sin(t * 2.6) * 0.35;
      lockGoldMat.emissiveIntensity = hovered ? 0.22 : 0.06 + Math.sin(t * 2.0) * 0.03;
    }

    const sd = stardustStateRef.current;
    const mesh = stardustRef.current;
    if (mesh && sd.active) {
      sd.age += dt;
      mesh.visible = true;
      for (let i = 0; i < STARDUST_COUNT; i++) {
        const d = stardustData[i];
        const life = Math.min(1, sd.age / 1.85);
        const a = d.angle + sd.age * d.drift;
        const r = d.radius * (0.65 + life * 0.95);
        const y = BOX_HEIGHT + sd.age * d.speed * 1.35 + Math.sin(t * 3 + d.phase) * 0.08;
        const fade = Math.sin(life * Math.PI);
        dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        dummy.quaternion.copy(camera.quaternion);
        dummy.scale.setScalar(Math.max(0.001, d.scale * fade * 1.2));
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      stardustMat.opacity = Math.max(0, 1 - sd.age / 1.95) * 0.9;
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (stage !== 'IN_BOX') return;
    e.stopPropagation();
    onRequestUnlock();
  };

  // 8 radyal elmas çivili 3D Art-Deco kabartma rozet açıları (SIFIR YAZI!)
  const studAngles = useMemo(() => Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2), []);

  return (
    <group
      ref={rootRef}
      name="mystery-hollow-3d-hatbox"
      position={[0, -1.70, 0]}
      onPointerOver={(e) => {
        if (stage === 'IN_BOX') {
          e.stopPropagation();
          setHovered(true);
        }
      }}
      onPointerOut={() => setHovered(false)}
      onClick={handleClick}
    >
      {/* İçi Oyuk (Hollow) 48 Nervürlü Kadife Kutu Gövdesi */}
      <group ref={bodyGroupRef} renderOrder={2}>
        {/* Dış Nervürlü Kadife Duvar */}
        <mesh position={[0, BOX_HEIGHT / 2, 0]} material={velvetBodyMat} castShadow receiveShadow>
          <primitive object={flutedWallGeo} attach="geometry" />
        </mesh>

        {/* İç Koyu Bordo Saten Hazne (kutu açıldığında gerçek oyuk derinlik görünür!) */}
        <mesh position={[0, BOX_HEIGHT / 2, 0]} material={interiorSatinMat}>
          <cylinderGeometry args={[BOX_RADIUS - WALL_THICKNESS, BOX_RADIUS - WALL_THICKNESS, BOX_HEIGHT - 0.04, 48, 1, true]} />
        </mesh>
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[BOX_RADIUS - WALL_THICKNESS, 48]} />
          <meshStandardMaterial color="#18050D" roughness={0.65} />
        </mesh>

        {/* Üst Oyuk Dudak Altın Çerçeve */}
        <mesh position={[0, BOX_HEIGHT, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldBodyMat}>
          <torusGeometry args={[BOX_RADIUS - WALL_THICKNESS * 0.45, 0.045, 12, 64]} />
        </mesh>

        {/* 3 Kademeli Klasik Pahlı Şampanya-Altın Alt Kaide */}
        <mesh position={[0, 0, 0]} material={goldBodyMat} castShadow>
          <primitive object={brassPlinthGeo} attach="geometry" />
        </mesh>

        {/* Üst Altın Yaka Şeridi */}
        <mesh position={[0, BOX_HEIGHT - 0.12, 0]} material={goldBodyMat}>
          <cylinderGeometry args={[BOX_RADIUS + 0.015, BOX_RADIUS + 0.015, 0.055, 48, 1, true]} />
        </mesh>

        {/* Çapraz Saten Koşum Şeritleri */}
        <mesh position={[0, BOX_HEIGHT / 2, 0]} material={strapBodyMat}>
          <boxGeometry args={[0.16, BOX_HEIGHT - 0.02, BOX_RADIUS * 2.028]} />
        </mesh>
        <mesh position={[0, BOX_HEIGHT / 2, 0]} material={strapBodyMat}>
          <boxGeometry args={[BOX_RADIUS * 2.028, BOX_HEIGHT - 0.02, 0.16]} />
        </mesh>

        {/* YAZISIZ 3D Kabartmalı Altın Art-Deco Rozet Madalyon (sıfır düz 2D resim!) */}
        <group position={[0, BOX_HEIGHT * 0.44, BOX_RADIUS + 0.014]}>
          <mesh material={goldBodyMat}>
            <torusGeometry args={[0.38, 0.018, 10, 48]} />
          </mesh>
          <mesh material={lockRoseMat}>
            <torusGeometry args={[0.30, 0.012, 10, 48]} />
          </mesh>
          <mesh material={goldBodyMat}>
            <torusGeometry args={[0.15, 0.011, 10, 32]} />
          </mesh>
          <mesh material={lockRoseMat} scale={[1, 1, 0.45]}>
            <octahedronGeometry args={[0.075, 0]} />
          </mesh>
          {studAngles.map((ang, i) => (
            <group key={i} rotation={[0, 0, ang]}>
              <mesh position={[0, 0.34, 0.008]} rotation={[0, 0, Math.PI / 4]} material={goldBodyMat}>
                <boxGeometry args={[0.036, 0.036, 0.022]} />
              </mesh>
              <mesh position={[0, 0.22, 0.006]} material={goldBodyMat}>
                <boxGeometry args={[0.012, 0.11, 0.014]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Ön Pirinç Menteşeli Kilit Köprüsü & Alt Halka */}
        <mesh position={[0, BOX_HEIGHT - 0.18, BOX_RADIUS + 0.028]} material={goldBodyMat}>
          <boxGeometry args={[0.20, 0.16, 0.024]} />
        </mesh>
        <mesh position={[0, BOX_HEIGHT - 0.18, BOX_RADIUS + 0.056]} rotation={[0, Math.PI / 2, 0]} material={goldBodyMat}>
          <torusGeometry args={[0.062, 0.016, 10, 24]} />
        </mesh>

        {/* Kutu İçi Altın Sihir Işığı */}
        <pointLight
          ref={innerLightRef}
          color="#FFC782"
          intensity={0}
          distance={6.8}
          decay={1.55}
          position={[0, BOX_HEIGHT - 0.30, 0.15]}
        />
      </group>

      {/* Kubbeli (Domed) Kadife Kapak + Örgülü Altın Fitil + Couture 3D Saten Fiyonk */}
      <group ref={lidGroupRef} position={[0, BOX_HEIGHT - 0.04, 0]} renderOrder={4}>
        <mesh material={velvetLidMat} castShadow receiveShadow>
          <primitive object={domedLidGeo} attach="geometry" />
        </mesh>
        {/* Kapak Alt Altın Bordür */}
        <mesh position={[0, 0.04, 0]} material={goldLidMat}>
          <cylinderGeometry args={[LID_RADIUS + 0.01, LID_RADIUS + 0.01, 0.055, 64, 1, true]} />
        </mesh>
        {/* Taç Kenarında Örgülü Altın Fitil (Gold Piping Cord) */}
        <mesh position={[0, LID_HEIGHT * 0.90, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldLidMat}>
          <torusGeometry args={[LID_RADIUS - 0.018, 0.018, 10, 64]} />
        </mesh>

        {/* Kubbe Üstü Çapraz Şeritler */}
        <mesh position={[0, LID_HEIGHT + 0.04, 0]} material={strapLidMat}>
          <boxGeometry args={[LID_RADIUS * 1.92, 0.024, 0.16]} />
        </mesh>
        <mesh position={[0, LID_HEIGHT + 0.042, 0]} material={strapLidMat}>
          <boxGeometry args={[0.16, 0.024, LID_RADIUS * 1.92]} />
        </mesh>

        {/* Kapak Önü Kilitleme Tokası */}
        <mesh position={[0, 0.04, LID_RADIUS + 0.016]} material={goldLidMat}>
          <boxGeometry args={[0.20, 0.11, 0.032]} />
        </mesh>

        {/* Dolgun Burkulmasız 3D Couture Saten Fiyonk + Sarkan Kurdele Uçları */}
        <group position={[0, LID_HEIGHT + 0.12, 0]}>
          <mesh geometry={bowLoopL} material={strapLidMat} />
          <mesh geometry={bowLoopR} material={strapLidMat} />
          <mesh geometry={bowTailL} material={strapLidMat} />
          <mesh geometry={bowTailR} material={strapLidMat} />
          <mesh material={strapLidMat} position={[0, 0.06, 0]} scale={[1.15, 0.92, 1.0]}>
            <sphereGeometry args={[0.088, 20, 16]} />
          </mesh>
        </group>
      </group>

      {/* Cartier Kalitesinde Heykelsi 3D Asma Kilit */}
      <group
        ref={padlockGroupRef}
        name="cartier-3d-padlock"
        position={[0, BOX_HEIGHT - 0.44, BOX_RADIUS + 0.14]}
        renderOrder={5}
      >
        {/* Sağ Ayağında Dönüp Açılan U-Kilit Halkası */}
        <group ref={shacklePivotRef} position={[0.14, 0.22, 0]}>
          <mesh geometry={padlockShackleGeo} material={lockGoldMat} />
        </group>

        {/* Dış Pahlı Şampanya-Altın Gövde + Rose-Gold İç Kalkan Plakası */}
        <mesh geometry={padlockChassisGeo} material={lockGoldMat} castShadow />
        <mesh geometry={padlockFaceplateGeo} material={lockRoseMat} position={[0, 0, 0.070]} />

        {/* 4 Minyatür Köşe Pirinç Perçin (Rivets) */}
        {[
          [-0.145, 0.175],
          [0.145, 0.175],
          [-0.145, -0.175],
          [0.145, -0.175],
        ].map(([rx, ry], i) => (
          <mesh key={i} position={[rx, ry, 0.084]} material={goldBodyMat}>
            <sphereGeometry args={[0.017, 10, 8]} />
          </mesh>
        ))}

        {/* Gizemli Sıcak Amber Parlayan Anahtar Deliği */}
        <mesh geometry={keyholeGeo} material={keyholeMat} position={[0, 0.0, 0.076]} />

        {/* Dokununca Yana Açılan 3D Gözyaşı Anahtar Deliği Kapağı */}
        <group ref={keyholeCoverRef} position={[0, 0.095, 0.096]}>
          <mesh geometry={keyholeCoverGeo} material={lockGoldMat} />
          <mesh position={[0, 0, 0.018]} material={goldBodyMat}>
            <sphereGeometry args={[0.014, 8, 8]} />
          </mesh>
        </group>

        {/* Sağ Taraftan Sarkan Zarif 3D Altın Zincir + Rose-Gold Kalp Tılsımı */}
        <group ref={charmRef} position={[0.24, 0.14, 0.04]}>
          {[0, 1, 2, 3].map((idx) => (
            <mesh
              key={idx}
              position={[0.025 + idx * 0.012, -idx * 0.068, 0]}
              rotation={[0, idx % 2 === 0 ? 0 : Math.PI / 2, 0]}
              material={goldBodyMat}
            >
              <torusGeometry args={[0.026, 0.007, 6, 14]} />
            </mesh>
          ))}
          <mesh geometry={tinyHeartGeo} material={lockRoseMat} position={[0.068, -0.32, 0]} />
        </group>

        {/* Mobilde rahat dokunma hedef küresi */}
        {stage === 'IN_BOX' && (
          <mesh visible={false} onClick={handleClick}>
            <sphereGeometry args={[0.72, 12, 12]} />
            <meshBasicMaterial transparent opacity={0} />
          </mesh>
        )}
      </group>

      {/* Kutudan Yükselen Altın Yıldız Tozu */}
      <instancedMesh
        ref={stardustRef}
        args={[stardustGeo, stardustMat, STARDUST_COUNT]}
        visible={false}
        frustumCulled={false}
      />
    </group>
  );
};
