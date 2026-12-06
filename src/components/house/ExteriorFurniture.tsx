"use client";

import React, { useMemo } from "react";
import { getTravertineTextures, getWalnutTextures, getWovenRugTextures } from "@/lib/textures";

// Slender Mediterranean cypress accent inside stone planters
export function MediterraneanCypress({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.045, 0.068, 0.7, 8]} />
        <meshStandardMaterial color="#584737" roughness={0.94} />
      </mesh>
      {[
        { pos: [0, 0.95, 0] as [number, number, number], r: 0.28, h: 0.95, c: "#344C32" },
        { pos: [0.02, 1.52, -0.01] as [number, number, number], r: 0.23, h: 0.9, c: "#3C5739" },
        { pos: [-0.01, 2.02, 0.01] as [number, number, number], r: 0.16, h: 0.75, c: "#476342" },
        { pos: [0, 2.42, 0] as [number, number, number], r: 0.09, h: 0.5, c: "#526F4B" },
      ].map((tier, idx) => (
        <mesh key={idx} position={tier.pos}>
          <coneGeometry args={[tier.r, tier.h, 9]} />
          <meshStandardMaterial color={tier.c} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

// Sculptural blue-green agave rosette for courtyard borders and urn beds
export function AgaveAccent({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      {Array.from({ length: 10 }).map((_, idx) => {
        const angle = (idx / 10) * Math.PI * 2;
        const inner = idx % 2 === 0;
        const tilt = inner ? 0.55 : 0.92;
        return (
          <group key={idx} rotation={[0, angle, 0]}>
            <mesh position={[0, inner ? 0.18 : 0.12, inner ? 0.12 : 0.18]} rotation={[tilt, 0, 0]}>
              <coneGeometry args={[0.052, inner ? 0.34 : 0.42, 5]} />
              <meshStandardMaterial color={inner ? "#637F6C" : "#516B59"} roughness={0.82} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

// Slatted teak & bronze poolside lounge chair
export function OutdoorSunLounger({
  position,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const teak = useMemo(() => getWalnutTextures(1, 1), []);

  return (
    <group position={position} rotation={rotation}>
      {/* Bronze feet */}
      {[
        [-0.32, 0.09, 0.78],
        [0.32, 0.09, 0.78],
        [-0.32, 0.09, -0.78],
        [0.32, 0.09, -0.78],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} position={[lx, ly, lz]} castShadow>
          <boxGeometry args={[0.045, 0.18, 0.045]} />
          <meshStandardMaterial color="#38312A" metalness={0.75} roughness={0.34} />
        </mesh>
      ))}
      {/* Teak deck frame */}
      <mesh position={[0, 0.2, 0.16]} castShadow receiveShadow>
        <boxGeometry args={[0.76, 0.065, 1.48]} />
        <meshStandardMaterial map={teak.map} color="#9E734B" roughness={0.55} />
      </mesh>
      {/* Flat mattress pad */}
      <mesh position={[0, 0.275, 0.24]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.09, 1.24]} />
        <meshStandardMaterial color="#EFE9DF" roughness={0.9} />
      </mesh>
      {/* Reclined teak + cushion backrest */}
      <group position={[0, 0.24, -0.42]} rotation={[0.48, 0, 0]}>
        <mesh position={[0, 0.02, -0.28]} castShadow receiveShadow>
          <boxGeometry args={[0.74, 0.055, 0.62]} />
          <meshStandardMaterial map={teak.map} color="#9E734B" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.085, -0.27]} castShadow receiveShadow>
          <boxGeometry args={[0.68, 0.085, 0.58]} />
          <meshStandardMaterial color="#EFE9DF" roughness={0.9} />
        </mesh>
        {/* Terracotta rolled head bolster */}
        <mesh position={[0, 0.17, -0.44]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.065, 0.065, 0.48, 12]} />
          <meshStandardMaterial color="#B96545" roughness={0.86} />
        </mesh>
      </group>
    </group>
  );
}

// Woven rope & teak outdoor club armchair
export function OutdoorWovenArmchair({
  position,
  rotation = [0, 0, 0],
  accentPillow = "#B96545",
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  accentPillow?: string;
}) {
  const teak = useMemo(() => getWalnutTextures(1, 1), []);

  return (
    <group position={position} rotation={rotation}>
      {/* Splayed teak frame legs */}
      {[
        [-0.36, 0.16, 0.34],
        [0.36, 0.16, 0.34],
        [-0.36, 0.22, -0.34],
        [0.36, 0.22, -0.34],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} position={[lx, ly, lz]} castShadow>
          <cylinderGeometry args={[0.022, 0.018, i < 2 ? 0.32 : 0.44, 10]} />
          <meshStandardMaterial map={teak.map} color="#966A43" roughness={0.52} />
        </mesh>
      ))}
      {/* Teak seat rail */}
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.78, 0.06, 0.76]} />
        <meshStandardMaterial map={teak.map} color="#966A43" roughness={0.52} />
      </mesh>
      {/* Plinth cushion */}
      <mesh position={[0, 0.36, 0.03]} castShadow receiveShadow>
        <boxGeometry args={[0.68, 0.13, 0.66]} />
        <meshStandardMaterial color="#F1ECE2" roughness={0.92} />
      </mesh>
      {/* Curved woven rope-tone backrest & arms */}
      <mesh position={[0, 0.58, -0.32]} castShadow receiveShadow>
        <boxGeometry args={[0.78, 0.44, 0.07]} />
        <meshStandardMaterial color="#4D473F" roughness={0.86} />
      </mesh>
      {[-0.36, 0.36].map((ax, idx) => (
        <mesh key={idx} position={[ax, 0.48, 0]} castShadow>
          <boxGeometry args={[0.065, 0.34, 0.72]} />
          <meshStandardMaterial color="#4D473F" roughness={0.86} />
        </mesh>
      ))}
      {/* Back cushion + accent lumbar pillow */}
      <mesh position={[0, 0.56, -0.22]} rotation={[-0.14, 0, 0]} castShadow>
        <boxGeometry args={[0.64, 0.34, 0.12]} />
        <meshStandardMaterial color="#F1ECE2" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.5, -0.13]} rotation={[-0.18, 0, 0]}>
        <boxGeometry args={[0.42, 0.22, 0.08]} />
        <meshStandardMaterial color={accentPillow} roughness={0.88} />
      </mesh>
    </group>
  );
}

// Poolside Pergola Floating Lounge Island + L-Sectional Sofa, Drum Table, Loungers & Pendant Lanterns
export function PoolsidePergolaLounge() {
  const travertine = useMemo(() => getTravertineTextures(3, 3), []);
  const teak = useMemo(() => getWalnutTextures(2, 2), []);
  const rug = useMemo(() => getWovenRugTextures("#DCD3C4", "#55483D", "#B96545", "pergola-rug"), []);

  return (
    <group>
      {/* Floating Cantilevered Teak & Travertine Lounge Island (x: 5.0..11.1, z: 4.85..9.85) */}
      <group position={[8.05, 0, 7.35]}>
        {/* Dark anodized architectural deck rim + under-deck glow line */}
        <mesh position={[0, -0.018, 0]} receiveShadow castShadow>
          <boxGeometry args={[6.16, 0.052, 5.06]} />
          <meshStandardMaterial color="#252320" metalness={0.55} roughness={0.44} />
        </mesh>
        {/* Honed travertine deck slab */}
        <mesh position={[0, 0.015, 0]} receiveShadow>
          <boxGeometry args={[6.06, 0.02, 4.96]} />
          <meshStandardMaterial
            map={travertine.map}
            normalMap={travertine.normalMap}
            color="#EFE6D8"
            roughness={0.78}
          />
        </mesh>
        {/* Warm teak inlaid platform extending cleanly beneath both lounge chairs */}
        <mesh position={[-0.02, 0.028, 0.0]} receiveShadow>
          <boxGeometry args={[5.35, 0.012, 4.35]} />
          <meshStandardMaterial map={teak.map} color="#9C7048" roughness={0.58} />
        </mesh>
        {/* Subtle submerged warm edge glow bar along front water border */}
        <mesh position={[0, -0.045, 2.54]}>
          <boxGeometry args={[5.9, 0.012, 0.02]} />
          <meshStandardMaterial color="#FFDCA8" emissive="#FFBA66" emissiveIntensity={1.6} />
        </mesh>
      </group>

      {/* Outdoor flatweave area rug */}
      <mesh position={[8.25, 0.04, 6.65]} receiveShadow>
        <boxGeometry args={[3.4, 0.012, 2.6]} />
        <meshStandardMaterial
          map={rug.map}
          normalMap={rug.normalMap}
          roughnessMap={rug.roughnessMap}
          roughness={0.94}
        />
      </mesh>

      {/* L-Shaped Outdoor Teak & Boucle Sectional Sofa */}
      <group position={[8.4, 0.035, 5.95]}>
        {/* Main horizontal bench plinth */}
        <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.85, 0.075, 0.9]} />
          <meshStandardMaterial map={teak.map} color="#966A43" roughness={0.54} />
        </mesh>
        {/* Bronze tapered legs */}
        {[
          [-1.32, 0.06, 0.36],
          [1.32, 0.06, 0.36],
          [-1.32, 0.06, -0.36],
          [1.32, 0.06, -0.36],
          [1.32, 0.06, 1.38],
          [0.64, 0.06, 1.38],
        ].map(([lx, ly, lz], idx) => (
          <mesh key={idx} position={[lx, ly, lz]}>
            <cylinderGeometry args={[0.022, 0.016, 0.12, 10]} />
            <meshStandardMaterial color="#9E7B48" metalness={0.82} roughness={0.28} />
          </mesh>
        ))}
        {/* Chaise return wing (+X end extending south) */}
        <mesh position={[0.98, 0.16, 0.94]} castShadow receiveShadow>
          <boxGeometry args={[0.88, 0.075, 1.0]} />
          <meshStandardMaterial map={teak.map} color="#966A43" roughness={0.54} />
        </mesh>
        {/* Seat cushions */}
        {[-0.9, 0.0, 0.94].map((cx, i) => (
          <mesh key={i} position={[cx, 0.28, 0.03]} castShadow receiveShadow>
            <boxGeometry args={[0.86, 0.17, 0.8]} />
            <meshStandardMaterial color="#F1ECE2" roughness={0.92} />
          </mesh>
        ))}
        <mesh position={[0.96, 0.28, 0.9]} castShadow receiveShadow>
          <boxGeometry args={[0.82, 0.17, 0.94]} />
          <meshStandardMaterial color="#F1ECE2" roughness={0.92} />
        </mesh>
        {/* Slatted backrest & arm */}
        <mesh position={[0, 0.49, -0.38]} castShadow receiveShadow>
          <boxGeometry args={[2.86, 0.56, 0.14]} />
          <meshStandardMaterial map={teak.map} color="#8D623C" roughness={0.55} />
        </mesh>
        <mesh position={[-1.36, 0.42, 0.02]} castShadow>
          <boxGeometry args={[0.14, 0.42, 0.88]} />
          <meshStandardMaterial map={teak.map} color="#8D623C" roughness={0.55} />
        </mesh>
        {/* Back cushions & terracotta/olive throw pillows */}
        {[-0.86, 0.0, 0.86].map((bx, i) => (
          <mesh key={i} position={[bx, 0.51, -0.24]} rotation={[-0.15, 0, 0]} castShadow>
            <boxGeometry args={[0.82, 0.38, 0.13]} />
            <meshStandardMaterial color="#F4EFE6" roughness={0.92} />
          </mesh>
        ))}
        {[
          { p: [-1.06, 0.46, -0.14] as [number, number, number], r: [0, 0.3, -0.14] as [number, number, number], c: "#B96545" },
          { p: [-0.22, 0.45, -0.15] as [number, number, number], r: [-0.15, 0.1, 0.08] as [number, number, number], c: "#657458" },
          { p: [0.95, 0.46, -0.14] as [number, number, number], r: [0, -0.25, 0.1] as [number, number, number], c: "#B96545" },
        ].map((pill, i) => (
          <mesh key={i} position={pill.p} rotation={pill.r}>
            <boxGeometry args={[0.38, 0.28, 0.11]} />
            <meshStandardMaterial color={pill.c} roughness={0.88} />
          </mesh>
        ))}
      </group>

      {/* Fluted Travertine Drum Outdoor Coffee Table + Hurricane Lantern */}
      <group position={[8.0, 0.035, 7.25]}>
        <mesh position={[0, 0.17, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.45, 0.34, 18]} />
          <meshStandardMaterial
            map={travertine.map}
            normalMap={travertine.normalMap}
            color="#E8DEC9"
            roughness={0.76}
          />
        </mesh>
        <mesh position={[0, 0.355, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.56, 0.56, 0.045, 22]} />
          <meshStandardMaterial
            map={travertine.map}
            normalMap={travertine.normalMap}
            color="#F2EAE0"
            roughness={0.62}
          />
        </mesh>
        {/* Brass tray + glowing candle hurricane */}
        <mesh position={[0.1, 0.385, 0.04]}>
          <cylinderGeometry args={[0.17, 0.17, 0.015, 16]} />
          <meshStandardMaterial color="#B88D4E" metalness={0.84} roughness={0.28} />
        </mesh>
        <mesh position={[0.1, 0.475, 0.04]}>
          <cylinderGeometry args={[0.055, 0.055, 0.16, 12]} />
          <meshStandardMaterial
            color="#FFEFD4"
            emissive="#FFA84A"
            emissiveIntensity={1.5}
            transparent
            opacity={0.85}
          />
        </mesh>
        {/* Minimal ceramic olive vessel */}
        <mesh position={[-0.16, 0.44, -0.08]}>
          <cylinderGeometry args={[0.052, 0.072, 0.13, 12]} />
          <meshStandardMaterial color="#A86244" roughness={0.78} />
        </mesh>
      </group>

      {/* Twin Poolside Teak Sun Loungers facing the water */}
      <OutdoorSunLounger position={[6.0, 0.035, 8.65]} rotation={[0, 0.18, 0]} />
      <OutdoorSunLounger position={[10.15, 0.035, 8.7]} rotation={[0, -0.14, 0]} />

      {/* Hanging Dark-Bronze Caged Opal Pergola Lanterns for strong silhouette contrast */}
      {[6.2, 8.0, 9.8].map((lx, idx) => (
        <group key={`pergola-lantern-${idx}`} position={[lx, 3.26, 7.2]}>
          <mesh position={[0, -0.26, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 0.52, 8]} />
            <meshStandardMaterial color="#1F1C18" metalness={0.75} roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.52, 0]}>
            <cylinderGeometry args={[0.13, 0.15, 0.06, 16]} />
            <meshStandardMaterial color="#231F1B" metalness={0.78} roughness={0.32} />
          </mesh>
          <mesh position={[0, -0.66, 0]}>
            <cylinderGeometry args={[0.135, 0.135, 0.032, 16, 1, true]} />
            <meshStandardMaterial color="#231F1B" metalness={0.78} roughness={0.32} side={2} />
          </mesh>
          <mesh position={[0, -0.77, 0]}>
            <cylinderGeometry args={[0.125, 0.105, 0.032, 16]} />
            <meshStandardMaterial color="#231F1B" metalness={0.78} roughness={0.32} />
          </mesh>
          <mesh position={[0, -0.66, 0]}>
            <sphereGeometry args={[0.105, 14, 10]} />
            <meshStandardMaterial
              color="#FFF6E2"
              emissive="#FFC46B"
              emissiveIntensity={1.85}
              roughness={0.32}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Upper East Roof Terrace Sky Lounge over Certifications Wing (y = 3.94, x: 9.6..15.4, z: -5.4..3.45)
export function UpperRoofTerraceLounge() {
  const teak = useMemo(() => getWalnutTextures(3, 3), []);
  const travertine = useMemo(() => getTravertineTextures(2, 2), []);

  return (
    <group position={[0, 3.93, 0]}>
      {/* Warm Teak Inlay Sky Deck Surface (elevated above slab y=3.93) */}
      <mesh position={[12.5, 0.015, -0.7]} receiveShadow>
        <boxGeometry args={[5.15, 0.02, 7.65]} />
        <meshStandardMaterial map={teak.map} color="#9A6E47" roughness={0.62} />
      </mesh>
      {/* Border Pietra-stone band */}
      <mesh position={[12.5, 0.008, -0.7]} receiveShadow>
        <boxGeometry args={[5.55, 0.012, 8.05]} />
        <meshStandardMaterial color="#4B4843" roughness={0.8} />
      </mesh>

      {/* Cantilevered Rear Teak & Steel Awning Shade (z: -4.8..-2.2) framing the open sky */}
      <group position={[12.55, 0, -3.55]}>
        {[
          [-2.1, 1.45, -1.0],
          [2.1, 1.45, -1.0],
          [-2.1, 1.45, 1.0],
          [2.1, 1.45, 1.0],
        ].map(([px, py, pz], i) => (
          <mesh key={i} position={[px, py, pz]} castShadow>
            <boxGeometry args={[0.07, 2.9, 0.07]} />
            <meshStandardMaterial color="#23201C" metalness={0.65} roughness={0.38} />
          </mesh>
        ))}
        {/* Header beams */}
        {[-1.0, 1.0].map((bz, i) => (
          <mesh key={i} position={[0, 2.92, bz]} castShadow>
            <boxGeometry args={[4.45, 0.09, 0.08]} />
            <meshStandardMaterial color="#23201C" metalness={0.65} roughness={0.38} />
          </mesh>
        ))}
        {/* Slatted warm teak pergola louvres */}
        {Array.from({ length: 11 }).map((_, idx) => (
          <mesh key={idx} position={[-2.0 + idx * 0.4, 2.98, 0]} castShadow>
            <boxGeometry args={[0.05, 0.08, 2.25]} />
            <meshStandardMaterial map={teak.map} color="#8E623B" roughness={0.56} />
          </mesh>
        ))}
      </group>

      {/* Central Basalt & Honed Stone Outdoor Fire Pit Table (z = 0.55) */}
      <group position={[12.45, 0.025, 0.55]}>
        <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.42, 0.48, 0.32, 18]} />
          <meshStandardMaterial color="#383633" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.68, 0.65, 0.07, 24]} />
          <meshStandardMaterial
            map={travertine.map}
            normalMap={travertine.normalMap}
            color="#E6DAC9"
            roughness={0.72}
          />
        </mesh>
        {/* Recessed glowing fire ember core */}
        <mesh position={[0, 0.378, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.025, 16]} />
          <meshStandardMaterial color="#2A1A14" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.394, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.02, 14]} />
          <meshStandardMaterial
            color="#FF8C3B"
            emissive="#FF6A1A"
            emissiveIntensity={2.1}
            roughness={0.5}
          />
        </mesh>
      </group>

      {/* Three Woven Rope & Teak Lounge Chairs circling the Fire Pit */}
      <OutdoorWovenArmchair
        position={[11.1, 0.025, 1.35]}
        rotation={[0, 2.35, 0]}
        accentPillow="#B96545"
      />
      <OutdoorWovenArmchair
        position={[13.85, 0.025, 1.25]}
        rotation={[0, -2.3, 0]}
        accentPillow="#68785B"
      />
      <OutdoorWovenArmchair
        position={[12.45, 0.025, -0.95]}
        rotation={[0, 0.05, 0]}
        accentPillow="#B96545"
      />

      {/* Limestone Corner Planters with Ornamental Cypress & Agave */}
      {[
        { x: 10.35, z: 2.75, cypress: false },
        { x: 14.75, z: 2.75, cypress: true },
        { x: 14.75, z: -4.15, cypress: true },
      ].map((pl, idx) => (
        <group key={`roof-pl-${idx}`} position={[pl.x, 0.025, pl.z]}>
          <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.72, 0.48, 0.72]} />
            <meshStandardMaterial
              map={travertine.map}
              color="#DDD1C0"
              roughness={0.8}
            />
          </mesh>
          <mesh position={[0, 0.46, 0]}>
            <boxGeometry args={[0.62, 0.05, 0.62]} />
            <meshStandardMaterial color="#40352B" roughness={0.95} />
          </mesh>
          {pl.cypress ? (
            <MediterraneanCypress position={[0, 0.48, 0]} scale={0.78} />
          ) : (
            <AgaveAccent position={[0, 0.48, 0]} scale={0.9} />
          )}
        </group>
      ))}
    </group>
  );
}

// Sculpted Honed-Limestone & Teak Courtyard Bench + Lantern Plinth for Front Arrival Lawns
export function CourtyardGardenBenchSet({
  position,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const travertine = useMemo(() => getTravertineTextures(2, 2), []);
  const teak = useMemo(() => getWalnutTextures(1, 1), []);

  return (
    <group position={position} rotation={rotation}>
      {/* Gravel-bordered limestone paver plinth */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[2.8, 0.04, 1.75]} />
        <meshStandardMaterial color="#484540" roughness={0.88} />
      </mesh>
      {/* Twin monolithic travertine bench supports */}
      {[-0.78, 0.78].map((bx, i) => (
        <mesh key={i} position={[bx, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.26, 0.38, 0.56]} />
          <meshStandardMaterial
            map={travertine.map}
            normalMap={travertine.normalMap}
            color="#E8DEC9"
            roughness={0.74}
          />
        </mesh>
      ))}
      {/* Floating slatted teak seat slab */}
      <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.02, 0.065, 0.58]} />
        <meshStandardMaterial map={teak.map} color="#9B6E46" roughness={0.54} />
      </mesh>
      {/* Architectural basalt & glowing amber garden lantern bollard */}
      <group position={[1.22, 0.04, 0.42]}>
        <mesh position={[0, 0.28, 0]} castShadow>
          <boxGeometry args={[0.24, 0.56, 0.24]} />
          <meshStandardMaterial color="#2A2825" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.62, 0]}>
          <boxGeometry args={[0.18, 0.14, 0.18]} />
          <meshStandardMaterial color="#FFF3DC" emissive="#FFBA68" emissiveIntensity={1.55} />
        </mesh>
        <mesh position={[0, 0.71, 0]}>
          <boxGeometry args={[0.25, 0.035, 0.25]} />
          <meshStandardMaterial color="#2A2825" metalness={0.65} roughness={0.35} />
        </mesh>
      </group>
      {/* Terracotta & bronze garden urn + agave */}
      <group position={[-1.18, 0.04, 0.35]}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.16, 0.44, 14]} />
          <meshStandardMaterial color="#AD6042" roughness={0.8} />
        </mesh>
        <AgaveAccent position={[0, 0.44, 0]} scale={0.78} />
      </group>
    </group>
  );
}
