"use client";

import React, { useMemo } from "react";
import {
  createArchPlaqueTexture,
  getFlutedWalnutTextures,
  getTravertineTextures,
  getVenetianPlasterTextures,
  getWalnutTextures,
} from "@/lib/textures";
import {
  AnimatedReflectingWater,
  AnimatedRightLPoolWater,
  ExteriorSkyAtmosphere,
} from "./ExteriorSkyAtmosphere";
import {
  AgaveAccent,
  CourtyardGardenBenchSet,
  MediterraneanCypress,
  PoolsidePergolaLounge,
  UpperRoofTerraceLounge,
} from "./ExteriorFurniture";

function ExteriorSconce({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh>
        <boxGeometry args={[0.14, 0.36, 0.08]} />
        <meshStandardMaterial color="#B88D4E" metalness={0.84} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.19, 0]}>
        <boxGeometry args={[0.12, 0.02, 0.07]} />
        <meshStandardMaterial color="#FFF6E0" emissive="#FFCE86" emissiveIntensity={1.9} />
      </mesh>
      <mesh position={[0, -0.19, 0]}>
        <boxGeometry args={[0.12, 0.02, 0.07]} />
        <meshStandardMaterial color="#FFF6E0" emissive="#FFCE86" emissiveIntensity={1.9} />
      </mesh>
    </group>
  );
}

function ExteriorDownlight({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.04, 0.072, 16]} />
        <meshStandardMaterial color="#25221E" metalness={0.82} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.004, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.04, 14]} />
        <meshStandardMaterial color="#FFF9EB" emissive="#FFDB9C" emissiveIntensity={1.85} />
      </mesh>
    </group>
  );
}

// Suspended bronze & opal-glass entrance lanterns (clear of front door swing)
function ArrivalCanopyLantern({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, -0.22, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.44, 8]} />
        <meshStandardMaterial color="#1F1C18" metalness={0.78} roughness={0.34} />
      </mesh>
      <mesh position={[0, -0.46, 0]}>
        <cylinderGeometry args={[0.095, 0.115, 0.06, 16]} />
        <meshStandardMaterial color="#B88D4E" metalness={0.85} roughness={0.26} />
      </mesh>
      <mesh position={[0, -0.62, 0]}>
        <cylinderGeometry args={[0.085, 0.085, 0.26, 16]} />
        <meshStandardMaterial color="#FFF8EC" emissive="#FFD592" emissiveIntensity={1.55} />
      </mesh>
      <mesh position={[0, -0.76, 0]}>
        <cylinderGeometry args={[0.09, 0.075, 0.03, 16]} />
        <meshStandardMaterial color="#B88D4E" metalness={0.85} roughness={0.26} />
      </mesh>
    </group>
  );
}

function CourtyardPlanter({
  position,
  width = 2.0,
  depth = 1.15,
  withCypress = false,
}: {
  position: [number, number, number];
  width?: number;
  depth?: number;
  withCypress?: boolean;
}) {
  const stoneTex = useMemo(() => getTravertineTextures(2, 1), []);

  return (
    <group position={position}>
      {/* Pietra coping plinth */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.4, depth]} />
        <meshStandardMaterial
          map={stoneTex.map}
          normalMap={stoneTex.normalMap}
          color="#E5D9C7"
          roughness={0.78}
        />
      </mesh>
      {/* Charcoal architectural reveal band */}
      <mesh position={[0, 0.39, 0]}>
        <boxGeometry args={[width + 0.04, 0.035, depth + 0.04]} />
        <meshStandardMaterial color="#2D2A26" metalness={0.45} roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.398, 0]}>
        <boxGeometry args={[width - 0.14, 0.045, depth - 0.14]} />
        <meshStandardMaterial color="#3E3226" roughness={0.96} />
      </mesh>
      {[
        [-width * 0.26, 0.48, 0.08] as [number, number, number],
        [0, 0.51, -0.04] as [number, number, number],
        [width * 0.26, 0.47, 0.05] as [number, number, number],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos} scale={[1.15, 0.72, 1.0]}>
          <dodecahedronGeometry args={[0.25 + (idx % 2) * 0.04, 0]} />
          <meshStandardMaterial color={idx % 2 === 0 ? "#4D6344" : "#617752"} roughness={0.88} />
        </mesh>
      ))}
      <AgaveAccent position={[-width * 0.32, 0.41, -0.18]} scale={0.75} />
      {withCypress && <MediterraneanCypress position={[width * 0.32, 0.41, -0.1]} scale={0.82} />}
    </group>
  );
}

// Sculpted Mediterranean Olive Tree — foliage skips shadow casting for GPU performance
function CourtyardOliveTree({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      {/* Planter ring collar in dark Pietra stone */}
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <cylinderGeometry args={[0.72, 0.78, 0.24, 16]} />
        <meshStandardMaterial color="#35322E" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.23, 0]}>
        <cylinderGeometry args={[0.64, 0.64, 0.03, 16]} />
        <meshStandardMaterial color="#44382C" roughness={0.96} />
      </mesh>

      {/* Multi-trunk olive wood */}
      <mesh position={[-0.08, 1.15, 0.04]} rotation={[0.06, 0, 0.14]} castShadow>
        <cylinderGeometry args={[0.075, 0.14, 1.95, 10]} />
        <meshStandardMaterial color="#584637" roughness={0.93} />
      </mesh>
      <mesh position={[0.1, 1.25, -0.05]} rotation={[-0.08, 0, -0.16]} castShadow>
        <cylinderGeometry args={[0.065, 0.12, 2.05, 10]} />
        <meshStandardMaterial color="#524133" roughness={0.93} />
      </mesh>

      {/* Sun-dappled olive foliage clusters */}
      {[
        { p: [-0.45, 2.38, 0.22] as [number, number, number], r: 0.72, c: "#6A7D5B" },
        { p: [0.46, 2.5, -0.24] as [number, number, number], r: 0.75, c: "#5D7050" },
        { p: [0.05, 2.75, 0.12] as [number, number, number], r: 0.85, c: "#788B68" },
        { p: [-0.2, 2.55, -0.35] as [number, number, number], r: 0.62, c: "#5F7252" },
        { p: [0.3, 2.28, 0.36] as [number, number, number], r: 0.56, c: "#829572" },
        { p: [0.0, 2.22, -0.08] as [number, number, number], r: 0.68, c: "#6E815E" },
      ].map((cl, idx) => (
        <mesh key={idx} position={cl.p} scale={[1.28, 0.72, 1.15]}>
          <dodecahedronGeometry args={[cl.r, 1]} />
          <meshStandardMaterial color={cl.c} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function BridgeBollard({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.34, 0]} castShadow>
        <boxGeometry args={[0.14, 0.68, 0.14]} />
        <meshStandardMaterial color="#24211E" metalness={0.55} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.695, 0]}>
        <boxGeometry args={[0.15, 0.025, 0.15]} />
        <meshStandardMaterial color="#B88D4E" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.54, 0]}>
        <boxGeometry args={[0.15, 0.05, 0.15]} />
        <meshStandardMaterial color="#FFF3DC" emissive="#FFBA62" emissiveIntensity={1.65} />
      </mesh>
    </group>
  );
}

export function VillaExterior() {
  const travertine = useMemo(() => getTravertineTextures(3, 3), []);
  const teak = useMemo(() => getWalnutTextures(2, 2), []);
  const flutedTeak = useMemo(() => getFlutedWalnutTextures(3, 2), []);
  const boneLimewash = useMemo(
    () => getVenetianPlasterTextures("#EFE8DD", "#DDD3C4", "ext-bone", 3, 2),
    []
  );
  const terracottaLime = useMemo(
    () => getVenetianPlasterTextures("#BF6E4B", "#9A5236", "ext-terracotta", 2, 2),
    []
  );
  const stoneWarmLime = useMemo(
    () => getVenetianPlasterTextures("#D8CFC0", "#C4B9A7", "ext-stone-warm", 3, 2),
    []
  );

  const plaqueTitle = useMemo(
    () =>
      createArchPlaqueTexture({
        eyebrow: "01  RESIDENCE",
        title: "VISHWAK NAIDU",
        subtitle: "CLOUD & SYSTEMS ARCHITECT",
        dark: true,
        width: 960,
        height: 460,
      }),
    []
  );
  const plaqueSub = useMemo(
    () =>
      createArchPlaqueTexture({
        eyebrow: "COURTYARD",
        title: "NAIDU VILLA",
        subtitle: "AWS · KUBERNETES · DEVOPS",
        dark: true,
        width: 960,
        height: 460,
      }),
    []
  );

  return (
    <group>
      {/* Dynamic Atmospheric Sky, Sun, Clouds & Birds */}
      <ExteriorSkyAtmosphere />

      {/* ==================== ESTATE GROUNDS & PIETRA FORECOURT ==================== */}
      {/* Exterior gravel-limestone ground apron */}
      <mesh position={[0, -0.22, -1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[175, 175]} />
        <meshStandardMaterial color="#C8BFAE" roughness={0.94} />
      </mesh>

      {/* Architectural Pietra-Slate & Honed Travertine Arrival Forecourt */}
      <mesh position={[0, -0.17, 17.8]} receiveShadow>
        <boxGeometry args={[31.8, 0.1, 6.2]} />
        <meshStandardMaterial color="#43403C" roughness={0.86} />
      </mesh>
      {/* Forecourt stepped travertine walkway pad */}
      <mesh position={[0, -0.115, 16.45]} receiveShadow>
        <boxGeometry args={[7.4, 0.03, 3.2]} />
        <meshStandardMaterial
          map={travertine.map}
          normalMap={travertine.normalMap}
          color="#EAE0D1"
          roughness={0.76}
        />
      </mesh>
      {/* Brushed champagne-bronze threshold trim strip across the arrival pad */}
      <mesh position={[0, -0.095, 14.9]}>
        <boxGeometry args={[7.45, 0.015, 0.06]} />
        <meshStandardMaterial color="#B88D4E" metalness={0.85} roughness={0.28} />
      </mesh>

      {/* Soft Architectural Courtyard Lawns Flanking the Reflection Court */}
      <mesh position={[-8.8, -0.21, 14.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[11.4, 5.4]} />
        <meshStandardMaterial color="#596A4D" roughness={0.94} />
      </mesh>
      <mesh position={[9.8, -0.21, 14.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10.2, 6.6]} />
        <meshStandardMaterial color="#596A4D" roughness={0.94} />
      </mesh>

      {/* West Garden Lawn & Terraced Cypress View outside Room 04 Skills & Room 07 Study Windows */}
      <mesh position={[-17.4, -0.21, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.8, 34.0]} />
        <meshStandardMaterial color="#596A4D" roughness={0.94} />
      </mesh>

      {/* East Boundary Courtyard Wall + Reimagined Open West Garden Wall */}
      <group position={[-20.4, 0, -2.5]}>
        {/* Low Pietra limestone garden plinth so upper blue sky & sunlit trees fill Room 04 & 07 windows */}
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.45, 1.55, 35.5]} />
          <meshStandardMaterial map={boneLimewash.map} normalMap={boneLimewash.normalMap} roughness={0.84} />
        </mesh>
        {/* Terracotta & bronze garden feature wall section only near front arrival court (z > 4.5) */}
        <mesh position={[0, 1.85, 12.2]} castShadow receiveShadow>
          <boxGeometry args={[0.48, 2.75, 10.5]} />
          <meshStandardMaterial map={terracottaLime.map} normalMap={terracottaLime.normalMap} roughness={0.82} />
        </mesh>
        {/* Open-spaced architectural teak vertical louvers framing sky & foliage outside 04 Skills window */}
        {Array.from({ length: 18 }).map((_, li) => (
          <mesh key={`w-louver-${li}`} position={[0, 2.25, -14.5 + li * 1.1]} castShadow>
            <boxGeometry args={[0.14, 1.9, 0.08]} />
            <meshStandardMaterial map={flutedTeak.map} color="#8D623C" roughness={0.62} />
          </mesh>
        ))}
        <mesh position={[0, 1.35, 0]}>
          <boxGeometry args={[0.56, 0.08, 35.6]} />
          <meshStandardMaterial color="#282623" roughness={0.7} />
        </mesh>
      </group>

      {/* East Estate Boundary Courtyard Wall */}
      <group position={[15.65, 0, -2.5]}>
        <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.45, 3.45, 35.5]} />
          <meshStandardMaterial map={boneLimewash.map} normalMap={boneLimewash.normalMap} roughness={0.84} />
        </mesh>
        <mesh position={[0, 1.55, 11.2]} receiveShadow>
          <boxGeometry args={[0.5, 2.3, 6.4]} />
          <meshStandardMaterial map={terracottaLime.map} normalMap={terracottaLime.normalMap} roughness={0.82} />
        </mesh>
        <mesh position={[0, 1.5, 4.2]} receiveShadow>
          <boxGeometry args={[0.52, 2.9, 5.2]} />
          <meshStandardMaterial map={flutedTeak.map} normalMap={flutedTeak.normalMap} roughness={0.62} />
        </mesh>
        <mesh position={[0, 3.27, 0]}>
          <boxGeometry args={[0.58, 0.1, 35.7]} />
          <meshStandardMaterial color="#282623" roughness={0.7} />
        </mesh>
        <mesh position={[0, 3.21, 0]}>
          <boxGeometry args={[0.52, 0.025, 35.6]} />
          <meshStandardMaterial color="#B88D4E" metalness={0.84} roughness={0.28} />
        </mesh>
        {[14.2, 6.5, -2.0].map((sz, si) => (
          <ExteriorSconce
            key={si}
            position={[-0.27, 1.85, sz]}
            rotationY={-Math.PI / 2}
          />
        ))}
      </group>

      {/* ==================== REFLECTING POOLS & ANIMATED WATER ==================== */}
      {/* Dark Pietra-Basalt Pool Basins */}
      <mesh position={[-2.48, -0.205, 10.45]} receiveShadow>
        <boxGeometry args={[1.75, 0.04, 8.7]} />
        <meshStandardMaterial color="#181C1E" roughness={0.55} />
      </mesh>
      <mesh position={[6.7, -0.205, 7.15]} receiveShadow>
        <boxGeometry args={[10.2, 0.04, 6.9]} />
        <meshStandardMaterial color="#181C1E" roughness={0.55} />
      </mesh>
      <mesh position={[2.9, -0.205, 12.7]} receiveShadow>
        <boxGeometry args={[2.6, 0.04, 4.2]} />
        <meshStandardMaterial color="#181C1E" roughness={0.55} />
      </mesh>

      {/* Honed Travertine Pool Coping Borders */}
      {[
        { p: [-3.44, -0.1, 10.45] as [number, number, number], s: [0.22, 0.22, 8.92] as [number, number, number] },
        { p: [-2.48, -0.1, 14.91] as [number, number, number], s: [2.14, 0.22, 0.22] as [number, number, number] },
        { p: [-2.48, -0.1, 5.99] as [number, number, number], s: [2.14, 0.22, 0.22] as [number, number, number] },
        { p: [11.9, -0.1, 7.15] as [number, number, number], s: [0.22, 0.22, 7.1] as [number, number, number] },
        { p: [8.0, -0.1, 10.68] as [number, number, number], s: [8.0, 0.22, 0.22] as [number, number, number] },
        { p: [2.9, -0.1, 14.91] as [number, number, number], s: [2.8, 0.22, 0.22] as [number, number, number] },
        { p: [4.28, -0.1, 12.7] as [number, number, number], s: [0.22, 0.22, 4.4] as [number, number, number] },
      ].map((cop, i) => (
        <mesh key={`cop-${i}`} position={cop.p} receiveShadow>
          <boxGeometry args={cop.s} />
          <meshStandardMaterial map={travertine.map} color="#E6DACA" roughness={0.76} />
        </mesh>
      ))}

      {/* Custom GLSL Animated Reflective Water Planes (Seamless L-Pool Geometry) */}
      <AnimatedReflectingWater position={[-2.48, -0.085, 10.45]} args={[1.75, 8.7]} />
      <AnimatedRightLPoolWater y={-0.085} />

      {/* Subtle warm underwater perimeter glow strips under pool coping */}
      <mesh position={[-1.58, -0.14, 10.45]}>
        <boxGeometry args={[0.02, 0.02, 8.4]} />
        <meshStandardMaterial color="#FFDFB0" emissive="#FFBA66" emissiveIntensity={1.25} />
      </mesh>
      <mesh position={[1.64, -0.14, 9.25]}>
        <boxGeometry args={[0.02, 0.02, 10.8]} />
        <meshStandardMaterial color="#FFDFB0" emissive="#FFBA66" emissiveIntensity={1.25} />
      </mesh>

      {/* ==================== FLOATING ARRIVAL BRIDGE & BOLLARDS ==================== */}
      {[14.3, 12.9, 11.5, 10.1, 8.7, 7.3].map((bz, i) => (
        <group key={`tread-${i}`} position={[0, -0.045, bz]}>
          {/* Dark recessed floating steel shadow-collar */}
          <mesh position={[0, -0.028, 0]}>
            <boxGeometry args={[2.86, 0.036, 0.96]} />
            <meshStandardMaterial color="#23201C" metalness={0.55} roughness={0.42} />
          </mesh>
          {/* Honed travertine stepping tread */}
          <mesh position={[0, 0, 0]} receiveShadow castShadow>
            <boxGeometry args={[3.14, 0.052, 1.12]} />
            <meshStandardMaterial
              map={travertine.map}
              normalMap={travertine.normalMap}
              color="#EFE7DA"
              roughness={0.7}
            />
          </mesh>
          {/* Warm amber linear under-tread LED wash */}
          <mesh position={[0, -0.026, 0.52]}>
            <boxGeometry args={[2.8, 0.012, 0.02]} />
            <meshStandardMaterial color="#FFE1B2" emissive="#FFBA62" emissiveIntensity={1.5} />
          </mesh>
        </group>
      ))}
      <BridgeBollard position={[-1.42, -0.04, 13.7]} />
      <BridgeBollard position={[1.42, -0.04, 13.7]} />
      <BridgeBollard position={[-1.42, -0.04, 9.5]} />
      <BridgeBollard position={[1.42, -0.04, 9.5]} />

      {/* ==================== REDESIGNED COURTYARD PERGOLA & POOLSIDE FURNITURE ==================== */}
      <group>
        {/* Honed limestone column base plinths */}
        {[
          [4.2, 4.55],
          [11.4, 4.55],
          [6.2, 10.35],
          [11.4, 10.35],
        ].map(([px, pz], i) => (
          <group key={`pg-post-${i}`} position={[px, 0, pz]}>
            <mesh position={[0, 0.04, 0]} receiveShadow>
              <boxGeometry args={[0.32, 0.24, 0.32]} />
              <meshStandardMaterial map={travertine.map} color="#E6DACA" roughness={0.78} />
            </mesh>
            <mesh position={[0, 1.72, 0]} castShadow>
              <boxGeometry args={[0.16, 3.24, 0.16]} />
              <meshStandardMaterial color="#23201C" metalness={0.62} roughness={0.38} />
            </mesh>
          </group>
        ))}

        {/* Perimeter Steel Header Beams with Champagne-Bronze Edge Reveals */}
        <mesh position={[7.8, 3.29, 4.55]} castShadow>
          <boxGeometry args={[7.6, 0.16, 0.16]} />
          <meshStandardMaterial color="#23201C" metalness={0.62} roughness={0.38} />
        </mesh>
        <mesh position={[8.8, 3.29, 10.35]} castShadow>
          <boxGeometry args={[5.5, 0.16, 0.16]} />
          <meshStandardMaterial color="#23201C" metalness={0.62} roughness={0.38} />
        </mesh>
        <mesh position={[11.4, 3.29, 7.45]} castShadow>
          <boxGeometry args={[0.16, 0.16, 6.0]} />
          <meshStandardMaterial color="#23201C" metalness={0.62} roughness={0.38} />
        </mesh>
        <mesh position={[8.8, 3.22, 10.42]}>
          <boxGeometry args={[5.52, 0.025, 0.03]} />
          <meshStandardMaterial color="#B88D4E" metalness={0.85} roughness={0.28} />
        </mesh>

        {/* Warm Teak Pergola Rafters */}
        {Array.from({ length: 14 }).map((_, idx) => {
          const rx = 4.35 + idx * 0.56;
          const zSpan = rx < 6.1 ? 3.9 : 5.95;
          const zMid = rx < 6.1 ? 6.45 : 7.45;
          return (
            <mesh key={`rafter-${idx}`} position={[rx, 3.31, zMid]} castShadow>
              <boxGeometry args={[0.068, 0.13, zSpan]} />
              <meshStandardMaterial map={teak.map} color="#966A43" roughness={0.54} />
            </mesh>
          );
        })}

        {/* Draped Architectural Off-White Linen Sun-Sail Canopy Ribbons between Rafters */}
        {[6.3, 8.2, 10.1].map((sx, idx) => (
          <mesh key={`sail-${idx}`} position={[sx, 3.24, 7.35]} receiveShadow>
            <boxGeometry args={[1.42, 0.015, 4.9]} />
            <meshStandardMaterial color="#F2ECE1" roughness={0.92} transparent opacity={0.86} />
          </mesh>
        ))}

        {/* Floating Poolside Pergola Lounge Island & Bespoke Outdoor Furniture */}
        <PoolsidePergolaLounge />
      </group>

      {/* ==================== GROUND FACADES & ARRIVAL PORTICO ==================== */}
      {/* Arrival Deck Threshold */}
      <mesh position={[0, -0.015, 5.1]} receiveShadow castShadow>
        <boxGeometry args={[6.76, 0.06, 2.3]} />
        <meshStandardMaterial
          map={travertine.map}
          normalMap={travertine.normalMap}
          color="#EFE6D8"
          roughness={0.72}
        />
      </mesh>
      <mesh position={[0, 0.018, 6.23]}>
        <boxGeometry args={[6.76, 0.014, 0.04]} />
        <meshStandardMaterial color="#B88D4E" metalness={0.86} roughness={0.26} />
      </mesh>

      {/* Cantilevered Porte-Cochère Arrival Canopy: Obsidian fascia + Teak slatted soffit + lanterns */}
      <mesh position={[0, 3.44, 5.4]} castShadow receiveShadow>
        <boxGeometry args={[7.46, 0.2, 2.86]} />
        <meshStandardMaterial color="#1E1C19" metalness={0.55} roughness={0.38} />
      </mesh>
      <mesh position={[0, 3.35, 5.4]}>
        <boxGeometry args={[7.5, 0.025, 2.9]} />
        <meshStandardMaterial color="#B88D4E" metalness={0.86} roughness={0.26} />
      </mesh>
      {/* Warm teak soffit underside */}
      <mesh position={[0, 3.335, 5.4]} receiveShadow>
        <boxGeometry args={[6.95, 0.02, 2.5]} />
        <meshStandardMaterial map={teak.map} color="#966A43" roughness={0.54} />
      </mesh>
      {[-2.2, 0, 2.2].map((dx, i) => (
        <ExteriorDownlight key={`foyer-dl-${i}`} position={[dx, 3.324, 5.4]} />
      ))}
      <ArrivalCanopyLantern position={[-2.45, 3.32, 5.85]} />
      <ArrivalCanopyLantern position={[2.45, 3.32, 5.85]} />

      {/* Monumental Arrival Limestone Monolith Piers + Champagne Bronze Edge Reveals */}
      {[-2.98, 2.98].map((px, i) => (
        <group key={`pier-${i}`} position={[px, 1.65, 4.135]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.08, 3.3, 0.25]} />
            <meshStandardMaterial
              map={travertine.map}
              normalMap={travertine.normalMap}
              color="#EDE4D6"
              roughness={0.72}
            />
          </mesh>
          {/* Fluted bronze reveal trim */}
          <mesh position={[i === 0 ? 0.555 : -0.555, 0, 0.01]}>
            <boxGeometry args={[0.032, 3.28, 0.26]} />
            <meshStandardMaterial color="#B88D4E" metalness={0.85} roughness={0.28} />
          </mesh>
        </group>
      ))}
      <ExteriorSconce position={[-2.98, 2.38, 4.29]} />
      <ExteriorSconce position={[2.98, 2.38, 4.29]} />

      {/* Architectural Brass-Framed Estate Plaques (x = ±2.98) */}
      <group position={[-2.98, 1.48, 4.275]}>
        <mesh>
          <boxGeometry args={[0.58, 0.27, 0.025]} />
          <meshStandardMaterial color="#B88D4E" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.014]}>
          <planeGeometry args={[0.54, 0.23]} />
          <meshStandardMaterial map={plaqueTitle} roughness={0.4} metalness={0.35} />
        </mesh>
      </group>
      <group position={[2.98, 1.48, 4.275]}>
        <mesh>
          <boxGeometry args={[0.58, 0.27, 0.025]} />
          <meshStandardMaterial color="#B88D4E" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.014]}>
          <planeGeometry args={[0.54, 0.23]} />
          <meshStandardMaterial map={plaqueSub} roughness={0.4} metalness={0.35} />
        </mesh>
      </group>

      {/* Subtle warm arrival light inside portico (only 1 exterior pointLight) */}
      <pointLight position={[0, 3.1, 5.2]} intensity={3.2} distance={10} decay={2} color="#FFE7C2" />

      {/* Ground 07 Study South Facade (x: -14.6..-3.4, z: 11.62) — Terracotta + Bone + Fluted Cedar */}
      <mesh position={[-9.0, 2.65, 11.635]} castShadow receiveShadow>
        <boxGeometry args={[11.2, 2.1, 0.14]} />
        <meshStandardMaterial map={boneLimewash.map} normalMap={boneLimewash.normalMap} roughness={0.84} />
      </mesh>
      <mesh position={[-9.0, 0.72, 11.635]} castShadow receiveShadow>
        <boxGeometry args={[11.2, 1.78, 0.16]} />
        <meshStandardMaterial map={terracottaLime.map} normalMap={terracottaLime.normalMap} roughness={0.82} />
      </mesh>
      {/* Fluted warm cedar feature center bay + bronze reveal band */}
      <mesh position={[-9.0, 1.85, 11.71]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 3.55, 0.1]} />
        <meshStandardMaterial map={flutedTeak.map} normalMap={flutedTeak.normalMap} roughness={0.58} />
      </mesh>
      <mesh position={[-9.0, 1.62, 11.72]}>
        <boxGeometry args={[11.25, 0.035, 0.05]} />
        <meshStandardMaterial color="#B88D4E" metalness={0.84} roughness={0.28} />
      </mesh>
      {/* Flanking dark charcoal pilasters + sconce accents */}
      {[-14.2, -3.75].map((px, idx) => (
        <mesh key={`study-ext-pil-${idx}`} position={[px, 1.85, 11.72]} castShadow>
          <boxGeometry args={[0.38, 3.62, 0.12]} />
          <meshStandardMaterial color="#23201C" roughness={0.62} />
        </mesh>
      ))}
      <ExteriorSconce position={[-12.5, 2.15, 11.75]} />
      <ExteriorSconce position={[-5.5, 2.15, 11.75]} />

      {/* Ground 07 Study East Window Facade (clear window opening z: 5.2..9.6 preserved) */}
      <mesh position={[-3.37, 1.85, 10.62]} castShadow receiveShadow>
        <boxGeometry args={[0.14, 3.6, 2.04]} />
        <meshStandardMaterial map={stoneWarmLime.map} normalMap={stoneWarmLime.normalMap} roughness={0.84} />
      </mesh>
      <mesh position={[-3.37, 1.85, 4.35]} castShadow receiveShadow>
        <boxGeometry args={[0.14, 3.6, 0.9]} />
        <meshStandardMaterial map={stoneWarmLime.map} normalMap={stoneWarmLime.normalMap} roughness={0.84} />
      </mesh>
      <mesh position={[-3.35, 1.85, 10.0]} castShadow>
        <boxGeometry args={[0.18, 3.6, 0.24]} />
        <meshStandardMaterial color="#23201C" roughness={0.62} />
      </mesh>

      {/* Ground 02 Certifications South Facade (clear window x: 5.5..12.7 preserved) */}
      <mesh position={[4.5, 1.85, 3.635]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 3.6, 0.12]} />
        <meshStandardMaterial map={flutedTeak.map} normalMap={flutedTeak.normalMap} roughness={0.6} />
      </mesh>
      <mesh position={[14.18, 1.85, 3.635]} castShadow receiveShadow>
        <boxGeometry args={[2.95, 3.6, 0.12]} />
        <meshStandardMaterial map={stoneWarmLime.map} normalMap={stoneWarmLime.normalMap} roughness={0.84} />
      </mesh>
      <mesh position={[14.18, 1.85, 3.7]} castShadow>
        <boxGeometry args={[0.42, 3.62, 0.08]} />
        <meshStandardMaterial color="#B88D4E" metalness={0.84} roughness={0.28} />
      </mesh>
      <ExteriorSconce position={[14.18, 2.15, 3.78]} />

      {/* ==================== UPPER LEVEL FACADES, ROOF TERRACE & OVERHANGS ==================== */}
      {/* Upper 06 Projects Curtain Wall Mullions + Deep Bronze Transoms (window glass clear) */}
      {[-3.72, -1.2, 1.4, 4.0, 6.6, 9.35].map((mx, idx) => (
        <mesh key={`mullion-${idx}`} position={[mx, 5.71, 4.38]} castShadow>
          <boxGeometry args={[0.095, 3.38, 0.15]} />
          <meshStandardMaterial color="#23201C" metalness={0.62} roughness={0.38} />
        </mesh>
      ))}
      <mesh position={[2.8, 3.93, 4.44]} receiveShadow>
        <boxGeometry args={[13.4, 0.34, 0.42]} />
        <meshStandardMaterial color="#25221E" metalness={0.55} roughness={0.44} />
      </mesh>
      <mesh position={[2.8, 3.752, 4.48]}>
        <boxGeometry args={[13.45, 0.026, 0.44]} />
        <meshStandardMaterial color="#B88D4E" metalness={0.85} roughness={0.26} />
      </mesh>
      {/* Low minimalist Projects terrace balustrade */}
      <mesh position={[2.8, 4.42, 4.4]} receiveShadow>
        <boxGeometry args={[13.1, 0.68, 0.03]} />
        <meshStandardMaterial color="#CFE3ED" transparent opacity={0.18} roughness={0.08} />
      </mesh>
      <mesh position={[2.8, 4.77, 4.4]}>
        <boxGeometry args={[13.15, 0.038, 0.068]} />
        <meshStandardMaterial color="#B88D4E" metalness={0.85} roughness={0.26} />
      </mesh>

      {/* Upper 07 Study Loft — Articulated Bone/Terracotta Wing & Cedar Brise-Soleil */}
      <mesh position={[-8.95, 3.93, 10.62]} receiveShadow>
        <boxGeometry args={[10.9, 0.34, 0.44]} />
        <meshStandardMaterial color="#25221E" metalness={0.55} roughness={0.44} />
      </mesh>
      <mesh position={[-8.95, 3.752, 10.66]}>
        <boxGeometry args={[10.95, 0.026, 0.46]} />
        <meshStandardMaterial color="#B88D4E" metalness={0.85} roughness={0.26} />
      </mesh>
      {/* Bone & Terracotta Upper Study Side Framing — leaves panoramic West window (z: 4.0..8.6) open */}
      <mesh position={[-14.3, 5.71, 1.35]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 3.38, 5.3]} />
        <meshStandardMaterial map={boneLimewash.map} normalMap={boneLimewash.normalMap} roughness={0.84} />
      </mesh>
      <mesh position={[-14.3, 5.71, 9.6]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 3.38, 2.0]} />
        <meshStandardMaterial map={boneLimewash.map} normalMap={boneLimewash.normalMap} roughness={0.84} />
      </mesh>
      <mesh position={[-14.32, 4.195, 6.3]} receiveShadow>
        <boxGeometry args={[0.26, 0.35, 4.65]} />
        <meshStandardMaterial map={terracottaLime.map} normalMap={terracottaLime.normalMap} roughness={0.82} />
      </mesh>
      <mesh position={[-14.32, 7.135, 6.3]} receiveShadow>
        <boxGeometry args={[0.26, 0.53, 4.65]} />
        <meshStandardMaterial map={boneLimewash.map} normalMap={boneLimewash.normalMap} roughness={0.84} />
      </mesh>
      {/* Slim cedar west brise-soleil louvers across the open window opening */}
      {Array.from({ length: 9 }).map((_, idx) => (
        <mesh key={`wb-${idx}`} position={[-14.36, 5.62, 4.25 + idx * 0.5]} castShadow>
          <boxGeometry args={[0.16, 2.48, 0.048]} />
          <meshStandardMaterial map={teak.map} color="#966A43" roughness={0.56} />
        </mesh>
      ))}
      <mesh position={[-14.34, 4.5, 1.35]} receiveShadow>
        <boxGeometry args={[0.28, 0.92, 5.35]} />
        <meshStandardMaterial map={terracottaLime.map} normalMap={terracottaLime.normalMap} roughness={0.82} />
      </mesh>

      {/* Upper Study South Cedar Brise-Soleil Louver Screen */}
      {Array.from({ length: 22 }).map((_, idx) => (
        <mesh key={`sb-${idx}`} position={[-13.6 + idx * 0.45, 5.71, 10.72]} castShadow>
          <boxGeometry args={[0.048, 3.32, 0.17]} />
          <meshStandardMaterial map={teak.map} color="#966A43" roughness={0.56} />
        </mesh>
      ))}
      <mesh position={[-8.95, 7.36, 10.72]}>
        <boxGeometry args={[10.8, 0.08, 0.22]} />
        <meshStandardMaterial color="#23201C" metalness={0.55} roughness={0.4} />
      </mesh>

      {/* Upper Study East Brise-Soleil Facing Projects */}
      {Array.from({ length: 12 }).map((_, idx) => (
        <mesh key={`eb-${idx}`} position={[-3.62, 5.71, 4.65 + idx * 0.5]} castShadow>
          <boxGeometry args={[0.17, 3.32, 0.048]} />
          <meshStandardMaterial map={teak.map} color="#966A43" roughness={0.56} />
        </mesh>
      ))}

      {/* Upper East Roof Terrace over Certifications Wing + Outdoor Sky Lounge */}
      <mesh position={[12.5, 3.895, -0.9]} receiveShadow>
        <boxGeometry args={[5.8, 0.07, 8.7]} />
        <meshStandardMaterial map={travertine.map} color="#DCD0BE" roughness={0.8} />
      </mesh>
      <mesh position={[12.5, 3.82, 3.55]}>
        <boxGeometry args={[6.1, 0.14, 0.34]} />
        <meshStandardMaterial color="#25221E" metalness={0.55} roughness={0.42} />
      </mesh>
      <mesh position={[12.5, 4.44, 3.42]}>
        <boxGeometry args={[5.85, 0.96, 0.032]} />
        <meshStandardMaterial color="#D6EAF2" transparent opacity={0.2} roughness={0.08} />
      </mesh>
      <mesh position={[12.5, 4.93, 3.42]}>
        <boxGeometry args={[5.9, 0.045, 0.082]} />
        <meshStandardMaterial color="#B88D4E" metalness={0.86} roughness={0.26} />
      </mesh>
      <mesh position={[15.38, 4.44, -0.9]}>
        <boxGeometry args={[0.032, 0.96, 8.65]} />
        <meshStandardMaterial color="#D6EAF2" transparent opacity={0.2} roughness={0.08} />
      </mesh>
      <mesh position={[15.38, 4.93, -0.9]}>
        <boxGeometry args={[0.082, 0.045, 8.7]} />
        <meshStandardMaterial color="#B88D4E" metalness={0.86} roughness={0.26} />
      </mesh>
      {/* Minimal vertical glass balustrade stanchions on East Terrace */}
      {[9.7, 11.6, 13.5, 15.36].map((bx, i) => (
        <mesh key={`stanchion-${i}`} position={[bx, 4.43, 3.43]}>
          <boxGeometry args={[0.042, 0.98, 0.042]} />
          <meshStandardMaterial color="#23201C" metalness={0.75} roughness={0.32} />
        </mesh>
      ))}
      <UpperRoofTerraceLounge />

      {/* ==================== REDESIGNED CANTILEVERED ROOF CANOPIES & TEAK SOFFITS ==================== */}
      {[
        { p: [-1.8, 7.6, -0.35] as [number, number, number], s: [26.2, 0.4, 11.0] as [number, number, number] },
        { p: [4.5, 7.604, -15.75] as [number, number, number], s: [16.6, 0.4, 6.0] as [number, number, number] },
        { p: [7.55, 7.596, -9.3] as [number, number, number], s: [10.5, 0.4, 6.82] as [number, number, number] },
        { p: [-8.95, 7.596, 8.33] as [number, number, number], s: [11.7, 0.4, 6.24] as [number, number, number] },
      ].map((rc, idx) => (
        <group key={`roof-canopy-${idx}`} position={rc.p}>
          {/* Bone-white upper roof slab cap */}
          <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[rc.s[0], 0.16, rc.s[2]]} />
            <meshStandardMaterial color="#ECE4D6" roughness={0.82} />
          </mesh>
          {/* Deep architectural charcoal fascia */}
          <mesh position={[0, -0.02, 0]} castShadow receiveShadow>
            <boxGeometry args={[rc.s[0] + 0.08, 0.22, rc.s[2] + 0.08]} />
            <meshStandardMaterial color="#23201C" metalness={0.55} roughness={0.42} />
          </mesh>
          {/* Champagne bronze underside drip reveal */}
          <mesh position={[0, -0.145, 0]}>
            <boxGeometry args={[rc.s[0] + 0.1, 0.032, rc.s[2] + 0.1]} />
            <meshStandardMaterial color="#B88D4E" metalness={0.86} roughness={0.26} />
          </mesh>
          {/* Warm teak soffit ceiling visible on arrival */}
          <mesh position={[0, -0.17, 0]}>
            <boxGeometry args={[rc.s[0] - 0.35, 0.02, rc.s[2] - 0.35]} />
            <meshStandardMaterial map={teak.map} color="#966A43" roughness={0.58} />
          </mesh>
        </group>
      ))}

      {/* Skylight Perimeter Curbs around the Roof Wells (non-blocking) */}
      <mesh position={[1.2, 7.82, -8.8]}>
        <boxGeometry args={[10.4, 0.14, 0.26]} />
        <meshStandardMaterial color="#23201C" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[1.2, 7.82, -13.1]}>
        <boxGeometry args={[10.4, 0.14, 0.26]} />
        <meshStandardMaterial color="#23201C" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[-3.9, 7.82, -10.95]}>
        <boxGeometry args={[0.26, 0.14, 4.5]} />
        <meshStandardMaterial color="#23201C" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[6.3, 7.82, -10.95]}>
        <boxGeometry args={[0.26, 0.14, 4.5]} />
        <meshStandardMaterial color="#23201C" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* ==================== EXTERIOR PLANTERS, COURTYARD BENCHES & BOTANICALS ==================== */}
      <CourtyardPlanter position={[-5.4, -0.22, 12.2]} width={2.3} depth={1.05} withCypress />
      <CourtyardPlanter position={[-12.2, -0.22, 12.2]} width={2.3} depth={1.05} withCypress />
      <CourtyardPlanter position={[6.6, -0.22, 4.35]} width={2.4} depth={0.95} />
      <CourtyardPlanter position={[10.6, -0.22, 4.35]} width={2.4} depth={0.95} />

      {/* Bespoke Honed-Limestone & Teak Courtyard Garden Benches flanking the approach pools */}
      <CourtyardGardenBenchSet position={[-4.5, -0.22, 13.0]} rotation={[0, 0.45, 0]} />
      <CourtyardGardenBenchSet position={[6.4, -0.22, 12.9]} rotation={[0, -0.45, 0]} />

      {/* Specimen Mediterranean Olive Trees & Slender Courtyard Cypresses */}
      <CourtyardOliveTree position={[-4.6, -0.22, 16.5]} scale={1.05} />
      <CourtyardOliveTree position={[-12.8, -0.22, 14.2]} scale={1.15} />
      <CourtyardOliveTree position={[13.8, -0.22, 10.6]} scale={1.08} />
      <CourtyardOliveTree position={[14.2, -0.22, 5.4]} scale={0.96} />

      <MediterraneanCypress position={[-14.9, -0.22, 11.2]} scale={1.2} />
      <MediterraneanCypress position={[14.9, -0.22, 15.6]} scale={1.18} />
      {/* Sunlit Olive & Cypress Garden Grove outside Room 04 Skills & Study Windows */}
      <CourtyardOliveTree position={[-17.2, -0.22, -10.8]} scale={1.15} />
      <MediterraneanCypress position={[-17.4, -0.22, -7.2]} scale={1.22} />
      <MediterraneanCypress position={[-17.1, -0.22, -14.2]} scale={1.12} />
      <AgaveAccent position={[-2.9, -0.22, 15.6]} scale={1.1} />
      <AgaveAccent position={[3.3, -0.22, 15.6]} scale={1.1} />
    </group>
  );
}
