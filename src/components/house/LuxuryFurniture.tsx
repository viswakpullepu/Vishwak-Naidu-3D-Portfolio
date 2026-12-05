"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import {
  getMarbleTextures,
  getWalnutTextures,
  getWovenRugTextures,
} from "@/lib/textures";

// Woven architectural area rug with low physical pile thickness
export function WovenRug({
  position,
  width,
  depth,
  baseHex = "#DCD2C2",
  borderHex = "#5A4738",
  accentHex = "#A16207",
  nameKey = "default",
}: {
  position: [number, number, number];
  width: number;
  depth: number;
  baseHex?: string;
  borderHex?: string;
  accentHex?: string;
  nameKey?: string;
}) {
  const tex = useMemo(
    () => getWovenRugTextures(baseHex, borderHex, accentHex, nameKey),
    [baseHex, borderHex, accentHex, nameKey]
  );

  return (
    <mesh position={[position[0], 0.006, position[2]]} receiveShadow>
      <boxGeometry args={[width, 0.012, depth]} />
      <meshStandardMaterial
        map={tex.map}
        normalMap={tex.normalMap}
        roughnessMap={tex.roughnessMap}
        roughness={0.94}
      />
    </mesh>
  );
}

// Tailored modern luxury sofa (low-profile architectural back so wall art remains clear)
export function LuxurySofa({
  position,
  rotation = [0, 0, 0],
  fabricHex = "#6E5849",
  width = 2.2,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  fabricHex?: string;
  width?: number;
}) {
  const walnut = useMemo(() => getWalnutTextures(1, 1), []);
  const cushionW = (width - 0.24) / 2;

  return (
    <group position={position} rotation={rotation}>
      {/* Walnut architectural plinth base */}
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.07, 0.88]} />
        <meshStandardMaterial map={walnut.map} roughness={0.44} />
      </mesh>
      {/* Brushed brass recessed legs */}
      {[
        [-width / 2 + 0.12, 0.055, 0.34],
        [width / 2 - 0.12, 0.055, 0.34],
        [-width / 2 + 0.12, 0.055, -0.34],
        [width / 2 - 0.12, 0.055, -0.34],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} position={[lx, ly, lz]} castShadow>
          <cylinderGeometry args={[0.022, 0.018, 0.11, 12]} />
          <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.24} />
        </mesh>
      ))}
      {/* Seat cushions */}
      {[-cushionW / 2 - 0.015, cushionW / 2 + 0.015].map((cx, i) => (
        <mesh key={i} position={[cx, 0.28, 0.04]} castShadow receiveShadow>
          <boxGeometry args={[cushionW, 0.2, 0.78]} />
          <meshStandardMaterial color={fabricHex} roughness={0.88} />
        </mesh>
      ))}
      {/* Low sculpted backrest */}
      <mesh position={[0, 0.52, -0.34]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.56, 0.18]} />
        <meshStandardMaterial color={fabricHex} roughness={0.88} />
      </mesh>
      {/* Wide tailored armrests */}
      {[-width / 2 + 0.075, width / 2 - 0.075].map((ax, i) => (
        <mesh key={i} position={[ax, 0.42, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.15, 0.42, 0.86]} />
          <meshStandardMaterial color={fabricHex} roughness={0.88} />
        </mesh>
      ))}
      {/* Accent throw pillows */}
      <mesh position={[-width / 2 + 0.32, 0.48, -0.15]} rotation={[0.18, 0.25, -0.15]} castShadow>
        <boxGeometry args={[0.34, 0.32, 0.1]} />
        <meshStandardMaterial color="#DFD5C5" roughness={0.9} />
      </mesh>
      <mesh position={[width / 2 - 0.32, 0.48, -0.15]} rotation={[0.18, -0.25, 0.15]} castShadow>
        <boxGeometry args={[0.34, 0.32, 0.1]} />
        <meshStandardMaterial color="#A47449" roughness={0.86} />
      </mesh>
    </group>
  );
}

// Sculpted bouclé or cognac leather lounge armchair
export function AccentArmchair({
  position,
  rotation = [0, 0, 0],
  fabricHex = "#E4DDD1",
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  fabricHex?: string;
}) {
  const walnut = useMemo(() => getWalnutTextures(1, 1), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.18, 0]} castShadow>
        <boxGeometry args={[0.74, 0.06, 0.72]} />
        <meshStandardMaterial map={walnut.map} roughness={0.44} />
      </mesh>
      {[
        [-0.3, 0.08, 0.28],
        [0.3, 0.08, 0.28],
        [-0.3, 0.08, -0.28],
        [0.3, 0.08, -0.28],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} position={[lx, ly, lz]} castShadow>
          <cylinderGeometry args={[0.02, 0.016, 0.16, 12]} />
          <meshStandardMaterial map={walnut.map} roughness={0.46} />
        </mesh>
      ))}
      <mesh position={[0, 0.31, 0.03]} castShadow receiveShadow>
        <boxGeometry args={[0.68, 0.2, 0.66]} />
        <meshStandardMaterial color={fabricHex} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.56, -0.26]} castShadow receiveShadow>
        <boxGeometry args={[0.74, 0.48, 0.16]} />
        <meshStandardMaterial color={fabricHex} roughness={0.9} />
      </mesh>
      {[-0.32, 0.32].map((ax, i) => (
        <mesh key={i} position={[ax, 0.44, 0]} castShadow>
          <boxGeometry args={[0.11, 0.34, 0.66]} />
          <meshStandardMaterial color={fabricHex} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

// Round veined marble & brushed brass coffee table
export function MarbleCoffeeTable({
  position,
  darkMarble = false,
  radius = 0.62,
  height = 0.4,
}: {
  position: [number, number, number];
  darkMarble?: boolean;
  radius?: number;
  height?: number;
}) {
  const marble = useMemo(() => getMarbleTextures(darkMarble), [darkMarble]);
  return (
    <group position={position}>
      <mesh position={[0, height - 0.025, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, 0.042, 48]} />
        <meshStandardMaterial
          map={marble.map}
          roughnessMap={marble.roughnessMap}
          roughness={0.22}
          metalness={0.05}
        />
      </mesh>
      {/* Chamfered brass collar */}
      <mesh position={[0, height - 0.052, 0]}>
        <cylinderGeometry args={[radius * 0.94, radius * 0.94, 0.014, 48]} />
        <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
      </mesh>
      {/* Sculptural fluted pedestal cylinder */}
      <mesh position={[0, (height - 0.05) / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius * 0.28, radius * 0.36, height - 0.05, 24]} />
        <meshStandardMaterial color="#272320" roughness={0.5} metalness={0.2} />
      </mesh>
    </group>
  );
}

// Tufted cognac leather gallery bench with brass base
export function LeatherGalleryBench({
  position,
  rotation = [0, 0, 0],
  width = 2.1,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
}) {
  const walnut = useMemo(() => getWalnutTextures(1, 1), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.14, 0.62]} />
        <meshStandardMaterial color="#7C4D2B" roughness={0.58} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0.33, 0]} castShadow>
        <boxGeometry args={[width - 0.08, 0.045, 0.56]} />
        <meshStandardMaterial map={walnut.map} roughness={0.44} />
      </mesh>
      {[-width / 2 + 0.18, width / 2 - 0.18].map((lx, i) => (
        <mesh key={i} position={[lx, 0.16, 0]} castShadow>
          <boxGeometry args={[0.06, 0.32, 0.48]} />
          <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.24} />
        </mesh>
      ))}
    </group>
  );
}

// Ergonomic walnut & leather studio chair for Deployments & Workshop
export function StudioChair({
  position,
  rotation = [0, 0, 0],
  leatherHex = "#6A4228",
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  leatherHex?: string;
}) {
  const walnut = useMemo(() => getWalnutTextures(1, 1), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.44, 0]} castShadow>
        <boxGeometry args={[0.5, 0.07, 0.48]} />
        <meshStandardMaterial color={leatherHex} roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.72, -0.21]} castShadow>
        <boxGeometry args={[0.48, 0.48, 0.065]} />
        <meshStandardMaterial map={walnut.map} roughness={0.44} />
      </mesh>
      <mesh position={[0, 0.72, -0.175]}>
        <boxGeometry args={[0.42, 0.42, 0.025]} />
        <meshStandardMaterial color={leatherHex} roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.026, 0.026, 0.4, 16]} />
        <meshStandardMaterial color="#272421" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.025, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.025, 5]} />
        <meshStandardMaterial color="#272421" metalness={0.75} roughness={0.28} />
      </mesh>
    </group>
  );
}

// Brass drafting bar stool for Skills Workshop oak bench
export function DraftingStool({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.62, 0]} castShadow>
        <cylinderGeometry args={[0.19, 0.19, 0.06, 28]} />
        <meshStandardMaterial color="#6A4228" roughness={0.58} />
      </mesh>
      <mesh position={[0, 0.31, 0]} castShadow>
        <cylinderGeometry args={[0.024, 0.03, 0.6, 16]} />
        <meshStandardMaterial color="#272421" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.14, 0.012, 12, 32]} />
        <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.2, 0.22, 0.03, 24]} />
        <meshStandardMaterial color="#272421" metalness={0.75} roughness={0.3} />
      </mesh>
    </group>
  );
}

// Architectural brushed-brass ring chandelier with warm halo glow
export function BrassRingChandelier({
  position,
  radius = 0.85,
  dropY = 3.05,
}: {
  position: [number, number, number];
  radius?: number;
  dropY?: number;
}) {
  const cableLen = Math.max(0.2, 3.6 - dropY);
  return (
    <group position={[position[0], dropY, position[2]]}>
      <mesh position={[0, cableLen, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.04, 24]} />
        <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.24} />
      </mesh>
      {[0, Math.PI * 0.66, Math.PI * 1.33].map((ang, i) => (
        <mesh
          key={i}
          position={[Math.cos(ang) * radius * 0.75, cableLen / 2, Math.sin(ang) * radius * 0.75]}
        >
          <cylinderGeometry args={[0.005, 0.005, cableLen, 8]} />
          <meshStandardMaterial color="#272421" metalness={0.7} roughness={0.35} />
        </mesh>
      ))}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[radius, 0.026, 16, 64]} />
        <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh position={[0, -0.016, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.014, 12, 64]} />
        <meshStandardMaterial
          color="#FFF7E2"
          emissive="#FFE4B5"
          emissiveIntensity={1.6}
        />
      </mesh>
    </group>
  );
}

// Brass & linen floor reading lamp
export function BrassFloorLamp({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.02, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.18, 0.04, 28]} />
        <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.78, 0]} castShadow>
        <cylinderGeometry args={[0.016, 0.018, 1.52, 16]} />
        <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.24} />
      </mesh>
      <mesh position={[0, 1.56, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.24, 0.3, 32]} />
        <meshStandardMaterial
          color="#F5EFE4"
          emissive="#FFE6BD"
          emissiveIntensity={0.45}
          roughness={0.85}
        />
      </mesh>
    </group>
  );
}

// Soft architectural linen window drapery panels with mounting brackets & brass finials
export function LinenCurtainPair({
  position,
  rotation = [0, 0, 0],
  span = 3.2,
  height = 2.8,
  color = "#E4DCD0",
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  span?: number;
  height?: number;
  color?: string;
}) {
  const rodY = height + 0.14;
  return (
    <group position={position} rotation={rotation}>
      {/* Matte bronze curtain rod */}
      <mesh position={[0, rodY, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.015, 0.015, span + 0.52, 14]} />
        <meshStandardMaterial color="#2C2824" metalness={0.72} roughness={0.34} />
      </mesh>
      {/* Architectural wall-mount rod brackets & brass end finials */}
      {[-span / 2 - 0.12, span / 2 + 0.12].map((bx, i) => (
        <group key={`bracket-${i}`}>
          <mesh position={[bx, rodY, -0.06]} castShadow>
            <boxGeometry args={[0.024, 0.042, 0.12]} />
            <meshStandardMaterial color="#2C2824" metalness={0.75} roughness={0.32} />
          </mesh>
          <mesh position={[bx * ((span / 2 + 0.27) / (span / 2 + 0.12)), rodY, 0]}>
            <sphereGeometry args={[0.028, 16, 16]} />
            <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
          </mesh>
        </group>
      ))}
      {/* Left & Right tailored pleated linen drapery wings */}
      {[-span / 2 + 0.22, span / 2 - 0.22].map((cx, i) => (
        <group key={i} position={[cx, height / 2 + 0.08, 0]}>
          {[-0.22, -0.11, 0, 0.11, 0.22].map((fx, fi) => (
            <mesh key={fi} position={[fx, 0, (fi % 2) * 0.018]} castShadow>
              <cylinderGeometry args={[0.068, 0.082, height, 18]} />
              <meshStandardMaterial color={color} roughness={0.94} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

// Realistic indoor potted architectural olive tree with organic multi-tier leaf canopy
export function IndoorOliveTree({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  const canopyClusters: { pos: [number, number, number]; r: number; sx: number; sy: number; c: string }[] = [
    { pos: [0, 1.58, 0], r: 0.22, sx: 1.25, sy: 0.72, c: "#5D6B51" },
    { pos: [0.22, 1.46, 0.08], r: 0.18, sx: 1.2, sy: 0.68, c: "#6A7A5D" },
    { pos: [-0.21, 1.43, -0.07], r: 0.19, sx: 1.22, sy: 0.7, c: "#536047" },
    { pos: [0.06, 1.4, 0.2], r: 0.16, sx: 1.15, sy: 0.66, c: "#6A7A5D" },
    { pos: [-0.08, 1.53, -0.17], r: 0.17, sx: 1.18, sy: 0.68, c: "#5D6B51" },
    { pos: [0.16, 1.66, -0.1], r: 0.15, sx: 1.24, sy: 0.65, c: "#67765A" },
    { pos: [-0.15, 1.62, 0.12], r: 0.15, sx: 1.2, sy: 0.65, c: "#536047" },
    { pos: [0.02, 1.72, 0.02], r: 0.14, sx: 1.15, sy: 0.64, c: "#6A7A5D" },
  ];

  return (
    <group position={position} scale={scale}>
      {/* Fluted stone planter pot & top lip */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.23, 0.17, 0.5, 28]} />
        <meshStandardMaterial color="#D8CFC2" roughness={0.74} />
      </mesh>
      <mesh position={[0, 0.495, 0]} castShadow>
        <cylinderGeometry args={[0.242, 0.236, 0.032, 28]} />
        <meshStandardMaterial color="#DFD7CA" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.505, 0]}>
        <cylinderGeometry args={[0.21, 0.21, 0.022, 24]} />
        <meshStandardMaterial color="#3A3129" roughness={0.96} />
      </mesh>
      {/* Natural forked wooden trunk & limbs */}
      <mesh position={[0, 0.92, 0]} rotation={[0.04, 0, 0.05]} castShadow>
        <cylinderGeometry args={[0.022, 0.042, 0.94, 14]} />
        <meshStandardMaterial color="#594636" roughness={0.88} />
      </mesh>
      <mesh position={[0.11, 1.26, 0.04]} rotation={[0.08, 0, -0.44]} castShadow>
        <cylinderGeometry args={[0.012, 0.022, 0.44, 10]} />
        <meshStandardMaterial color="#594636" roughness={0.88} />
      </mesh>
      <mesh position={[-0.1, 1.22, -0.05]} rotation={[-0.12, 0, 0.4]} castShadow>
        <cylinderGeometry args={[0.012, 0.02, 0.42, 10]} />
        <meshStandardMaterial color="#594636" roughness={0.88} />
      </mesh>
      <mesh position={[0.04, 1.38, -0.06]} rotation={[-0.28, 0, -0.18]} castShadow>
        <cylinderGeometry args={[0.01, 0.016, 0.34, 10]} />
        <meshStandardMaterial color="#594636" roughness={0.88} />
      </mesh>
      {/* Flattened olive-leaf boughs */}
      {canopyClusters.map((leaf, idx) => (
        <mesh
          key={idx}
          position={leaf.pos}
          scale={[leaf.sx, leaf.sy, leaf.sx * 0.92]}
          castShadow
        >
          <dodecahedronGeometry args={[leaf.r, 1]} />
          <meshStandardMaterial color={leaf.c} roughness={0.88} />
        </mesh>
      ))}
    </group>
  );
}
