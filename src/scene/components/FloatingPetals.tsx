import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { BouquetStage } from '../../types/bouquet';
import { getBokehTexture } from '../materials/proceduralTextures';

interface SparkleBurst {
  id: number;
  position: [number, number, number];
}

interface FloatingPetalsProps {
  stage: BouquetStage;
  sparkleBurst: SparkleBurst | null;
}

const BOKEH_COUNT = 56;
const PETAL_COUNT = 32;
const SPARKLE_COUNT = 16;

function createMiniPetalGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(0.115, 0.145, 6, 7);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const v = THREE.MathUtils.clamp((y + 0.0725) / 0.145, 0, 1);
    const roundedWidth = Math.sin(Math.pow(v, 0.52) * Math.PI * 0.90);
    const widthScale = Math.max(0.22, roundedWidth * 0.88 + 0.18);
    const cup = 0.005 - x * x * 1.45 + Math.sin(v * Math.PI) * 0.020;
    pos.setX(i, x * widthScale);
    pos.setZ(i, Number.isFinite(cup) ? cup : 0);
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

export const FloatingPetals: React.FC<FloatingPetalsProps> = ({
  stage,
  sparkleBurst,
}) => {
  const { camera } = useThree();
  const bokehRef = useRef<THREE.InstancedMesh | null>(null);
  const petalsRef = useRef<THREE.InstancedMesh | null>(null);
  const sparklesRef = useRef<THREE.InstancedMesh | null>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const burstProgressRef = useRef(0);
  const sparkleAgeRef = useRef(99);
  const sparkleOriginRef = useRef(new THREE.Vector3());

  const bokehTexture = useMemo(() => getBokehTexture(), []);
  const bokehGeo = useMemo(() => new THREE.PlaneGeometry(0.32, 0.32), []);
  const miniPetalGeo = useMemo(() => createMiniPetalGeometry(), []);
  const sparkleGeo = useMemo(() => new THREE.OctahedronGeometry(0.028, 0), []);

  const bokehMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: bokehTexture,
        color: new THREE.Color('#FFD7A8'),
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [bokehTexture]
  );

  const petalMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#F0A6C4'),
        roughness: 0.48,
        sheen: 0.85,
        sheenColor: new THREE.Color('#FFE6F0'),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.94,
      }),
    []
  );

  const sparkleMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#FFE4BA'),
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );

  // Fotoğrafik 85mm f/1.4 sıcak bokeh daireleri (derinlikte dağınık)
  const bokehData = useMemo(
    () =>
      Array.from({ length: BOKEH_COUNT }, (_, i) => {
        const isBackground = i < 34;
        return {
          angle: (i / BOKEH_COUNT) * Math.PI * 2 + Math.random() * 0.65,
          radius: isBackground ? 2.1 + Math.random() * 3.4 : 1.25 + Math.random() * 2.0,
          zBias: isBackground ? -2.2 - Math.random() * 2.2 : 0,
          yBase: -1.4 + Math.random() * 4.4,
          speed: 0.08 + Math.random() * 0.16,
          phase: Math.random() * Math.PI * 2,
          scale: isBackground ? 0.65 + Math.random() * 1.45 : 0.25 + Math.random() * 0.55,
          warmPink: i % 3 === 0,
        };
      }),
    []
  );

  // Instanced color ataması (şampanya altın & gül altın bokeh karışımı)
  useEffect(() => {
    const mesh = bokehRef.current;
    if (!mesh) return;
    const gold = new THREE.Color('#FFD298');
    const rose = new THREE.Color('#FFAEC8');
    for (let i = 0; i < BOKEH_COUNT; i++) {
      mesh.setColorAt(i, bokehData[i].warmPink ? rose : gold);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [bokehData]);

  // Süzülen şakayık taç yaprakları
  const petalData = useMemo(
    () =>
      Array.from({ length: PETAL_COUNT }, (_, i) => ({
        angle: (i / PETAL_COUNT) * Math.PI * 2 + (Math.random() - 0.5) * 0.3,
        maxRadius: 1.25 + Math.random() * 2.05,
        startY: 0.58 + Math.random() * 0.60,
        fallRange: 2.3 + Math.random() * 1.1,
        speed: 0.19 + Math.random() * 0.22,
        rotSpeedX: (Math.random() - 0.5) * 1.5,
        rotSpeedY: (Math.random() - 0.5) * 1.8,
        rotSpeedZ: (Math.random() - 0.5) * 1.3,
        phase: Math.random() * Math.PI * 2,
        scale: 0.72 + Math.random() * 0.65,
      })),
    []
  );

  // Tıklama parıltı yönleri
  const sparkleDirs = useMemo(
    () =>
      Array.from({ length: SPARKLE_COUNT }, (_, i) => {
        const theta = (i / SPARKLE_COUNT) * Math.PI * 2;
        const phi = 0.25 + (Math.random() - 0.5) * 0.9;
        return new THREE.Vector3(
          Math.cos(theta) * Math.cos(phi),
          Math.sin(phi) * 0.7 + 0.45,
          Math.sin(theta) * Math.cos(phi)
        ).normalize();
      }),
    []
  );

  useEffect(() => {
    return () => {
      bokehGeo.dispose();
      miniPetalGeo.dispose();
      sparkleGeo.dispose();
      bokehMat.dispose();
      petalMat.dispose();
      sparkleMat.dispose();
    };
  }, [bokehGeo, miniPetalGeo, sparkleGeo, bokehMat, petalMat, sparkleMat]);

  useEffect(() => {
    if (sparkleBurst) {
      sparkleOriginRef.current.set(...sparkleBurst.position);
      sparkleAgeRef.current = 0;
    }
  }, [sparkleBurst]);

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    // 1. Fotoğrafik akşam bokeh daireleri (her zaman kameraya bakar)
    const bokehMesh = bokehRef.current;
    if (bokehMesh) {
      for (let i = 0; i < BOKEH_COUNT; i++) {
        const d = bokehData[i];
        const a = d.angle + t * d.speed * 0.14;
        const x = Math.cos(a) * d.radius;
        const z = Math.sin(a) * d.radius + d.zBias;
        const y = d.yBase + Math.sin(t * d.speed * 1.6 + d.phase) * 0.26;
        const pulse = 0.72 + Math.sin(t * 1.7 + d.phase) * 0.28;
        dummy.position.set(x, y, z);
        dummy.quaternion.copy(camera.quaternion);
        dummy.scale.setScalar(d.scale * pulse);
        dummy.updateMatrix();
        bokehMesh.setMatrixAt(i, dummy.matrix);
      }
      bokehMesh.instanceMatrix.needsUpdate = true;
    }

    // 2. Ambalaj açıldığında süzülen ipeksi şakayık yaprakları
    const showPetals =
      stage === 'UNWRAPPING_PAPER' || stage === 'BLOOMED_INSPECT' || stage === 'READING_NOTE';
    const targetBurst = showPetals ? 1 : 0;
    burstProgressRef.current = THREE.MathUtils.lerp(
      burstProgressRef.current,
      targetBurst,
      dt * (showPetals ? 1.05 : 2.8)
    );

    const petalsMesh = petalsRef.current;
    if (petalsMesh) {
      const active = burstProgressRef.current;
      petalsMesh.visible = active > 0.02;
      if (petalsMesh.visible) {
        for (let i = 0; i < PETAL_COUNT; i++) {
          const p = petalData[i];
          const cycle = (t * p.speed + p.phase) % 1;
          const r = 0.35 + p.maxRadius * active * (0.45 + Math.sin(cycle * Math.PI * 0.85) * 0.65);
          const sway = Math.sin(t * 1.3 + p.phase) * 0.20;
          const a = p.angle + sway + t * 0.07;
          const y = p.startY + (1 - cycle) * 1.45 - cycle * p.fallRange * 0.55;

          const edgeFade = Math.sin(cycle * Math.PI);
          dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
          dummy.rotation.set(
            t * p.rotSpeedX + p.phase,
            t * p.rotSpeedY,
            t * p.rotSpeedZ
          );
          dummy.scale.setScalar(p.scale * active * Math.max(0.001, edgeFade));
          dummy.updateMatrix();
          petalsMesh.setMatrixAt(i, dummy.matrix);
        }
        petalsMesh.instanceMatrix.needsUpdate = true;
      }
    }

    // 3. Şakayığa tıklanınca sıcak altın parıltı patlaması
    const spMesh = sparklesRef.current;
    if (spMesh) {
      sparkleAgeRef.current += dt;
      const age = sparkleAgeRef.current;
      if (age < 1.05) {
        spMesh.visible = true;
        const ease = 1 - Math.pow(1 - age / 1.05, 3);
        const fade = 1 - age / 1.05;
        for (let i = 0; i < SPARKLE_COUNT; i++) {
          const dir = sparkleDirs[i];
          const dist = ease * (0.44 + (i % 3) * 0.14);
          dummy.position.set(
            sparkleOriginRef.current.x + dir.x * dist,
            sparkleOriginRef.current.y + dir.y * dist - age * age * 0.18,
            sparkleOriginRef.current.z + dir.z * dist
          );
          dummy.rotation.set(age * 4 + i, age * 3, i * 0.7);
          dummy.scale.setScalar(Math.max(0.001, fade * 1.2));
          dummy.updateMatrix();
          spMesh.setMatrixAt(i, dummy.matrix);
        }
        sparkleMat.opacity = fade * 0.95;
        spMesh.instanceMatrix.needsUpdate = true;
      } else {
        spMesh.visible = false;
      }
    }
  });

  return (
    <group name="evening-atmosphere">
      <instancedMesh ref={bokehRef} args={[bokehGeo, bokehMat, BOKEH_COUNT]} frustumCulled={false} />
      <instancedMesh ref={petalsRef} args={[miniPetalGeo, petalMat, PETAL_COUNT]} frustumCulled={false} />
      <instancedMesh ref={sparklesRef} args={[sparkleGeo, sparkleMat, SPARKLE_COUNT]} visible={false} frustumCulled={false} />
    </group>
  );
};
