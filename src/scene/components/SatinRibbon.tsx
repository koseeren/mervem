import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import type { BouquetStage } from '../../types/bouquet';

interface SatinRibbonProps {
  stage: BouquetStage;
  onUntieRibbon: () => void;
  onRibbonUntied: () => void;
  onDragChange: (dragging: boolean) => void;
}

/**
 * Frenet dönme hatası (burkulma) OLMAYAN, yastıklı dolgun Fransız ipek fiyonk halkası.
 */
function createSculptedBowLoop(side: -1 | 1): THREE.BufferGeometry {
  const segU = 42; // eğri boyunca
  const segV = 8; // şerit eni boyunca (dolgun kabarık profil)
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iu = 0; iu <= segU; iu++) {
    const t = iu / segU; // 0 = düğüm üstü, 0.5 = dış uç, 1 = düğüm altı
    const phi = t * Math.PI * 2;

    // Pürüzsüz kapalı damla eğrisi
    const reach = Math.sin(phi * 0.5);
    const x = side * (0.04 + Math.pow(Math.max(0, reach), 0.72) * 0.52);
    const y = Math.sin(phi) * (0.055 + 0.145 * reach);
    const z = 0.44 + Math.pow(Math.max(0, reach), 0.85) * 0.18 + Math.cos(phi) * 0.032;

    // Düğümde zarifçe büzülen (0.065), dışta dolgunlaşan (0.215) genişlik
    const width = 0.065 + Math.pow(Math.max(0, reach), 0.65) * 0.15;

    // Elle tanımlanmış kesintisiz şerit normali (asla ters dönmez!)
    const binormY = Math.cos(phi * 0.5) * 0.25 + 0.96;
    const binormZ = Math.sin(phi * 0.5) * 0.22;
    const bl = Math.hypot(binormY, binormZ);
    const by = binormY / bl;
    const bz = binormZ / bl;

    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const s = v * 2 - 1; // -1..+1
      const camber = (1 - s * s) * 0.026 * (0.4 + 0.6 * reach);

      positions.push(
        x + side * camber * 0.2,
        y + s * width * 0.5 * by,
        z + s * width * 0.5 * bz + camber
      );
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
 * Burkulmasız, alt ucu zarif V-kesimli (kırlangıç kuyruğu / dovetail) ipek kurdele ucu.
 */
function createDovetailTail(side: -1 | 1): THREE.BufferGeometry {
  const segU = 34;
  const segV = 8;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iu = 0; iu <= segU; iu++) {
    const t = iu / segU; // 0 = düğüm, 1 = alt uç
    const xCenter =
      side * (0.04 + Math.pow(t, 0.85) * 0.36 + Math.sin(t * Math.PI * 1.4) * 0.045);
    const yBase = -0.02 - t * 1.02;
    const zCenter = 0.44 + Math.sin(t * Math.PI * 1.2) * 0.14 + t * 0.16;

    const width = 0.095 + t * 0.068;

    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV;
      const s = v * 2 - 1; // -1..+1
      // Alt uçta zarif V-çentik (dovetail cut)
      const notch = t > 0.82 ? ((t - 0.82) / 0.18) * (1 - Math.abs(s)) * 0.13 : 0;
      const camber = (1 - s * s) * 0.014;
      const twist = side * (0.14 + t * 0.22);

      positions.push(
        xCenter + s * width * 0.5 * Math.cos(twist),
        yBase + notch,
        zCenter + s * width * 0.5 * Math.sin(twist) + camber
      );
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
 * Beli saran kalın çift yüzlü ipek saten kuşak bandı.
 */
function createWaistBandGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.365, 0.345, 0.16, 64, 1, true);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(x, z);
    pos.setZ(i, z + Math.cos(angle) * 0.018);
  }
  geo.computeVertexNormals();
  return geo;
}

export const SatinRibbon: React.FC<SatinRibbonProps> = ({
  stage,
  onUntieRibbon,
  onRibbonUntied,
  onDragChange,
}) => {
  const rootRef = useRef<THREE.Group | null>(null);
  const leftLoopRef = useRef<THREE.Mesh | null>(null);
  const rightLoopRef = useRef<THREE.Mesh | null>(null);
  const knotRef = useRef<THREE.Mesh | null>(null);
  const leftTailRef = useRef<THREE.Mesh | null>(null);
  const rightTailRef = useRef<THREE.Mesh | null>(null);
  const bandRef = useRef<THREE.Mesh | null>(null);

  const [hovered, setHovered] = useState(false);
  const dragStateRef = useRef<{ active: boolean; startX: number; startY: number; triggered: boolean }>({
    active: false,
    startX: 0,
    startY: 0,
    triggered: false,
  });

  // Lüks çift yüzlü pembe ipek saten (mum ışığında sıvı parlaklık!)
  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#EBB8C8'),
        roughness: 0.20,
        metalness: 0.08,
        sheen: 1.0,
        sheenRoughness: 0.16,
        sheenColor: new THREE.Color('#FFF0EA'),
        clearcoat: 0.42,
        clearcoatRoughness: 0.22,
        emissive: new THREE.Color('#FFD2E0'),
        emissiveIntensity: 0.05,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 1.0,
      }),
    []
  );

  const geometries = useMemo(() => {
    const band = createWaistBandGeometry();
    const leftLoop = createSculptedBowLoop(-1);
    const rightLoop = createSculptedBowLoop(1);
    const leftTail = createDovetailTail(-1);
    const rightTail = createDovetailTail(1);

    // Dolgun yastıklı orta düğüm
    const knot = new THREE.SphereGeometry(0.095, 28, 22);
    knot.scale(0.86, 1.18, 0.72);

    return { band, leftLoop, rightLoop, leftTail, rightTail, knot };
  }, []);

  useEffect(() => {
    return () => {
      material.dispose();
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [material, geometries]);

  useEffect(() => {
    if (stage === 'WRAPPED' && hovered) {
      document.body.style.cursor = 'grab';
    } else if (stage === 'WRAPPED') {
      document.body.style.cursor = 'auto';
    }
    return () => {
      if (stage === 'WRAPPED') document.body.style.cursor = 'auto';
    };
  }, [hovered, stage]);

  useEffect(() => {
    if (stage !== 'WRAPPED') return;

    const handleMove = (e: PointerEvent) => {
      const ds = dragStateRef.current;
      if (!ds.active || ds.triggered) return;

      const dx = e.clientX - ds.startX;
      const dy = e.clientY - ds.startY;
      const dist = Math.hypot(dx, dy);

      const pull = Math.min(dist / 65, 1);
      if (leftLoopRef.current) leftLoopRef.current.position.x = -pull * 0.09;
      if (rightLoopRef.current) rightLoopRef.current.position.x = pull * 0.09;
      if (leftTailRef.current) {
        leftTailRef.current.position.y = -pull * 0.07;
        leftTailRef.current.rotation.z = -pull * 0.14;
      }
      if (rightTailRef.current) {
        rightTailRef.current.position.y = -pull * 0.07;
        rightTailRef.current.rotation.z = pull * 0.14;
      }

      if (dist > 35) {
        ds.triggered = true;
        ds.active = false;
        onDragChange(false);
        onUntieRibbon();
      }
    };

    const handleUp = () => {
      const ds = dragStateRef.current;
      if (!ds.active) return;
      ds.active = false;
      onDragChange(false);
      if (!ds.triggered) {
        ds.triggered = true;
        onUntieRibbon();
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [stage, onUntieRibbon, onDragChange]);

  useEffect(() => {
    const parts = [
      leftLoopRef.current,
      rightLoopRef.current,
      knotRef.current,
      leftTailRef.current,
      rightTailRef.current,
      bandRef.current,
    ].filter(Boolean) as THREE.Mesh[];

    gsap.killTweensOf([
      material,
      ...parts.map((p) => p.position),
      ...parts.map((p) => p.rotation),
      ...parts.map((p) => p.scale),
    ]);

    if (stage === 'WRAPPED') {
      dragStateRef.current = { active: false, startX: 0, startY: 0, triggered: false };
      if (rootRef.current) rootRef.current.visible = true;
      material.opacity = 1;
      parts.forEach((p) => {
        p.position.set(0, p === knotRef.current ? -0.01 : 0, p === knotRef.current ? 0.44 : 0);
        p.rotation.set(0, 0, 0);
        p.scale.set(1, 1, 1);
      });
      return;
    }

    if (stage === 'UNTYING_RIBBON') {
      if (rootRef.current) rootRef.current.visible = true;
      const tl = gsap.timeline({
        onComplete: () => {
          if (rootRef.current) rootRef.current.visible = false;
          onRibbonUntied();
        },
      });

      if (leftLoopRef.current) {
        tl.to(leftLoopRef.current.position, { x: -0.62, y: -0.34, z: 0.28, duration: 1.25, ease: 'power3.inOut' }, 0);
        tl.to(leftLoopRef.current.rotation, { z: -0.82, x: 0.42, duration: 1.25, ease: 'power3.inOut' }, 0);
        tl.to(leftLoopRef.current.scale, { x: 1.24, y: 0.86, duration: 1.15, ease: 'power2.out' }, 0);
      }
      if (rightLoopRef.current) {
        tl.to(rightLoopRef.current.position, { x: 0.62, y: -0.36, z: 0.30, duration: 1.25, ease: 'power3.inOut' }, 0);
        tl.to(rightLoopRef.current.rotation, { z: 0.82, x: 0.40, duration: 1.25, ease: 'power3.inOut' }, 0);
        tl.to(rightLoopRef.current.scale, { x: 1.24, y: 0.86, duration: 1.15, ease: 'power2.out' }, 0);
      }
      if (knotRef.current) {
        tl.to(knotRef.current.position, { z: 0.56, y: -0.34, duration: 0.95, ease: 'power3.inOut' }, 0.05);
        tl.to(knotRef.current.scale, { x: 1.4, y: 0.72, z: 0.72, duration: 0.9, ease: 'power2.in' }, 0.05);
      }
      if (leftTailRef.current) {
        tl.to(leftTailRef.current.position, { x: -0.56, y: -0.88, z: 0.38, duration: 1.35, ease: 'power3.inOut' }, 0.04);
        tl.to(leftTailRef.current.rotation, { z: -0.58, y: -0.52, duration: 1.35, ease: 'power3.inOut' }, 0.04);
      }
      if (rightTailRef.current) {
        tl.to(rightTailRef.current.position, { x: 0.58, y: -0.90, z: 0.34, duration: 1.35, ease: 'power3.inOut' }, 0.04);
        tl.to(rightTailRef.current.rotation, { z: 0.64, y: 0.52, duration: 1.35, ease: 'power3.inOut' }, 0.04);
      }
      if (bandRef.current) {
        tl.to(bandRef.current.scale, { x: 1.18, z: 1.18, duration: 1.1, ease: 'power2.inOut' }, 0.12);
        tl.to(bandRef.current.position, { y: -0.40, duration: 1.1, ease: 'power2.in' }, 0.15);
      }

      tl.to(material, { opacity: 0, duration: 0.65, ease: 'power2.inOut' }, 0.72);
      return () => {
        tl.kill();
      };
    }

    if (rootRef.current) rootRef.current.visible = false;
    material.opacity = 0;
  }, [stage, material, onRibbonUntied]);

  useFrame(({ clock }) => {
    if (stage === 'WRAPPED') {
      const pulse = 0.055 + Math.sin(clock.elapsedTime * 2.5) * 0.045;
      material.emissiveIntensity = hovered ? pulse + 0.14 : pulse;
    } else if (stage === 'UNTYING_RIBBON') {
      material.emissiveIntensity = THREE.MathUtils.lerp(material.emissiveIntensity, 0.08, 0.1);
    }
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (stage !== 'WRAPPED') return;
    e.stopPropagation();
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      triggered: false,
    };
    onDragChange(true);
  };

  return (
    <group
      ref={rootRef}
      name="satin-ribbon"
      position={[0, -0.62, 0]}
      onPointerOver={(e) => {
        if (stage === 'WRAPPED') {
          e.stopPropagation();
          setHovered(true);
        }
      }}
      onPointerOut={() => setHovered(false)}
      onPointerDown={handlePointerDown}
    >
      <mesh ref={bandRef} geometry={geometries.band} material={material} castShadow receiveShadow />
      <mesh ref={leftLoopRef} geometry={geometries.leftLoop} material={material} castShadow />
      <mesh ref={rightLoopRef} geometry={geometries.rightLoop} material={material} castShadow />
      <mesh
        ref={knotRef}
        geometry={geometries.knot}
        material={material}
        position={[0, -0.01, 0.44]}
        castShadow
      />
      <mesh ref={leftTailRef} geometry={geometries.leftTail} material={material} castShadow />
      <mesh ref={rightTailRef} geometry={geometries.rightTail} material={material} castShadow />

      {stage === 'WRAPPED' && (
        <mesh position={[0, -0.1, 0.48]} visible={false} onPointerDown={handlePointerDown}>
          <sphereGeometry args={[0.56, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
      )}
    </group>
  );
};
