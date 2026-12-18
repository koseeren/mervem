import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  getCandleFlameTexture,
  getLightBeamTexture,
  getMarbleFloorTexture,
  getSoftShadowTexture,
  getStarSparkTexture,
  getStudioHaloTexture,
  getVelvetBackdropTexture,
} from '../materials/proceduralTextures';

const FAIRY_COUNT = 28;
const LOOSE_PETALS = 16;
const PEARL_COUNT = 14;

/**
 * Üstü eriyip hafifçe çökük heykelsi mum gövdesi (LatheGeometry).
 */
function createMeltedCandleGeometry(radius: number, height: number): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(radius, 0),
    new THREE.Vector2(radius * 0.96, height * 0.92),
    new THREE.Vector2(radius * 0.92, height),
    new THREE.Vector2(radius * 0.65, height - 0.045),
    new THREE.Vector2(0.02, height - 0.075),
    new THREE.Vector2(0, height - 0.075),
  ];
  return new THREE.LatheGeometry(pts, 20);
}

/**
 * Klasik profilli fırçalanmış pirinç şamdan tabağı (LatheGeometry).
 */
function createBrassSaucerGeometry(radius: number): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(radius * 0.95, 0),
    new THREE.Vector2(radius * 1.32, 0.045),
    new THREE.Vector2(radius * 1.36, 0.078),
    new THREE.Vector2(radius * 1.24, 0.082),
    new THREE.Vector2(radius * 0.92, 0.028),
    new THREE.Vector2(0, 0.028),
  ];
  return new THREE.LatheGeometry(pts, 24);
}

/**
 * Klasik Paris Guéridon mermer kaide profili (LatheGeometry — üst yüzey tam y = 0).
 */
function createGueridonPedestalGeometry(): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.55, -2.60),
    new THREE.Vector2(0.68, -2.20),
    new THREE.Vector2(0.52, -0.58),
    new THREE.Vector2(1.42, -0.26),
    new THREE.Vector2(2.14, -0.18),
    new THREE.Vector2(2.24, -0.11),
    new THREE.Vector2(2.16, -0.04),
    new THREE.Vector2(2.12, 0.0),
    new THREE.Vector2(0.0, 0.0),
  ];
  return new THREE.LatheGeometry(pts, 64);
}

/**
 * Dökülmüş kavisli tek şakayık taç yaprağı (mermer kaide süsü için).
 */
function createLoosePetalGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(0.18, 0.22, 6, 7);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const v = THREE.MathUtils.clamp((y + 0.11) / 0.22, 0, 1);
    const w = Math.sin(Math.pow(v, 0.55) * Math.PI * 0.92) * 0.9 + 0.2;
    pos.setX(i, x * w);
    pos.setZ(i, Math.sin(v * Math.PI) * 0.024 - x * x * 1.1);
  }
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Gerçek 3D paralakslı Paris Gece Kış Bahçesi arka planı (yüksek FPS optimize!):
 * - 3 kemerli bronz-obsidyen 3D kolonnad & cam paneller
 * - Klasik LatheGeometry mermer Guéridon kaide + altın kakma çember
 * - 2 asimetrik grupta toplam 4 eriyik balmumu sütun mum + pirinç tabak + 3D iç alev
 * - Kaide üzerinde 16 dökülmüş 3D şakayık yaprağı & 14 rose-gold inci
 * - İnce altın telli 3D cam ampullü peri ışığı çelenkleri
 * - Sıfır GPU maliyetli yumuşak zemin temas gölgesi
 */
export const EveningBackdrop: React.FC = () => {
  const { camera } = useThree();
  const haloRef = useRef<THREE.Mesh | null>(null);
  const beamRefs = useRef<Array<THREE.Mesh | null>>([]);
  const flameRefs = useRef<Array<THREE.Mesh | null>>([]);
  const bulbsRef = useRef<THREE.InstancedMesh | null>(null);
  const sparksRef = useRef<THREE.InstancedMesh | null>(null);
  const loosePetalsRef = useRef<THREE.InstancedMesh | null>(null);
  const pearlsRef = useRef<THREE.InstancedMesh | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const velvetTex = useMemo(() => getVelvetBackdropTexture(), []);
  const haloTex = useMemo(() => getStudioHaloTexture(), []);
  const beamTex = useMemo(() => getLightBeamTexture(), []);
  const marbleTex = useMemo(() => getMarbleFloorTexture(), []);
  const starTex = useMemo(() => getStarSparkTexture(), []);
  const softShadowTex = useMemo(() => getSoftShadowTexture(), []);
  const flameTex = useMemo(() => getCandleFlameTexture(), []);

  // Paylaşılan materyaller (düşük draw-call!)
  const bronzeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#1B1018'),
        metalness: 0.72,
        roughness: 0.36,
      }),
    []
  );

  const archGlowMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#5A2C42'),
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      }),
    []
  );

  const brassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#DFBA8A'),
        metalness: 0.88,
        roughness: 0.24,
      }),
    []
  );

  const waxMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#EFE1CF'),
        roughness: 0.74,
        emissive: new THREE.Color('#FFB878'),
        emissiveIntensity: 0.20,
      }),
    []
  );

  const haloMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: haloTex,
        transparent: true,
        opacity: 0.90,
        depthWrite: false,
      }),
    [haloTex]
  );

  const beamMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: beamTex,
        color: new THREE.Color('#FFDEC0'),
        transparent: true,
        opacity: 0.08,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [beamTex]
  );

  const flameMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: flameTex,
        transparent: true,
        opacity: 0.94,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [flameTex]
  );

  const bulbMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color('#FFF0C8'),
      }),
    []
  );

  const sparkMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: starTex,
        color: new THREE.Color('#FFE2B6'),
        transparent: true,
        opacity: 0.86,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [starTex]
  );

  const fallenPetalMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#E8A6C0'),
        roughness: 0.56,
        sheen: 0.7,
        sheenColor: new THREE.Color('#FFE6F0'),
        side: THREE.DoubleSide,
      }),
    []
  );

  const pearlMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#EBC8B8'),
        metalness: 0.65,
        roughness: 0.16,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      }),
    []
  );

  // Paylaşılan geometriler
  const pedestalGeo = useMemo(() => createGueridonPedestalGeometry(), []);
  const loosePetalGeo = useMemo(() => createLoosePetalGeometry(), []);
  const pearlGeo = useMemo(() => new THREE.SphereGeometry(0.042, 12, 10), []);
  const bulbGeo = useMemo(() => new THREE.SphereGeometry(0.042, 8, 8), []);
  const sparkGeo = useMemo(() => new THREE.PlaneGeometry(0.24, 0.24), []);
  const saucerGeo = useMemo(() => createBrassSaucerGeometry(0.18), []);
  const candleGeos = useMemo(
    () => [
      createMeltedCandleGeometry(0.165, 1.18),
      createMeltedCandleGeometry(0.145, 0.76),
      createMeltedCandleGeometry(0.16, 1.02),
      createMeltedCandleGeometry(0.135, 0.62),
    ],
    []
  );

  // 4 mum yerleşimi (2 asimetrik grup)
  const candles = useMemo(
    () => [
      { pos: [-3.35, -1.70, -3.20] as [number, number, number], h: 1.18, r: 0.165 },
      { pos: [-2.88, -1.70, -2.92] as [number, number, number], h: 0.76, r: 0.145 },
      { pos: [3.40, -1.70, -3.38] as [number, number, number], h: 1.02, r: 0.16 },
      { pos: [2.95, -1.70, -3.05] as [number, number, number], h: 0.62, r: 0.135 },
    ],
    []
  );

  // 3 kemerli 3D Paris kış bahçesi kolonnad yerleşimi
  const arches = useMemo(
    () => [
      { x: -3.75, z: -5.55, rotY: 0.34 },
      { x: 0.0, z: -6.35, rotY: 0.0 },
      { x: 3.75, z: -5.55, rotY: -0.34 },
    ],
    []
  );

  // 3D cam ampullü peri ışığı çelenk telleri
  const { wireGeometries, bulbPositions } = useMemo(() => {
    const upperPts: THREE.Vector3[] = [];
    const lowerPts: THREE.Vector3[] = [];
    const positions: Array<{ x: number; y: number; z: number; scale: number; speed: number; phase: number }> = [];

    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      upperPts.push(
        new THREE.Vector3(
          (t - 0.5) * 11.2,
          3.25 - Math.sin(t * Math.PI) * 1.1,
          -5.2 - Math.sin(t * Math.PI) * 0.65
        )
      );
      lowerPts.push(
        new THREE.Vector3(
          (t - 0.5) * 9.4,
          1.82 - Math.sin(t * Math.PI) * 0.85,
          -4.4 - Math.sin(t * Math.PI) * 0.6
        )
      );
    }

    const upperCurve = new THREE.CatmullRomCurve3(upperPts);
    const lowerCurve = new THREE.CatmullRomCurve3(lowerPts);

    for (let i = 0; i < FAIRY_COUNT; i++) {
      const isUpper = i < 15;
      const idx = isUpper ? i : i - 15;
      const total = isUpper ? 15 : 13;
      const t = idx / Math.max(1, total - 1);
      const pt = (isUpper ? upperCurve : lowerCurve).getPoint(t);
      positions.push({
        x: pt.x,
        y: pt.y - 0.055,
        z: pt.z,
        scale: 0.78 + Math.random() * 0.45,
        speed: 1.3 + Math.random() * 1.7,
        phase: Math.random() * Math.PI * 2,
      });
    }

    return {
      wireGeometries: [
        new THREE.TubeGeometry(upperCurve, 32, 0.011, 5, false),
        new THREE.TubeGeometry(lowerCurve, 32, 0.009, 5, false),
      ],
      bulbPositions: positions,
    };
  }, []);

  // Kaide üzerine serpiştirilmiş 3D şakayık yaprakları & rose-gold inciler (InstancedMesh)
  useEffect(() => {
    const pMesh = loosePetalsRef.current;
    if (pMesh) {
      for (let i = 0; i < LOOSE_PETALS; i++) {
        const a = (i / LOOSE_PETALS) * Math.PI * 2 + (i % 3) * 0.22;
        const r = 1.48 + (i % 4) * 0.14;
        dummy.position.set(Math.cos(a) * r, -1.692 + (i % 2) * 0.002, Math.sin(a) * r);
        dummy.rotation.set(0.06, a + i * 1.1, (i % 3 - 1) * 0.08);
        dummy.scale.setScalar(0.82 + (i % 3) * 0.22);
        dummy.updateMatrix();
        pMesh.setMatrixAt(i, dummy.matrix);
      }
      pMesh.instanceMatrix.needsUpdate = true;
    }

    const rMesh = pearlsRef.current;
    if (rMesh) {
      const pearlGold = new THREE.Color('#E8C090');
      const pearlBlush = new THREE.Color('#F4DCE0');
      for (let i = 0; i < PEARL_COUNT; i++) {
        const a = (i / PEARL_COUNT) * Math.PI * 2 + 0.35;
        const r = 1.42 + ((i * 7) % 5) * 0.13;
        const s = 0.72 + (i % 4) * 0.24;
        dummy.position.set(Math.cos(a) * r, -1.70 + 0.042 * s, Math.sin(a) * r);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        rMesh.setMatrixAt(i, dummy.matrix);
        rMesh.setColorAt(i, i % 2 === 0 ? pearlGold : pearlBlush);
      }
      rMesh.instanceMatrix.needsUpdate = true;
      if (rMesh.instanceColor) rMesh.instanceColor.needsUpdate = true;
    }

    const bMesh = bulbsRef.current;
    if (bMesh) {
      for (let i = 0; i < FAIRY_COUNT; i++) {
        const d = bulbPositions[i];
        dummy.position.set(d.x, d.y, d.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.75, 1.25, 0.75);
        dummy.updateMatrix();
        bMesh.setMatrixAt(i, dummy.matrix);
      }
      bMesh.instanceMatrix.needsUpdate = true;
    }
  }, [bulbPositions, dummy]);

  useEffect(() => {
    return () => {
      bronzeMat.dispose();
      archGlowMat.dispose();
      brassMat.dispose();
      waxMat.dispose();
      haloMat.dispose();
      beamMat.dispose();
      flameMat.dispose();
      bulbMat.dispose();
      sparkMat.dispose();
      fallenPetalMat.dispose();
      pearlMat.dispose();
      pedestalGeo.dispose();
      loosePetalGeo.dispose();
      pearlGeo.dispose();
      bulbGeo.dispose();
      sparkGeo.dispose();
      saucerGeo.dispose();
      candleGeos.forEach((g) => g.dispose());
      wireGeometries.forEach((g) => g.dispose());
    };
  }, [
    bronzeMat,
    archGlowMat,
    brassMat,
    waxMat,
    haloMat,
    beamMat,
    flameMat,
    bulbMat,
    sparkMat,
    fallenPetalMat,
    pearlMat,
    pedestalGeo,
    loosePetalGeo,
    pearlGeo,
    bulbGeo,
    sparkGeo,
    saucerGeo,
    candleGeos,
    wireGeometries,
  ]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;

    if (haloRef.current) {
      haloMat.opacity = 0.86 + Math.sin(t * 0.9) * 0.06;
    }

    beamRefs.current.forEach((b, i) => {
      if (!b) return;
      b.rotation.z = (i - 1.5) * 0.22 + Math.sin(t * 0.35 + i * 1.4) * 0.025;
    });

    // 4 mum alevi canlı dansı
    flameRefs.current.forEach((f, i) => {
      if (!f) return;
      f.quaternion.copy(camera.quaternion);
      const sx = 0.92 + Math.sin(t * (5.6 + i * 0.7) + i) * 0.08;
      const sy = 0.94 + Math.sin(t * (7.2 + i * 0.5) + i * 1.3) * 0.10;
      f.scale.set(0.28 * sx, 0.48 * sy, 1);
    });

    const spMesh = sparksRef.current;
    if (spMesh) {
      for (let i = 0; i < FAIRY_COUNT; i++) {
        const d = bulbPositions[i];
        const twinkle = 0.55 + Math.sin(t * d.speed + d.phase) * 0.45;
        dummy.position.set(d.x, d.y, d.z);
        dummy.quaternion.copy(camera.quaternion);
        dummy.scale.setScalar(d.scale * (0.65 + twinkle * 0.55));
        dummy.updateMatrix();
        spMesh.setMatrixAt(i, dummy.matrix);
      }
      spMesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group name="parisian-3d-conservatory">
      {/* 360° Kadife Gece Salonu Kubbesi */}
      <mesh>
        <sphereGeometry args={[26, 32, 20]} />
        <meshBasicMaterial map={velvetTex} side={THREE.BackSide} depthWrite={false} />
      </mesh>

      {/* 3D Gerçek Paralakslı Kemerli Paris Kış Bahçesi Kolonnadı */}
      <group name="conservatory-colonnade">
        {arches.map((a, idx) => (
          <group key={idx} position={[a.x, -1.85, a.z]} rotation={[0, a.rotY, 0]}>
            {/* Sol & sağ ince obsidyen-bronz sütunlar */}
            <mesh position={[-1.42, 2.5, 0]} material={bronzeMat}>
              <boxGeometry args={[0.14, 5.0, 0.14]} />
            </mesh>
            <mesh position={[1.42, 2.5, 0]} material={bronzeMat}>
              <boxGeometry args={[0.14, 5.0, 0.14]} />
            </mesh>
            {/* Üst kemer (yarım torus) */}
            <mesh position={[0, 4.95, 0]} material={bronzeMat}>
              <torusGeometry args={[1.42, 0.085, 8, 28, Math.PI]} />
            </mesh>
            {/* Pencere dikey & yatay ince kayıtları (muntin bars) */}
            <mesh position={[0, 2.8, 0]} material={bronzeMat}>
              <boxGeometry args={[0.04, 5.6, 0.05]} />
            </mesh>
            <mesh position={[0, 2.2, 0]} material={bronzeMat}>
              <boxGeometry args={[2.84, 0.04, 0.05]} />
            </mesh>
            <mesh position={[0, 3.8, 0]} material={bronzeMat}>
              <boxGeometry args={[2.84, 0.04, 0.05]} />
            </mesh>
            {/* Kemer arkasında yumuşak gül-ayışığı cam parıltısı */}
            <mesh position={[0, 2.85, -0.08]} material={archGlowMat}>
              <planeGeometry args={[2.76, 5.4]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Sıcak Mürdüm-Amber Stüdyo Cyclorama Işık Halesi */}
      <mesh
        ref={haloRef}
        position={[0, 0.35, -4.9]}
        scale={[13.5, 12.0, 1]}
        material={haloMat}
      >
        <planeGeometry args={[1, 1]} />
      </mesh>

      {/* 4 Yumuşak Hacimsel Mum Işığı Hüzmesi */}
      {[-2.4, -0.75, 0.85, 2.5].map((x, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            beamRefs.current[idx] = el;
          }}
          position={[x, 1.8, -3.9 - (idx % 2) * 0.4]}
          rotation={[0, 0, (idx - 1.5) * 0.22]}
          scale={[2.2, 8.6, 1]}
          material={beamMat}
        >
          <planeGeometry args={[1, 1]} />
        </mesh>
      ))}

      {/* İnce Altın Teller + 3D Glowing Cam Ampuller + Yıldız Işıltıları */}
      {wireGeometries.map((geo, idx) => (
        <mesh key={`wire-${idx}`} geometry={geo} material={brassMat} />
      ))}
      <instancedMesh ref={bulbsRef} args={[bulbGeo, bulbMat, FAIRY_COUNT]} frustumCulled={false} />
      <instancedMesh ref={sparksRef} args={[sparkGeo, sparkMat, FAIRY_COUNT]} frustumCulled={false} />

      {/* 4 Heykelsi 3D Eriyik Balmumu Sütun Mum + Pirinç Şamdan Tabakları */}
      {candles.map((c, idx) => (
        <group key={idx} position={c.pos}>
          <mesh geometry={saucerGeo} material={brassMat} />
          <mesh position={[0, 0.03, 0]} geometry={candleGeos[idx]} material={waxMat} />
          {/* 3D Fitil */}
          <mesh position={[0, c.h - 0.01, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.08, 6]} />
            <meshBasicMaterial color="#1A0C08" />
          </mesh>
          {/* 3D Alev + Yumuşak Hale */}
          <mesh
            ref={(el) => {
              flameRefs.current[idx] = el;
            }}
            position={[0, c.h + 0.14, 0]}
            material={flameMat}
          >
            <planeGeometry args={[1, 1]} />
          </mesh>
        </group>
      ))}

      {/* Klasik Profilli Gül-Obsidyen Mermer Guéridon Kaide + Çift Altın Kakma Çember */}
      <group position={[0, -1.70, 0]}>
        <mesh geometry={pedestalGeo} receiveShadow>
          <meshStandardMaterial
            color="#1A0B14"
            roughness={0.32}
            metalness={0.26}
            envMapIntensity={0.95}
          />
        </mesh>
        <mesh position={[0, -0.006, 0]} rotation={[Math.PI / 2, 0, 0]} material={brassMat}>
          <torusGeometry args={[2.11, 0.018, 10, 64]} />
        </mesh>
        <mesh position={[0, -0.17, 0]} rotation={[Math.PI / 2, 0, 0]} material={brassMat}>
          <torusGeometry args={[2.16, 0.014, 8, 64]} />
        </mesh>
      </group>

      {/* Kaide Üzerindeki 16 Dökülmüş 3D Şakayık Yaprağı & 14 Rose-Gold İnci */}
      <instancedMesh
        ref={loosePetalsRef}
        args={[loosePetalGeo, fallenPetalMat, LOOSE_PETALS]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={pearlsRef}
        args={[pearlGeo, pearlMat, PEARL_COUNT]}
        frustumCulled={false}
      />

      {/* Geniş Damarlı Koyu Mermer Zemin */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.88, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial
          map={marbleTex}
          roughness={0.34}
          metalness={0.18}
          transparent
          envMapIntensity={0.85}
        />
      </mesh>

      {/* Sıfır GPU Maliyetli Yumuşak Zemin Temas Gölgesi */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.693, 0]}>
        <planeGeometry args={[3.9, 3.9]} />
        <meshBasicMaterial
          map={softShadowTex}
          transparent
          opacity={0.72}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};
