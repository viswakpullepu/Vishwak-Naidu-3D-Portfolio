"use client";

import React, { useMemo } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import {
  createArchPlaqueTexture,
  getFlutedWalnutTextures,
  getMarbleTextures,
  getTravertineTextures,
  getWalnutTextures,
} from "@/lib/textures";

function blockRayClick(e: ThreeEvent<MouseEvent>) {
  e.stopPropagation();
}

function blockRayHover(e: ThreeEvent<PointerEvent>) {
  e.stopPropagation();
  document.body.style.cursor = "auto";
}

function getSkyGradientTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0.0, "#7598B8");
  grad.addColorStop(0.24, "#9EB8CE");
  grad.addColorStop(0.42, "#CDD7DE");
  grad.addColorStop(0.51, "#EBE3D4");
  grad.addColorStop(0.68, "#EFE8D9");
  grad.addColorStop(1.0, "#EFE8D9");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function SkyDome() {
  const skyTex = useMemo(() => getSkyGradientTexture(), []);

  return (
    <mesh position={[0, 2, -2]}>
      <sphereGeometry args={[128, 32, 24]} />
      <meshBasicMaterial map={skyTex} side={THREE.BackSide} fog={false} depthWrite={false} />
    </mesh>
  );
}

function ExteriorSconce({
  position,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow>
        <boxGeometry args={[0.09, 0.34, 0.04]} />
        <meshStandardMaterial color="#272421" metalness={0.72} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0, 0.032]}>
        <boxGeometry args={[0.064, 0.3, 0.018]} />
        <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0, 0.055]}>
        <cylinderGeometry args={[0.036, 0.036, 0.24, 16]} />
        <meshStandardMaterial
          color="#FFF7E4"
          emissive="#FFDCA4"
          emissiveIntensity={1.65}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}

function ExteriorDownlight({ x, z, y }: { x: number; z: number; y: number }) {
  return (
    <group position={[x, y, z]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.058, 0.098, 24]} />
        <meshStandardMaterial color="#C89D54" metalness={0.76} roughness={0.28} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.004, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.058, 24]} />
        <meshStandardMaterial
          color="#FFF7E8"
          emissive="#FFE7C2"
          emissiveIntensity={1.7}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

function CourtyardPlanter({ x, y = 0.0, z }: { x: number; y?: number; z: number }) {
  const travertine = useMemo(() => getTravertineTextures(1, 1), []);
  const foliageClusters: { pos: [number, number, number]; r: number; sx: number; sy: number; c: string }[] = [
    { pos: [-0.28, 0.72, 0.04], r: 0.16, sx: 1.28, sy: 0.72, c: "#4F5F44" },
    { pos: [0.0, 0.86, -0.02], r: 0.19, sx: 1.24, sy: 0.76, c: "#5F7151" },
    { pos: [0.28, 0.71, 0.05], r: 0.15, sx: 1.25, sy: 0.7, c: "#546548" },
    { pos: [-0.14, 0.8, 0.14], r: 0.15, sx: 1.2, sy: 0.68, c: "#687959" },
    { pos: [0.16, 0.79, -0.13], r: 0.16, sx: 1.22, sy: 0.7, c: "#4D5D42" },
    { pos: [-0.22, 0.92, -0.08], r: 0.13, sx: 1.18, sy: 0.68, c: "#687959" },
    { pos: [0.22, 0.93, 0.09], r: 0.13, sx: 1.18, sy: 0.66, c: "#5F7151" },
    { pos: [0.02, 1.0, 0.03], r: 0.14, sx: 1.2, sy: 0.7, c: "#6E805E" },
  ];

  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.04, 0.06, 0.6]} />
        <meshStandardMaterial color="#272421" metalness={0.65} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0.31, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.12, 0.5, 0.68]} />
        <meshStandardMaterial map={travertine.map} normalMap={travertine.normalMap} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.545, 0]}>
        <boxGeometry args={[1.14, 0.022, 0.7]} />
        <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.26} />
      </mesh>
      <mesh position={[0, 0.555, 0]}>
        <boxGeometry args={[0.98, 0.03, 0.56]} />
        <meshStandardMaterial color="#3A3129" roughness={0.95} />
      </mesh>
      <mesh position={[-0.14, 0.69, 0.02]} rotation={[0.06, 0, 0.16]} castShadow>
        <cylinderGeometry args={[0.015, 0.025, 0.28, 10]} />
        <meshStandardMaterial color="#594636" roughness={0.88} />
      </mesh>
      <mesh position={[0.12, 0.71, -0.02]} rotation={[-0.08, 0, -0.18]} castShadow>
        <cylinderGeometry args={[0.015, 0.024, 0.3, 10]} />
        <meshStandardMaterial color="#594636" roughness={0.88} />
      </mesh>
      {foliageClusters.map((leaf, idx) => (
        <mesh
          key={idx}
          position={leaf.pos}
          scale={[leaf.sx, leaf.sy, leaf.sx * 0.9]}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[leaf.r, 1]} />
          <meshStandardMaterial color={leaf.c} roughness={0.88} />
        </mesh>
      ))}
    </group>
  );
}

function CourtyardOliveTree({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  const crownClusters: { pos: [number, number, number]; r: number; sx: number; sy: number; c: string }[] = [
    { pos: [-0.55, 2.55, 0.18], r: 0.48, sx: 1.35, sy: 0.74, c: "#58684D" },
    { pos: [0.48, 2.7, -0.22], r: 0.5, sx: 1.32, sy: 0.76, c: "#657659" },
    { pos: [0.02, 2.95, 0.05], r: 0.56, sx: 1.4, sy: 0.72, c: "#4F5F45" },
    { pos: [-0.24, 3.12, -0.32], r: 0.42, sx: 1.28, sy: 0.7, c: "#6B7C5E" },
    { pos: [0.34, 3.05, 0.36], r: 0.4, sx: 1.25, sy: 0.68, c: "#5C6D50" },
    { pos: [-0.62, 2.86, -0.18], r: 0.38, sx: 1.22, sy: 0.72, c: "#657659" },
    { pos: [0.05, 3.35, -0.04], r: 0.44, sx: 1.32, sy: 0.66, c: "#718264" },
  ];

  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Raised basalt planter ring at base */}
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.78, 0.84, 0.28, 24]} />
        <meshStandardMaterial color="#2C2824" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.27, 0]}>
        <cylinderGeometry args={[0.72, 0.72, 0.04, 24]} />
        <meshStandardMaterial color="#3D342C" roughness={0.95} />
      </mesh>
      {/* Multi-fork architectural trunk */}
      <mesh position={[0, 1.05, 0]} rotation={[0.04, 0, -0.05]} castShadow>
        <cylinderGeometry args={[0.075, 0.13, 1.7, 12]} />
        <meshStandardMaterial color="#584637" roughness={0.9} />
      </mesh>
      <mesh position={[-0.22, 1.98, 0.08]} rotation={[0.1, 0, 0.36]} castShadow>
        <cylinderGeometry args={[0.042, 0.07, 1.05, 10]} />
        <meshStandardMaterial color="#5D4B3B" roughness={0.88} />
      </mesh>
      <mesh position={[0.24, 2.04, -0.1]} rotation={[-0.12, 0, -0.34]} castShadow>
        <cylinderGeometry args={[0.045, 0.072, 1.12, 10]} />
        <meshStandardMaterial color="#584637" roughness={0.88} />
      </mesh>
      <mesh position={[0.04, 2.25, 0.18]} rotation={[0.26, 0, 0.08]} castShadow>
        <cylinderGeometry args={[0.036, 0.056, 0.95, 10]} />
        <meshStandardMaterial color="#614F3E" roughness={0.88} />
      </mesh>
      {/* Layered matte Mediterranean olive canopy */}
      {crownClusters.map((c, idx) => (
        <mesh
          key={idx}
          position={c.pos}
          scale={[c.sx, c.sy, c.sx * 0.92]}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[c.r, 1]} />
          <meshStandardMaterial color={c.c} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function BridgeBollard({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.025, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 0.05, 0.16]} />
        <meshStandardMaterial color="#272421" metalness={0.68} roughness={0.34} />
      </mesh>
      <mesh position={[0, 0.32, 0]} castShadow>
        <boxGeometry args={[0.095, 0.56, 0.095]} />
        <meshStandardMaterial color="#34302B" metalness={0.58} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.63, 0]}>
        <boxGeometry args={[0.075, 0.09, 0.075]} />
        <meshStandardMaterial
          color="#FFF7E2"
          emissive="#FFDFA8"
          emissiveIntensity={1.6}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[0, 0.695, 0]} castShadow>
        <boxGeometry args={[0.13, 0.032, 0.13]} />
        <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.24} />
      </mesh>
    </group>
  );
}

export function VillaExterior() {
  const travertine = useMemo(() => getTravertineTextures(3, 2), []);
  const limestone = useMemo(() => getTravertineTextures(4, 1), []);
  const walnut = useMemo(() => getWalnutTextures(2, 1), []);
  const flutedWalnut = useMemo(() => getFlutedWalnutTextures(3, 1), []);
  const neroMarble = useMemo(() => getMarbleTextures(true), []);

  const entrancePlaque = useMemo(
    () =>
      createArchPlaqueTexture({
        eyebrow: "RESIDENCE // 01",
        title: "Vishwak Pullepu",
        subtitle: "Cybersecurity · Autonomous AI · Systems",
        meta: "HYDERABAD · CVR COLLEGE OF ENGINEERING",
        dark: true,
        width: 1200,
        height: 600,
      }),
    []
  );

  const entranceCrest = useMemo(
    () =>
      createArchPlaqueTexture({
        eyebrow: "ARCHITECTURAL PORTFOLIO",
        title: "8 Curated Wings",
        subtitle: "Credentials · Systems · Achievements · Tools",
        meta: "SCROLL FORWARD TO ENTER RESIDENCE",
        dark: true,
        width: 1200,
        height: 600,
      }),
    []
  );

  // Floating honed-travertine bridge slabs stepping gently toward the arrival landing
  const bridgeTreads = [
    { z: 14.3, y: -0.055 },
    { z: 12.9, y: -0.048 },
    { z: 11.5, y: -0.041 },
    { z: 10.1, y: -0.034 },
    { z: 8.7, y: -0.027 },
    { z: 7.3, y: -0.02 },
  ];

  // Second-story bronze glazing mullions along front gallery wall (z = 4.34)
  const upperGalleryMullions = [-12.2, -9.6, -7.0, -4.4, -1.8, 0.8, 3.4, 6.0, 9.0];

  // Architectural cedar brise-soleil louvers across Left Study Upper Loft (z = 10.55)
  const briseSoleilX = Array.from({ length: 19 }, (_, idx) => -12.3 + idx * 0.44);
  const briseSoleilSideZ = Array.from({ length: 12 }, (_, idx) => 4.85 + idx * 0.48);

  // Pergola timber rafters over Right Courtyard Reflecting Pool
  const pergolaRafterX = Array.from({ length: 14 }, (_, idx) => 4.35 + idx * 0.56);

  return (
    <group onClick={blockRayClick} onPointerOver={blockRayHover}>
      <SkyDome />

      {/* ==================== COURTYARD GROUNDS & PERIMETER SANCTUARY WALLS ==================== */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.22, 4]} receiveShadow>
        <planeGeometry args={[170, 170]} />
        <meshStandardMaterial color="#D6CEBF" roughness={0.94} />
      </mesh>

      {/* Architectural basalt & travertine estate foreground apron */}
      <mesh position={[0, -0.195, 16.2]} receiveShadow>
        <boxGeometry args={[32, 0.04, 3.4]} />
        <meshStandardMaterial map={limestone.map} roughness={0.86} />
      </mesh>

      {/* Courtyard side landscape beds & low manicured privacy boundary walls */}
      <mesh position={[-15.8, 0.58, 12.2]} castShadow receiveShadow>
        <boxGeometry args={[0.38, 1.6, 12.8]} />
        <meshStandardMaterial map={limestone.map} normalMap={limestone.normalMap} roughness={0.78} />
      </mesh>
      <mesh position={[-15.8, 1.4, 12.2]}>
        <boxGeometry args={[0.44, 0.05, 12.9]} />
        <meshStandardMaterial color="#272421" metalness={0.62} roughness={0.38} />
      </mesh>

      <mesh position={[15.5, 0.58, 9.2]} castShadow receiveShadow>
        <boxGeometry args={[0.38, 1.6, 11.4]} />
        <meshStandardMaterial map={limestone.map} normalMap={limestone.normalMap} roughness={0.78} />
      </mesh>
      <mesh position={[15.5, 1.4, 9.2]}>
        <boxGeometry args={[0.44, 0.05, 11.5]} />
        <meshStandardMaterial color="#272421" metalness={0.62} roughness={0.38} />
      </mesh>

      {/* Low clipped Mediterranean rosemary / olive border hedges */}
      <mesh position={[-9.2, -0.02, 13.6]} castShadow receiveShadow>
        <boxGeometry args={[8.8, 0.42, 1.05]} />
        <meshStandardMaterial color="#526246" roughness={0.92} />
      </mesh>
      <mesh position={[12.8, -0.02, 12.6]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.42, 1.25]} />
        <meshStandardMaterial color="#526246" roughness={0.92} />
      </mesh>

      {/* ==================== REFLECTING WATER COURTYARD BASINS ==================== */}
      {/* Recessed dark basalt pool bed & mirror water */}
      <group>
        {/* Left Reflecting Pool along Study East Window & Bridge (x: -3.35..-1.62, z: 6.1..14.8) */}
        <mesh position={[-2.48, -0.205, 10.45]} receiveShadow>
          <boxGeometry args={[1.76, 0.02, 8.7]} />
          <meshStandardMaterial color="#181B1A" roughness={0.85} />
        </mesh>
        <mesh position={[-2.48, -0.085, 10.45]} receiveShadow>
          <boxGeometry args={[1.72, 0.014, 8.6]} />
          <meshPhysicalMaterial
            color="#1E302F"
            roughness={0.05}
            metalness={0.14}
            reflectivity={0.95}
            clearcoat={1.0}
            clearcoatRoughness={0.04}
          />
        </mesh>

        {/* Right L-Shaped Reflecting Pool outside Certifications Window & Pergola */}
        {/* North-east pool wing: x: 1.62..11.8, z: 3.72..10.6 */}
        <mesh position={[6.7, -0.205, 7.16]} receiveShadow>
          <boxGeometry args={[10.16, 0.02, 6.88]} />
          <meshStandardMaterial color="#181B1A" roughness={0.85} />
        </mesh>
        <mesh position={[6.7, -0.085, 7.16]} receiveShadow>
          <boxGeometry args={[10.08, 0.014, 6.76]} />
          <meshPhysicalMaterial
            color="#1E302F"
            roughness={0.05}
            metalness={0.14}
            reflectivity={0.95}
            clearcoat={1.0}
            clearcoatRoughness={0.04}
          />
        </mesh>
        {/* South-east extension flanking bridge: x: 1.62..4.2, z: 10.6..14.8 */}
        <mesh position={[2.91, -0.205, 12.7]} receiveShadow>
          <boxGeometry args={[2.58, 0.02, 4.2]} />
          <meshStandardMaterial color="#181B1A" roughness={0.85} />
        </mesh>
        <mesh position={[2.91, -0.085, 12.7]} receiveShadow>
          <boxGeometry args={[2.52, 0.014, 4.14]} />
          <meshPhysicalMaterial
            color="#1E302F"
            roughness={0.05}
            metalness={0.14}
            reflectivity={0.95}
            clearcoat={1.0}
            clearcoatRoughness={0.04}
          />
        </mesh>

        {/* Honed Dark Basalt Perimeter Pool Coping Curbs */}
        {/* Outer left curb alongside Study East wall */}
        <mesh position={[-3.38, -0.11, 10.45]} castShadow receiveShadow>
          <boxGeometry args={[0.14, 0.2, 8.85]} />
          <meshStandardMaterial color="#272421" roughness={0.62} />
        </mesh>
        {/* South end coping curb along z = 14.88 */}
        <mesh position={[-2.48, -0.11, 14.88]} castShadow receiveShadow>
          <boxGeometry args={[1.94, 0.2, 0.16]} />
          <meshStandardMaterial color="#272421" roughness={0.62} />
        </mesh>
        <mesh position={[2.95, -0.11, 14.88]} castShadow receiveShadow>
          <boxGeometry args={[2.76, 0.2, 0.16]} />
          <meshStandardMaterial color="#272421" roughness={0.62} />
        </mesh>
        <mesh position={[4.26, -0.11, 12.75]} castShadow receiveShadow>
          <boxGeometry args={[0.16, 0.2, 4.4]} />
          <meshStandardMaterial color="#272421" roughness={0.62} />
        </mesh>
        <mesh position={[8.05, -0.11, 10.62]} castShadow receiveShadow>
          <boxGeometry args={[7.74, 0.2, 0.18]} />
          <meshStandardMaterial color="#272421" roughness={0.62} />
        </mesh>
        <mesh position={[11.84, -0.11, 7.16]} castShadow receiveShadow>
          <boxGeometry args={[0.18, 0.2, 7.05]} />
          <meshStandardMaterial color="#272421" roughness={0.62} />
        </mesh>

        {/* Warm underwater amber perimeter reveal strip */}
        <mesh position={[6.7, -0.105, 10.52]}>
          <boxGeometry args={[9.8, 0.015, 0.025]} />
          <meshStandardMaterial color="#FFE1AC" emissive="#FFD494" emissiveIntensity={1.1} />
        </mesh>
      </group>

      {/* ==================== FLOATING TRAVERTINE BRIDGE & ARRIVAL DECK ==================== */}
      {/* Continuous dark bronze recessed spine supporting bridge treads */}
      <mesh position={[0, -0.16, 10.5]} receiveShadow>
        <boxGeometry args={[1.86, 0.12, 8.8]} />
        <meshStandardMaterial color="#272421" roughness={0.55} />
      </mesh>

      {bridgeTreads.map((tread, idx) => (
        <group key={`tread-${idx}`} position={[0, tread.y, tread.z]}>
          {/* Main cantilevered travertine slab */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.92, 0.09, 1.12]} />
            <meshStandardMaterial
              map={travertine.map}
              normalMap={travertine.normalMap}
              roughnessMap={travertine.roughnessMap}
              roughness={0.64}
            />
          </mesh>
          {/* Warm amber under-tread LED wash reflecting across pool water */}
          <mesh position={[0, -0.052, 0.49]}>
            <boxGeometry args={[2.76, 0.014, 0.026]} />
            <meshStandardMaterial color="#FFF7E2" emissive="#FFDFA8" emissiveIntensity={1.65} />
          </mesh>
        </group>
      ))}

      {/* Grand Honed Travertine Arrival Deck spanning Foyer Entry */}
      <mesh position={[0, -0.015, 5.1]} castShadow receiveShadow>
        <boxGeometry args={[6.76, 0.06, 2.3]} />
        <meshStandardMaterial
          map={travertine.map}
          normalMap={travertine.normalMap}
          roughnessMap={travertine.roughnessMap}
          roughness={0.62}
        />
      </mesh>
      <mesh position={[0, -0.052, 6.23]}>
        <boxGeometry args={[6.62, 0.014, 0.026]} />
        <meshStandardMaterial color="#FFF7E2" emissive="#FFDFA8" emissiveIntensity={1.55} />
      </mesh>

      {/* Woven Charcoal-Linen & Brass Exterior Welcome Threshold Mat */}
      <group position={[0, 0.018, 4.72]}>
        <mesh receiveShadow>
          <boxGeometry args={[2.08, 0.01, 0.94]} />
          <meshStandardMaterial color="#B8914A" metalness={0.82} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.004, 0]} receiveShadow>
          <boxGeometry args={[1.98, 0.012, 0.84]} />
          <meshStandardMaterial color="#2D2926" roughness={0.95} />
        </mesh>
      </group>

      {/* Solid Travertine & Brass Threshold Sill under Front Door */}
      <mesh position={[0, 0.002, 4.0]} receiveShadow>
        <boxGeometry args={[1.92, 0.032, 0.28]} />
        <meshStandardMaterial color="#C8BEA9" roughness={0.52} />
      </mesh>
      <mesh position={[0, 0.02, 4.0]}>
        <boxGeometry args={[1.88, 0.006, 0.1]} />
        <meshStandardMaterial color="#C89D54" metalness={0.85} roughness={0.28} />
      </mesh>

      {/* Courtyard Bollard Lanterns flanking Bridge */}
      <BridgeBollard position={[-1.7, -0.14, 7.65]} />
      <BridgeBollard position={[1.7, -0.14, 7.65]} />
      <BridgeBollard position={[-1.7, -0.14, 11.2]} />
      <BridgeBollard position={[1.7, -0.14, 11.2]} />

      {/* Twin Travertine Arrival Planters */}
      <CourtyardPlanter x={-2.58} y={0.015} z={5.85} />
      <CourtyardPlanter x={2.58} y={0.015} z={5.85} />

      {/* ==================== RIGHT COURTYARD TIMBER PERGOLA PAVILION ==================== */}
      <group>
        {/* 4 Travertine pier plinths + dark anodized bronze posts clear of Room 02 picture window */}
        {[
          [4.2, 4.55],
          [11.4, 4.55],
          [4.2, 10.35],
          [11.4, 10.35],
        ].map(([px, pz], idx) => (
          <group key={`pergola-col-${idx}`} position={[px, 0, pz]}>
            <mesh position={[0, -0.06, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.38, 0.28, 0.38]} />
              <meshStandardMaterial color="#272421" roughness={0.58} />
            </mesh>
            <mesh position={[0, 1.62, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.13, 3.28, 0.13]} />
              <meshStandardMaterial color="#272421" metalness={0.68} roughness={0.34} />
            </mesh>
          </group>
        ))}

        {/* Perimeter dark bronze header beams at y = 3.24 */}
        {[4.55, 10.35].map((bz, idx) => (
          <mesh key={`pbeam-x-${idx}`} position={[7.8, 3.24, bz]} castShadow receiveShadow>
            <boxGeometry args={[7.65, 0.18, 0.16]} />
            <meshStandardMaterial color="#272421" metalness={0.65} roughness={0.36} />
          </mesh>
        ))}
        {[4.2, 11.4].map((bx, idx) => (
          <mesh key={`pbeam-z-${idx}`} position={[bx, 3.24, 7.45]} castShadow receiveShadow>
            <boxGeometry args={[0.16, 0.18, 6.1]} />
            <meshStandardMaterial color="#272421" metalness={0.65} roughness={0.36} />
          </mesh>
        ))}

        {/* 14 Warm Oiled Cedar Rafters casting architectural stripe sunlight onto water */}
        {pergolaRafterX.map((rx, idx) => (
          <mesh key={`rafter-${idx}`} position={[rx, 3.31, 7.45]} castShadow receiveShadow>
            <boxGeometry args={[0.065, 0.19, 6.45]} />
            <meshStandardMaterial map={walnut.map} normalMap={walnut.normalMap} roughness={0.48} />
          </mesh>
        ))}
      </group>

      {/* ==================== GROUND-FLOOR ARCHITECTURAL FACADE CLADDING ==================== */}
      {/* 01 Foyer Entry Pavilion Piers, Fluted Transom, Brass Plaques & Cantilevered Canopy */}
      <group>
        {/* Truly Cantilevered Entry Canopy (no front posts blocking pier plaques) */}
        <mesh position={[0, 3.44, 5.4]} castShadow receiveShadow>
          <boxGeometry args={[6.76, 0.28, 2.85]} />
          <meshStandardMaterial
            map={limestone.map}
            normalMap={limestone.normalMap}
            roughness={0.62}
          />
        </mesh>
        <mesh position={[0, 3.36, 6.81]}>
          <boxGeometry args={[6.8, 0.14, 0.05]} />
          <meshStandardMaterial color="#272421" metalness={0.68} roughness={0.35} />
        </mesh>
        <mesh position={[0, 3.285, 5.4]}>
          <boxGeometry args={[6.55, 0.03, 2.68]} />
          <meshStandardMaterial map={walnut.map} roughness={0.46} />
        </mesh>
        <mesh position={[0, 3.29, 6.8]}>
          <boxGeometry args={[6.82, 0.038, 0.06]} />
          <meshStandardMaterial color="#B89049" metalness={0.85} roughness={0.26} />
        </mesh>
        {/* Slim wall-hugged structural bracket fins keeping piers/plaques 100% open */}
        {[-3.32, 3.32].map((cx, i) => (
          <mesh key={`canopy-col-${i}`} position={[cx, 3.32, 4.75]} castShadow>
            <boxGeometry args={[0.1, 0.16, 1.4]} />
            <meshStandardMaterial color="#272421" metalness={0.68} roughness={0.34} />
          </mesh>
        ))}
        <ExteriorDownlight x={-1.4} z={5.45} y={3.268} />
        <ExteriorDownlight x={0} z={5.45} y={3.268} />
        <ExteriorDownlight x={1.4} z={5.45} y={3.268} />
        <pointLight position={[0, 3.05, 5.35]} intensity={2.6} distance={8.5} decay={2} color="#FFE9C7" />

        {/* Fluted Oiled Walnut Transom Frieze above Main Portal */}
        <group position={[0, 2.99, 4.02]}>
          <mesh castShadow>
            <boxGeometry args={[4.98, 0.44, 0.25]} />
            <meshStandardMaterial
              map={flutedWalnut.map}
              normalMap={flutedWalnut.normalMap}
              roughness={0.48}
            />
          </mesh>
          <mesh position={[0, -0.225, 0]}>
            <boxGeometry args={[5.04, 0.03, 0.29]} />
            <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.26} />
          </mesh>
        </group>

        {/* Veined Dark Nero Marquina Monolith Piers, Brass Sconces & Crest Plaques */}
        {[-2.98, 2.98].map((px, i) => (
          <mesh key={`monolith-${i}`} position={[px, 1.8, 4.135]} castShadow receiveShadow>
            <boxGeometry args={[0.92, 3.6, 0.05]} />
            <meshStandardMaterial
              map={neroMarble.map}
              normalMap={neroMarble.normalMap}
              roughness={0.42}
            />
          </mesh>
        ))}
        <ExteriorSconce position={[-2.98, 2.22, 4.175]} />
        <ExteriorSconce position={[2.98, 2.22, 4.175]} />

        <group position={[-2.98, 1.48, 4.175]}>
          <mesh castShadow>
            <boxGeometry args={[0.78, 0.42, 0.034]} />
            <meshStandardMaterial color="#23201D" roughness={0.4} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.019]}>
            <planeGeometry args={[0.72, 0.36]} />
            <meshStandardMaterial map={entranceCrest} roughness={0.45} />
          </mesh>
        </group>
        <group position={[2.98, 1.48, 4.175]}>
          <mesh castShadow>
            <boxGeometry args={[0.78, 0.42, 0.034]} />
            <meshStandardMaterial color="#23201D" roughness={0.4} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.019]}>
            <planeGeometry args={[0.72, 0.36]} />
            <meshStandardMaterial map={entrancePlaque} roughness={0.45} />
          </mesh>
        </group>
      </group>

      {/* 07 Study Wing South Exterior Cladding & Architectural Detailing (z = 11.62) */}
      <group>
        {/* Honed Travertine Lower Datum Plinth */}
        <mesh position={[-9.0, 0.32, 11.635]} castShadow receiveShadow>
          <boxGeometry args={[11.2, 1.08, 0.06]} />
          <meshStandardMaterial
            map={travertine.map}
            normalMap={travertine.normalMap}
            roughness={0.68}
          />
        </mesh>
        {/* Brushed bronze horizontal shadow reveal drip trim */}
        <mesh position={[-9.0, 0.87, 11.655]}>
          <boxGeometry args={[11.24, 0.035, 0.07]} />
          <meshStandardMaterial color="#C89D54" metalness={0.82} roughness={0.28} />
        </mesh>
        {/* Center Oiled Fluted Walnut Architectural Rainscreen Bay */}
        <mesh position={[-9.0, 2.22, 11.635]} castShadow receiveShadow>
          <boxGeometry args={[4.6, 2.66, 0.055]} />
          <meshStandardMaterial
            map={flutedWalnut.map}
            normalMap={flutedWalnut.normalMap}
            roughness={0.52}
          />
        </mesh>
        {/* Honed Limestone Upper Side Cladding Panels flanking Walnut Bay */}
        {[-12.95, -5.05].map((sx, idx) => (
          <mesh key={`study-cladding-${idx}`} position={[sx, 2.22, 11.635]} castShadow receiveShadow>
            <boxGeometry args={[3.3, 2.66, 0.055]} />
            <meshStandardMaterial
              map={limestone.map}
              normalMap={limestone.normalMap}
              roughness={0.74}
            />
          </mesh>
        ))}
        {/* Dark Bronze Ground-Floor Slab Edge Coping Trim */}
        <mesh position={[-9.0, 3.72, 11.67]} castShadow>
          <boxGeometry args={[11.42, 0.24, 0.09]} />
          <meshStandardMaterial color="#272421" metalness={0.64} roughness={0.36} />
        </mesh>
        {/* Study East Window Exterior Bronze Frame & Architectural Honed Travertine Cladding (x = -3.375) */}
        <mesh position={[-3.37, 1.8, 4.35]} castShadow receiveShadow>
          <boxGeometry args={[0.05, 3.6, 1.72]} />
          <meshStandardMaterial map={travertine.map} normalMap={travertine.normalMap} roughness={0.68} />
        </mesh>
        <mesh position={[-3.37, 1.8, 10.62]} castShadow receiveShadow>
          <boxGeometry args={[0.05, 3.6, 2.02]} />
          <meshStandardMaterial map={travertine.map} normalMap={travertine.normalMap} roughness={0.68} />
        </mesh>
        <mesh position={[-3.37, 0.18, 7.4]} receiveShadow>
          <boxGeometry args={[0.05, 0.36, 4.44]} />
          <meshStandardMaterial map={travertine.map} roughness={0.68} />
        </mesh>
        <mesh position={[-3.37, 3.24, 7.4]} castShadow receiveShadow>
          <boxGeometry args={[0.05, 0.68, 4.44]} />
          <meshStandardMaterial map={flutedWalnut.map} normalMap={flutedWalnut.normalMap} roughness={0.5} />
        </mesh>
        <mesh position={[-3.37, 3.72, 7.52]} castShadow>
          <boxGeometry args={[0.09, 0.24, 8.2]} />
          <meshStandardMaterial color="#272421" metalness={0.64} roughness={0.36} />
        </mesh>
        <mesh position={[-3.36, 2.89, 7.4]}>
          <boxGeometry args={[0.06, 0.08, 4.54]} />
          <meshStandardMaterial color="#272421" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[-3.36, 0.38, 7.4]}>
          <boxGeometry args={[0.06, 0.08, 4.54]} />
          <meshStandardMaterial color="#272421" metalness={0.65} roughness={0.35} />
        </mesh>
        {/* Ground Sconces & Trough Planter on Study South Terrace */}
        <ExteriorSconce position={[-12.6, 2.05, 11.685]} />
        <ExteriorSconce position={[-5.4, 2.05, 11.685]} />
        <CourtyardPlanter x={-12.6} y={-0.18} z={12.35} />
        <CourtyardPlanter x={-5.4} y={-0.18} z={12.35} />
      </group>

      {/* 02 Certifications South Facade Piers & Slab Coping Trim (z = 3.63, clear of window x = 5.5..12.7) */}
      <group>
        <mesh position={[4.5, 1.8, 3.635]} castShadow receiveShadow>
          <boxGeometry args={[2.0, 3.6, 0.055]} />
          <meshStandardMaterial
            map={travertine.map}
            normalMap={travertine.normalMap}
            roughness={0.68}
          />
        </mesh>
        <mesh position={[14.18, 1.8, 3.635]} castShadow receiveShadow>
          <boxGeometry args={[2.95, 3.6, 0.055]} />
          <meshStandardMaterial
            map={travertine.map}
            normalMap={travertine.normalMap}
            roughness={0.68}
          />
        </mesh>
        <mesh position={[9.1, 0.16, 3.635]} receiveShadow>
          <boxGeometry args={[7.26, 0.36, 0.055]} />
          <meshStandardMaterial map={travertine.map} roughness={0.68} />
        </mesh>
        <mesh position={[9.52, 3.72, 3.66]} castShadow>
          <boxGeometry args={[12.32, 0.24, 0.09]} />
          <meshStandardMaterial color="#272421" metalness={0.64} roughness={0.36} />
        </mesh>
      </group>

      {/* ==================== SECOND-STORY MODERNIST VILLA PAVILION (y = 3.84..7.22) ==================== */}
      <group>
        {/* 1. Upper Living & Gallery Pavilion Slab (y = 3.845..4.02) */}
        <mesh position={[-1.6, 3.93, -0.3]} castShadow receiveShadow>
          <boxGeometry args={[22.8, 0.17, 9.6]} />
          <meshStandardMaterial map={limestone.map} roughness={0.68} />
        </mesh>
        <mesh position={[-1.6, 3.93, 4.52]}>
          <boxGeometry args={[22.9, 0.19, 0.06]} />
          <meshStandardMaterial color="#272421" metalness={0.66} roughness={0.34} />
        </mesh>

        {/* Warm Textured Second-Story Interior Gallery Backdrop & Architectural Silhouettes */}
        <mesh position={[-1.6, 5.4, 2.25]}>
          <boxGeometry args={[21.4, 2.74, 0.16]} />
          <meshStandardMaterial
            color="#CFC1AE"
            emissive="#FFE7C4"
            emissiveIntensity={0.22}
            roughness={0.82}
          />
        </mesh>
        {/* Warm Fluted Walnut Feature Panel & Gallery Art Silhouettes inside Upper Pavilion */}
        <mesh position={[1.4, 5.4, 2.36]}>
          <boxGeometry args={[6.4, 2.66, 0.05]} />
          <meshStandardMaterial map={flutedWalnut.map} normalMap={flutedWalnut.normalMap} roughness={0.5} />
        </mesh>
        <mesh position={[-6.4, 5.55, 2.36]}>
          <boxGeometry args={[2.1, 1.45, 0.04]} />
          <meshStandardMaterial color="#382F29" roughness={0.45} />
        </mesh>
        <mesh position={[-6.4, 5.55, 2.39]}>
          <planeGeometry args={[1.9, 1.25]} />
          <meshStandardMaterial color="#EFE7D8" roughness={0.78} />
        </mesh>
        {/* Warm Upper Interior Cove Glow Beam */}
        <mesh position={[-1.6, 6.66, 3.3]}>
          <boxGeometry args={[21.2, 0.08, 1.4]} />
          <meshStandardMaterial color="#FFF7E6" emissive="#FFE5BC" emissiveIntensity={1.15} />
        </mesh>
        {/* Low Oiled Walnut Upper Credenza & Sculptural Lamp Silhouettes */}
        <mesh position={[2.2, 4.38, 3.05]} castShadow>
          <boxGeometry args={[4.4, 0.72, 0.56]} />
          <meshStandardMaterial map={walnut.map} roughness={0.44} />
        </mesh>
        <mesh position={[-5.2, 4.42, 3.05]} castShadow>
          <boxGeometry args={[3.2, 0.78, 0.56]} />
          <meshStandardMaterial map={walnut.map} roughness={0.44} />
        </mesh>
        {[-7.2, 4.8, 7.6].map((lx, idx) => (
          <group key={`upper-lamp-${idx}`} position={[lx, 4.02, 3.25]}>
            <mesh position={[0, 0.78, 0]}>
              <cylinderGeometry args={[0.02, 0.025, 1.56, 10]} />
              <meshStandardMaterial color="#C89D54" metalness={0.85} roughness={0.25} />
            </mesh>
            <mesh position={[0, 1.62, 0]}>
              <sphereGeometry args={[0.17, 16, 16]} />
              <meshStandardMaterial color="#FFF6E4" emissive="#FFE0AC" emissiveIntensity={1.5} />
            </mesh>
          </group>
        ))}

        {/* Second-Story End Structural Piers */}
        <mesh position={[-12.6, 5.4, 0.0]} castShadow receiveShadow>
          <boxGeometry args={[0.76, 2.78, 8.9]} />
          <meshStandardMaterial map={travertine.map} normalMap={travertine.normalMap} roughness={0.68} />
        </mesh>
        <mesh position={[9.45, 5.4, -0.3]} castShadow receiveShadow>
          <boxGeometry args={[0.72, 2.78, 9.5]} />
          <meshStandardMaterial map={travertine.map} normalMap={travertine.normalMap} roughness={0.68} />
        </mesh>

        {/* Panoramic Floor-to-Ceiling Bronze Curtain Wall Glass & Mullions (z = 4.34) */}
        <mesh position={[-1.6, 5.4, 4.34]}>
          <boxGeometry args={[21.4, 2.72, 0.032]} />
          <meshPhysicalMaterial
            color="#DCE6EA"
            transparent
            opacity={0.34}
            roughness={0.08}
            reflectivity={0.94}
            metalness={0.12}
          />
        </mesh>
        {upperGalleryMullions.map((mx, idx) => (
          <mesh key={`u-mullion-${idx}`} position={[mx, 5.4, 4.36]} castShadow>
            <boxGeometry args={[0.08, 2.76, 0.1]} />
            <meshStandardMaterial color="#272421" metalness={0.72} roughness={0.3} />
          </mesh>
        ))}
        {/* Horizontal bronze transom mid-rail across panoramic gallery */}
        <mesh position={[-1.6, 4.08, 4.36]}>
          <boxGeometry args={[21.6, 0.08, 0.1]} />
          <meshStandardMaterial color="#272421" metalness={0.72} roughness={0.3} />
        </mesh>

        {/* 2. Left Cantilevered Upper Study Loft + Architectural Cedar Brise-Soleil Fins (x: -14.4..-3.8, z: 4.4..10.7) */}
        {/* Cantilevered Floor Slab */}
        <mesh position={[-9.1, 3.93, 7.55]} castShadow receiveShadow>
          <boxGeometry args={[10.8, 0.17, 6.45]} />
          <meshStandardMaterial map={limestone.map} roughness={0.68} />
        </mesh>
        <mesh position={[-9.1, 3.93, 10.79]}>
          <boxGeometry args={[10.86, 0.19, 0.06]} />
          <meshStandardMaterial color="#272421" metalness={0.66} roughness={0.34} />
        </mesh>
        {/* Solid structural west masonry blade wall (x = -13.6) */}
        <mesh position={[-13.55, 5.4, 7.5]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 2.78, 6.3]} />
          <meshStandardMaterial map={travertine.map} normalMap={travertine.normalMap} roughness={0.68} />
        </mesh>
        {/* Backlit Studio Glazing inside Brise-Soleil Loggia */}
        <mesh position={[-8.3, 5.4, 9.75]}>
          <boxGeometry args={[8.9, 2.68, 0.04]} />
          <meshPhysicalMaterial
            color="#DCE6EA"
            transparent
            opacity={0.38}
            roughness={0.08}
            reflectivity={0.92}
          />
        </mesh>
        <mesh position={[-8.3, 5.4, 8.8]}>
          <boxGeometry args={[8.6, 2.68, 0.14]} />
          <meshStandardMaterial
            color="#E5DBCA"
            emissive="#FFF0D6"
            emissiveIntensity={0.38}
            roughness={0.8}
          />
        </mesh>
        {/* Sculptural Vertical Cedar Brise-Soleil Screen (South Face + East Return) */}
        {briseSoleilX.map((fx, idx) => (
          <mesh key={`fin-s-${idx}`} position={[fx, 5.4, 10.62]} castShadow receiveShadow>
            <boxGeometry args={[0.065, 2.74, 0.28]} />
            <meshStandardMaterial map={walnut.map} normalMap={walnut.normalMap} roughness={0.48} />
          </mesh>
        ))}
        {briseSoleilSideZ.map((fz, idx) => (
          <mesh key={`fin-e-${idx}`} position={[-4.02, 5.4, fz]} castShadow receiveShadow>
            <boxGeometry args={[0.28, 2.74, 0.065]} />
            <meshStandardMaterial map={walnut.map} normalMap={walnut.normalMap} roughness={0.48} />
          </mesh>
        ))}

        {/* 3. Right Upper Roof Terrace Lounge over Certifications Wing (x: +9.6..+15.4, z: -5.4..+3.45) */}
        <mesh position={[12.5, 3.895, -0.9]} receiveShadow>
          <boxGeometry args={[5.8, 0.09, 8.7]} />
          <meshStandardMaterial map={travertine.map} normalMap={travertine.normalMap} roughness={0.68} />
        </mesh>
        {/* Frameless Glass Balustrade + Dark Bronze Cap Rail */}
        <mesh position={[12.5, 4.44, 3.42]}>
          <boxGeometry args={[5.76, 1.02, 0.032]} />
          <meshPhysicalMaterial
            color="#E2EAEF"
            transparent
            opacity={0.32}
            roughness={0.08}
            reflectivity={0.94}
          />
        </mesh>
        <mesh position={[15.38, 4.44, -0.9]}>
          <boxGeometry args={[0.032, 1.02, 8.68]} />
          <meshPhysicalMaterial
            color="#E2EAEF"
            transparent
            opacity={0.32}
            roughness={0.08}
            reflectivity={0.94}
          />
        </mesh>
        <mesh position={[12.5, 4.96, 3.42]}>
          <boxGeometry args={[5.82, 0.045, 0.06]} />
          <meshStandardMaterial color="#272421" metalness={0.72} roughness={0.3} />
        </mesh>
        <mesh position={[15.38, 4.96, -0.9]}>
          <boxGeometry args={[0.06, 0.045, 8.74]} />
          <meshStandardMaterial color="#272421" metalness={0.72} roughness={0.3} />
        </mesh>
        {/* Upper Roof Terrace Architectural Linear Olive Planter */}
        <CourtyardPlanter x={11.8} y={3.94} z={2.55} />

        {/* 4. Sweeping Cantilevered Honed-Limestone & Cedar Roof Canopy (y = 6.78..7.22) */}
        {/* Main Pavilion Deep Roof Overhang (x: -14.8..11.2, z: -5.5..6.0) */}
        <mesh position={[-1.8, 7.0, 0.25]} castShadow receiveShadow>
          <boxGeometry args={[26.0, 0.42, 11.5]} />
          <meshStandardMaterial
            map={limestone.map}
            normalMap={limestone.normalMap}
            roughness={0.62}
          />
        </mesh>
        {/* Knife-Edge Bronze Fascia Crown around Main Roof */}
        <mesh position={[-1.8, 7.0, 6.02]}>
          <boxGeometry args={[26.06, 0.14, 0.05]} />
          <meshStandardMaterial color="#272421" metalness={0.68} roughness={0.32} />
        </mesh>
        {/* Warm Walnut Plank Soffit & Glowing Cove under Cantilevered Main Roof */}
        <mesh position={[-1.8, 6.78, 0.35]}>
          <boxGeometry args={[25.6, 0.03, 11.1]} />
          <meshStandardMaterial map={walnut.map} roughness={0.46} />
        </mesh>
        <mesh position={[-1.6, 6.76, 5.15]}>
          <boxGeometry args={[23.2, 0.016, 0.045]} />
          <meshStandardMaterial color="#FFF7E2" emissive="#FFE1AC" emissiveIntensity={1.35} />
        </mesh>

        {/* Left Study Wing Cantilevered Roof Continuation (x: -14.8..-3.4, z: 5.9..11.55) */}
        <mesh position={[-9.1, 7.0, 8.72]} castShadow receiveShadow>
          <boxGeometry args={[11.4, 0.42, 5.65]} />
          <meshStandardMaterial
            map={limestone.map}
            normalMap={limestone.normalMap}
            roughness={0.62}
          />
        </mesh>
        <mesh position={[-9.1, 7.0, 11.57]}>
          <boxGeometry args={[11.46, 0.14, 0.05]} />
          <meshStandardMaterial color="#272421" metalness={0.68} roughness={0.32} />
        </mesh>
        <mesh position={[-9.1, 6.78, 8.65]}>
          <boxGeometry args={[11.0, 0.03, 5.3]} />
          <meshStandardMaterial map={walnut.map} roughness={0.46} />
        </mesh>
        <mesh position={[-8.9, 6.76, 10.95]}>
          <boxGeometry args={[9.8, 0.016, 0.045]} />
          <meshStandardMaterial color="#FFF7E2" emissive="#FFE1AC" emissiveIntensity={1.35} />
        </mesh>

        {/* Recessed Soffit Downlights along Upper Cantilevers */}
        {[-10.5, -6.5, -2.5, 1.5, 5.5, 8.8].map((dx, i) => (
          <ExteriorDownlight key={`u-dl-${i}`} x={dx} z={5.15} y={6.765} />
        ))}
        {[-11.2, -7.8, -5.0].map((dx, i) => (
          <ExteriorDownlight key={`s-dl-${i}`} x={dx} z={10.95} y={6.765} />
        ))}
      </group>

      {/* ==================== ARCHITECTURAL SPECIMEN COURTYARD TREES ==================== */}
      <CourtyardOliveTree position={[-4.4, -0.2, 14.3]} scale={0.92} />
      <CourtyardOliveTree position={[12.8, -0.2, 11.6]} scale={1.06} />
      <CourtyardOliveTree position={[13.4, -0.2, 6.8]} scale={0.98} />
    </group>
  );
}
