"use client";

import React, { useMemo, useRef } from "react";
import { type ThreeEvent, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  getFlutedWalnutTextures,
  getLimewashPlasterTextures,
  getOakFloorTextures,
  getVenetianPlasterTextures,
  getWalnutTextures,
} from "@/lib/textures";
import {
  AccentArmchair,
  BrassRingChandelier,
  IndoorOliveTree,
  LinenCurtainPair,
  LuxurySofa,
  MarbleCoffeeTable,
  WovenRug,
} from "./LuxuryFurniture";
import { UPPER_FLOOR_Y } from "./CentralStaircase";
import { VillaExterior } from "./VillaExterior";

interface Opening {
  from: number;
  to: number;
  bottomY: number;
  topY: number;
  kind: "door" | "window";
  casing?: "walnut" | "oak";
}

interface WallProps {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  height?: number;
  thickness?: number;
  openings?: Opening[];
}

const WALL_HEIGHT = 3.6;
const UPPER_WALL_HEIGHT = 3.38;
const WALL_THICK = 0.22;

function blockRayClick(e: ThreeEvent<MouseEvent>) {
  e.stopPropagation();
}

function blockRayHover(e: ThreeEvent<PointerEvent>) {
  e.stopPropagation();
  document.body.style.cursor = "auto";
}

function WallWithOpenings({
  x1,
  z1,
  x2,
  z2,
  height = WALL_HEIGHT,
  thickness = WALL_THICK,
  openings = [],
}: WallProps) {
  const plaster = useMemo(() => getLimewashPlasterTextures(2, 1), []);
  const walnut = useMemo(() => getWalnutTextures(1, 1), []);

  const dx = x2 - x1;
  const dz = z2 - z1;
  const totalLen = Math.hypot(dx, dz);
  const angle = Math.atan2(-dz, dx);

  const sorted = useMemo(
    () => [...openings].sort((a, b) => a.from - b.from),
    [openings]
  );

  const piers = useMemo(() => {
    const segs: { start: number; end: number }[] = [];
    let cursor = 0;
    for (const op of sorted) {
      if (op.from > cursor + 0.01) {
        segs.push({ start: cursor, end: op.from });
      }
      cursor = Math.max(cursor, op.to);
    }
    if (cursor < totalLen - 0.01) {
      segs.push({ start: cursor, end: totalLen });
    }
    return segs;
  }, [sorted, totalLen]);

  return (
    <group
      position={[x1, 0, z1]}
      rotation={[0, angle, 0]}
      onClick={blockRayClick}
      onPointerOver={blockRayHover}
    >
      {/* Continuous ceiling crown molding across entire wall prevents segment seams */}
      <mesh position={[totalLen / 2, height - 0.05, 0]}>
        <boxGeometry args={[totalLen, 0.1, thickness + 0.024]} />
        <meshStandardMaterial color="#D5CCB9" roughness={0.72} />
      </mesh>

      {piers.map((seg, i) => {
        const w = seg.end - seg.start;
        const cx = (seg.start + seg.end) / 2;
        return (
          <group key={`pier-${i}`}>
            <mesh position={[cx, height / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, height, thickness]} />
              <meshStandardMaterial
                map={plaster.map}
                normalMap={plaster.normalMap}
                normalScale={new THREE.Vector2(0.32, 0.32)}
                roughnessMap={plaster.roughnessMap}
                roughness={0.86}
              />
            </mesh>
            {/* Dark walnut architectural baseboard */}
            <mesh position={[cx, 0.055, 0]} receiveShadow>
              <boxGeometry args={[w, 0.11, thickness + 0.028]} />
              <meshStandardMaterial map={walnut.map} roughness={0.48} />
            </mesh>
          </group>
        );
      })}

      {sorted.map((op, i) => {
        const w = op.to - op.from;
        const cx = (op.from + op.to) / 2;
        const headerH = height - op.topY;

        return (
          <group key={`op-${i}`}>
            {headerH > 0.02 && (
              <mesh position={[cx, op.topY + headerH / 2, 0]} castShadow receiveShadow>
                <boxGeometry args={[w, headerH, thickness]} />
                <meshStandardMaterial
                  map={plaster.map}
                  normalMap={plaster.normalMap}
                  normalScale={new THREE.Vector2(0.32, 0.32)}
                  roughness={0.86}
                />
              </mesh>
            )}

            {op.bottomY > 0.02 && (
              <group>
                <mesh position={[cx, op.bottomY / 2, 0]} castShadow receiveShadow>
                  <boxGeometry args={[w, op.bottomY, thickness]} />
                  <meshStandardMaterial
                    map={plaster.map}
                    normalMap={plaster.normalMap}
                    normalScale={new THREE.Vector2(0.38, 0.38)}
                    roughness={0.86}
                  />
                </mesh>
                <mesh position={[cx, 0.055, 0]} receiveShadow>
                  <boxGeometry args={[w, 0.11, thickness + 0.028]} />
                  <meshStandardMaterial map={walnut.map} roughness={0.48} />
                </mesh>
                <mesh position={[cx, op.bottomY + 0.015, 0]} castShadow receiveShadow>
                  <boxGeometry args={[w + 0.06, 0.032, thickness + 0.06]} />
                  <meshStandardMaterial color="#C8BEA9" roughness={0.5} />
                </mesh>
              </group>
            )}

            {op.kind === "door" ? (
              (() => {
                const isOak = op.casing === "oak";
                const casingDepth = isOak ? thickness + 0.068 : thickness + 0.045;
                const jambW = isOak ? 0.08 : 0.06;
                const jambMatProps = isOak
                  ? {
                      color: "#B48C5C",
                      normalMap: walnut.normalMap,
                      roughnessMap: walnut.roughnessMap,
                      roughness: 0.44,
                    }
                  : {
                      map: walnut.map,
                      roughness: 0.44,
                    };
                return (
                  <group>
                    <mesh position={[op.from + jambW / 2, op.topY / 2, 0]} castShadow>
                      <boxGeometry args={[jambW, op.topY, casingDepth]} />
                      <meshStandardMaterial {...jambMatProps} />
                    </mesh>
                    <mesh position={[op.to - jambW / 2, op.topY / 2, 0]} castShadow>
                      <boxGeometry args={[jambW, op.topY, casingDepth]} />
                      <meshStandardMaterial {...jambMatProps} />
                    </mesh>
                    <mesh position={[cx, op.topY - jambW / 2, 0]} castShadow>
                      <boxGeometry args={[w, jambW, casingDepth]} />
                      <meshStandardMaterial {...jambMatProps} />
                    </mesh>
                    {isOak && (
                      <>
                        <mesh position={[op.from + jambW + 0.006, (op.topY - jambW) / 2, 0]}>
                          <boxGeometry args={[0.012, op.topY - jambW, casingDepth - 0.02]} />
                          <meshStandardMaterial color="#C89D54" metalness={0.85} roughness={0.26} />
                        </mesh>
                        <mesh position={[op.to - jambW - 0.006, (op.topY - jambW) / 2, 0]}>
                          <boxGeometry args={[0.012, op.topY - jambW, casingDepth - 0.02]} />
                          <meshStandardMaterial color="#C89D54" metalness={0.85} roughness={0.26} />
                        </mesh>
                        <mesh position={[cx, op.topY - jambW - 0.006, 0]}>
                          <boxGeometry args={[w - jambW * 2, 0.012, casingDepth - 0.02]} />
                          <meshStandardMaterial color="#C89D54" metalness={0.85} roughness={0.26} />
                        </mesh>
                      </>
                    )}
                  </group>
                );
              })()
            ) : (
              <group>
                {[-w / 2 + 0.025, w / 2 - 0.025, 0].map((mx, mi) => (
                  <mesh
                    key={mi}
                    position={[cx + mx, (op.bottomY + op.topY) / 2, 0]}
                    castShadow
                  >
                    <boxGeometry args={[0.045, op.topY - op.bottomY, thickness * 0.45]} />
                    <meshStandardMaterial color="#272421" roughness={0.4} metalness={0.6} />
                  </mesh>
                ))}
                <mesh position={[cx, op.topY - 0.025, 0]}>
                  <boxGeometry args={[w, 0.045, thickness * 0.45]} />
                  <meshStandardMaterial color="#272421" roughness={0.4} metalness={0.6} />
                </mesh>
                <mesh position={[cx, (op.bottomY + op.topY) / 2, 0]}>
                  <boxGeometry args={[w, op.topY - op.bottomY, 0.026]} />
                  <meshStandardMaterial
                    color="#E8F0F4"
                    transparent
                    opacity={0.24}
                    roughness={0.06}
                    metalness={0.18}
                  />
                </mesh>
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
}

// Thin interior luxury colored plaster / fluted wall cladding panel (clears 0.22m wall by 1.2cm)
function InteriorAccentPanel({
  position,
  rotation = [0, 0, 0],
  width,
  height = 3.38,
  materialMap,
  wainscot = true,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  width: number;
  height?: number;
  materialMap: { map: THREE.Texture; normalMap: THREE.Texture; roughnessMap: THREE.Texture };
  wainscot?: boolean;
}) {
  const walnut = useMemo(() => getWalnutTextures(1, 1), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, height / 2 + 0.11, 0]} receiveShadow>
        <boxGeometry args={[width, height, 0.016]} />
        <meshStandardMaterial
          map={materialMap.map}
          normalMap={materialMap.normalMap}
          normalScale={new THREE.Vector2(0.45, 0.45)}
          roughnessMap={materialMap.roughnessMap}
          roughness={0.78}
        />
      </mesh>
      {wainscot && (
        <mesh position={[0, 0.96, 0.012]} castShadow>
          <boxGeometry args={[width, 0.045, 0.022]} />
          <meshStandardMaterial map={walnut.map} roughness={0.44} />
        </mesh>
      )}
    </group>
  );
}

function RecessedDownlight({ x, z, y = 3.58 }: { x: number; z: number; y?: number }) {
  return (
    <group position={[x, y, z]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.06, 0.1, 24]} />
        <meshStandardMaterial color="#C89D54" metalness={0.7} roughness={0.3} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.005, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.06, 24]} />
        <meshStandardMaterial
          color="#FFF7E8"
          emissive="#FFE7C2"
          emissiveIntensity={1.6}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

export function HouseArchitecture({
  scrollProgressRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const doorPivotRef = useRef<THREE.Group>(null);
  const pocketDoorRef = useRef<THREE.Group>(null);

  const oakFloorMain = useMemo(() => getOakFloorTextures(6, 6), []);
  const oakFloorWing = useMemo(() => getOakFloorTextures(4, 4), []);
  const walnut = useMemo(() => getWalnutTextures(1, 1), []);
  const flutedWalnut = useMemo(() => getFlutedWalnutTextures(3, 1), []);

  // Curated luxury interior Venetian plaster palettes per room
  const sagePlaster = useMemo(
    () => getVenetianPlasterTextures("#4E5D52", "#3D4A40", "sage", 3, 1),
    []
  );
  const slatePlaster = useMemo(
    () => getVenetianPlasterTextures("#2A3139", "#1E242B", "slate", 3, 1),
    []
  );
  const terracottaPlaster = useMemo(
    () => getVenetianPlasterTextures("#8C5B47", "#734635", "terracotta", 4, 1),
    []
  );
  const espressoObsidianPlaster = useMemo(
    () => getVenetianPlasterTextures("#25201D", "#1A1614", "espresso-obsidian", 4, 1),
    []
  );
  const forestTealPlaster = useMemo(
    () => getVenetianPlasterTextures("#334440", "#263431", "forest-teal", 3, 1),
    []
  );
  const studyUmberPlaster = useMemo(
    () => getVenetianPlasterTextures("#5E453B", "#49342C", "study-umber", 3, 1),
    []
  );
  const cashmerePlaster = useMemo(
    () => getVenetianPlasterTextures("#DDD4C5", "#CEC2B0", "cashmere", 2, 1),
    []
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = scrollProgressRef.current;

    if (doorPivotRef.current) {
      const openPhase = THREE.MathUtils.clamp((t - 0.015) / 0.054, 0, 1);
      const eased = 1 - Math.pow(1 - openPhase, 3);
      const targetRot = eased * (Math.PI * 0.52);
      doorPivotRef.current.rotation.y = THREE.MathUtils.lerp(
        doorPivotRef.current.rotation.y,
        targetRot,
        1 - Math.exp(-10 * dt)
      );
    }

    if (pocketDoorRef.current) {
      const slidePhase = THREE.MathUtils.clamp((t - 0.385) / 0.055, 0, 1);
      const easedSlide = 1 - Math.pow(1 - slidePhase, 2);
      pocketDoorRef.current.position.x = THREE.MathUtils.lerp(
        pocketDoorRef.current.position.x,
        -10.55 - easedSlide * 1.45,
        1 - Math.exp(-9 * dt)
      );
    }
  });

  return (
    <group>
      <VillaExterior />

      {/* ==================== GROUND FLOOR HARDWOOD FLOORS (y = 0) ==================== */}
      {/* Center Foyer + Stair Atrium Hallway + North Cross-Gallery */}
      <mesh position={[0, -0.02, -7.25]} receiveShadow>
        <boxGeometry args={[7.0, 0.04, 22.5]} />
        <meshStandardMaterial
          map={oakFloorMain.map}
          normalMap={oakFloorMain.normalMap}
          normalScale={new THREE.Vector2(0.55, 0.55)}
          roughnessMap={oakFloorMain.roughnessMap}
          roughness={0.48}
        />
      </mesh>
      {/* East Wing (02 Certifications + 03 Deployments) */}
      <mesh position={[9.5, -0.02, -7.5]} receiveShadow>
        <boxGeometry args={[12.0, 0.04, 22.0]} />
        <meshStandardMaterial
          map={oakFloorMain.map}
          normalMap={oakFloorMain.normalMap}
          normalScale={new THREE.Vector2(0.55, 0.55)}
          roughnessMap={oakFloorMain.roughnessMap}
          roughness={0.48}
        />
      </mesh>
      {/* West Wing (04 Skills Atelier + North Gallery Link + Courtyard Conservatory) */}
      <mesh position={[-9.0, -0.02, -3.5]} receiveShadow>
        <boxGeometry args={[11.0, 0.04, 30.0]} />
        <meshStandardMaterial
          map={oakFloorMain.map}
          normalMap={oakFloorMain.normalMap}
          normalScale={new THREE.Vector2(0.55, 0.55)}
          roughnessMap={oakFloorMain.roughnessMap}
          roughness={0.48}
        />
      </mesh>

      {/* Flush Brushed-Brass Doorway Thresholds (Level 1) */}
      <mesh position={[3.5, 0.003, -0.8]} receiveShadow>
        <boxGeometry args={[0.24, 0.008, 2.82]} />
        <meshStandardMaterial color="#C89D54" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[9.7, 0.003, -6.5]} receiveShadow>
        <boxGeometry args={[3.02, 0.008, 0.24]} />
        <meshStandardMaterial color="#C89D54" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[3.5, 0.003, -15.5]} receiveShadow>
        <boxGeometry args={[0.24, 0.008, 3.02]} />
        <meshStandardMaterial color="#C89D54" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[-9.0, 0.003, -16.0]} receiveShadow>
        <boxGeometry args={[3.02, 0.008, 0.24]} />
        <meshStandardMaterial color="#C89D54" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[-9.0, 0.003, -6.0]} receiveShadow>
        <boxGeometry args={[3.02, 0.008, 0.24]} />
        <meshStandardMaterial color="#C89D54" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[-3.5, 0.003, -5.0]} receiveShadow>
        <boxGeometry args={[0.24, 0.008, 1.65]} />
        <meshStandardMaterial color="#C89D54" metalness={0.82} roughness={0.28} />
      </mesh>

      {/* ==================== GROUND CEILING / MID-STRUCTURE SLABS (with Central Stairwell Cutout) ==================== */}
      {/* Front Foyer & Upper Projects Deck (z: -4.1..4.25, stops clear of Stair Well z=-4.1..-12.6) */}
      <mesh position={[0, WALL_HEIGHT + 0.12, 0.075]} receiveShadow>
        <boxGeometry args={[7.3, 0.24, 8.35]} />
        <meshStandardMaterial color="#EAE3D6" roughness={0.9} />
      </mesh>
      {/* East Wing Ceiling Slab (x: 3.35..15.65, z: -18.65..3.65) */}
      <mesh position={[9.5, WALL_HEIGHT + 0.12, -7.5]} receiveShadow>
        <boxGeometry args={[12.3, 0.24, 22.3]} />
        <meshStandardMaterial color="#EAE3D6" roughness={0.9} />
      </mesh>
      {/* West Wing Ceiling Slab (x: -14.65..-3.35, z: -18.65..11.65) */}
      <mesh position={[-9.0, WALL_HEIGHT + 0.12, -3.5]} receiveShadow>
        <boxGeometry args={[11.3, 0.24, 30.3]} />
        <meshStandardMaterial color="#EAE3D6" roughness={0.9} />
      </mesh>
      {/* Rear Center Cross-Gallery Ceiling / Mezzanine Support Slab (x: -3.5..3.5, z: -18.65..-12.45) */}
      <mesh position={[0, WALL_HEIGHT + 0.12, -15.55]} receiveShadow>
        <boxGeometry args={[7.0, 0.24, 6.2]} />
        <meshStandardMaterial color="#EAE3D6" roughness={0.9} />
      </mesh>
      {/* Narrow side soffit strips flanking Staircase Well walls (x: -3.5..-2.25 and +2.25..+3.5) */}
      {[-2.88, 2.88].map((sx, idx) => (
        <mesh key={`well-side-${idx}`} position={[sx, WALL_HEIGHT + 0.12, -8.3]} receiveShadow>
          <boxGeometry args={[1.25, 0.24, 8.6]} />
          <meshStandardMaterial color="#EAE3D6" roughness={0.9} />
        </mesh>
      ))}

      {/* Ground Skylights & Downlights */}
      <mesh position={[9.5, WALL_HEIGHT - 0.008, -1.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.4, 3.2]} />
        <meshStandardMaterial color="#FFFDF7" emissive="#FFF8EB" emissiveIntensity={0.62} />
      </mesh>
      <mesh position={[9.5, WALL_HEIGHT - 0.008, -12.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.4, 3.2]} />
        <meshStandardMaterial color="#FFFDF7" emissive="#FFF8EB" emissiveIntensity={0.58} />
      </mesh>
      <mesh position={[-9.0, WALL_HEIGHT - 0.008, -11.0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.2, 3.2]} />
        <meshStandardMaterial color="#FFFDF7" emissive="#FFF8EB" emissiveIntensity={0.58} />
      </mesh>
      <mesh position={[-9.0, WALL_HEIGHT - 0.008, 6.0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.2, 3.2]} />
        <meshStandardMaterial color="#FFFDF7" emissive="#FFF8EB" emissiveIntensity={0.58} />
      </mesh>

      {[
        [0, 1.5],
        [0, -1.5],
        [0, -5.0],
        [0, -15.5],
        [-3.0, -15.5],
        [-9.0, -17.2],
        [-9.0, -5.0],
        [6.5, -1.0],
        [11.5, -1.0],
        [9.7, -5.0],
        [9.7, -9.5],
        [11.5, -13.5],
        [6.5, -13.0],
        [-7.4, -8.5],
        [-7.4, -13.5],
        [-12.6, -8.5],
        [-12.6, -13.5],
        [-9.0, 1.5],
        [-9.0, 9.2],
      ].map(([lx, lz], i) => (
        <RecessedDownlight key={`gdl-${i}`} x={lx} z={lz} />
      ))}

      {/* ==================== GROUND INTERIOR VENETIAN PLASTER ZONES ==================== */}
      {/* Room 01 Foyer */}
      <InteriorAccentPanel
        position={[0, 0, -3.88]}
        width={4.0}
        materialMap={flutedWalnut}
        wainscot={false}
      />
      <InteriorAccentPanel
        position={[-3.38, 0, 0]}
        rotation={[0, Math.PI / 2, 0]}
        width={7.82}
        materialMap={cashmerePlaster}
      />

      {/* Room 02 Certifications */}
      <InteriorAccentPanel
        position={[15.38, 0, -1.5]}
        rotation={[0, -Math.PI / 2, 0]}
        width={9.84}
        materialMap={sagePlaster}
      />
      <InteriorAccentPanel
        position={[5.87, 0, -6.38]}
        width={4.62}
        materialMap={sagePlaster}
      />
      <InteriorAccentPanel
        position={[13.32, 0, -6.38]}
        width={4.22}
        materialMap={sagePlaster}
      />

      {/* Room 03 Deployments */}
      <InteriorAccentPanel
        position={[15.38, 0, -12.5]}
        rotation={[0, -Math.PI / 2, 0]}
        width={11.84}
        materialMap={slatePlaster}
      />
      <InteriorAccentPanel
        position={[13.32, 0, -6.62]}
        rotation={[0, Math.PI, 0]}
        width={4.22}
        materialMap={flutedWalnut}
        wainscot={false}
      />

      {/* Room 04 Skills & Tools Atelier (x: -14.5..-3.5, z: -16.0..-6.0) */}
      <InteriorAccentPanel
        position={[-3.62, 0, -11.0]}
        rotation={[0, -Math.PI / 2, 0]}
        width={9.84}
        materialMap={forestTealPlaster}
      />
      <InteriorAccentPanel
        position={[-12.465, 0, -15.88]}
        width={3.9}
        materialMap={forestTealPlaster}
      />
      <InteriorAccentPanel
        position={[-5.535, 0, -15.88]}
        width={3.9}
        materialMap={forestTealPlaster}
      />
      <InteriorAccentPanel
        position={[-12.465, 0, -6.12]}
        rotation={[0, Math.PI, 0]}
        width={3.9}
        materialMap={forestTealPlaster}
      />
      <InteriorAccentPanel
        position={[-5.535, 0, -6.12]}
        rotation={[0, Math.PI, 0]}
        width={3.9}
        materialMap={forestTealPlaster}
      />
      <InteriorAccentPanel
        position={[-14.38, 0, -14.415]}
        rotation={[0, Math.PI / 2, 0]}
        width={3.01}
        materialMap={forestTealPlaster}
      />
      <InteriorAccentPanel
        position={[-14.38, 0, -10.8]}
        rotation={[0, Math.PI / 2, 0]}
        width={4.24}
        height={1.03}
        materialMap={forestTealPlaster}
      />
      <InteriorAccentPanel
        position={[-14.38, 0, -7.385]}
        rotation={[0, Math.PI / 2, 0]}
        width={2.61}
        materialMap={forestTealPlaster}
      />

      {/* Ground Left Courtyard Garden Conservatory (x: -14.5..-3.5, z: -6.0..11.5) */}
      <InteriorAccentPanel
        position={[-12.6, 0, 11.38]}
        rotation={[0, Math.PI, 0]}
        width={3.62}
        materialMap={studyUmberPlaster}
      />
      <InteriorAccentPanel
        position={[-9.0, 0, 11.38]}
        rotation={[0, Math.PI, 0]}
        width={3.62}
        materialMap={flutedWalnut}
        wainscot={false}
      />
      <InteriorAccentPanel
        position={[-5.4, 0, 11.38]}
        rotation={[0, Math.PI, 0]}
        width={3.62}
        materialMap={studyUmberPlaster}
      />
      {/* Warm Ground Garden Conservatory Lounge & Botanical Decor */}
      <group>
        <WovenRug
          position={[-9.0, 0, 6.2]}
          width={6.6}
          depth={5.4}
          baseHex="#DFD5C4"
          borderHex="#5B4136"
          accentHex="#92400E"
          nameKey="conservatory"
        />
        <BrassRingChandelier position={[-9.0, 0, 6.2]} radius={0.82} dropY={3.06} />
        <LinenCurtainPair
          position={[-14.3, 0, 7.4]}
          rotation={[0, Math.PI / 2, 0]}
          span={4.3}
          height={2.8}
          color="#DDD4C5"
        />
        <LinenCurtainPair
          position={[-3.7, 0, 7.4]}
          rotation={[0, -Math.PI / 2, 0]}
          span={4.3}
          height={2.8}
          color="#DDD4C5"
        />
        <LuxurySofa
          position={[-5.45, 0, 6.8]}
          rotation={[0, -1.75, 0]}
          fabricHex="#6F4C3E"
          width={2.1}
        />
        <MarbleCoffeeTable position={[-6.85, 0, 6.5]} darkMarble={false} radius={0.46} height={0.4} />
        <AccentArmchair position={[-11.9, 0, 5.8]} rotation={[0, 1.45, 0]} fabricHex="#DFD5C4" />
        <IndoorOliveTree position={[-13.4, 0, 10.1]} scale={1.08} />
        <IndoorOliveTree position={[-4.55, 0, 10.1]} scale={1.0} />
      </group>

      {/* ==================== GROUND FLOOR WALLS & DOORWAYS ==================== */}
      <WallWithOpenings
        x1={-3.5}
        z1={4.0}
        x2={3.5}
        z2={4.0}
        openings={[
          { from: 1.05, to: 2.45, bottomY: 0.16, topY: 2.75, kind: "window" },
          { from: 2.55, to: 4.45, bottomY: 0.0, topY: 2.75, kind: "door" },
          { from: 4.55, to: 5.95, bottomY: 0.16, topY: 2.75, kind: "window" },
        ]}
      />

      {/* Animated Coffered Walnut & Brass Architectural Front Door */}
      <group
        ref={doorPivotRef}
        position={[-0.95, 0, 4.0]}
        onClick={blockRayClick}
        onPointerOver={blockRayHover}
      >
        <mesh position={[0.93, 1.37, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.86, 2.72, 0.082]} />
          <meshStandardMaterial
            map={walnut.map}
            normalMap={walnut.normalMap}
            roughnessMap={walnut.roughnessMap}
            roughness={0.42}
          />
        </mesh>
        {[0.58, 1.37, 2.16].map((py, idx) => (
          <group key={`door-coffer-${idx}`} position={[1.08, py, 0]}>
            <mesh>
              <boxGeometry args={[0.92, 0.64, 0.088]} />
              <meshStandardMaterial color="#C89D54" metalness={0.84} roughness={0.28} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.88, 0.6, 0.094]} />
              <meshStandardMaterial color="#4B3423" roughness={0.46} />
            </mesh>
          </group>
        ))}
        <mesh position={[0.93, 0.09, 0]}>
          <boxGeometry args={[1.86, 0.16, 0.09]} />
          <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.28} />
        </mesh>
        <mesh position={[0.34, 1.4, 0]}>
          <boxGeometry args={[0.24, 2.24, 0.09]} />
          <meshStandardMaterial
            color="#EBF1F4"
            transparent
            opacity={0.44}
            roughness={0.12}
            metalness={0.16}
          />
        </mesh>
        {[0.66, 1.15, 1.65, 2.14].map((my, idx) => (
          <mesh key={`muntin-${idx}`} position={[0.34, my, 0]}>
            <boxGeometry args={[0.26, 0.022, 0.098]} />
            <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.26} />
          </mesh>
        ))}
        {[0.084, -0.084].map((zOff, i) => (
          <group key={`pull-${i}`}>
            <mesh position={[1.66, 1.35, zOff]} castShadow>
              <cylinderGeometry args={[0.02, 0.02, 1.48, 16]} />
              <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
            </mesh>
            {[0.82, 1.35, 1.88].map((sy, si) => (
              <mesh key={`st-${si}`} position={[1.66, sy, zOff * 0.56]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.012, 0.012, 0.06, 12]} />
                <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Foyer North Wall with Twin Glass Sidelights previewing Central Staircase */}
      <WallWithOpenings
        x1={-3.5}
        z1={-4.0}
        x2={3.5}
        z2={-4.0}
        openings={[
          { from: 0.35, to: 1.45, bottomY: 0.35, topY: 2.9, kind: "window" },
          { from: 5.55, to: 6.65, bottomY: 0.35, topY: 2.9, kind: "window" },
        ]}
      />
      <WallWithOpenings x1={-3.5} z1={-4.0} x2={-3.5} z2={4.0} />
      <WallWithOpenings
        x1={-3.5}
        z1={-6.0}
        x2={-3.5}
        z2={-4.0}
        openings={[{ from: 0.2, to: 1.85, bottomY: 0, topY: 2.85, kind: "door" }]}
      />
      <WallWithOpenings
        x1={3.5}
        z1={-6.5}
        x2={3.5}
        z2={4.0}
        openings={[{ from: 4.3, to: 7.1, bottomY: 0, topY: 2.8, kind: "door" }]}
      />
      <WallWithOpenings
        x1={3.5}
        z1={3.5}
        x2={15.5}
        z2={3.5}
        openings={[{ from: 2.0, to: 9.2, bottomY: 0.35, topY: 2.95, kind: "window" }]}
      />
      <WallWithOpenings x1={15.5} z1={-18.5} x2={15.5} z2={3.5} />
      <WallWithOpenings
        x1={3.5}
        z1={-6.5}
        x2={15.5}
        z2={-6.5}
        openings={[{ from: 4.7, to: 7.7, bottomY: 0, topY: 2.8, kind: "door" }]}
      />
      <WallWithOpenings
        x1={3.5}
        z1={-18.5}
        x2={15.5}
        z2={-18.5}
        openings={[{ from: 2.1, to: 9.9, bottomY: 0.45, topY: 3.0, kind: "window" }]}
      />
      {/* 03 Deployments West Door at z = -15.5 (clears Stair Rear Partition z=-12.65) */}
      <WallWithOpenings
        x1={3.5}
        z1={-18.5}
        x2={3.5}
        z2={-6.5}
        openings={[{ from: 1.5, to: 4.5, bottomY: 0, topY: 2.85, kind: "door" }]}
      />
      <WallWithOpenings
        x1={-14.5}
        z1={-18.5}
        x2={3.5}
        z2={-18.5}
        openings={[
          { from: 1.5, to: 7.5, bottomY: 2.35, topY: 3.28, kind: "window" },
          { from: 10.5, to: 16.5, bottomY: 2.35, topY: 3.28, kind: "window" },
        ]}
      />
      {/* 04 Skills & Tools Perimeter Walls (z = -16.0..-6.0) */}
      <WallWithOpenings x1={-14.5} z1={-18.5} x2={-14.5} z2={-16.0} />
      <WallWithOpenings x1={-3.5} z1={-16.0} x2={-3.5} z2={-6.0} />
      <WallWithOpenings
        x1={-14.5}
        z1={-16.0}
        x2={-3.5}
        z2={-16.0}
        openings={[{ from: 4.0, to: 7.0, bottomY: 0, topY: 2.8, kind: "door" }]}
      />
      <WallWithOpenings
        x1={-14.5}
        z1={-16.0}
        x2={-14.5}
        z2={-6.0}
        openings={[{ from: 3.1, to: 7.3, bottomY: 1.15, topY: 2.95, kind: "window" }]}
      />
      <WallWithOpenings
        x1={-14.5}
        z1={-6.0}
        x2={-3.5}
        z2={-6.0}
        openings={[{ from: 4.0, to: 7.0, bottomY: 0, topY: 2.8, kind: "door" }]}
      />

      {/* Sliding Oak & Glass Pocket Door into Garden Conservatory */}
      <group
        ref={pocketDoorRef}
        position={[-10.55, 0, -6.0]}
        onClick={blockRayClick}
        onPointerOver={blockRayHover}
      >
        <mesh position={[0.75, 1.39, 0]} castShadow>
          <boxGeometry args={[1.55, 2.76, 0.055]} />
          <meshStandardMaterial map={walnut.map} roughness={0.46} />
        </mesh>
        <mesh position={[0.75, 1.4, 0]}>
          <boxGeometry args={[1.18, 2.38, 0.062]} />
          <meshStandardMaterial color="#EBF1F4" transparent opacity={0.36} roughness={0.12} metalness={0.15} />
        </mesh>
      </group>

      {/* Ground Left Conservatory Courtyard Walls & Windows (z = -6.0..11.5) */}
      <WallWithOpenings
        x1={-14.5}
        z1={-6.0}
        x2={-14.5}
        z2={11.5}
        openings={[{ from: 11.2, to: 15.6, bottomY: 0.4, topY: 2.85, kind: "window" }]}
      />
      <WallWithOpenings
        x1={-3.5}
        z1={3.5}
        x2={-3.5}
        z2={11.5}
        openings={[{ from: 1.7, to: 6.1, bottomY: 0.4, topY: 2.85, kind: "window" }]}
      />
      <WallWithOpenings x1={-14.5} z1={11.5} x2={-3.5} z2={11.5} />

      {/* ==================== UPPER FLOOR LEVEL (y = 4.02..7.40, height = 3.38) ==================== */}
      <group position={[0, UPPER_FLOOR_Y, 0]}>
        {/* Upper Hardwood Finished Flooring */}
        {/* Upper Mezzanine Overlook (x: -3.5..3.5, z: -18.5..-12.45) */}
        <mesh position={[0, -0.015, -15.475]} receiveShadow>
          <boxGeometry args={[7.0, 0.03, 6.05]} />
          <meshStandardMaterial
            map={oakFloorWing.map}
            normalMap={oakFloorWing.normalMap}
            normalScale={new THREE.Vector2(0.55, 0.55)}
            roughnessMap={oakFloorWing.roughnessMap}
            roughness={0.48}
          />
        </mesh>
        {/* Side Mezzanine Walkways flanking Stair Void (x: -3.5..-2.25 and +2.25..+3.5) */}
        {[-2.88, 2.88].map((mx, idx) => (
          <mesh key={`uf-side-${idx}`} position={[mx, -0.015, -8.3]} receiveShadow>
            <boxGeometry args={[1.25, 0.03, 8.6]} />
            <meshStandardMaterial map={oakFloorWing.map} roughness={0.48} />
          </mesh>
        ))}
        {/* 05 Achievements Hall Upper Deck (x: 3.5..12.5, z: -18.5..-6.5) */}
        <mesh position={[8.0, -0.015, -12.5]} receiveShadow>
          <boxGeometry args={[9.0, 0.03, 12.0]} />
          <meshStandardMaterial
            map={oakFloorMain.map}
            normalMap={oakFloorMain.normalMap}
            normalScale={new THREE.Vector2(0.55, 0.55)}
            roughnessMap={oakFloorMain.roughnessMap}
            roughness={0.48}
          />
        </mesh>
        {/* 06 Greatest Projects Upper Front Panoramic Salon (x: -3.8..9.45, z: -4.2..4.25 + Alcove -6.5..-4.2) */}
        <mesh position={[2.82, -0.015, 0.025]} receiveShadow>
          <boxGeometry args={[13.25, 0.03, 8.45]} />
          <meshStandardMaterial
            map={oakFloorMain.map}
            normalMap={oakFloorMain.normalMap}
            normalScale={new THREE.Vector2(0.55, 0.55)}
            roughnessMap={oakFloorMain.roughnessMap}
            roughness={0.48}
          />
        </mesh>
        <mesh position={[6.475, -0.015, -5.35]} receiveShadow>
          <boxGeometry args={[5.95, 0.03, 2.3]} />
          <meshStandardMaterial map={oakFloorWing.map} roughness={0.48} />
        </mesh>
        {/* 07 Private Study & Resume Upper Loft (x: -14.2..-3.65, z: -1.2..10.45) */}
        <mesh position={[-8.925, -0.015, 4.625]} receiveShadow>
          <boxGeometry args={[10.55, 0.03, 11.65]} />
          <meshStandardMaterial
            map={oakFloorWing.map}
            normalMap={oakFloorWing.normalMap}
            normalScale={new THREE.Vector2(0.55, 0.55)}
            roughnessMap={oakFloorWing.roughnessMap}
            roughness={0.48}
          />
        </mesh>

        {/* Flush Brushed-Brass Doorway Thresholds (Upper Level) */}
        <mesh position={[3.5, 0.003, -12.5]} receiveShadow>
          <boxGeometry args={[0.24, 0.008, 3.02]} />
          <meshStandardMaterial color="#C89D54" metalness={0.82} roughness={0.28} />
        </mesh>
        <mesh position={[8.1, 0.003, -6.5]} receiveShadow>
          <boxGeometry args={[2.62, 0.008, 0.24]} />
          <meshStandardMaterial color="#C89D54" metalness={0.82} roughness={0.28} />
        </mesh>
        <mesh position={[-3.72, 0.003, 1.3]} receiveShadow>
          <boxGeometry args={[0.24, 0.008, 2.82]} />
          <meshStandardMaterial color="#C89D54" metalness={0.82} roughness={0.28} />
        </mesh>

        {/* Upper Floor Interior Finish Ceilings (y_local = 3.38 => y_world = 7.40, zero Z-fight below VillaExterior roofs at 7.40+) */}
        <mesh position={[4.5, UPPER_WALL_HEIGHT - 0.01, -15.5]} receiveShadow>
          <boxGeometry args={[16.2, 0.02, 6.0]} />
          <meshStandardMaterial color="#EAE3D6" roughness={0.9} />
        </mesh>
        <mesh position={[8.0, UPPER_WALL_HEIGHT - 0.01, -9.5]} receiveShadow>
          <boxGeometry args={[9.2, 0.02, 6.0]} />
          <meshStandardMaterial color="#EAE3D6" roughness={0.9} />
        </mesh>
        <mesh position={[2.8, UPPER_WALL_HEIGHT - 0.01, 0.0]} receiveShadow>
          <boxGeometry args={[13.4, 0.02, 8.6]} />
          <meshStandardMaterial color="#EAE3D6" roughness={0.9} />
        </mesh>
        <mesh position={[6.475, UPPER_WALL_HEIGHT - 0.01, -5.35]} receiveShadow>
          <boxGeometry args={[6.0, 0.02, 2.35]} />
          <meshStandardMaterial color="#EAE3D6" roughness={0.9} />
        </mesh>
        <mesh position={[-8.95, UPPER_WALL_HEIGHT - 0.01, 4.65]} receiveShadow>
          <boxGeometry args={[10.6, 0.02, 11.7]} />
          <meshStandardMaterial color="#EAE3D6" roughness={0.9} />
        </mesh>

        {/* Upper Skylights */}
        <mesh position={[8.0, UPPER_WALL_HEIGHT - 0.008, -12.5]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.2, 3.2]} />
          <meshStandardMaterial color="#FFFDF7" emissive="#FFF8EB" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[2.4, UPPER_WALL_HEIGHT - 0.008, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.8, 3.2]} />
          <meshStandardMaterial color="#FFFDF7" emissive="#FFF8EB" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[-8.9, UPPER_WALL_HEIGHT - 0.008, 6.4]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.2, 3.0]} />
          <meshStandardMaterial color="#FFFDF7" emissive="#FFF8EB" emissiveIntensity={0.58} />
        </mesh>

        {[
          [0, -15.4],
          [5.6, -15.6],
          [5.6, -9.4],
          [10.6, -15.6],
          [10.6, -9.4],
          [8.1, -5.0],
          [-1.4, -2.0],
          [2.0, -2.0],
          [5.6, -2.0],
          [-1.4, 2.2],
          [2.0, 2.2],
          [5.6, 2.2],
          [-8.85, 2.5],
          [-8.85, 8.2],
        ].map(([lx, lz], i) => (
          <RecessedDownlight key={`udl-${i}`} x={lx} z={lz} y={UPPER_WALL_HEIGHT - 0.02} />
        ))}

        {/* Upper Luxury Venetian Plaster Accent Walls (height = 3.16 clear under 3.38 wall ceiling) */}
        {/* 05 Achievements Hall (x: 3.5..12.5, z: -18.5..-6.5) */}
        <InteriorAccentPanel
          position={[4.285, 0, -18.38]}
          width={1.39}
          height={3.16}
          materialMap={terracottaPlaster}
        />
        <InteriorAccentPanel
          position={[8.0, 0, -18.38]}
          width={6.08}
          height={2.05}
          materialMap={terracottaPlaster}
        />
        <InteriorAccentPanel
          position={[11.715, 0, -18.38]}
          width={1.39}
          height={3.16}
          materialMap={terracottaPlaster}
        />
        <InteriorAccentPanel
          position={[5.05, 0, -6.62]}
          rotation={[0, Math.PI, 0]}
          width={3.1}
          height={3.16}
          materialMap={terracottaPlaster}
        />
        <InteriorAccentPanel
          position={[10.95, 0, -6.62]}
          rotation={[0, Math.PI, 0]}
          width={2.9}
          height={3.16}
          materialMap={terracottaPlaster}
        />
        <InteriorAccentPanel
          position={[12.38, 0, -12.5]}
          rotation={[0, -Math.PI / 2, 0]}
          width={11.8}
          height={3.16}
          materialMap={terracottaPlaster}
        />
        <InteriorAccentPanel
          position={[3.62, 0, -16.3]}
          rotation={[0, Math.PI / 2, 0]}
          width={4.2}
          height={3.16}
          materialMap={terracottaPlaster}
        />
        <InteriorAccentPanel
          position={[3.62, 0, -8.8]}
          rotation={[0, Math.PI / 2, 0]}
          width={4.4}
          height={3.16}
          materialMap={terracottaPlaster}
        />

        {/* 06 Greatest Projects Upper Panoramic Salon (x: -3.8..9.45, z: -4.2..4.25) */}
        <InteriorAccentPanel
          position={[-0.15, 0, -4.08]}
          width={7.15}
          height={3.16}
          materialMap={espressoObsidianPlaster}
        />
        <InteriorAccentPanel
          position={[9.31, 0, -1.1]}
          rotation={[0, -Math.PI / 2, 0]}
          width={10.5}
          height={3.16}
          materialMap={flutedWalnut}
          wainscot={false}
        />
        <InteriorAccentPanel
          position={[-3.68, 0, -2.15]}
          rotation={[0, Math.PI / 2, 0]}
          width={3.9}
          height={3.16}
          materialMap={espressoObsidianPlaster}
        />
        <InteriorAccentPanel
          position={[-3.68, 0, 3.45]}
          rotation={[0, Math.PI / 2, 0]}
          width={1.45}
          height={3.16}
          materialMap={espressoObsidianPlaster}
        />

        {/* 07 Private Study Upper Loft Feature Wall (z = 10.33 & West Bookcases) */}
        <InteriorAccentPanel
          position={[-12.45, 0, 10.33]}
          rotation={[0, Math.PI, 0]}
          width={3.62}
          height={3.16}
          materialMap={studyUmberPlaster}
        />
        <InteriorAccentPanel
          position={[-8.85, 0, 10.33]}
          rotation={[0, Math.PI, 0]}
          width={3.62}
          height={3.16}
          materialMap={flutedWalnut}
          wainscot={false}
        />
        <InteriorAccentPanel
          position={[-5.25, 0, 10.33]}
          rotation={[0, Math.PI, 0]}
          width={3.62}
          height={3.16}
          materialMap={studyUmberPlaster}
        />

        {/* ==================== UPPER FLOOR WALLS & DOORWAYS ==================== */}
        {/* Mezzanine Overlook Enclosure */}
        <WallWithOpenings
          x1={-3.5}
          z1={-18.5}
          x2={3.5}
          z2={-18.5}
          height={UPPER_WALL_HEIGHT}
          openings={[{ from: 1.2, to: 5.8, bottomY: 2.05, topY: 3.1, kind: "window" }]}
        />
        <WallWithOpenings
          x1={-3.5}
          z1={-18.5}
          x2={-3.5}
          z2={-12.45}
          height={UPPER_WALL_HEIGHT}
        />

        {/* 05 Achievements Hall Perimeter */}
        <WallWithOpenings
          x1={3.5}
          z1={-18.5}
          x2={3.5}
          z2={-6.5}
          height={UPPER_WALL_HEIGHT}
          openings={[{ from: 4.5, to: 7.5, bottomY: 0, topY: 2.8, kind: "door", casing: "oak" }]}
        />
        <WallWithOpenings
          x1={3.5}
          z1={-18.5}
          x2={12.5}
          z2={-18.5}
          height={UPPER_WALL_HEIGHT}
          openings={[{ from: 1.5, to: 7.5, bottomY: 2.15, topY: 3.1, kind: "window" }]}
        />
        <WallWithOpenings
          x1={12.5}
          z1={-18.5}
          x2={12.5}
          z2={-6.5}
          height={UPPER_WALL_HEIGHT}
        />
        <WallWithOpenings
          x1={3.5}
          z1={-6.5}
          x2={12.5}
          z2={-6.5}
          height={UPPER_WALL_HEIGHT}
          openings={[{ from: 3.3, to: 5.9, bottomY: 0, topY: 2.8, kind: "door" }]}
        />

        {/* 06 Greatest Projects Perimeter & Panoramic Front Glass Curtain Wall */}
        <WallWithOpenings
          x1={-3.8}
          z1={-4.2}
          x2={3.5}
          z2={-4.2}
          height={UPPER_WALL_HEIGHT}
        />
        <WallWithOpenings
          x1={3.5}
          z1={-6.5}
          x2={3.5}
          z2={-4.2}
          height={UPPER_WALL_HEIGHT}
        />
        <WallWithOpenings
          x1={9.45}
          z1={-6.5}
          x2={9.45}
          z2={4.25}
          height={UPPER_WALL_HEIGHT}
        />
        <WallWithOpenings
          x1={-3.8}
          z1={4.25}
          x2={9.45}
          z2={4.25}
          height={UPPER_WALL_HEIGHT}
          openings={[{ from: 0.45, to: 12.8, bottomY: 0.14, topY: 3.12, kind: "window" }]}
        />
        <WallWithOpenings
          x1={-3.8}
          z1={-4.2}
          x2={-3.8}
          z2={4.25}
          height={UPPER_WALL_HEIGHT}
          openings={[{ from: 4.1, to: 6.9, bottomY: 0, topY: 2.8, kind: "door", casing: "oak" }]}
        />

        {/* 07 Private Study Perimeter & Cedar Brise-Soleil Windows */}
        <WallWithOpenings
          x1={-14.2}
          z1={-1.2}
          x2={-3.8}
          z2={-1.2}
          height={UPPER_WALL_HEIGHT}
        />
        <WallWithOpenings
          x1={-14.2}
          z1={-1.2}
          x2={-14.2}
          z2={10.45}
          height={UPPER_WALL_HEIGHT}
          openings={[{ from: 5.2, to: 9.8, bottomY: 0.35, topY: 2.85, kind: "window" }]}
        />
        <WallWithOpenings
          x1={-3.8}
          z1={4.25}
          x2={-3.8}
          z2={10.45}
          height={UPPER_WALL_HEIGHT}
          openings={[{ from: 0.55, to: 5.3, bottomY: 0.35, topY: 2.88, kind: "window" }]}
        />
        <WallWithOpenings
          x1={-14.2}
          z1={10.45}
          x2={-3.8}
          z2={10.45}
          height={UPPER_WALL_HEIGHT}
        />
      </group>
    </group>
  );
}
