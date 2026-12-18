import * as THREE from 'three';
import { BOUQUET_CONFIG } from '../../config/bouquetConfig';
import { getPetalVeinTexture } from './proceduralTextures';

export interface PeonyMaterialUniforms {
  uBloom: { value: number };
  uTime: { value: number };
  uBackLightDir: { value: THREE.Vector3 };
  uTranslucencyColor: { value: THREE.Color };
  uTranslucencyStrength: { value: number };
}

/**
 * Arka ışık geçirgenliği (backlit translucency), kadifemsi sheen ve
 * GPU tabanlı çiçeklenme/nefes alma animasyonu içeren özel şakayık taç yaprak materyali.
 */
export function createPeonyPetalMaterial(): THREE.MeshPhysicalMaterial {
  const uniforms: PeonyMaterialUniforms = {
    uBloom: { value: 0.0 },
    uTime: { value: 0.0 },
    uBackLightDir: { value: new THREE.Vector3(-0.35, 0.72, -0.58).normalize() },
    uTranslucencyColor: { value: new THREE.Color('#FFB0C8') },
    uTranslucencyStrength: { value: 0.58 },
  };

  const material = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 0.52,
    metalness: 0.0,
    sheen: 0.82,
    sheenRoughness: 0.40,
    sheenColor: new THREE.Color('#FFDCE9'),
    bumpMap: getPetalVeinTexture(),
    bumpScale: 0.0085,
    envMapIntensity: 0.72,
  });

  material.userData.uniforms = uniforms;
  material.customProgramCacheKey = () => 'peony-petal-v1';

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uBloom = uniforms.uBloom;
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uBackLightDir = uniforms.uBackLightDir;
    shader.uniforms.uTranslucencyColor = uniforms.uTranslucencyColor;
    shader.uniforms.uTranslucencyStrength = uniforms.uTranslucencyStrength;

    // Rodrigues rotasyon yardımcısı + özel öznitelikler
    shader.vertexShader = shader.vertexShader.replace(
      '#include <common>',
      `#include <common>
      attribute vec3 aPivot;
      attribute vec3 aTiltAxis;
      attribute float aOpenAngle;
      uniform float uBloom;
      uniform float uTime;
      varying vec3 vPetalWorldPos;
      varying vec3 vPetalWorldNorm;
      varying float vPetalTip;

      vec3 rotateAroundAxis(vec3 v, vec3 k, float angle) {
        float c = cos(angle);
        float s = sin(angle);
        return v * c + cross(k, v) * s + k * dot(k, v) * (1.0 - c);
      }`
    );

    shader.vertexShader = shader.vertexShader.replace(
      '#include <beginnormal_vertex>',
      `#include <beginnormal_vertex>
      float petalBreath = sin(uTime * 1.25 + aPivot.x * 7.5 + aPivot.z * 7.5) * 0.015 * (0.42 + 0.58 * uBloom);
      float petalRotAngle = aOpenAngle * uBloom + petalBreath;
      vec3 safeAxis = normalize(aTiltAxis + vec3(1e-5, 0.0, 0.0));
      objectNormal = normalize(rotateAroundAxis(objectNormal, safeAxis, petalRotAngle));`
    );

    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      transformed = aPivot + rotateAroundAxis(transformed - aPivot, safeAxis, petalRotAngle);`
    );

    shader.vertexShader = shader.vertexShader.replace(
      '#include <worldpos_vertex>',
      `#include <worldpos_vertex>
      vec4 petalWp = modelMatrix * vec4(transformed, 1.0);
      vPetalWorldPos = petalWp.xyz;
      vPetalWorldNorm = normalize(mat3(modelMatrix) * objectNormal);
      vPetalTip = uv.y;`
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <common>',
      `#include <common>
      uniform vec3 uBackLightDir;
      uniform vec3 uTranslucencyColor;
      uniform float uTranslucencyStrength;
      varying vec3 vPetalWorldPos;
      varying vec3 vPetalWorldNorm;
      varying float vPetalTip;`
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `vec3 pViewDir = normalize(cameraPosition - vPetalWorldPos);
      vec3 pNorm = normalize(gl_FrontFacing ? vPetalWorldNorm : -vPetalWorldNorm);
      vec3 pBackDir = normalize(uBackLightDir);
      float backDot = clamp(dot(pViewDir, -pBackDir), 0.0001, 1.0);
      float backScatter = pow(backDot, 2.1);
      float wrapBack = clamp(dot(-pNorm, pBackDir) * 0.5 + 0.5, 0.0, 1.0);
      float fresnelBase = clamp(1.0 - abs(dot(pNorm, pViewDir)), 0.0001, 1.0);
      float rimGlow = pow(fresnelBase, 2.0);
      float thinness = mix(0.32, 1.0, clamp(vPetalTip, 0.0, 1.0));
      vec3 sss = diffuseColor.rgb * uTranslucencyColor *
        (backScatter * 0.62 + wrapBack * 0.34 + rimGlow * 0.28) *
        thinness * uTranslucencyStrength;
      // Dip kıvrımlarında sıcak gül gölgesi derinliği
      float innerCrease = mix(0.84, 1.03, clamp(vPetalTip, 0.0, 1.0));
      outgoingLight = max(vec3(0.0), outgoingLight * innerCrease + sss);
      #include <opaque_fragment>`
    );
  };

  return material;
}

/**
 * Krem sprey güller ve beyaz alstroemeria çiçekleri için kadifemsi taç yaprak materyali.
 */
export function createAccentFlowerMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 0.54,
    metalness: 0.0,
    sheen: 0.55,
    sheenRoughness: 0.48,
    sheenColor: new THREE.Color('#FFF8EC'),
    bumpMap: getPetalVeinTexture(),
    bumpScale: 0.0028,
    envMapIntensity: 0.62,
  });
}

/**
 * Okaliptüs ve dolgu yaprakları için pudramsı mat adaçayı materyali.
 */
export function createEucalyptusMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 0.82,
    metalness: 0.0,
    sheen: 0.28,
    sheenRoughness: 0.78,
    sheenColor: new THREE.Color('#CBE0D9'),
    envMapIntensity: 0.48,
  });
}

/**
 * Sap ve çanak yaprak materyali.
 */
export function createStemMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(BOUQUET_CONFIG.palette.eucalyptusSage).multiplyScalar(0.68),
    roughness: 0.74,
    metalness: 0.0,
    envMapIntensity: 0.45,
  });
}
