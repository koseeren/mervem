import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import gsap from 'gsap';
import type { BouquetStage } from '../types/bouquet';
import {
  PEONY_PLACEMENTS,
  createPeonyCalyxGeometry,
  createPeonyFlowerGeometry,
  createPeonyStamensGeometry,
} from './geometry/peonyGeometry';
import {
  createAlstroemeriaGroupGeometry,
  createEucalyptusGroupGeometry,
  createFillerFoliageGeometry,
  createSprayRosesGroupGeometry,
  createStemsGeometry,
} from './geometry/accentFlowers';
import {
  createAccentFlowerMaterial,
  createEucalyptusMaterial,
  createPeonyPetalMaterial,
  createStemMaterial,
} from './materials/petalMaterial';
import { WrappingPaper } from './components/WrappingPaper';
import { SatinRibbon } from './components/SatinRibbon';
import { LoveNoteCard } from './components/LoveNoteCard';
import { FloatingPetals } from './components/FloatingPetals';
import { LuxuryGiftBox } from './components/LuxuryGiftBox';
import { EveningBackdrop } from './components/EveningBackdrop';

interface BouquetSceneProps {
  stage: BouquetStage;
  onRequestUnlock: () => void;
  onLockUnlocked: () => void;
  onBoxOpened: () => void;
  onUntieRibbon: () => void;
  onRibbonUntied: () => void;
  onUnwrapPaper: () => void;
  onUnwrapComplete: () => void;
  onOpenNote: () => void;
  onPeonyTap: () => void;
  onRegisterCapture: (fn: () => string | null) => void;
}

interface SparkleBurstState {
  id: number;
  position: [number, number, number];
}

/**
 * Canlı mum ışığı titremesine sahip 4 noktalı sinematik chiaroscuro akşam ışık kurulumu.
 */
const CandlelightEveningRig: React.FC = () => {
  const keySpotRef = useRef<THREE.SpotLight | null>(null);
  const rimPinkRef = useRef<THREE.SpotLight | null>(null);
  const rimGoldRef = useRef<THREE.SpotLight | null>(null);
  const uplightRef = useRef<THREE.PointLight | null>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const flicker =
      Math.sin(t * 2.1) * 0.024 +
      Math.sin(t * 5.3 + 1.2) * 0.012 +
      Math.sin(t * 0.85) * 0.016;

    if (keySpotRef.current) {
      keySpotRef.current.intensity = 44.0 * (1 + flicker);
    }
    if (rimPinkRef.current) {
      rimPinkRef.current.intensity = 38.0 * (1 - flicker * 0.7);
    }
    if (rimGoldRef.current) {
      rimGoldRef.current.intensity = 34.0 * (1 + flicker * 0.85);
    }
    if (uplightRef.current) {
      uplightRef.current.intensity = 3.8 * (1 + flicker * 1.1);
    }
  });

  return (
    <>
      <color attach="background" args={['#0B0509']} />
      <fogExp2 attach="fog" args={['#0B0509', 0.032]} />

      {/* Zengin mürdüm gökyüzü / derin bordo zemin yansıması */}
      <hemisphereLight color="#844B68" groundColor="#240D1A" intensity={0.98} />

      {/* 1. Ana sıcak mum ışığı key SpotLight (yumuşak gölge) */}
      <spotLight
        ref={keySpotRef}
        position={[3.4, 5.2, 4.4]}
        angle={0.82}
        penumbra={0.85}
        intensity={44.0}
        color="#FFD2A0"
        distance={19}
        decay={1.6}
        castShadow
        shadow-mapSize={[512, 512]}
        shadow-radius={4}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
      />

      {/* 2. Dramatik pembe arka rim SpotLight */}
      <spotLight
        ref={rimPinkRef}
        position={[-3.4, 4.1, -3.5]}
        angle={0.80}
        penumbra={0.9}
        intensity={38.0}
        color="#FF8FB8"
        distance={16}
        decay={1.5}
      />

      {/* 3. Şampanya-altın arka rim SpotLight */}
      <spotLight
        ref={rimGoldRef}
        position={[3.3, 3.8, -3.4]}
        angle={0.80}
        penumbra={0.9}
        intensity={34.0}
        color="#FFC078"
        distance={16}
        decay={1.5}
      />

      {/* 4. Yumuşak mermer masa alt-ön yansıma ışığı (fiyonk, oval mühür ve kutu amblemini canlandırır) */}
      <pointLight
        ref={uplightRef}
        position={[0, -0.85, 2.8]}
        intensity={3.8}
        color="#FFCFA8"
        distance={9}
        decay={1.45}
      />

      {/* Ön yüzdeki taç yaprak ve okaliptüs gölgelerini yumuşatan zarif pembe-krem bounce dolgu */}
      <directionalLight position={[-1.0, 0.35, 4.8]} intensity={0.88} color="#F2C8D8" />

      {/* Sıcak şampanya & gül-altın stüdyo yansımaları */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="ring"
          intensity={1.7}
          color="#FFD7B0"
          scale={8}
          position={[0, 6, 2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.0}
          color="#FFC8D8"
          scale={[6, 4, 1]}
          position={[5, 2.5, 3]}
          rotation={[0, -Math.PI / 3, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#FFB888"
          scale={[5, 4, 1]}
          position={[-5, 3, -2]}
          rotation={[0, Math.PI / 2.2, 0]}
        />
        <Lightformer
          form="circle"
          intensity={0.6}
          color="#5A2842"
          scale={8}
          position={[0, -4, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>
    </>
  );
};

/**
 * Kutu açılışından tam incelemeye kadar sinematik kamera koreografisi.
 */
const ResponsiveCameraRig: React.FC<{
  stage: BouquetStage;
  isDraggingRibbon: boolean;
  controlsRef: React.MutableRefObject<OrbitControlsImpl | null>;
}> = ({ stage, isDraggingRibbon, controlsRef }) => {
  const { camera, size } = useThree();
  const initializedRef = useRef(false);

  const aspect = size.width / Math.max(1, size.height);
  const isPortrait = aspect < 0.78;
  const isCompact = aspect < 1.0;

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const boxCamZ = isPortrait ? 9.0 : isCompact ? 7.4 : 6.45;
    const boxCamY = isPortrait ? 1.15 : 1.05;
    const boxLookY = isPortrait ? -0.45 : -0.58;

    const wrappedDist = isPortrait ? 11.4 : isCompact ? 7.3 : 6.35;
    const wrappedY = isPortrait ? 2.15 : 1.68;
    const wrappedZ = wrappedDist * 0.96;
    const wrappedLookY = isPortrait ? 0.12 : 0.14;

    if (!initializedRef.current) {
      initializedRef.current = true;
      cam.position.set(0.0, boxCamY, boxCamZ);
      cam.lookAt(0, boxLookY, 0);
      if (controlsRef.current) {
        controlsRef.current.target.set(0, boxLookY, 0);
        controlsRef.current.update();
      }
      return;
    }

    if (stage === 'IN_BOX') {
      gsap.to(cam.position, { x: 0, y: boxCamY, z: boxCamZ, duration: 1.0, ease: 'power3.inOut' });
      if (controlsRef.current) {
        gsap.to(controlsRef.current.target, {
          x: 0,
          y: boxLookY,
          z: 0,
          duration: 1.0,
          ease: 'power3.inOut',
        });
      }
    } else if (stage === 'UNLOCKING_LOCK') {
      // Kilide doğru dramatik yakın plan kamera süzülüşü!
      gsap.to(cam.position, {
        x: 0.08,
        y: boxCamY - 0.35,
        z: boxCamZ - 0.85,
        duration: 0.65,
        ease: 'power2.out',
      });
      if (controlsRef.current) {
        gsap.to(controlsRef.current.target, {
          x: 0,
          y: -0.15,
          z: 0.85,
          duration: 0.65,
          ease: 'power2.out',
        });
      }
    } else if (stage === 'OPENING_BOX') {
      // Kutu açılırken yükselen buketi sinematik olarak takip eden kamera hareketi
      gsap.to(cam.position, {
        x: 0,
        y: wrappedY,
        z: wrappedZ,
        duration: 1.65,
        delay: 0.25,
        ease: 'power3.inOut',
      });
      if (controlsRef.current) {
        gsap.to(controlsRef.current.target, {
          x: 0,
          y: wrappedLookY,
          z: 0,
          duration: 1.55,
          delay: 0.25,
          ease: 'power3.inOut',
        });
      }
    } else if (stage === 'WRAPPED') {
      gsap.to(cam.position, { x: 0, y: wrappedY, z: wrappedZ, duration: 0.8, ease: 'power2.out' });
      if (controlsRef.current) {
        gsap.to(controlsRef.current.target, {
          x: 0,
          y: wrappedLookY,
          z: 0,
          duration: 0.8,
          ease: 'power2.out',
        });
      }
    } else if (stage === 'BLOOMED_INSPECT') {
      const inspectDist = isPortrait ? 13.2 : isCompact ? 7.6 : 6.55;
      gsap.to(cam.position, {
        x: 0.24,
        y: isPortrait ? 2.85 : 2.48,
        z: inspectDist * 0.89,
        duration: 1.25,
        ease: 'power3.out',
      });
      if (controlsRef.current) {
        gsap.to(controlsRef.current.target, {
          x: 0,
          y: 0.28,
          z: 0,
          duration: 1.1,
          ease: 'power3.out',
        });
      }
    }
  }, [camera, stage, isPortrait, isCompact, controlsRef]);

  const isFreeInspect = stage === 'BLOOMED_INSPECT';
  const isLimitedView =
    stage === 'IN_BOX' ||
    stage === 'UNLOCKING_LOCK' ||
    stage === 'OPENING_BOX' ||
    stage === 'WRAPPED' ||
    stage === 'UNTYING_RIBBON' ||
    stage === 'RIBBON_UNTIED';

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={
        !isDraggingRibbon &&
        stage !== 'READING_NOTE' &&
        stage !== 'UNLOCKING_LOCK' &&
        stage !== 'OPENING_BOX'
      }
      enableDamping
      dampingFactor={0.055}
      enablePan={false}
      enableZoom={isFreeInspect}
      minDistance={isPortrait ? 4.2 : 3.2}
      maxDistance={isPortrait ? 14.5 : 10.8}
      minAzimuthAngle={isLimitedView ? -0.45 : -Infinity}
      maxAzimuthAngle={isLimitedView ? 0.45 : Infinity}
      minPolarAngle={isLimitedView ? 0.72 : 0.14}
      maxPolarAngle={isLimitedView ? 1.52 : Math.PI * 0.72}
    />
  );
};

const CaptureBridge: React.FC<{
  onRegisterCapture: (fn: () => string | null) => void;
}> = ({ onRegisterCapture }) => {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    onRegisterCapture(() => {
      try {
        gl.render(scene, camera);
        return gl.domElement.toDataURL('image/png');
      } catch {
        return null;
      }
    });
  }, [gl, scene, camera, onRegisterCapture]);
  return null;
};

const PeonyBouquetContent: React.FC<BouquetSceneProps> = ({
  stage,
  onRequestUnlock,
  onLockUnlocked,
  onBoxOpened,
  onUntieRibbon,
  onRibbonUntied,
  onUnwrapPaper,
  onUnwrapComplete,
  onOpenNote,
  onPeonyTap,
  onRegisterCapture,
}) => {
  const bouquetRiseRef = useRef<THREE.Group | null>(null);
  const bouquetGroupRef = useRef<THREE.Group | null>(null);
  const peonyRefs = useRef<Array<THREE.Group | null>>([]);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [isDraggingRibbon, setIsDraggingRibbon] = useState(false);
  const [sparkleBurst, setSparkleBurst] = useState<SparkleBurstState | null>(null);
  const sparkleCounterRef = useRef(0);
  const pointerDownPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const bloomStateRef = useRef({ value: 0 });

  const petalMaterial = useMemo(() => createPeonyPetalMaterial(), []);
  const accentMaterial = useMemo(() => createAccentFlowerMaterial(), []);
  const eucalyptusMaterial = useMemo(() => createEucalyptusMaterial(), []);
  const stemMaterial = useMemo(() => createStemMaterial(), []);

  const peonyGeometries = useMemo(
    () =>
      PEONY_PLACEMENTS.map((p) =>
        createPeonyFlowerGeometry(p.stage, p.colorVariant, p.seed)
      ),
    []
  );
  const stamensGeo = useMemo(() => createPeonyStamensGeometry(), []);
  const stamensMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.55,
        emissive: new THREE.Color('#FFD27A'),
        emissiveIntensity: 0.25,
      }),
    []
  );

  // 24 kristal çiy damlası (InstancedMesh — tek draw call!)
  const dewdropRef = useRef<THREE.InstancedMesh | null>(null);
  const dewdropGeo = useMemo(() => new THREE.SphereGeometry(0.022, 10, 8), []);
  const dewdropMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#FFF8FC'),
        roughness: 0.04,
        metalness: 0.1,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        envMapIntensity: 2.4,
      }),
    []
  );

  useEffect(() => {
    const mesh = dewdropRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (let p = 0; p < PEONY_PLACEMENTS.length && idx < 24; p++) {
      const pl = PEONY_PLACEMENTS[p];
      const count = pl.stage === 'full' ? 2 : 1;
      for (let k = 0; k < count && idx < 24; k++) {
        const a = (idx * 2.3999) % (Math.PI * 2);
        const r = 0.18 + (k % 2) * 0.08;
        dummy.position.set(
          pl.position[0] + Math.cos(a) * r,
          pl.position[1] + 0.19 + (idx % 2) * 0.04,
          pl.position[2] + Math.sin(a) * r
        );
        const s = 0.72 + (idx % 3) * 0.28;
        dummy.scale.set(s, s * 0.72, s);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);
        idx++;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  const calyxGeometry = useMemo(() => createPeonyCalyxGeometry(), []);
  const sprayRosesGeo = useMemo(() => createSprayRosesGroupGeometry(), []);
  const alstroemeriaGeo = useMemo(() => createAlstroemeriaGroupGeometry(), []);
  const eucalyptusGeos = useMemo(() => createEucalyptusGroupGeometry(), []);
  const fillerGeo = useMemo(() => createFillerFoliageGeometry(), []);
  const stemsGeo = useMemo(() => createStemsGeometry(), []);

  useEffect(() => {
    return () => {
      petalMaterial.dispose();
      accentMaterial.dispose();
      eucalyptusMaterial.dispose();
      stemMaterial.dispose();
      peonyGeometries.forEach((g) => g.dispose());
      stamensGeo.dispose();
      stamensMat.dispose();
      dewdropGeo.dispose();
      dewdropMat.dispose();
      calyxGeometry.dispose();
      sprayRosesGeo.dispose();
      alstroemeriaGeo.dispose();
      eucalyptusGeos.leaves.dispose();
      eucalyptusGeos.stems.dispose();
      fillerGeo.dispose();
      stemsGeo.dispose();
    };
  }, [
    petalMaterial,
    accentMaterial,
    eucalyptusMaterial,
    stemMaterial,
    peonyGeometries,
    calyxGeometry,
    sprayRosesGeo,
    alstroemeriaGeo,
    eucalyptusGeos,
    fillerGeo,
    stemsGeo,
  ]);

  // Buketin kadife kutudan görkemli yükseliş (unboxing) animasyonu
  useEffect(() => {
    const rise = bouquetRiseRef.current;
    if (!rise) return;
    gsap.killTweensOf([rise.position, rise.scale, rise.rotation]);

    if (stage === 'IN_BOX' || stage === 'UNLOCKING_LOCK') {
      rise.visible = false;
      rise.position.set(0, -0.35, 0);
      rise.scale.setScalar(0.34);
      rise.rotation.set(0, -0.45, 0);
      return;
    }

    if (stage === 'OPENING_BOX') {
      rise.visible = true;
      rise.position.set(0, -0.35, 0);
      rise.scale.setScalar(0.34);
      rise.rotation.set(0, -0.45, 0);
      gsap.to(rise.position, {
        y: 0,
        duration: 1.35,
        delay: 0.34,
        ease: 'power3.out',
      });
      gsap.to(rise.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: 1.45,
        delay: 0.38,
        ease: 'power3.out',
      });
      gsap.to(rise.rotation, {
        y: 0,
        duration: 1.55,
        delay: 0.34,
        ease: 'power3.out',
      });
      return;
    }

    rise.visible = true;
    rise.position.set(0, 0, 0);
    rise.scale.setScalar(1);
    rise.rotation.set(0, 0, 0);
  }, [stage]);

  useEffect(() => {
    gsap.killTweensOf(bloomStateRef.current);
    if (
      stage === 'IN_BOX' ||
      stage === 'UNLOCKING_LOCK' ||
      stage === 'OPENING_BOX' ||
      stage === 'WRAPPED' ||
      stage === 'UNTYING_RIBBON'
    ) {
      gsap.to(bloomStateRef.current, { value: 0, duration: 0.75, ease: 'power2.inOut' });
    } else if (stage === 'RIBBON_UNTIED') {
      gsap.to(bloomStateRef.current, { value: 0.16, duration: 0.85, ease: 'power2.out' });
    } else if (stage === 'UNWRAPPING_PAPER') {
      gsap.to(bloomStateRef.current, { value: 1.0, duration: 1.85, ease: 'elastic.out(1, 0.78)' });
    } else if (stage === 'BLOOMED_INSPECT' || stage === 'READING_NOTE') {
      bloomStateRef.current.value = 1.0;
    }
  }, [stage]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const uniforms = petalMaterial.userData.uniforms;
    if (uniforms) {
      uniforms.uTime.value = t;
      uniforms.uBloom.value = bloomStateRef.current.value;
    }

    const g = bouquetGroupRef.current;
    if (g) {
      const floatAmp = stage === 'WRAPPED' || stage === 'RIBBON_UNTIED' ? 0.030 : 0.012;
      g.position.y = Math.sin(t * 0.82) * floatAmp;
      if (stage === 'WRAPPED') {
        g.rotation.z = Math.sin(t * 0.55) * 0.011;
      } else {
        g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, 0, 0.05);
      }
    }
  });

  const handlePeonyPointerDown = useCallback((e: ThreeEvent<PointerEvent>) => {
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handlePeonyClick = useCallback(
    (index: number, e: ThreeEvent<MouseEvent>) => {
      if (stage !== 'BLOOMED_INSPECT') return;
      const moveDist = Math.hypot(
        e.clientX - pointerDownPosRef.current.x,
        e.clientY - pointerDownPosRef.current.y
      );
      if (moveDist > 8) return;
      e.stopPropagation();

      const peonyObj = peonyRefs.current[index];
      const baseScale = PEONY_PLACEMENTS[index].scale;
      if (peonyObj) {
        gsap.killTweensOf(peonyObj.scale);
        gsap
          .timeline()
          .to(peonyObj.scale, {
            x: baseScale * 1.13,
            y: baseScale * 1.13,
            z: baseScale * 1.13,
            duration: 0.16,
            ease: 'power2.out',
          })
          .to(peonyObj.scale, {
            x: baseScale,
            y: baseScale,
            z: baseScale,
            duration: 0.62,
            ease: 'elastic.out(1, 0.42)',
          });

        const worldPos = new THREE.Vector3();
        peonyObj.getWorldPosition(worldPos);
        sparkleCounterRef.current += 1;
        setSparkleBurst({
          id: sparkleCounterRef.current,
          position: [worldPos.x, worldPos.y + 0.16, worldPos.z],
        });
      }

      onPeonyTap();
    },
    [stage, onPeonyTap]
  );

  return (
    <>
      <CandlelightEveningRig />
      <EveningBackdrop />
      <ResponsiveCameraRig
        stage={stage}
        isDraggingRibbon={isDraggingRibbon}
        controlsRef={controlsRef}
      />
      <CaptureBridge onRegisterCapture={onRegisterCapture} />

      {/* Yazısız Kadife Hediye Kutusu & 3D Asma Kilit */}
      <LuxuryGiftBox
        stage={stage}
        onRequestUnlock={onRequestUnlock}
        onLockUnlocked={onLockUnlocked}
        onBoxOpened={onBoxOpened}
      />

      {/* Kutudan Yükselen Ana Buket Grubu */}
      <group ref={bouquetRiseRef} name="bouquet-unbox-rig" visible={false}>
        <group ref={bouquetGroupRef} name="peony-bouquet-root" rotation={[0.14, 0, 0]}>
          <group name="peonies-dome">
            {PEONY_PLACEMENTS.map((p, idx) => (
              <group
                key={p.id}
                ref={(el) => {
                  peonyRefs.current[idx] = el;
                }}
                position={p.position}
                rotation={p.rotation}
                scale={p.scale}
                onPointerDown={handlePeonyPointerDown}
                onClick={(e) => handlePeonyClick(idx, e)}
                onPointerOver={() => {
                  if (stage === 'BLOOMED_INSPECT') document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => {
                  if (stage === 'BLOOMED_INSPECT') document.body.style.cursor = 'auto';
                }}
              >
                <mesh
                  geometry={peonyGeometries[idx]}
                  material={petalMaterial}
                  castShadow
                  receiveShadow
                />
                {p.stage === 'full' && (
                  <mesh geometry={stamensGeo} material={stamensMat} />
                )}
                <mesh geometry={calyxGeometry} material={eucalyptusMaterial} />
              </group>
            ))}
          </group>

          {/* 24 Parıldayan 3D Kristal Çiy Damlası */}
          <instancedMesh
            ref={dewdropRef}
            args={[dewdropGeo, dewdropMat, 24]}
            frustumCulled={false}
          />

          <mesh
            name="cream-spray-roses"
            geometry={sprayRosesGeo}
            material={accentMaterial}
            castShadow
            receiveShadow
          />

          <mesh
            name="white-alstroemeria"
            geometry={alstroemeriaGeo}
            material={accentMaterial}
            castShadow
            receiveShadow
          />

          <group name="silver-eucalyptus">
            <mesh
              geometry={eucalyptusGeos.leaves}
              material={eucalyptusMaterial}
              castShadow
              receiveShadow
            />
            <mesh geometry={eucalyptusGeos.stems} material={stemMaterial} />
          </group>

          <mesh geometry={fillerGeo} material={eucalyptusMaterial} receiveShadow />
          <mesh geometry={stemsGeo} material={stemMaterial} receiveShadow />

          <WrappingPaper
            stage={stage}
            onUnwrapPaper={onUnwrapPaper}
            onUnwrapComplete={onUnwrapComplete}
          />

          <SatinRibbon
            stage={stage}
            onUntieRibbon={onUntieRibbon}
            onRibbonUntied={onRibbonUntied}
            onDragChange={setIsDraggingRibbon}
          />

          <LoveNoteCard stage={stage} onOpenNote={onOpenNote} />
        </group>
      </group>

      {/* Yumuşak Gauss Bokeh & Süzülen Şakayık Taç Yaprakları */}
      <FloatingPetals stage={stage} sparkleBurst={sparkleBurst} />

      {/* Yüksek FPS Post-Processing (multisampling=0 + mipmapBlur levels=4) */}
      <EffectComposer multisampling={0}>
        <Bloom
          luminanceThreshold={0.85}
          mipmapBlur
          levels={4}
          intensity={0.40}
          radius={0.68}
        />
        <Vignette offset={0.24} darkness={0.46} />
      </EffectComposer>
    </>
  );
};

export const BouquetScene: React.FC<BouquetSceneProps> = (props) => {
  return (
    <div className="canvas-wrapper">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ fov: 38, near: 0.1, far: 60, position: [0, 1.05, 6.45] }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <PeonyBouquetContent {...props} />
      </Canvas>
    </div>
  );
};
