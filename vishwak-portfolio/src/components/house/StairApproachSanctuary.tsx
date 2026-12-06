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

interface StairApproachSanctuaryProps {
  scrollProgressRef?: React.MutableRefObject<number>;
}

export function StairApproachSanctuary({
  scrollProgressRef,
}: StairApproachSanctuaryProps) {
  const [daisMode, setDaisMode] = useState<0 | 1 | 2>(0);
  const [daisHovered, setDaisHovered] = useState(false);

  const monolithRef = useRef<THREE.Group>(null);
  const outerHaloRef = useRef<THREE.Mesh>(null);
  const innerHaloRef = useRef<THREE.Mesh>(null);
  const smoothSpeed = useRef(1);

  const walnut = useMemo(() => getWalnutTextures(1, 1), []);
  const flutedWalnut = useMemo(() => getFlutedWalnutTextures(3, 1), []);
  const travertine = useMemo(() => getTravertineTextures(2, 1), []);
  const neroMarble = useMemo(() => getMarbleTextures(true), []);
  const obsidianPlaster = useMemo(
    () => getVenetianPlasterTextures("#242A31", "#181D23", "sanctuary-obsidian", 3, 1),
    []
  );
  const umberPlaster = useMemo(
    () => getVenetianPlasterTextures("#5A4238", "#46332A", "sanctuary-umber", 3, 1),
    []
  );

  // Vertical walnut louver fins across Conservatory East Wall & Stair-Foot Sanctuary Wall
  const conservatoryEastFins = useMemo(
    () => Array.from({ length: 14 }, (_, i) => -3.5 + i * 0.48),
    []
  );
  const sanctuaryEastFins = useMemo(
    () => Array.from({ length: 10 }, (_, i) => -6.05 + i * 0.37),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const targetSpd = daisMode === 0 ? 1.0 : daisMode === 1 ? 2.4 : 4.0;
    smoothSpeed.current = THREE.MathUtils.lerp(smoothSpeed.current, targetSpd, dt * 4);
    const spd = smoothSpeed.current;

    if (monolithRef.current) {
      monolithRef.current.rotation.y += dt * 0.38 * spd;
      monolithRef.current.position.y = 1.48 + Math.sin(t * 1.6) * 0.035;
    }
    if (outerHaloRef.current) {
      outerHaloRef.current.rotation.z += dt * 0.45 * spd;
      outerHaloRef.current.rotation.x = Math.sin(t * 0.55) * 0.25;
    }
    if (innerHaloRef.current) {
      innerHaloRef.current.rotation.y -= dt * 0.72 * spd;
    }
  });

  const canInteract = () => !scrollProgressRef || scrollProgressRef.current >= 0.072;

  return (
    <group>
      {/* Dedicated Warm Gallery Lighting in Conservatory Crossing & Stair-Foot Lobby */}
      <pointLight position={[1.4, 3.0, -4.9]} intensity={4.8} distance={13} decay={2} color="#FFF4E0" />

      {/* ==================== 1. CONSERVATORY BRIDGE WALLS IN 44% CAMERA VIEW ==================== */}
      {/* Right-of-Doorway Conservatory Wall (x = -3.63, z = -3.95..+3.15 facing West -X) */}
      <group position={[-3.63, 0, -0.4]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 1.72, 0]} receiveShadow>
          <boxGeometry args={[7.1, 3.36, 0.02]} />
          <meshStandardMaterial
            map={umberPlaster.map}
            normalMap={umberPlaster.normalMap}
            roughness={0.78}
          />
        </mesh>
        <mesh position={[0, 0.08, 0.04]} receiveShadow>
          <boxGeometry args={[7.1, 0.16, 0.08]} />
          <meshStandardMaterial map={travertine.map} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.96, 0.025]} castShadow>
          <boxGeometry args={[7.1, 0.045, 0.04]} />
          <meshStandardMaterial map={walnut.map} roughness={0.44} />
        </mesh>
      </group>
      {conservatoryEastFins.map((fz, i) => (
        <mesh key={`c-fin-${i}`} position={[-3.66, 2.15, fz]}>
          <boxGeometry args={[0.045, 2.3, 0.042]} />
          <meshStandardMaterial map={walnut.map} roughness={0.44} />
        </mesh>
      ))}

      {/* Conservatory North Header & Doorway Flanking Wall Strip (z = -5.88, x = -7.35..-3.65, facing South +Z) */}
      <group position={[-5.5, 0, -5.88]}>
        <mesh position={[0, 1.72, 0]} receiveShadow>
          <boxGeometry args={[3.72, 3.36, 0.018]} />
          <meshStandardMaterial map={obsidianPlaster.map} normalMap={obsidianPlaster.normalMap} roughness={0.76} />
        </mesh>
        <mesh position={[0, 0.96, 0.02]} castShadow>
          <boxGeometry args={[3.72, 0.045, 0.032]} />
          <meshStandardMaterial map={walnut.map} roughness={0.44} />
        </mesh>
        <mesh position={[0, 0.08, 0.035]}>
          <boxGeometry args={[3.72, 0.16, 0.07]} />
          <meshStandardMaterial map={travertine.map} roughness={0.6} />
        </mesh>
      </group>

      {/* Suspended Coffered Walnut & Brass Bridge Light Canopies overhead in Conservatory Passage */}
      {[-7.2, -5.6, -4.4].map((cx, ci) => (
        <group key={`c-beam-${ci}`} position={[cx, 3.34, -4.95]}>
          <mesh castShadow>
            <boxGeometry args={[0.14, 0.16, 2.6]} />
            <meshStandardMaterial map={walnut.map} roughness={0.44} />
          </mesh>
          <mesh position={[0, -0.09, 0]}>
            <boxGeometry args={[0.035, 0.015, 2.4]} />
            <meshStandardMaterial color="#FFF6E0" emissive="#FFD58E" emissiveIntensity={1.25} />
          </mesh>
        </group>
      ))}

      {/* Low Architectural Travertine Side Console & Olive Planter at Conservatory Crossing (clear South of transit line) */}
      <group position={[-5.5, 0, -2.55]}>
        <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.72, 0.56]} />
          <meshStandardMaterial map={travertine.map} normalMap={travertine.normalMap} roughness={0.62} />
        </mesh>
        <mesh position={[0, 0.74, 0]} castShadow>
          <boxGeometry args={[1.72, 0.04, 0.62]} />
          <meshStandardMaterial map={neroMarble.map} roughness={0.25} />
        </mesh>
        <mesh position={[0.42, 0.88, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.12, 0.24, 20]} />
          <meshStandardMaterial color="#272421" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[-0.36, 0.94, 0]} castShadow>
          <icosahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
        </mesh>
      </group>

      {/* ==================== 2. STAIR-FOOT CROSSING ROTUNDA & DEAD-AHEAD SANCTUARY (x = +3.38) ==================== */}
      {/* Transform North-facing Foyer Wall behind Stair Sidelights (z = -4.13, x = -1.95..+1.95) */}
      <group position={[0, 0, -4.13]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, 1.72, 0]} receiveShadow>
          <boxGeometry args={[3.9, 3.36, 0.02]} />
          <meshStandardMaterial map={flutedWalnut.map} normalMap={flutedWalnut.normalMap} roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.08, 0.03]}>
          <boxGeometry args={[3.9, 0.16, 0.06]} />
          <meshStandardMaterial map={travertine.map} roughness={0.58} />
        </mesh>
        <mesh position={[0, 3.34, 0.03]}>
          <boxGeometry args={[3.9, 0.08, 0.06]} />
          <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.24} />
        </mesh>
      </group>

      {/* East Rotunda Backdrop Wall straight ahead through 44% Doorway (x = 3.375, z = -6.4..-2.35, facing West -X) */}
      <group position={[3.375, 0, -4.375]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 1.72, 0]} receiveShadow>
          <boxGeometry args={[4.05, 3.36, 0.02]} />
          <meshStandardMaterial
            map={obsidianPlaster.map}
            normalMap={obsidianPlaster.normalMap}
            roughnessMap={obsidianPlaster.roughnessMap}
            roughness={0.76}
          />
        </mesh>
        <mesh position={[0, 0.1, 0.05]} castShadow>
          <boxGeometry args={[4.05, 0.2, 0.1]} />
          <meshStandardMaterial map={travertine.map} roughness={0.58} />
        </mesh>
        <mesh position={[0, 3.32, 0.04]} castShadow>
          <boxGeometry args={[4.05, 0.1, 0.08]} />
          <meshStandardMaterial map={walnut.map} roughness={0.44} />
        </mesh>
        {/* Warm Illuminated Center Niche Frame */}
        <mesh position={[0, 1.76, 0.025]}>
          <boxGeometry args={[1.9, 2.52, 0.024]} />
          <meshStandardMaterial color="#181614" roughness={0.62} />
        </mesh>
        <mesh position={[0, 2.98, 0.04]}>
          <boxGeometry args={[1.82, 0.018, 0.02]} />
          <meshStandardMaterial color="#FFF6E0" emissive="#FFD58E" emissiveIntensity={1.6} />
        </mesh>
      </group>
      {sanctuaryEastFins.map((sz, i) => (
        <mesh key={`s-efin-${i}`} position={[3.34, 1.74, sz]}>
          <boxGeometry args={[0.048, 3.05, 0.048]} />
          <meshStandardMaterial map={walnut.map} roughness={0.44} />
        </mesh>
      ))}

      {/* Sculptural Travertine & Brushed-Brass Rotunda Dais directly aligned with 44% Doorway Axis ([2.25, 0, -4.65]) */}
      <group
        position={[2.25, 0, -4.65]}
        onPointerOver={(e) => {
          if (!canInteract()) return;
          e.stopPropagation();
          setDaisHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setDaisHovered(false);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          if (!canInteract()) return;
          e.stopPropagation();
          const next = ((daisMode + 1) % 3) as 0 | 1 | 2;
          setDaisMode(next);
          archAudio.playHarmonicChord(next);
        }}
      >
        <mesh position={[0, 0.04, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.62, 0.66, 0.08, 36]} />
          <meshStandardMaterial map={neroMarble.map} roughness={0.26} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.084, 0]}>
          <cylinderGeometry args={[0.52, 0.52, 0.012, 36]} />
          <meshStandardMaterial color="#FFF6E0" emissive="#FFD58E" emissiveIntensity={1.3} />
        </mesh>
        <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.4, 0.44, 0.82, 32]} />
          <meshStandardMaterial map={travertine.map} normalMap={travertine.normalMap} roughness={0.58} />
        </mesh>
        <mesh position={[0, 0.93, 0]} castShadow>
          <cylinderGeometry args={[0.45, 0.42, 0.05, 36]} />
          <meshStandardMaterial
            color={daisHovered ? "#F2CB81" : "#C89D54"}
            metalness={0.88}
            roughness={0.2}
          />
        </mesh>

        {/* Kinetic Sculptural Brass & Obsidian Totem awaiting Custom Portrait Likeness upon Photo Upload */}
        <group ref={monolithRef} position={[0, 1.48, 0]}>
          <mesh castShadow>
            <dodecahedronGeometry args={[0.18, 0]} />
            <meshStandardMaterial color="#272421" metalness={0.82} roughness={0.22} />
          </mesh>
          <mesh ref={outerHaloRef} castShadow>
            <torusGeometry args={[0.38, 0.018, 16, 48]} />
            <meshStandardMaterial color="#D4AC63" metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh ref={innerHaloRef} castShadow>
            <torusGeometry args={[0.27, 0.014, 14, 42]} />
            <meshStandardMaterial
              color="#FFF4D8"
              emissive="#FFB85C"
              emissiveIntensity={daisMode === 0 ? 0.65 : 1.5}
              metalness={0.75}
              roughness={0.2}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
