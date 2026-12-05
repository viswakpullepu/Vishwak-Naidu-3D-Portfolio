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
                  <meshPhysicalMaterial
                    color="#EEF4F6"
                    transparent
                    opacity={0.26}
                    roughness={0.05}
                    metalness={0.05}
                    reflectivity={0.9}
                    ior={1.5}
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

  useFrame(() => {
    const t = scrollProgressRef.current;

    if (doorPivotRef.current) {
      const openPhase = THREE.MathUtils.clamp((t - 0.022) / 0.072, 0, 1);
      const eased = 1 - Math.pow(1 - openPhase, 3);
      const targetRot = eased * (Math.PI * 0.52);
      doorPivotRef.current.rotation.y = THREE.MathUtils.lerp(
        doorPivotRef.current.rotation.y,
        targetRot,
        0.16
      );
    }

    if (pocketDoorRef.current) {
      const slidePhase = THREE.MathUtils.clamp((t - 0.81) / 0.065, 0, 1);
      const easedSlide = 1 - Math.pow(1 - slidePhase, 2);
      pocketDoorRef.current.position.x = THREE.MathUtils.lerp(
        pocketDoorRef.current.position.x,
        -10.55 - easedSlide * 1.45,
        0.14
      );
    }
  });

  return (
    <group>
      <VillaExterior />

      {/* ==================== INTERIOR HARDWOOD FLOORS (non-overlapping seams) ==================== */}
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[7.0, 0.04, 8.0]} />
        <meshStandardMaterial
          map={oakFloorWing.map}
          normalMap={oakFloorWing.normalMap}
          normalScale={new THREE.Vector2(0.55, 0.55)}
          roughnessMap={oakFloorWing.roughnessMap}
          roughness={0.48}
        />
      </mesh>
      <mesh position={[9.5, -0.02, -1.5]} receiveShadow>
        <boxGeometry args={[12.0, 0.04, 10.0]} />
        <meshStandardMaterial
          map={oakFloorMain.map}
          normalMap={oakFloorMain.normalMap}
          normalScale={new THREE.Vector2(0.55, 0.55)}
          roughnessMap={oakFloorMain.roughnessMap}
          roughness={0.48}
        />
      </mesh>
      <mesh position={[9.5, -0.02, -12.5]} receiveShadow>
        <boxGeometry args={[12.0, 0.04, 12.0]} />
        <meshStandardMaterial
          map={oakFloorMain.map}
          normalMap={oakFloorMain.normalMap}
          normalScale={new THREE.Vector2(0.55, 0.55)}
          roughnessMap={oakFloorMain.roughnessMap}
          roughness={0.48}
        />
      </mesh>
      <mesh position={[-5.5, -0.02, -12.5]} receiveShadow>
        <boxGeometry args={[18.0, 0.04, 12.0]} />
        <meshStandardMaterial
          map={oakFloorMain.map}
          normalMap={oakFloorMain.normalMap}
          normalScale={new THREE.Vector2(0.55, 0.55)}
          roughnessMap={oakFloorMain.roughnessMap}
          roughness={0.48}
        />
      </mesh>
      <mesh position={[-9.0, -0.02, -1.5]} receiveShadow>
        <boxGeometry args={[11.0, 0.04, 10.0]} />
        <meshStandardMaterial
          map={oakFloorWing.map}
          normalMap={oakFloorWing.normalMap}
          normalScale={new THREE.Vector2(0.55, 0.55)}
          roughnessMap={oakFloorWing.roughnessMap}
          roughness={0.48}
        />
      </mesh>
      <mesh position={[-9.0, -0.02, 7.5]} receiveShadow>
        <boxGeometry args={[11.0, 0.04, 8.0]} />
        <meshStandardMaterial
          map={oakFloorWing.map}
          normalMap={oakFloorWing.normalMap}
          normalScale={new THREE.Vector2(0.55, 0.55)}
          roughnessMap={oakFloorWing.roughnessMap}
          roughness={0.48}
        />
      </mesh>

      {/* Flush Brushed-Brass Doorway Thresholds */}
      <mesh position={[3.5, 0.003, -0.8]} receiveShadow>
        <boxGeometry args={[0.24, 0.008, 2.82]} />
        <meshStandardMaterial color="#C89D54" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[9.7, 0.003, -6.5]} receiveShadow>
        <boxGeometry args={[3.02, 0.008, 0.24]} />
        <meshStandardMaterial color="#C89D54" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[3.5, 0.003, -12.7]} receiveShadow>
        <boxGeometry args={[0.24, 0.008, 3.02]} />
        <meshStandardMaterial color="#C89D54" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[-9.0, 0.003, -6.5]} receiveShadow>
        <boxGeometry args={[3.02, 0.008, 0.24]} />
        <meshStandardMaterial color="#C89D54" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[-9.0, 0.003, 3.5]} receiveShadow>
        <boxGeometry args={[3.02, 0.008, 0.24]} />
        <meshStandardMaterial color="#C89D54" metalness={0.82} roughness={0.28} />
      </mesh>

      {/* ==================== ARCHITECTURAL CEILINGS & SKYLIGHTS ==================== */}
      {/* Exact wing-matched ground roof slabs keep the open front courtyard sunlit */}
      <mesh position={[0, WALL_HEIGHT + 0.12, 0]} receiveShadow>
        <boxGeometry args={[7.3, 0.24, 8.3]} />
        <meshStandardMaterial color="#EAE3D6" roughness={0.9} />
      </mesh>
      <mesh position={[9.5, WALL_HEIGHT + 0.12, -7.5]} receiveShadow>
        <boxGeometry args={[12.3, 0.24, 22.3]} />
        <meshStandardMaterial color="#EAE3D6" roughness={0.9} />
      </mesh>
      <mesh position={[-5.5, WALL_HEIGHT + 0.12, -12.5]} receiveShadow>
        <boxGeometry args={[18.3, 0.24, 12.3]} />
        <meshStandardMaterial color="#EAE3D6" roughness={0.9} />
      </mesh>
      <mesh position={[-9.0, WALL_HEIGHT + 0.12, 2.5]} receiveShadow>
        <boxGeometry args={[11.3, 0.24, 18.3]} />
        <meshStandardMaterial color="#EAE3D6" roughness={0.9} />
      </mesh>
      <mesh position={[9.5, WALL_HEIGHT - 0.008, -1.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.4, 3.2]} />
        <meshStandardMaterial color="#FFFDF7" emissive="#FFF8EB" emissiveIntensity={0.62} />
      </mesh>
      <mesh position={[-1.0, WALL_HEIGHT - 0.008, -12.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.2, 3.2]} />
        <meshStandardMaterial color="#FFFDF7" emissive="#FFF8EB" emissiveIntensity={0.58} />
      </mesh>
      <mesh position={[-10.0, WALL_HEIGHT - 0.008, -12.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.2, 3.2]} />
        <meshStandardMaterial color="#FFFDF7" emissive="#FFF8EB" emissiveIntensity={0.58} />
      </mesh>
      <mesh position={[-9.0, WALL_HEIGHT - 0.008, -1.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.2, 3.2]} />
        <meshStandardMaterial color="#FFFDF7" emissive="#FFF8EB" emissiveIntensity={0.58} />
      </mesh>

      {[
        [0, 1.5],
        [0, -1.5],
        [6.5, -1.0],
        [11.5, -1.0],
        [9.7, -5.0],
        [9.7, -9.5],
        [11.5, -13.5],
        [6.5, -13.0],
        [1.4, -9.4],
        [1.4, -15.6],
        [-3.4, -9.4],
        [-3.4, -15.6],
        [-7.4, -9.4],
        [-7.4, -15.6],
        [-12.6, -9.4],
        [-12.6, -15.6],
        [-9.0, -3.5],
        [-9.0, 1.0],
        [-9.0, 6.2],
        [-9.0, 9.2],
      ].map(([lx, lz], i) => (
        <RecessedDownlight key={i} x={lx} z={lz} />
      ))}

      {/* ==================== LUXURY COLORED INTERIOR WALL ZONES ==================== */}
      {/* Room 01 Foyer: Fluted Walnut feature wall + full corner-to-corner Cashmere West wall */}
      <InteriorAccentPanel
        position={[0, 0, -3.88]}
        width={4.6}
        materialMap={flutedWalnut}
        wainscot={false}
      />
      <InteriorAccentPanel
        position={[-3.38, 0, 0]}
        rotation={[0, Math.PI / 2, 0]}
        width={7.82}
        materialMap={cashmerePlaster}
      />

      {/* Room 02 Certifications: Corner-to-corner Venetian Sage-Olive East & North Flank Walls */}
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

      {/* Room 03 Deployments: Corner-to-corner Midnight Slate East Wall + Fluted Walnut Pier */}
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

      {/* Room 04 Achievements Hall: Seamless Terracotta Venetian Plaster (zero white corner gaps) */}
      <InteriorAccentPanel
        position={[-4.715, 0, -18.38]}
        width={1.39}
        materialMap={terracottaPlaster}
      />
      <InteriorAccentPanel
        position={[-1.0, 0, -18.38]}
        width={6.08}
        height={2.23}
        materialMap={terracottaPlaster}
      />
      <InteriorAccentPanel
        position={[2.715, 0, -18.38]}
        width={1.39}
        materialMap={terracottaPlaster}
      />
      <InteriorAccentPanel
        position={[-1.0, 0, -6.62]}
        rotation={[0, Math.PI, 0]}
        width={8.84}
        materialMap={terracottaPlaster}
      />
      <InteriorAccentPanel
        position={[3.38, 0, -16.31]}
        rotation={[0, -Math.PI / 2, 0]}
        width={4.22}
        materialMap={terracottaPlaster}
      />
      <InteriorAccentPanel
        position={[3.38, 0, -8.89]}
        rotation={[0, -Math.PI / 2, 0]}
        width={4.62}
        materialMap={terracottaPlaster}
      />
      <InteriorAccentPanel
        position={[-5.38, 0, -16.31]}
        rotation={[0, Math.PI / 2, 0]}
        width={4.22}
        materialMap={terracottaPlaster}
      />
      <InteriorAccentPanel
        position={[-5.38, 0, -8.89]}
        rotation={[0, Math.PI / 2, 0]}
        width={4.62}
        materialMap={terracottaPlaster}
      />

      {/* Room 05 Greatest Projects Gallery: Full Espresso-Obsidian Envelope & Seamless Fluted Walnut */}
      <InteriorAccentPanel
        position={[-14.38, 0, -16.5]}
        rotation={[0, Math.PI / 2, 0]}
        width={3.82}
        materialMap={espressoObsidianPlaster}
      />
      <InteriorAccentPanel
        position={[-14.368, 0, -12.5]}
        rotation={[0, Math.PI / 2, 0]}
        width={4.2}
        materialMap={flutedWalnut}
        wainscot={false}
      />
      <InteriorAccentPanel
        position={[-14.38, 0, -8.5]}
        rotation={[0, Math.PI / 2, 0]}
        width={3.82}
        materialMap={espressoObsidianPlaster}
      />
      <InteriorAccentPanel
        position={[-13.7, 0, -18.38]}
        width={1.38}
        materialMap={espressoObsidianPlaster}
      />
      <InteriorAccentPanel
        position={[-10.0, 0, -18.38]}
        width={6.08}
        height={2.23}
        materialMap={espressoObsidianPlaster}
      />
      <InteriorAccentPanel
        position={[-6.3, 0, -18.38]}
        width={1.38}
        materialMap={espressoObsidianPlaster}
      />
      <InteriorAccentPanel
        position={[-12.45, 0, -6.62]}
        rotation={[0, Math.PI, 0]}
        width={3.88}
        materialMap={espressoObsidianPlaster}
      />
      <InteriorAccentPanel
        position={[-6.54, 0, -6.62]}
        rotation={[0, Math.PI, 0]}
        width={1.9}
        materialMap={espressoObsidianPlaster}
      />
      <InteriorAccentPanel
        position={[-5.62, 0, -16.3]}
        rotation={[0, -Math.PI / 2, 0]}
        width={4.18}
        materialMap={espressoObsidianPlaster}
      />
      <InteriorAccentPanel
        position={[-5.62, 0, -8.9]}
        rotation={[0, -Math.PI / 2, 0]}
        width={4.58}
        materialMap={espressoObsidianPlaster}
      />

      {/* Room 06 Skills & Tools Workshop: Full 4-Wall Deep Forest-Teal Clad (corner overlap) */}
      <InteriorAccentPanel
        position={[-3.62, 0, -1.5]}
        rotation={[0, -Math.PI / 2, 0]}
        width={9.84}
        materialMap={forestTealPlaster}
      />
      <InteriorAccentPanel
        position={[-12.465, 0, -6.38]}
        width={3.9}
        materialMap={forestTealPlaster}
      />
      <InteriorAccentPanel
        position={[-5.535, 0, -6.38]}
        width={3.9}
        materialMap={forestTealPlaster}
      />
      <InteriorAccentPanel
        position={[-12.465, 0, 3.38]}
        rotation={[0, Math.PI, 0]}
        width={3.9}
        materialMap={forestTealPlaster}
      />
      <InteriorAccentPanel
        position={[-5.535, 0, 3.38]}
        rotation={[0, Math.PI, 0]}
        width={3.9}
        materialMap={forestTealPlaster}
      />
      <InteriorAccentPanel
        position={[-14.38, 0, -4.915]}
        rotation={[0, Math.PI / 2, 0]}
        width={3.01}
        materialMap={forestTealPlaster}
      />
      <InteriorAccentPanel
        position={[-14.38, 0, -1.3]}
        rotation={[0, Math.PI / 2, 0]}
        width={4.24}
        height={1.03}
        materialMap={forestTealPlaster}
      />
      <InteriorAccentPanel
        position={[-14.38, 0, 2.115]}
        rotation={[0, Math.PI / 2, 0]}
        width={2.61}
        materialMap={forestTealPlaster}
      />

      {/* Room 07 Private Study: Split Heritage Umber & Fluted Walnut Feature Wall (zero wainscot overlap) */}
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

      {/* ==================== WALLS & DOORWAYS ==================== */}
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
        {/* Solid oiled walnut primary door core */}
        <mesh position={[0.93, 1.37, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.86, 2.72, 0.082]} />
          <meshStandardMaterial
            map={walnut.map}
            normalMap={walnut.normalMap}
            roughnessMap={walnut.roughnessMap}
            roughness={0.42}
          />
        </mesh>
        {/* Three stacked coffered walnut inset relief panels + brass perimeter inlay */}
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
        {/* Brushed brass kickplate at bottom of door leaf */}
        <mesh position={[0.93, 0.09, 0]}>
          <boxGeometry args={[1.86, 0.16, 0.09]} />
          <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.28} />
        </mesh>
        {/* Vertical frosted glass vision slit with brass horizontal muntins */}
        <mesh position={[0.34, 1.4, 0]}>
          <boxGeometry args={[0.24, 2.24, 0.09]} />
          <meshPhysicalMaterial
            color="#F0F4F6"
            transparent
            opacity={0.48}
            roughness={0.14}
            reflectivity={0.9}
          />
        </mesh>
        {[0.66, 1.15, 1.65, 2.14].map((my, idx) => (
          <mesh key={`muntin-${idx}`} position={[0.34, my, 0]}>
            <boxGeometry args={[0.26, 0.022, 0.098]} />
            <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.26} />
          </mesh>
        ))}
        {/* Full-height double-sided brushed-brass architectural pull bar & standoffs */}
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

      <WallWithOpenings x1={-3.5} z1={-4.0} x2={3.5} z2={-4.0} />
      <WallWithOpenings x1={-3.5} z1={-6.5} x2={-3.5} z2={4.0} />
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
      <WallWithOpenings
        x1={3.5}
        z1={-18.5}
        x2={3.5}
        z2={-6.5}
        openings={[{ from: 4.3, to: 7.3, bottomY: 0, topY: 2.9, kind: "door" }]}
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
      <WallWithOpenings
        x1={-5.5}
        z1={-18.5}
        x2={-5.5}
        z2={-6.5}
        openings={[{ from: 4.3, to: 7.3, bottomY: 0, topY: 2.9, kind: "door", casing: "oak" }]}
      />
      {/* Flush Brushed-Brass Archway Threshold at x=-5.5 */}
      <mesh position={[-5.5, 0.004, -12.7]} receiveShadow>
        <boxGeometry args={[0.24, 0.008, 2.96]} />
        <meshStandardMaterial color="#C89D54" metalness={0.84} roughness={0.28} />
      </mesh>
      <WallWithOpenings x1={-14.5} z1={-18.5} x2={-14.5} z2={-6.5} />
      <WallWithOpenings
        x1={-14.5}
        z1={-6.5}
        x2={3.5}
        z2={-6.5}
        openings={[{ from: 4.0, to: 7.0, bottomY: 0, topY: 2.8, kind: "door" }]}
      />
      <WallWithOpenings
        x1={-14.5}
        z1={-6.5}
        x2={-14.5}
        z2={3.5}
        openings={[{ from: 3.1, to: 7.3, bottomY: 1.15, topY: 2.95, kind: "window" }]}
      />
      <WallWithOpenings
        x1={-14.5}
        z1={3.5}
        x2={-3.5}
        z2={3.5}
        openings={[{ from: 4.0, to: 7.0, bottomY: 0, topY: 2.8, kind: "door" }]}
      />

      {/* Sliding Oak & Glass Pocket Door into Study */}
      <group
        ref={pocketDoorRef}
        position={[-10.55, 0, 3.5]}
        onClick={blockRayClick}
        onPointerOver={blockRayHover}
      >
        <mesh position={[0.75, 1.39, 0]} castShadow>
          <boxGeometry args={[1.55, 2.76, 0.055]} />
          <meshStandardMaterial map={walnut.map} roughness={0.46} />
        </mesh>
        <mesh position={[0.75, 1.4, 0]}>
          <boxGeometry args={[1.18, 2.38, 0.062]} />
          <meshPhysicalMaterial color="#F2F4F4" transparent opacity={0.38} roughness={0.14} />
        </mesh>
      </group>

      <WallWithOpenings
        x1={-14.5}
        z1={3.5}
        x2={-14.5}
        z2={11.5}
        openings={[{ from: 1.7, to: 6.1, bottomY: 0.4, topY: 2.85, kind: "window" }]}
      />
      <WallWithOpenings
        x1={-3.5}
        z1={3.5}
        x2={-3.5}
        z2={11.5}
        openings={[{ from: 1.7, to: 6.1, bottomY: 0.4, topY: 2.85, kind: "window" }]}
      />
      <WallWithOpenings x1={-14.5} z1={11.5} x2={-3.5} z2={11.5} />
    </group>
  );
}
