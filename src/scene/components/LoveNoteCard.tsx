import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';
import type { BouquetStage } from '../../types/bouquet';
import { BOUQUET_CONFIG } from '../../config/bouquetConfig';
import { getCottonCardTexture, getWaxSealTexture } from '../materials/proceduralTextures';

interface LoveNoteCardProps {
  stage: BouquetStage;
  onOpenNote: () => void;
}

export const LoveNoteCard: React.FC<LoveNoteCardProps> = ({ stage, onOpenNote }) => {
  const cardGroupRef = useRef<THREE.Group | null>(null);
  const sealRef = useRef<THREE.Mesh | null>(null);
  const [hovered, setHovered] = useState(false);

  const cottonTexture = useMemo(() => getCottonCardTexture(), []);
  const waxTexture = useMemo(() => getWaxSealTexture(), []);

  const cardMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: cottonTexture,
        color: new THREE.Color('#FFFFFF'),
        roughness: 0.78,
        metalness: 0.0,
        sheen: 0.2,
        sheenRoughness: 0.75,
        sheenColor: new THREE.Color('#FFF3EA'),
        emissive: new THREE.Color('#F3D3C8'),
        emissiveIntensity: 0,
      }),
    [cottonTexture]
  );

  const sealMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: waxTexture,
        roughness: 0.26,
        metalness: 0.42,
        clearcoat: 0.62,
        clearcoatRoughness: 0.18,
        emissive: new THREE.Color(BOUQUET_CONFIG.palette.waxSealRoseGold),
        emissiveIntensity: 0.12,
      }),
    [waxTexture]
  );

  // Eriyik kenarlı organik balmumu mühür halkası
  const meltedWaxGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const pts = 48;
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const r = 0.088 + Math.sin(a * 5.0) * 0.008 + Math.cos(a * 3.0 + 1.1) * 0.006;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.004,
      bevelSegments: 3,
    });
    geo.center();
    return geo;
  }, []);

  const pickMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#C7927E'),
        roughness: 0.28,
        metalness: 0.78,
      }),
    []
  );

  // Gerçek 3D kabartmalı üçgen zarf kapağı geometrisi
  const flapGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.315, 0.215);
    shape.lineTo(0.315, 0.215);
    shape.lineTo(0, 0.005);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.008,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
    });
  }, []);

  const pearlMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#FFF4EE'),
        roughness: 0.14,
        metalness: 0.28,
        clearcoat: 1.0,
      }),
    []
  );

  useEffect(() => {
    return () => {
      cardMaterial.dispose();
      sealMaterial.dispose();
      pickMaterial.dispose();
      meltedWaxGeo.dispose();
      flapGeo.dispose();
      pearlMat.dispose();
    };
  }, [cardMaterial, sealMaterial, pickMaterial, meltedWaxGeo, flapGeo, pearlMat]);

  useEffect(() => {
    if (stage === 'BLOOMED_INSPECT' && hovered) {
      document.body.style.cursor = 'pointer';
    } else if (stage === 'BLOOMED_INSPECT') {
      document.body.style.cursor = 'auto';
    }
  }, [hovered, stage]);

  // Zarfın aşamalara göre zarif yükselişi
  useEffect(() => {
    const g = cardGroupRef.current;
    if (!g) return;
    gsap.killTweensOf(g.position);
    gsap.killTweensOf(g.rotation);

    if (stage === 'WRAPPED' || stage === 'UNTYING_RIBBON' || stage === 'RIBBON_UNTIED') {
      gsap.to(g.position, { x: 0.56, y: 1.05, z: -0.06, duration: 0.8, ease: 'power2.inOut' });
      gsap.to(g.rotation, { x: -0.08, y: -0.28, z: -0.14, duration: 0.8, ease: 'power2.inOut' });
    } else if (stage === 'UNWRAPPING_PAPER') {
      gsap.to(g.position, {
        x: 0.68,
        y: 1.48,
        z: 0.22,
        duration: 1.35,
        delay: 0.35,
        ease: 'elastic.out(1, 0.78)',
      });
      gsap.to(g.rotation, {
        x: 0.06,
        y: -0.22,
        z: -0.09,
        duration: 1.2,
        delay: 0.35,
        ease: 'power3.out',
      });
    } else if (stage === 'BLOOMED_INSPECT') {
      gsap.to(g.position, { x: 0.68, y: 1.48, z: 0.22, duration: 0.6, ease: 'power2.out' });
      gsap.to(g.rotation, { x: 0.06, y: -0.22, z: -0.09, duration: 0.6, ease: 'power2.out' });
    } else if (stage === 'READING_NOTE') {
      gsap.to(g.position, { x: 0.42, y: 1.62, z: 0.65, duration: 0.55, ease: 'power3.out' });
      gsap.to(g.rotation, { x: 0.02, y: -0.08, z: -0.02, duration: 0.55, ease: 'power3.out' });
    }
  }, [stage]);

  // Buket açıldığında balmumu mühürde ince davetkâr parıltı
  useFrame(({ clock }) => {
    const g = cardGroupRef.current;
    if (!g) return;
    if (stage === 'BLOOMED_INSPECT') {
      const hoverBoost = hovered ? 0.05 : 0;
      g.position.y = 1.48 + Math.sin(clock.elapsedTime * 1.9) * 0.032 + hoverBoost;
      sealMaterial.emissiveIntensity = 0.14 + Math.sin(clock.elapsedTime * 2.8) * 0.09 + (hovered ? 0.18 : 0);
      cardMaterial.emissiveIntensity = hovered ? 0.08 : 0.02;
    } else {
      sealMaterial.emissiveIntensity = THREE.MathUtils.lerp(sealMaterial.emissiveIntensity, 0.06, 0.1);
      cardMaterial.emissiveIntensity = THREE.MathUtils.lerp(cardMaterial.emissiveIntensity, 0, 0.1);
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (stage !== 'BLOOMED_INSPECT' && stage !== 'RIBBON_UNTIED') return;
    e.stopPropagation();
    onOpenNote();
  };

  return (
    <group
      ref={cardGroupRef}
      name="love-note-card"
      position={[0.56, 1.05, -0.06]}
      rotation={[-0.08, -0.28, -0.14]}
      onPointerOver={(e) => {
        if (stage === 'BLOOMED_INSPECT') {
          e.stopPropagation();
          setHovered(true);
        }
      }}
      onPointerOut={() => setHovered(false)}
      onClick={handleClick}
    >
      {/* Zarif rose-gold metal çubuk (buketin içine saplı) */}
      <mesh material={pickMaterial} position={[0, -0.58, -0.015]}>
        <cylinderGeometry args={[0.008, 0.008, 0.86, 10]} />
      </mesh>

      {/* Pamuk kağıt zarf gövdesi */}
      <mesh material={cardMaterial} castShadow receiveShadow>
        <boxGeometry args={[0.64, 0.44, 0.018]} />
      </mesh>

      {/* Gerçek 3D kabartmalı üçgen zarf kapağı + ince rose-gold kenar çizgisi */}
      <mesh geometry={flapGeo} material={cardMaterial} position={[0, 0, 0.006]} />
      <mesh material={pickMaterial} position={[0, 0.215, 0.012]}>
        <boxGeometry args={[0.635, 0.008, 0.006]} />
      </mesh>

      {/* Sağ üst köşede minyatür inci iğne detayı */}
      <mesh material={pearlMat} position={[0.24, 0.155, 0.022]}>
        <sphereGeometry args={[0.022, 12, 10]} />
      </mesh>

      {/* Organik eriyik dış balmumu halkası */}
      <mesh
        geometry={meltedWaxGeo}
        material={sealMaterial}
        position={[0, 0.015, 0.012]}
        castShadow
      />

      {/* İç kabartmalı rose-gold mühür diski */}
      <mesh
        ref={sealRef}
        material={sealMaterial}
        position={[0, 0.015, 0.020]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow
      >
        <cylinderGeometry args={[0.068, 0.072, 0.012, 32]} />
      </mesh>
    </group>
  );
};
