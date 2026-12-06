"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Sun sits cleanly in open mid-top sky above the roofline and clear of HUD pills
export const SUN_DIRECTION = new THREE.Vector3(-0.18, 0.319, -0.931).normalize();
export const SUN_LIGHT_POSITION: [number, number, number] = [
  SUN_DIRECTION.x * 38,
  SUN_DIRECTION.y * 38,
  SUN_DIRECTION.z * 38,
];

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldDir = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uSunDir;
  varying vec3 vWorldDir;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += amp * noise2(p);
      p = rot * p * 2.04 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float h = clamp(dir.y, -0.18, 1.0);
    float up = max(dir.y, 0.0);

    // Rich azure-gold architectural daylight gradient
    vec3 zenithCol = vec3(0.11, 0.34, 0.68);
    vec3 midSkyCol = vec3(0.36, 0.62, 0.87);
    vec3 horizonCool = vec3(0.79, 0.86, 0.91);
    vec3 horizonWarm = vec3(0.95, 0.82, 0.66);
    vec3 groundCol = vec3(0.82, 0.78, 0.72);

    float sunAlign = clamp(dot(dir, uSunDir), 0.0, 1.0);
    vec3 horizonCol = mix(horizonCool, horizonWarm, pow(sunAlign, 2.8));

    vec3 sky = mix(horizonCol, midSkyCol, smoothstep(0.0, 0.24, up));
    sky = mix(sky, zenithCol, smoothstep(0.22, 0.82, up));

    // Soft below-horizon ground transition
    if (h < 0.0) {
      sky = mix(horizonCol, groundCol, smoothstep(0.0, -0.14, h));
    }

    // High-altitude sunlit cirrus wisps
    if (up > 0.025) {
      vec2 skyUv = dir.xz / (up + 0.16);
      vec2 drift = vec2(uTime * 0.0085, uTime * 0.003);
      float wispA = fbm(skyUv * 0.95 + drift);
      float wispB = fbm(skyUv * 2.1 - drift * 0.7 + vec2(wispA * 0.65));
      float cirrus = smoothstep(0.54, 0.86, wispA * 0.65 + wispB * 0.45);
      float fadeMask = smoothstep(0.03, 0.22, up) * (1.0 - smoothstep(0.68, 0.96, up));
      vec3 cloudLit = mix(vec3(0.97, 0.97, 0.98), vec3(1.0, 0.93, 0.83), pow(sunAlign, 3.0));
      sky = mix(sky, cloudLit, cirrus * fadeMask * 0.42);
    }

    // Focused golden solar corona + crisp limb-darkened sun disc
    float sunDot = dot(dir, uSunDir);
    float mieWide = pow(max(sunDot, 0.0), 8.0) * 0.22;
    float corona = pow(max(sunDot, 0.0), 75.0) * 0.52;
    float innerHalo = pow(max(sunDot, 0.0), 420.0) * 1.1;

    // Subtle radial crepuscular light shimmer in the corona
    vec3 sunRight = normalize(cross(vec3(0.0, 1.0, 0.0), uSunDir));
    vec3 sunUp = cross(uSunDir, sunRight);
    float rayAngle = atan(dot(dir, sunUp), dot(dir, sunRight));
    float rayPattern = 0.88 + 0.12 * sin(rayAngle * 10.0 + uTime * 0.25) * cos(rayAngle * 6.0 - uTime * 0.15);
    float coronaRays = smoothstep(0.94, 0.997, sunDot) * 0.18 * rayPattern;

    float disc = smoothstep(0.9989, 0.99945, sunDot);
    float limbDarkening = mix(0.84, 1.0, smoothstep(0.9992, 0.99985, sunDot));

    sky += vec3(1.0, 0.78, 0.48) * mieWide;
    sky += vec3(1.0, 0.88, 0.64) * (corona + coronaRays);
    sky += vec3(1.0, 0.95, 0.82) * innerHalo;
    sky = mix(sky, vec3(1.12, 1.04, 0.90) * limbDarkening * 1.38, disc);

    gl_FragColor = vec4(sky, 1.0);
  }
`;

const WATER_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WATER_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uSunDir;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    vec2 p = vWorldPos.xz;
    float t = uTime;

    // Layered calm courtyard micro-ripples
    float w1 = sin(p.x * 2.6 + p.y * 1.7 + t * 1.15);
    float w2 = cos(p.x * 4.1 - p.y * 3.3 - t * 0.95);
    float w3 = sin((p.x + p.y) * 6.8 + t * 1.6);

    float dX = (cos(p.x * 2.6 + p.y * 1.7 + t * 1.15) * 2.6 * 0.012)
             + (-sin(p.x * 4.1 - p.y * 3.3 - t * 0.95) * 4.1 * 0.008)
             + (cos((p.x + p.y) * 6.8 + t * 1.6) * 6.8 * 0.0045);
    float dZ = (cos(p.x * 2.6 + p.y * 1.7 + t * 1.15) * 1.7 * 0.012)
             + (sin(p.x * 4.1 - p.y * 3.3 - t * 0.95) * 3.3 * 0.008)
             + (cos((p.x + p.y) * 6.8 + t * 1.6) * 6.8 * 0.0045);

    vec3 normal = normalize(vec3(-dX, 1.0, -dZ));
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 reflDir = reflect(-viewDir, normal);

    // Fresnel (water IOR = 1.33 -> F0 = 0.025, boosted subtly for architectural glazing mirror)
    float ndv = clamp(dot(viewDir, normal), 0.0, 1.0);
    float fresnel = 0.06 + 0.78 * pow(1.0 - ndv, 4.0);

    // Deep slate-aquamarine basin color + soft caustic shimmer
    float caustic = pow(clamp(0.5 + 0.5 * (w1 * 0.5 + w2 * 0.35 + w3 * 0.25), 0.0, 1.0), 3.0);
    vec3 deepWater = vec3(0.055, 0.17, 0.22);
    vec3 shallowWater = vec3(0.095, 0.31, 0.35);
    vec3 waterBody = mix(deepWater, shallowWater, 0.35 + caustic * 0.32);

    // Sky reflection gradient
    float rUp = clamp(reflDir.y, 0.0, 1.0);
    vec3 skyRefl = mix(vec3(0.76, 0.84, 0.90), vec3(0.24, 0.53, 0.80), smoothstep(0.0, 0.65, rUp));

    // Golden sun glint path on the water
    float sunSpec = pow(max(dot(reflDir, uSunDir), 0.0), 190.0) * 1.6;
    float sunBroad = pow(max(dot(reflDir, uSunDir), 0.0), 16.0) * 0.22;

    vec3 col = mix(waterBody, skyRefl, fresnel);
    col += vec3(1.0, 0.90, 0.72) * (sunSpec + sunBroad);

    float alpha = mix(0.85, 0.94, fresnel);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function AnimatedReflectingWater({
  position,
  args,
}: {
  position: [number, number, number];
  args: [number, number];
}) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const shaderConfig = useMemo(
    () => ({
      uniforms: {
        uTime: { value: 0 },
        uSunDir: { value: SUN_DIRECTION },
      },
      vertexShader: WATER_VERTEX_SHADER,
      fragmentShader: WATER_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
    }),
    []
  );

  useFrame((_, delta) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value += Math.min(delta, 0.05);
    }
  });

  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={args} />
      <shaderMaterial ref={materialRef} attach="material" args={[shaderConfig]} />
    </mesh>
  );
}

// Single seamless L-shaped pool surface eliminating join seams across the right courtyard basin
export function AnimatedRightLPoolWater({ y = -0.085 }: { y?: number }) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const lGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(1.62, -14.8);
    shape.lineTo(4.2, -14.8);
    shape.lineTo(4.2, -10.6);
    shape.lineTo(11.8, -10.6);
    shape.lineTo(11.8, -3.72);
    shape.lineTo(1.62, -3.72);
    shape.closePath();
    return new THREE.ShapeGeometry(shape);
  }, []);

  const shaderConfig = useMemo(
    () => ({
      uniforms: {
        uTime: { value: 0 },
        uSunDir: { value: SUN_DIRECTION },
      },
      vertexShader: WATER_VERTEX_SHADER,
      fragmentShader: WATER_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
    }),
    []
  );

  useEffect(() => {
    return () => {
      lGeometry.dispose();
    };
  }, [lGeometry]);

  useFrame((_, delta) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value += Math.min(delta, 0.05);
    }
  });

  return (
    <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} geometry={lGeometry}>
      <shaderMaterial ref={materialRef} attach="material" args={[shaderConfig]} />
    </mesh>
  );
}

interface CloudPuffDef {
  clusterId: number;
  baseX: number;
  baseY: number;
  baseZ: number;
  offsetX: number;
  offsetY: number;
  offsetZ: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  speed: number;
  phase: number;
}

const CLOUD_PUFFS: CloudPuffDef[] = (() => {
  const clusters = [
    // Prominent crisp cumulus layers visible directly in the sky above the roofline
    { x: -34, y: 24.5, z: -48, speed: 0.42, puffs: 7, span: 10.5 },
    { x: -20, y: 27.2, z: -56, speed: 0.34, puffs: 6, span: 11.2 },
    { x: -4, y: 28.6, z: -64, speed: 0.28, puffs: 6, span: 10.5 },
    { x: 14, y: 24.8, z: -50, speed: 0.38, puffs: 7, span: 10.8 },
    { x: 30, y: 26.2, z: -58, speed: 0.31, puffs: 6, span: 11.5 },
    // Flanking sky layers
    { x: -46, y: 22.8, z: -62, speed: 0.25, puffs: 6, span: 12.0 },
    { x: 44, y: 23.8, z: -66, speed: 0.26, puffs: 5, span: 11.0 },
    { x: -14, y: 22.0, z: 46, speed: 0.34, puffs: 5, span: 9.5 },
    { x: 26, y: 24.0, z: 40, speed: 0.35, puffs: 6, span: 10.0 },
  ];

  const list: CloudPuffDef[] = [];
  clusters.forEach((c, cid) => {
    for (let i = 0; i < c.puffs; i++) {
      const t = c.puffs > 1 ? i / (c.puffs - 1) - 0.5 : 0;
      const arch = 1 - Math.abs(t) * 1.45;
      list.push({
        clusterId: cid,
        baseX: c.x,
        baseY: c.y,
        baseZ: c.z,
        offsetX: t * c.span + Math.sin(cid * 3.1 + i * 1.7) * 0.85,
        offsetY: Math.max(0, arch) * 1.25 + Math.cos(i * 2.3 + cid) * 0.22,
        offsetZ: Math.cos(cid * 2.7 + i * 1.9) * 1.65,
        scaleX: 2.3 + Math.max(0, arch) * 1.55 + (i % 2) * 0.45,
        scaleY: 0.92 + Math.max(0, arch) * 0.72,
        scaleZ: 1.55 + Math.max(0, arch) * 0.9,
        speed: c.speed,
        phase: cid * 1.1 + i * 0.7,
      });
    }
  });
  return list;
})();

const CLOUD_DUMMY = new THREE.Object3D();

function DriftingClouds() {
  const instRef = useRef<THREE.InstancedMesh>(null);
  const elapsedRef = useRef(0);

  const cloudGeo = useMemo(() => new THREE.SphereGeometry(1, 14, 10), []);
  const cloudMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#FFFDF8",
        emissive: "#FCE7CB",
        emissiveIntensity: 0.34,
        roughness: 0.96,
        metalness: 0,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      }),
    []
  );

  useEffect(() => {
    return () => {
      cloudGeo.dispose();
      cloudMat.dispose();
    };
  }, [cloudGeo, cloudMat]);

  useFrame((_, delta) => {
    const mesh = instRef.current;
    if (!mesh) return;
    elapsedRef.current += Math.min(delta, 0.05);
    const t = elapsedRef.current;

    for (let i = 0; i < CLOUD_PUFFS.length; i++) {
      const p = CLOUD_PUFFS[i];
      // Seamless wrap across [-72, +72] sky width
      const rawX = p.baseX + t * p.speed + 72;
      const wrappedX = (rawX % 144) - 72;
      const bobY = Math.sin(t * 0.35 + p.phase) * 0.14;
      const breathe = 1 + Math.sin(t * 0.28 + p.phase) * 0.025;

      CLOUD_DUMMY.position.set(
        wrappedX + p.offsetX,
        p.baseY + p.offsetY + bobY,
        p.baseZ + p.offsetZ
      );
      CLOUD_DUMMY.rotation.set(0, p.phase * 0.25, 0);
      CLOUD_DUMMY.scale.set(p.scaleX * breathe, p.scaleY, p.scaleZ * breathe);
      CLOUD_DUMMY.updateMatrix();
      mesh.setMatrixAt(i, CLOUD_DUMMY.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={instRef}
      args={[cloudGeo, cloudMat, CLOUD_PUFFS.length]}
      frustumCulled={false}
    />
  );
}

interface BirdFlightDef {
  centerX: number;
  centerZ: number;
  baseY: number;
  radiusX: number;
  radiusZ: number;
  angularSpeed: number;
  startAngle: number;
  scale: number;
  flapSpeed: number;
  flapPhase: number;
  glideOffset: number;
}

const BIRD_FLOCK: BirdFlightDef[] = [
  // Primary V-formation cruising prominently across the open arrival sky
  { centerX: -2.0, centerZ: -6.0, baseY: 11.2, radiusX: 14.5, radiusZ: 7.5, angularSpeed: 0.145, startAngle: 1.48, scale: 1.1, flapSpeed: 6.4, flapPhase: 0.0, glideOffset: 0.0 },
  { centerX: -2.0, centerZ: -6.0, baseY: 11.45, radiusX: 15.6, radiusZ: 8.3, angularSpeed: 0.145, startAngle: 1.38, scale: 1.0, flapSpeed: 6.7, flapPhase: 1.1, glideOffset: 0.6 },
  { centerX: -2.0, centerZ: -6.0, baseY: 11.05, radiusX: 13.3, radiusZ: 6.8, angularSpeed: 0.145, startAngle: 1.37, scale: 0.98, flapSpeed: 6.2, flapPhase: 2.3, glideOffset: 1.3 },
  { centerX: -2.0, centerZ: -6.0, baseY: 11.7, radiusX: 16.7, radiusZ: 9.0, angularSpeed: 0.145, startAngle: 1.28, scale: 0.94, flapSpeed: 6.9, flapPhase: 0.7, glideOffset: 2.0 },
  { centerX: -2.0, centerZ: -6.0, baseY: 10.9, radiusX: 12.2, radiusZ: 6.2, angularSpeed: 0.145, startAngle: 1.27, scale: 0.92, flapSpeed: 6.5, flapPhase: 3.1, glideOffset: 2.7 },

  // Second group staggered 180deg opposite so birds remain continuously in view over the sky
  { centerX: 4.0, centerZ: -8.0, baseY: 12.2, radiusX: 13.5, radiusZ: 7.2, angularSpeed: -0.14, startAngle: 4.3, scale: 1.02, flapSpeed: 5.9, flapPhase: 1.4, glideOffset: 1.0 },
  { centerX: 4.0, centerZ: -8.0, baseY: 12.55, radiusX: 14.6, radiusZ: 8.0, angularSpeed: -0.14, startAngle: 4.42, scale: 0.94, flapSpeed: 6.1, flapPhase: 2.8, glideOffset: 1.9 },
  { centerX: 4.0, centerZ: -8.0, baseY: 12.0, radiusX: 12.5, radiusZ: 6.5, angularSpeed: -0.14, startAngle: 4.5, scale: 0.9, flapSpeed: 6.3, flapPhase: 0.4, glideOffset: 3.2 },

  // Third upper-left thermal flock circling over the Study roof & Projects skyline
  { centerX: -7.5, centerZ: -11.0, baseY: 13.8, radiusX: 13.0, radiusZ: 7.5, angularSpeed: 0.13, startAngle: 1.95, scale: 0.98, flapSpeed: 5.7, flapPhase: 0.9, glideOffset: 0.4 },
  { centerX: -7.5, centerZ: -11.0, baseY: 14.1, radiusX: 14.2, radiusZ: 8.3, angularSpeed: 0.13, startAngle: 1.84, scale: 0.92, flapSpeed: 6.0, flapPhase: 2.1, glideOffset: 1.7 },
  { centerX: -7.5, centerZ: -11.0, baseY: 13.55, radiusX: 11.9, radiusZ: 6.8, angularSpeed: 0.13, startAngle: 1.82, scale: 0.88, flapSpeed: 5.8, flapPhase: 3.6, glideOffset: 2.5 },
  { centerX: -7.5, centerZ: -11.0, baseY: 14.35, radiusX: 15.4, radiusZ: 9.0, angularSpeed: 0.13, startAngle: 1.73, scale: 0.86, flapSpeed: 6.2, flapPhase: 1.5, glideOffset: 3.4 },

  // Fourth soaring pair on opposite phase across the East Terrace sky
  { centerX: 2.0, centerZ: -10.0, baseY: 13.2, radiusX: 16.0, radiusZ: 8.0, angularSpeed: -0.125, startAngle: 1.65, scale: 1.04, flapSpeed: 5.5, flapPhase: 2.5, glideOffset: 0.8 },
  { centerX: 2.0, centerZ: -10.0, baseY: 13.5, radiusX: 17.2, radiusZ: 8.8, angularSpeed: -0.125, startAngle: 1.75, scale: 0.94, flapSpeed: 5.8, flapPhase: 0.2, glideOffset: 2.2 },
];

interface BirdNodeRefs {
  root: THREE.Group | null;
  wingL: THREE.Group | null;
  wingR: THREE.Group | null;
  tipL: THREE.Group | null;
  tipR: THREE.Group | null;
}

function SoaringBirdFlock() {
  const birdsRef = useRef<BirdNodeRefs[]>(
    BIRD_FLOCK.map(() => ({ root: null, wingL: null, wingR: null, tipL: null, tipR: null }))
  );
  const elapsedRef = useRef(0);

  // Shared bird geometries & materials for zero per-bird draw bloat
  const resources = useMemo(() => {
    const bodyGeo = new THREE.ConeGeometry(0.055, 0.36, 6);
    bodyGeo.rotateX(Math.PI / 2);

    const headGeo = new THREE.ConeGeometry(0.032, 0.12, 5);
    headGeo.rotateX(Math.PI / 2);

    const tailGeo = new THREE.BoxGeometry(0.14, 0.012, 0.16);
    const innerWingGeo = new THREE.BoxGeometry(0.28, 0.016, 0.13);
    const outerWingGeo = new THREE.BoxGeometry(0.24, 0.012, 0.075);

    const darkSlateMat = new THREE.MeshStandardMaterial({
      color: "#22262E",
      roughness: 0.72,
      metalness: 0.08,
    });
    const wingTipMat = new THREE.MeshStandardMaterial({
      color: "#15181F",
      roughness: 0.75,
      metalness: 0.05,
    });
    const bellyMat = new THREE.MeshStandardMaterial({
      color: "#EAE4DA",
      roughness: 0.82,
    });

    return {
      bodyGeo,
      headGeo,
      tailGeo,
      innerWingGeo,
      outerWingGeo,
      darkSlateMat,
      wingTipMat,
      bellyMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      resources.bodyGeo.dispose();
      resources.headGeo.dispose();
      resources.tailGeo.dispose();
      resources.innerWingGeo.dispose();
      resources.outerWingGeo.dispose();
      resources.darkSlateMat.dispose();
      resources.wingTipMat.dispose();
      resources.bellyMat.dispose();
    };
  }, [resources]);

  useFrame((_, delta) => {
    elapsedRef.current += Math.min(delta, 0.05);
    const t = elapsedRef.current;

    for (let i = 0; i < BIRD_FLOCK.length; i++) {
      const def = BIRD_FLOCK[i];
      const refs = birdsRef.current[i];
      if (!refs.root) continue;

      const angle = def.startAngle + t * def.angularSpeed;
      const x = def.centerX + Math.cos(angle) * def.radiusX;
      const z = def.centerZ + Math.sin(angle) * def.radiusZ;

      // Tangent velocity for heading alignment (+Z forward model)
      const vx = -Math.sin(angle) * def.radiusX * def.angularSpeed;
      const vz = Math.cos(angle) * def.radiusZ * def.angularSpeed;
      const yaw = Math.atan2(vx, vz);

      // Periodic calm glide vs rhythmic wingbeat
      const glideCycle = Math.sin(t * 0.45 + def.glideOffset);
      const flapWeight = THREE.MathUtils.smoothstep(glideCycle, -0.35, 0.35);
      const beat = Math.sin(t * def.flapSpeed + def.flapPhase);
      const primaryFlap = THREE.MathUtils.lerp(0.12, beat * 0.56, flapWeight);
      const tipFollow = THREE.MathUtils.lerp(
        0.08,
        Math.sin(t * def.flapSpeed + def.flapPhase - 0.65) * 0.44,
        flapWeight
      );

      const thermalBob = Math.sin(t * 1.1 + def.flapPhase) * 0.16 + flapWeight * -beat * 0.04;
      refs.root.position.set(x, def.baseY + thermalBob, z);

      // Gentle inward bank while turning
      const bankSign = def.angularSpeed >= 0 ? -1 : 1;
      refs.root.rotation.set(0.05 - thermalBob * 0.06, yaw, bankSign * 0.24);

      if (refs.wingL && refs.wingR) {
        refs.wingL.rotation.z = primaryFlap;
        refs.wingR.rotation.z = -primaryFlap;
      }
      if (refs.tipL && refs.tipR) {
        refs.tipL.rotation.z = tipFollow;
        refs.tipR.rotation.z = -tipFollow;
      }
    }
  });

  return (
    <group>
      {BIRD_FLOCK.map((def, i) => (
        <group
          key={`bird-${i}`}
          ref={(el) => {
            birdsRef.current[i].root = el;
          }}
          scale={def.scale}
        >
          {/* Sleek aerodynamic fuselage */}
          <mesh geometry={resources.bodyGeo} material={resources.darkSlateMat} />
          <mesh
            position={[0, -0.015, -0.02]}
            scale={[0.82, 0.62, 0.78]}
            geometry={resources.bodyGeo}
            material={resources.bellyMat}
          />
          <mesh position={[0, 0.012, 0.21]} geometry={resources.headGeo} material={resources.darkSlateMat} />
          <mesh position={[0, 0.005, -0.22]} geometry={resources.tailGeo} material={resources.wingTipMat} />

          {/* Left articulated wing (+X local is wing-left when facing +Z) */}
          <group
            position={[0.03, 0.012, 0.03]}
            ref={(el) => {
              birdsRef.current[i].wingL = el;
            }}
          >
            <mesh
              position={[0.14, 0, -0.015]}
              rotation={[0, -0.22, 0]}
              geometry={resources.innerWingGeo}
              material={resources.darkSlateMat}
            />
            <group
              position={[0.275, 0, -0.045]}
              ref={(el) => {
                birdsRef.current[i].tipL = el;
              }}
            >
              <mesh
                position={[0.11, 0, -0.035]}
                rotation={[0, -0.45, 0]}
                geometry={resources.outerWingGeo}
                material={resources.wingTipMat}
              />
            </group>
          </group>

          {/* Right articulated wing */}
          <group
            position={[-0.03, 0.012, 0.03]}
            ref={(el) => {
              birdsRef.current[i].wingR = el;
            }}
          >
            <mesh
              position={[-0.14, 0, -0.015]}
              rotation={[0, 0.22, 0]}
              geometry={resources.innerWingGeo}
              material={resources.darkSlateMat}
            />
            <group
              position={[-0.275, 0, -0.045]}
              ref={(el) => {
                birdsRef.current[i].tipR = el;
              }}
            >
              <mesh
                position={[-0.11, 0, -0.035]}
                rotation={[0, 0.45, 0]}
                geometry={resources.outerWingGeo}
                material={resources.wingTipMat}
              />
            </group>
          </group>
        </group>
      ))}
    </group>
  );
}

export function ExteriorSkyAtmosphere() {
  const skyMaterialRef = useRef<THREE.ShaderMaterial>(null);
  const skyConfig = useMemo(
    () => ({
      uniforms: {
        uTime: { value: 0 },
        uSunDir: { value: SUN_DIRECTION },
      },
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    }),
    []
  );

  useFrame((_, delta) => {
    if (skyMaterialRef.current) {
      skyMaterialRef.current.uniforms.uTime.value += Math.min(delta, 0.05);
    }
  });

  return (
    <group>
      {/* Dynamic Atmospheric Sky Dome + Sun Disc + Corona */}
      <mesh position={[0, 0, 0]} frustumCulled={false}>
        <sphereGeometry args={[132, 40, 28]} />
        <shaderMaterial ref={skyMaterialRef} attach="material" args={[skyConfig]} />
      </mesh>

      {/* Sunlit Layered Cloud Formations */}
      <DriftingClouds />

      {/* Animated Soaring Birds Across the Sky */}
      <SoaringBirdFlock />
    </group>
  );
}
