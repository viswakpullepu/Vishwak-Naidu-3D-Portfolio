"use client";

import React, { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { archAudio } from "@/lib/sound";
import {
  getFlutedWalnutTextures,
  getMarbleTextures,
  getTravertineTextures,
  getVenetianPlasterTextures,
  getWalnutTextures,
} from "@/lib/textures";

interface NorthCorridorGalleryProps {
  scrollProgressRef?: React.MutableRefObject<number>;
}

const WAVE_BLADE_COUNT = 34;
const NORTH_FIN_COUNT = 52;
const SATELLITE_ANGLES = Array.from({ length: 11 }, (_, i) => ({
  phase: (i / 11) * Math.PI * 2,
  tiltX: ((i % 5) - 2) * 0.24,
  tiltZ: (((i * 3) % 5) - 2) * 0.2,
  radius: 0.62 + (i % 3) * 0.06,
  speed: 0.55 + (i % 4) * 0.14,
}));

export function NorthCorridorGallery({
  scrollProgressRef,
}: NorthCorridorGalleryProps) {
  const [gyroMode, setGyroMode] = useState<0 | 1 | 2>(0);
  const [gyroHovered, setGyroHovered] = useState(false);
  const [probeHovered, setProbeHovered] = useState(false);

  const outerRingRef = useRef<THREE.Mesh>(null);
  const midRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const satellitesGroupRef = useRef<THREE.Group>(null);
  const bladeRefs = useRef<(THREE.Group | null)[]>([]);
  const armBaseRef = useRef<THREE.Group>(null);
  const armShoulderRef = useRef<THREE.Group>(null);
  const armForearmRef = useRef<THREE.Group>(null);
  const prismRef = useRef<THREE.Mesh>(null);
  const prismMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const sensorMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const spireCrownRef = useRef<THREE.Mesh>(null);
  const balanceArmRefs = useRef<(THREE.Group | null)[]>([]);
  const [wallWaveMode, setWallWaveMode] = useState<0 | 1 | 2>(0);
  const [wallHovered, setWallHovered] = useState(false);

  const rippleTriggerTime = useRef(-10);
  const ripplePendingRef = useRef(false);
  const smoothGyroSpeed = useRef(1);
  const smoothSatelliteScale = useRef(1);
  const smoothCoreGlow = useRef(0.75);
  const probeBoostTimer = useRef(0);

  const walnut = useMemo(() => getWalnutTextures(1, 1), []);
  const flutedWalnut = useMemo(() => getFlutedWalnutTextures(3, 1), []);
  const travertine = useMemo(() => getTravertineTextures(2, 1), []);
  const neroMarble = useMemo(() => getMarbleTextures(true), []);
  const slatePlaster = useMemo(
    () => getVenetianPlasterTextures("#252B32", "#1A2026", "corridor-slate", 5, 1),
    []
  );
  const tealPlaster = useMemo(
    () => getVenetianPlasterTextures("#334440", "#263431", "corridor-teal", 2, 1),
    []
  );

  // Parametric sinusoidal walnut wall fins lining x = -14.1..+3.3 under twin north clerestory windows
  const northFins = useMemo(
    () =>
      Array.from({ length: NORTH_FIN_COUNT }, (_, i) => {
        const frac = i / (NORTH_FIN_COUNT - 1);
        const x = -14.05 + frac * 17.35;
        const depth = 0.065 + Math.sin(frac * Math.PI * 4) * 0.038;
        return { x, depth };
      }),
    []
  );

  // 18 Vertical walnut ribs transforming the left 03->04 transition partition (x = 3.63, z: -13.6..-6.9)
  const partitionRibs = useMemo(
    () => Array.from({ length: 18 }, (_, i) => -13.45 + i * 0.385),
    []
  );

  // Overhead 34-blade kinetic ceiling canopy spanning the full corridor ceiling (x: -12.4..+2.8)
  const waveBlades = useMemo(
    () =>
      Array.from({ length: WAVE_BLADE_COUNT }, (_, i) => {
        const frac = i / (WAVE_BLADE_COUNT - 1);
        const x = -12.4 + frac * 15.2;
        return { x, frac };
      }),
    []
  );

  // Smooth river pebbles bed along the South Stair Partition trough
  const pebbles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        x: -1.38 + (i % 12) * 0.25 + (i > 11 ? 0.11 : 0),
        z: i < 12 ? -0.14 : 0.14,
        sx: 0.11 + ((i * 7) % 5) * 0.018,
        sz: 0.09 + ((i * 5) % 4) * 0.015,
        tone: i % 3 === 0 ? "#2E2A27" : i % 3 === 1 ? "#4B453F" : "#766E64",
      })),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // 1. Kinetic Telemetry Gyroscope Orrery state physics
    const targetSpeed = gyroMode === 0 ? 1.0 : gyroMode === 1 ? 2.35 : 4.1;
    const targetOrbitScale = gyroMode === 0 ? 1.0 : gyroMode === 1 ? 1.18 : 1.32;
    const targetGlow = gyroMode === 0 ? 0.72 : gyroMode === 1 ? 1.25 : 1.75;

    smoothGyroSpeed.current = THREE.MathUtils.lerp(smoothGyroSpeed.current, targetSpeed, dt * 4.2);
    smoothSatelliteScale.current = THREE.MathUtils.lerp(
      smoothSatelliteScale.current,
      targetOrbitScale,
      dt * 4.5
    );
    smoothCoreGlow.current = THREE.MathUtils.lerp(smoothCoreGlow.current, targetGlow, dt * 5);

    const spd = smoothGyroSpeed.current;
    if (outerRingRef.current) {
      outerRingRef.current.rotation.y += dt * 0.42 * spd;
      outerRingRef.current.rotation.x = Math.sin(t * 0.45) * 0.32;
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.x += dt * 0.65 * spd;
      midRingRef.current.rotation.z += dt * 0.28 * spd;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.y -= dt * 0.92 * spd;
      innerRingRef.current.rotation.z = Math.cos(t * 0.7) * 0.52;
    }
    if (coreMeshRef.current) {
      coreMeshRef.current.rotation.y += dt * 0.85 * spd;
      coreMeshRef.current.rotation.x = Math.sin(t * 1.1) * 0.25;
      coreMeshRef.current.position.y = Math.sin(t * 1.8) * 0.032;
      const mat = coreMeshRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = smoothCoreGlow.current + Math.sin(t * 2.6) * 0.14;
    }
    if (haloRef.current) {
      haloRef.current.rotation.y -= dt * 0.35 * spd;
      haloRef.current.rotation.z += dt * 0.22 * spd;
    }
    if (satellitesGroupRef.current) {
      satellitesGroupRef.current.rotation.y += dt * 0.48 * spd;
      satellitesGroupRef.current.scale.setScalar(smoothSatelliteScale.current);
    }

    // 2. Parametric Overhead Acoustic Wave Canopy (with click ripple wave)
    if (ripplePendingRef.current) {
      ripplePendingRef.current = false;
      rippleTriggerTime.current = t;
    }
    const sinceRipple = t - rippleTriggerTime.current;
    for (let i = 0; i < bladeRefs.current.length; i++) {
      const blade = bladeRefs.current[i];
      if (!blade) continue;
      const wave = Math.sin(i * 0.38 - t * 1.45) * 0.075;
      const ripple =
        sinceRipple >= 0 && sinceRipple < 2.6
          ? Math.sin((i * 0.45 - sinceRipple * 7.5)) *
            Math.exp(-sinceRipple * 1.35) *
            0.095
          : 0;
      blade.position.y = 3.28 + wave + ripple;
      blade.rotation.z = Math.cos(i * 0.38 - t * 1.45) * 0.065;
    }

    // 3. Articulated 3-Joint Brushed-Brass Robotic Probe & Levitating Optical Prism
    if (probeBoostTimer.current > 0) {
      probeBoostTimer.current = Math.max(0, probeBoostTimer.current - dt);
    }
    const boostActive = probeBoostTimer.current > 0;
    const armRate = boostActive ? 2.4 : 0.85;
    if (armBaseRef.current) {
      armBaseRef.current.rotation.y = Math.sin(t * armRate * 0.7) * 0.55 - 0.35;
    }
    if (armShoulderRef.current) {
      armShoulderRef.current.rotation.z = 0.32 + Math.sin(t * armRate * 1.1) * 0.14;
    }
    if (armForearmRef.current) {
      armForearmRef.current.rotation.z = -0.68 + Math.cos(t * armRate * 1.3) * 0.16;
    }
    if (prismRef.current) {
      prismRef.current.rotation.y += dt * (boostActive ? 1.8 : 0.45);
      prismRef.current.position.y = 0.18 + Math.sin(t * 2.1) * 0.032;
    }
    if (prismMatRef.current) {
      prismMatRef.current.emissiveIntensity = boostActive ? 1.4 : 0.45;
    }
    if (sensorMatRef.current) {
      sensorMatRef.current.emissiveIntensity = boostActive ? 2.6 : 1.4;
    }
    if (spireCrownRef.current) {
      spireCrownRef.current.rotation.y += dt * 0.35;
    }

    // 4. Chrono-Harmonic Kinetic Wall Escapement Arms (9 counterweighted brass pendulums)
    const wallSpeed = wallWaveMode === 0 ? 1.25 : wallWaveMode === 1 ? 2.4 : -1.85;
    for (let i = 0; i < balanceArmRefs.current.length; i++) {
      const arm = balanceArmRefs.current[i];
      if (!arm) continue;
      const phase = i * 0.48;
      if (wallWaveMode === 2) {
        arm.rotation.z = Math.sin(t * 2.1 + phase * 1.4) * 0.88 + Math.cos(t * 0.9 - phase) * 0.25;
      } else {
        arm.rotation.z = t * wallSpeed * 0.42 + Math.sin(t * 1.5 + phase) * 0.65;
      }
    }
  });

  const canInteract = () => !scrollProgressRef || scrollProgressRef.current >= 0.072;

  return (
    <group>
      {/* Focused Architectural Gallery Illumination across Corridor Axis */}
      <pointLight position={[-1.6, 3.0, -15.6]} intensity={5.4} distance={15} decay={2} color="#FFF3DF" />
      <pointLight position={[-8.2, 3.05, -17.0]} intensity={5.2} distance={17} decay={2} color="#FFF0D6" />

      {/* ==================== 1. SCULPTURAL LOUVER & VENETIAN PLASTER ENCLOSURE (NO FLAT DRY-WALL) ==================== */}
      {/* North Clerestory Corridor Lower Datum Clad (x = -14.2..+3.35, y = 0..2.28 beneath windows at z = -18.37) */}
      <group position={[-5.4, 0, -18.37]}>
        <mesh position={[0, 1.14, 0]} receiveShadow>
          <boxGeometry args={[17.55, 2.28, 0.02]} />
          <meshStandardMaterial
            map={slatePlaster.map}
            normalMap={slatePlaster.normalMap}
            roughnessMap={slatePlaster.roughnessMap}
            roughness={0.76}
          />
        </mesh>
        {/* Continuous Honed Travertine Architectural Sill Ledger with Warm Amber Grazing Cove */}
        <mesh position={[0, 2.29, 0.06]} castShadow receiveShadow>
          <boxGeometry args={[17.6, 0.055, 0.15]} />
          <meshStandardMaterial map={travertine.map} roughness={0.54} />
        </mesh>
        <mesh position={[0, 2.255, 0.05]}>
          <boxGeometry args={[17.45, 0.014, 0.018]} />
          <meshStandardMaterial color="#FFF6E0" emissive="#FFD58E" emissiveIntensity={1.5} />
        </mesh>
        {/* Dark Recessed Baseboard Skirting */}
        <mesh position={[0, 0.06, 0.03]} receiveShadow>
          <boxGeometry args={[17.6, 0.12, 0.06]} />
          <meshStandardMaterial color="#23201D" roughness={0.5} />
        </mesh>
      </group>

      {/* 52 Contoured Vertical Oiled-Walnut Wave Louvers standing proud across North Corridor Wall */}
      {northFins.map((fin, idx) => (
        <mesh
          key={`n-fin-${idx}`}
          position={[fin.x, 1.19, -18.35 + fin.depth / 2]}
          receiveShadow
        >
          <boxGeometry args={[0.044, 2.12, fin.depth]} />
          <meshStandardMaterial map={walnut.map} roughness={0.44} />
        </mesh>
      ))}

      {/* 03 Deployments West Partition Sculptural Transformation (x = 3.63, z = -13.65..-6.85) */}
      <group position={[3.63, 0, -10.25]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 1.72, 0]} receiveShadow>
          <boxGeometry args={[6.75, 3.36, 0.02]} />
          <meshStandardMaterial
            map={slatePlaster.map}
            normalMap={slatePlaster.normalMap}
            roughness={0.78}
          />
        </mesh>
        {/* Warm Travertine Low Floor Curb & Cove Highlight */}
        <mesh position={[0, 0.09, 0.09]} castShadow receiveShadow>
          <boxGeometry args={[6.75, 0.18, 0.18]} />
          <meshStandardMaterial map={travertine.map} roughness={0.58} />
        </mesh>
        {/* Twin Full-Height Vertical Brushed-Brass Light Blade Reveals */}
        {[-2.1, 2.1].map((lx, idx) => (
          <group key={`w-blade-${idx}`} position={[lx, 1.74, 0.032]}>
            <mesh>
              <boxGeometry args={[0.06, 3.05, 0.022]} />
              <meshStandardMaterial color="#C89D54" metalness={0.85} roughness={0.26} />
            </mesh>
            <mesh position={[0, 0, 0.012]}>
              <boxGeometry args={[0.018, 2.98, 0.01]} />
              <meshStandardMaterial color="#FFF6E0" emissive="#FFD58E" emissiveIntensity={1.35} />
            </mesh>
          </group>
        ))}
      </group>
      {partitionRibs.map((rz, idx) => (
        <mesh key={`p-rib-${idx}`} position={[3.66, 1.74, rz]}>
          <boxGeometry args={[0.05, 3.05, 0.048]} />
          <meshStandardMaterial map={walnut.map} roughness={0.46} />
        </mesh>
      ))}

      {/* 04 Skills North Exterior Pier Walls in Corridor (x: -7.4..-3.6 and -14.4..-10.6 at z = -16.12) */}
      {[-5.5, -12.5].map((px, pIdx) => (
        <group key={`skills-n-ext-${pIdx}`} position={[px, 0, -16.12]} rotation={[0, Math.PI, 0]}>
          <mesh position={[0, 1.69, 0]} receiveShadow>
            <boxGeometry args={[3.72, 3.16, 0.018]} />
            <meshStandardMaterial map={tealPlaster.map} normalMap={tealPlaster.normalMap} roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.96, 0.014]} castShadow>
            <boxGeometry args={[3.72, 0.045, 0.025]} />
            <meshStandardMaterial map={walnut.map} roughness={0.44} />
          </mesh>
          <mesh position={[0, 1.95, 0.02]} castShadow>
            <boxGeometry args={[1.65, 0.028, 0.02]} />
            <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.24} />
          </mesh>
        </group>
      ))}

      {/* Architectural Corner Reveal at x = -3.42, z = -16.07 framing passage corner cleanly */}
      <mesh position={[-3.42, 1.79, -16.07]} castShadow receiveShadow>
        <boxGeometry args={[0.14, 3.58, 0.14]} />
        <meshStandardMaterial map={walnut.map} roughness={0.44} />
      </mesh>
      <mesh position={[-3.345, 1.79, -16.0]}>
        <boxGeometry args={[0.016, 3.54, 0.02]} />
        <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.24} />
      </mesh>

      {/* Chrono-Harmonic Kinetic Balance Wall Sculpture on West Atrium Partition (x = -3.37, z = -14.3, facing East +X) */}
      <group
        position={[-3.37, 0, -14.3]}
        rotation={[0, Math.PI / 2, 0]}
        onPointerOver={(e) => {
          if (!canInteract()) return;
          e.stopPropagation();
          setWallHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setWallHovered(false);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          if (!canInteract()) return;
          e.stopPropagation();
          const next = ((wallWaveMode + 1) % 3) as 0 | 1 | 2;
          setWallWaveMode(next);
          archAudio.playHarmonicChord(next);
        }}
      >
        {/* Full-height Dark Obsidian Venetian Plaster Wall Cladding */}
        <mesh position={[0, 1.79, 0]} receiveShadow>
          <boxGeometry args={[3.44, 3.56, 0.022]} />
          <meshStandardMaterial
            map={slatePlaster.map}
            normalMap={slatePlaster.normalMap}
            roughnessMap={slatePlaster.roughnessMap}
            roughness={0.76}
          />
        </mesh>

        {/* Bottom Honed Travertine Architectural Plinth & Recessed LED Wash */}
        <mesh position={[0, 0.1, 0.06]} castShadow receiveShadow>
          <boxGeometry args={[3.44, 0.2, 0.12]} />
          <meshStandardMaterial map={travertine.map} roughness={0.58} />
        </mesh>
        <mesh position={[0, 0.206, 0.07]}>
          <boxGeometry args={[3.32, 0.012, 0.016]} />
          <meshStandardMaterial color="#FFF6E0" emissive="#FFD58E" emissiveIntensity={1.35} />
        </mesh>

        {/* Top Crown Cornice Reveal */}
        <mesh position={[0, 3.46, 0.05]} castShadow>
          <boxGeometry args={[3.44, 0.12, 0.1]} />
          <meshStandardMaterial map={walnut.map} roughness={0.44} />
        </mesh>

        {/* Sculpted Fluted Walnut Framing Columns flanking the Kinetic Shadow-Box */}
        {[-1.38, 1.38].map((wx, wi) => (
          <mesh key={`w-pil-${wi}`} position={[wx, 1.82, 0.04]} castShadow receiveShadow>
            <boxGeometry args={[0.26, 3.16, 0.065]} />
            <meshStandardMaterial map={flutedWalnut.map} normalMap={flutedWalnut.normalMap} roughness={0.46} />
          </mesh>
        ))}

        {/* Recessed Kinetic Mechanism Shadow-Box Niche (NO flat picture: 9 oscillating 3D brass pendulums) */}
        <group position={[0, 1.82, 0.04]}>
          {/* Matte Obsidian Niche Recess & Brushed-Brass Bezel Perimeter */}
          <mesh position={[0, 0, -0.015]} receiveShadow>
            <boxGeometry args={[2.46, 2.08, 0.025]} />
            <meshStandardMaterial color="#181614" roughness={0.62} />
          </mesh>
          <mesh position={[0, 1.055, 0.015]}>
            <boxGeometry args={[2.52, 0.036, 0.055]} />
            <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, -1.055, 0.015]}>
            <boxGeometry args={[2.52, 0.036, 0.055]} />
            <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[-1.24, 0, 0.015]}>
            <boxGeometry args={[0.036, 2.12, 0.055]} />
            <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[1.24, 0, 0.015]}>
            <boxGeometry args={[0.036, 2.12, 0.055]} />
            <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
          </mesh>
          {/* Concealed Interior Cove Strip */}
          <mesh position={[0, 1.02, 0.01]}>
            <boxGeometry args={[2.4, 0.016, 0.02]} />
            <meshStandardMaterial color="#FFF6E0" emissive="#FFD58E" emissiveIntensity={1.6} />
          </mesh>

          {/* 9 Kinetic Precision-Balanced Brass & Walnut Escapement Bars */}
          {Array.from({ length: 9 }, (_, i) => {
            const xPos = -0.96 + i * 0.24;
            const yStagger = (i % 2 === 0 ? 1 : -1) * 0.16;
            const armLen = 0.72 + (i % 3) * 0.1;
            return (
              <group key={`k-lane-${i}`} position={[xPos, yStagger, 0.045]}>
                {/* Precision Bearing Mount Hub */}
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.036, 0.036, 0.05, 16]} />
                  <meshStandardMaterial
                    color={wallHovered ? "#E2B96E" : "#C89D54"}
                    metalness={0.9}
                    roughness={0.18}
                  />
                </mesh>
                <mesh position={[0, 0, 0.03]}>
                  <sphereGeometry args={[0.014, 10, 10]} />
                  <meshStandardMaterial color="#FFF4D8" emissive="#FFB85C" emissiveIntensity={1.4} />
                </mesh>

                {/* Rotating/Oscillating Counterweighted Brass & Walnut Balance Bar */}
                <group
                  ref={(el) => {
                    balanceArmRefs.current[i] = el;
                  }}
                  position={[0, 0, 0.028]}
                >
                  <mesh>
                    <boxGeometry args={[0.026, armLen, 0.016]} />
                    <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
                  </mesh>
                  {/* Top Oiled-Walnut Flywheel Counterweight */}
                  <mesh position={[0, armLen * 0.44, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.062, 0.062, 0.026, 16]} />
                    <meshStandardMaterial map={walnut.map} roughness={0.4} />
                  </mesh>
                  <mesh position={[0, armLen * 0.44, 0.025]} rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[0.058, 0.008, 10, 20]} />
                    <meshStandardMaterial color="#D4AC63" metalness={0.9} roughness={0.18} />
                  </mesh>
                  {/* Lower Dark Bronze Harmonic Disk */}
                  <mesh position={[0, -armLen * 0.44, 0.008]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.044, 0.044, 0.022, 16]} />
                    <meshStandardMaterial color="#272421" metalness={0.82} roughness={0.25} />
                  </mesh>
                </group>
              </group>
            );
          })}
        </group>
      </group>

      {/* ==================== 2. PARAMETRIC OVERHEAD KINETIC WAVE CANOPY (y = 2.94..3.48) ==================== */}
      {/* Longitudinal matte-steel suspension tracks anchored neatly below ceiling */}
      {[-16.8, -16.1].map((tz, i) => (
        <mesh key={`wave-track-${i}`} position={[-4.8, 3.52, tz]}>
          <boxGeometry args={[15.5, 0.035, 0.035]} />
          <meshStandardMaterial color="#272421" metalness={0.7} roughness={0.35} />
        </mesh>
      ))}
      <group
        onClick={(e) => {
          if (!canInteract()) return;
          e.stopPropagation();
          ripplePendingRef.current = true;
          archAudio.playHarmonicChord(1);
        }}
        onPointerOver={(e) => {
          if (!canInteract()) return;
          e.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
        }}
      >
        {waveBlades.map((blade, idx) => (
          <group
            key={`wblade-${idx}`}
            ref={(el) => {
              bladeRefs.current[idx] = el;
            }}
            position={[blade.x, 3.28, -16.45]}
          >
            {/* Fine twin suspension hanger cables */}
            {[-0.36, 0.36].map((hz, hi) => (
              <mesh key={hi} position={[0, 0.16, hz]}>
                <cylinderGeometry args={[0.005, 0.005, 0.28, 6]} />
                <meshStandardMaterial color="#3A3530" metalness={0.8} roughness={0.3} />
              </mesh>
            ))}
            {/* Sculpted Oiled-Walnut Acoustic Wing Blade */}
            <mesh>
              <boxGeometry args={[0.052, 0.18, 1.38]} />
              <meshStandardMaterial map={walnut.map} roughness={0.42} />
            </mesh>
            {/* Brushed-Brass Lower Edge Keel & Warm LED Tip Nodes */}
            <mesh position={[0, -0.095, 0]}>
              <boxGeometry args={[0.058, 0.016, 1.38]} />
              <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
            </mesh>
            <mesh position={[0, -0.106, 0]}>
              <boxGeometry args={[0.02, 0.008, 1.3]} />
              <meshStandardMaterial color="#FFF6E0" emissive="#FFD58E" emissiveIntensity={1.1} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ==================== 3. HERO SCULPTURE I: HARMONIC TELEMETRY GYROSCOPIC ORRERY ==================== */}
      {/* Positioned cleanly along North corridor sightline [-2.25, 0, -17.38] clear of bottom-right HUD card */}
      <group
        position={[-2.25, 0, -17.38]}
        onPointerOver={(e) => {
          if (!canInteract()) return;
          e.stopPropagation();
          setGyroHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setGyroHovered(false);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          if (!canInteract()) return;
          e.stopPropagation();
          const nextMode = ((gyroMode + 1) % 3) as 0 | 1 | 2;
          setGyroMode(nextMode);
          archAudio.playHarmonicChord(nextMode);
        }}
      >
        {/* Nero Marquina Base Floor Disc & Warm Perimeter Floor Halo */}
        <mesh position={[0, 0.03, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.56, 0.58, 0.06, 36]} />
          <meshStandardMaterial map={neroMarble.map} roughness={0.28} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.063, 0]}>
          <cylinderGeometry args={[0.47, 0.47, 0.012, 36]} />
          <meshStandardMaterial color="#FFF6E0" emissive="#FFD58E" emissiveIntensity={1.2} />
        </mesh>

        {/* Cylindrical Fluted Travertine Plinth Column */}
        <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.41, 0.44, 0.82, 32]} />
          <meshStandardMaterial map={travertine.map} normalMap={travertine.normalMap} roughness={0.58} />
        </mesh>

        {/* Machined Brushed-Brass Plinth Crown & Magnetic Levitation Emitter Dish */}
        <mesh position={[0, 0.91, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.45, 0.42, 0.05, 36]} />
          <meshStandardMaterial
            color={gyroHovered ? "#E2B96E" : "#C89D54"}
            metalness={0.88}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, 0.945, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.16, 0.28, 32]} />
          <meshStandardMaterial
            color="#FFF7E2"
            emissive="#FFB85C"
            emissiveIntensity={gyroMode === 0 ? 1.1 : 2.1}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Sculptural C-Arc Structural Brass Cradle Arm supporting Orrery Axis */}
        <mesh position={[-0.56, 1.48, 0]} rotation={[0, 0, -Math.PI * 0.5]} castShadow>
          <torusGeometry args={[0.58, 0.022, 16, 48, Math.PI]} />
          <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
        </mesh>

        {/* Multi-Axis Kinetic Gyroscope Assembly centered at y = 1.66 */}
        <group position={[0, 1.66, 0]}>
          {/* Outer Brushed-Brass Azimuth Ring */}
          <mesh ref={outerRingRef} castShadow>
            <torusGeometry args={[0.49, 0.022, 18, 64]} />
            <meshStandardMaterial
              color={gyroHovered ? "#F2CB81" : "#D4AC63"}
              metalness={0.9}
              roughness={0.18}
            />
          </mesh>

          {/* Mid Dark Anodized Bronze Precession Ring */}
          <mesh ref={midRingRef} castShadow>
            <torusGeometry args={[0.38, 0.018, 16, 56]} />
            <meshStandardMaterial color="#272421" metalness={0.82} roughness={0.24} />
          </mesh>

          {/* Inner Machined Brass Core Gimbal */}
          <mesh ref={innerRingRef} castShadow>
            <torusGeometry args={[0.27, 0.015, 16, 48]} />
            <meshStandardMaterial color="#C89D54" metalness={0.92} roughness={0.16} />
          </mesh>

          {/* Faceted Geodesic Wireframe Titanium Cage */}
          <mesh ref={haloRef}>
            <icosahedronGeometry args={[0.21, 0]} />
            <meshStandardMaterial
              color="#E5C17A"
              wireframe
              metalness={0.85}
              roughness={0.22}
            />
          </mesh>

          {/* Levitating Illuminated Neural Amber Core */}
          <mesh ref={coreMeshRef} castShadow>
            <octahedronGeometry args={[0.135, 0]} />
            <meshStandardMaterial
              color="#FFF0D4"
              emissive={gyroMode === 2 ? "#FF9F43" : "#FFB85C"}
              emissiveIntensity={0.85}
              metalness={0.35}
              roughness={0.12}
            />
          </mesh>

          {/* 11 Orbiting Live-Edge Service Micro-Nodes */}
          <group ref={satellitesGroupRef}>
            {SATELLITE_ANGLES.map((sat, idx) => (
              <group key={`sat-${idx}`} rotation={[sat.tiltX, sat.phase, sat.tiltZ]}>
                <mesh position={[sat.radius, 0, 0]}>
                  <sphereGeometry args={[0.022, 12, 12]} />
                  <meshStandardMaterial
                    color="#FFE8BA"
                    emissive="#FFC266"
                    emissiveIntensity={gyroMode === 0 ? 1.1 : 2.0}
                    metalness={0.75}
                    roughness={0.2}
                  />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </group>

      {/* ==================== 4. HERO SCULPTURE II: ARTICULATED ROBOTIC PROBE & PRISM BENCH ==================== */}
      {/* Tucked cleanly against Stair Rear Fluted Wall [0.05, 0, -13.28] (2.2m South of doorway sight-aisle) */}
      <group
        position={[0.05, 0, -13.28]}
        onPointerOver={(e) => {
          if (!canInteract()) return;
          e.stopPropagation();
          setProbeHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setProbeHovered(false);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          if (!canInteract()) return;
          e.stopPropagation();
          probeBoostTimer.current = 3.2;
          archAudio.playHarmonicChord(2);
        }}
      >
        {/* Honed Travertine Sculpted Light Trough & River Stone Bed */}
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.28, 0.68]} />
          <meshStandardMaterial map={travertine.map} roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.29, 0]}>
          <boxGeometry args={[3.16, 0.04, 0.48]} />
          <meshStandardMaterial color="#1F1D1B" roughness={0.95} />
        </mesh>
        {/* Recessed Warm Cove Strip under Travertine Bench */}
        <mesh position={[0, 0.02, -0.345]}>
          <boxGeometry args={[3.32, 0.018, 0.02]} />
          <meshStandardMaterial color="#FFF6E0" emissive="#FFD58E" emissiveIntensity={1.4} />
        </mesh>
        {/* Natural River Stones */}
        {pebbles.map((p, idx) => (
          <mesh key={`peb-${idx}`} position={[p.x, 0.31, p.z]} scale={[1, 0.48, 1]}>
            <sphereGeometry args={[p.sx, 10, 8]} />
            <meshStandardMaterial color={p.tone} roughness={0.78} />
          </mesh>
        ))}

        {/* Architectural Steel & Brass Robotic Bench Pedestal (Right side of stone trough) */}
        <group position={[0.72, 0.28, 0]}>
          <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.88, 0.6, 0.56]} />
            <meshStandardMaterial map={flutedWalnut.map} normalMap={flutedWalnut.normalMap} roughness={0.46} />
          </mesh>
          <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.96, 0.04, 0.62]} />
            <meshStandardMaterial map={neroMarble.map} roughness={0.22} />
          </mesh>

          {/* Kinematic 3-Axis Brushed-Brass Robotic Sensor Arm */}
          <group ref={armBaseRef} position={[0.18, 0.65, 0]}>
            <mesh position={[0, 0.04, 0]} castShadow>
              <cylinderGeometry args={[0.09, 0.11, 0.08, 24]} />
              <meshStandardMaterial color="#272421" metalness={0.78} roughness={0.28} />
            </mesh>
            <group ref={armShoulderRef} position={[0, 0.08, 0]}>
              <mesh position={[0, 0.24, 0]} castShadow>
                <cylinderGeometry args={[0.026, 0.032, 0.48, 16]} />
                <meshStandardMaterial
                  color={probeHovered ? "#E8C375" : "#C89D54"}
                  metalness={0.88}
                  roughness={0.22}
                />
              </mesh>
              <mesh position={[0, 0.48, 0]} castShadow>
                <sphereGeometry args={[0.042, 16, 16]} />
                <meshStandardMaterial color="#272421" metalness={0.82} roughness={0.25} />
              </mesh>
              <group ref={armForearmRef} position={[0, 0.48, 0]}>
                <mesh position={[-0.18, 0.06, 0]} rotation={[0, 0, Math.PI * 0.42]} castShadow>
                  <cylinderGeometry args={[0.02, 0.024, 0.38, 14]} />
                  <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
                </mesh>
                {/* Optical Laser Sensor Head */}
                <mesh position={[-0.36, 0.14, 0]} rotation={[0, 0, Math.PI * 0.72]}>
                  <coneGeometry args={[0.042, 0.095, 16]} />
                  <meshStandardMaterial color="#272421" metalness={0.84} roughness={0.24} />
                </mesh>
                <mesh position={[-0.39, 0.1, 0]}>
                  <sphereGeometry args={[0.018, 12, 12]} />
                  <meshStandardMaterial
                    ref={sensorMatRef}
                    color="#FFF4D8"
                    emissive="#FFB85C"
                    emissiveIntensity={1.4}
                  />
                </mesh>
              </group>
            </group>
          </group>

          {/* Levitating Crystal Optical Prism & Silicon PCB Platform */}
          <group position={[-0.22, 0.65, 0]}>
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.14, 0.16, 0.04, 24]} />
              <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.24} />
            </mesh>
            <mesh ref={prismRef} position={[0, 0.16, 0]}>
              <octahedronGeometry args={[0.1, 0]} />
              <meshStandardMaterial
                ref={prismMatRef}
                color="#FBE8C8"
                emissive="#F5B864"
                emissiveIntensity={0.55}
                roughness={0.1}
                metalness={0.24}
                transparent
                opacity={0.86}
              />
            </mesh>
          </group>
        </group>

        {/* Left Stone Sculptural Pillar & Warm Bonsai/Olive Foliage Contrast */}
        <group position={[-1.08, 0.28, 0]}>
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.24, 0.2, 0.44, 24]} />
            <meshStandardMaterial map={travertine.map} roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.44, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.02, 20]} />
            <meshStandardMaterial color="#2E2924" roughness={0.95} />
          </mesh>
          <mesh position={[0, 0.68, 0]} castShadow>
            <cylinderGeometry args={[0.028, 0.042, 0.5, 10]} />
            <meshStandardMaterial color="#594333" roughness={0.88} />
          </mesh>
          {[
            [0.12, 0.94, 0.08, 0.2],
            [-0.1, 1.02, -0.06, 0.22],
            [0.02, 1.12, 0.02, 0.24],
          ].map(([cx, cy, cz, cr], ci) => (
            <mesh key={`bonsai-${ci}`} position={[cx, cy, cz]} castShadow>
              <icosahedronGeometry args={[cr, 1]} />
              <meshStandardMaterial color="#556B4E" roughness={0.84} />
            </mesh>
          ))}
        </group>
      </group>

      {/* ==================== 5. FAR WEST CORRIDOR FOCAL LIGHT SPIRE ([-13.55, 0, -17.3]) ==================== */}
      {/* Anchors far West end so no dead white corner appears down the corridor vista */}
      <group position={[-13.55, 0, -17.3]}>
        <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.52, 0.56, 0.16, 28]} />
          <meshStandardMaterial map={travertine.map} roughness={0.62} />
        </mesh>
        <mesh position={[0, 1.18, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.22, 0.28, 2.04, 16]} />
          <meshStandardMaterial map={flutedWalnut.map} normalMap={flutedWalnut.normalMap} roughness={0.44} />
        </mesh>
        <mesh ref={spireCrownRef} position={[0, 2.48, 0]} castShadow>
          <torusGeometry args={[0.22, 0.024, 16, 48]} />
          <meshStandardMaterial
            color="#D4AC63"
            emissive="#FFD58E"
            emissiveIntensity={0.65}
            metalness={0.88}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, 2.48, 0]}>
          <octahedronGeometry args={[0.09, 0]} />
          <meshStandardMaterial color="#FFF6E0" emissive="#FFC470" emissiveIntensity={1.15} />
        </mesh>
      </group>
    </group>
  );
}
