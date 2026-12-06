"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { STAIRCASE_PHOTOS, type StaircasePhoto } from "@/data/staircase";
import { archAudio } from "@/lib/sound";
import {
  createArchPlaqueTexture,
  getFlutedWalnutTextures,
  getMarbleTextures,
  getTravertineTextures,
  getVenetianPlasterTextures,
  getWalnutTextures,
} from "@/lib/textures";
import type { InspectionTarget } from "@/types/inspection";

export const STAIR_COUNT = 16;
export const UPPER_FLOOR_Y = 4.02;
export const STAIR_RISE = UPPER_FLOOR_Y / STAIR_COUNT;
export const STAIR_RUN = 0.4;
export const STAIR_Z_START = -6.25;

interface CentralStaircaseProps {
  onInspect: (target: InspectionTarget) => void;
  scrollProgressRef?: React.MutableRefObject<number>;
}

function StaircasePhotoFrame({
  photo,
  position,
  rotation,
  onSelect,
  scrollProgressRef,
}: {
  photo: StaircasePhoto;
  position: [number, number, number];
  rotation: [number, number, number];
  onSelect: (p: StaircasePhoto) => void;
  scrollProgressRef?: React.MutableRefObject<number>;
}) {
  const [hovered, setHovered] = useState(false);
  const [photoTex, setPhotoTex] = useState<THREE.Texture | null>(null);

  const labelTex = useMemo(
    () =>
      createArchPlaqueTexture({
        eyebrow: photo.eyebrow,
        title: photo.title,
        subtitle: photo.subtitle,
        meta: `${photo.year} · CLICK PHOTOGRAPH TO INSPECT`,
        dark: true,
        width: 1024,
        height: 440,
      }),
    [photo]
  );

  useEffect(() => {
    let active = true;
    let loaded: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();
    loader.load(
      photo.image,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.anisotropy = 4;
        tex.generateMipmaps = true;
        tex.needsUpdate = true;
        loaded = tex;
        setPhotoTex(tex);
      },
      undefined,
      () => {}
    );
    return () => {
      active = false;
      loaded?.dispose();
    };
  }, [photo.image]);

  const outerW = 1.48;
  const outerH = 1.08;

  return (
    <group
      position={position}
      rotation={rotation}
      onPointerOver={(e) => {
        if (scrollProgressRef && scrollProgressRef.current < 0.072) return;
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onClick={(e) => {
        if (scrollProgressRef && scrollProgressRef.current < 0.072) return;
        e.stopPropagation();
        archAudio.playTap(520);
        onSelect(photo);
      }}
    >
      {/* Solid dark oiled-walnut gallery frame */}
      <mesh receiveShadow>
        <boxGeometry args={[outerW, outerH, 0.052]} />
        <meshStandardMaterial
          color={hovered ? "#92400E" : "#3A2B1F"}
          roughness={0.42}
          metalness={hovered ? 0.14 : 0.03}
        />
      </mesh>

      {/* Brushed brass liner inlay */}
      <mesh position={[0, 0, 0.025]}>
        <boxGeometry args={[outerW - 0.08, outerH - 0.08, 0.008]} />
        <meshStandardMaterial
          color={hovered ? "#D4AC63" : "#C89D54"}
          metalness={0.86}
          roughness={0.26}
        />
      </mesh>

      {/* Warm museum matboard (stepped proud of brass liner to prevent Z-fighting) */}
      <mesh position={[0, 0, 0.0315]}>
        <planeGeometry args={[outerW - 0.12, outerH - 0.12]} />
        <meshStandardMaterial color="#F6F2E9" roughness={0.84} />
      </mesh>

      {/* High-resolution mounted photograph */}
      <mesh position={[0, 0, 0.0355]}>
        <planeGeometry args={[outerW - 0.24, outerH - 0.24]} />
        <meshStandardMaterial
          map={photoTex ?? labelTex}
          roughness={0.34}
          metalness={0.02}
        />
      </mesh>

      {/* Articulated Brushed-Brass Picture Light Bar above Frame */}
      <group position={[0, outerH / 2 + 0.085, 0.11]}>
        <mesh position={[-0.22, -0.02, -0.06]} castShadow>
          <boxGeometry args={[0.02, 0.02, 0.14]} />
          <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0.22, -0.02, -0.06]} castShadow>
          <boxGeometry args={[0.02, 0.02, 0.14]} />
          <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.72, 16]} />
          <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.016, 0]}>
          <boxGeometry args={[0.66, 0.008, 0.018]} />
          <meshStandardMaterial
            color="#FFF7E2"
            emissive="#FFE1AC"
            emissiveIntensity={1.6}
          />
        </mesh>
      </group>

      {/* Engraved Brushed-Brass Caption Plaque Centered Below Frame */}
      <group position={[0, -outerH / 2 - 0.14, 0.015]}>
        <mesh castShadow>
          <boxGeometry args={[0.74, 0.18, 0.02]} />
          <meshStandardMaterial color="#C89D54" metalness={0.84} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.012]}>
          <planeGeometry args={[0.7, 0.15]} />
          <meshStandardMaterial map={labelTex} roughness={0.48} />
        </mesh>
      </group>
    </group>
  );
}

export function CentralStaircase({
  onInspect,
  scrollProgressRef,
}: CentralStaircaseProps) {
  const [helixBoost, setHelixBoost] = useState<0 | 1 | 2>(0);
  const [helixHovered, setHelixHovered] = useState(false);
  const [astrolabeMode, setAstrolabeMode] = useState<0 | 1 | 2>(0);
  const [astrolabeHovered, setAstrolabeHovered] = useState(false);
  const [mezzWaveMode, setMezzWaveMode] = useState<0 | 1>(0);

  const treadLedRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const helixGroupRef = useRef<THREE.Group>(null);
  const helixDropRefs = useRef<(THREE.Group | null)[]>([]);
  const astroOuterRef = useRef<THREE.Mesh>(null);
  const astroMidRef = useRef<THREE.Mesh>(null);
  const astroCoreRef = useRef<THREE.Mesh>(null);
  const capsuleRefs = useRef<(THREE.Mesh | null)[]>([]);
  const mezzLouverRefs = useRef<(THREE.Mesh | null)[]>([]);
  const smoothHelixSpeed = useRef(1);
  const smoothAstroSpeed = useRef(1);

  const walnut = useMemo(() => getWalnutTextures(2, 1), []);
  const flutedWalnut = useMemo(() => getFlutedWalnutTextures(3, 2), []);
  const travertine = useMemo(() => getTravertineTextures(2, 1), []);
  const neroMarble = useMemo(() => getMarbleTextures(true), []);
  const atriumPlaster = useMemo(
    () => getVenetianPlasterTextures("#DFD5C5", "#CFC3B0", "atrium-cream", 3, 2),
    []
  );
  const mezzObsidian = useMemo(
    () => getVenetianPlasterTextures("#242A31", "#191E24", "mezz-obsidian", 3, 1),
    []
  );

  // Exact stair flight slope & midpoints along -Z climb
  const totalRun = (STAIR_COUNT - 1) * STAIR_RUN; // 6.0m between first and last step center
  const totalRise = (STAIR_COUNT - 1) * STAIR_RISE; // 3.76875m between first and last step top
  const slopeAngle = Math.atan2(totalRise, totalRun); // ~32.13 deg
  const beamLength = Math.hypot(totalRun, totalRise) + 0.65;
  const midZ = STAIR_Z_START - totalRun / 2;
  const midY = STAIR_RISE + totalRise / 2 - 0.22;
  const railMidY = STAIR_RISE + totalRise / 2 + 0.94;

  const steps = Array.from({ length: STAIR_COUNT }, (_, idx) => {
    const yTop = (idx + 1) * STAIR_RISE;
    const zPos = STAIR_Z_START - idx * STAIR_RUN;
    return { idx, yTop, zPos };
  });

  // 28-element Kinetic Helical Brass & Crystal Stairway Chandelier descending smoothly with climb slope
  const helixNodes = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const frac = i / 27;
        const angle = frac * Math.PI * 3.5;
        const radius = 0.56 + Math.sin(frac * Math.PI) * 0.34;
        const z = -6.75 - frac * 4.05;
        const baseY = 5.28 + frac * 1.12;
        return {
          x: Math.cos(angle) * radius,
          zOff: Math.sin(angle) * 0.24,
          z,
          baseY,
          cableLen: 7.38 - baseY,
          frac,
        };
      }),
    []
  );

  // 24 vertical contoured walnut louver ribs across Upper Mezzanine North Wall
  const mezzNorthFins = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => {
        const frac = i / 23;
        return {
          x: -3.22 + frac * 6.44,
          depth: 0.055 + Math.sin(frac * Math.PI * 3) * 0.032,
        };
      }),
    []
  );

  // 18 Dynamic swiveling brass-edged architectural louvers along West Mezzanine corridor wall
  const mezzWestLouvers = useMemo(
    () => Array.from({ length: 18 }, (_, i) => -17.85 + i * 0.31),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const scrollT = scrollProgressRef ? scrollProgressRef.current : 0;

    // 1. Scroll-reactive Step Luminescent CascadeWave along all 16 walnut treads
    const climbFrac = THREE.MathUtils.clamp((scrollT - 0.46) / 0.105, -0.25, 1.25);
    const activeStepFloat = climbFrac * (STAIR_COUNT - 1);
    for (let i = 0; i < treadLedRefs.current.length; i++) {
      const mat = treadLedRefs.current[i];
      if (!mat) continue;
      const dist = Math.abs(i - activeStepFloat);
      const proximity = Math.exp(-(dist * dist) * 0.32);
      const idleWave = 0.22 * (0.5 + 0.5 * Math.sin(t * 2.2 - i * 0.45));
      mat.emissiveIntensity = 1.15 + idleWave + (scrollT >= 0.43 && scrollT <= 0.62 ? proximity * 2.1 : 0);
    }

    // 2. Kinetic Helix Atrium Chandelier gently rotating & breathing above stair climb
    const targetHelixSpd = helixBoost === 0 ? 1.0 : helixBoost === 1 ? 2.2 : 3.6;
    smoothHelixSpeed.current = THREE.MathUtils.lerp(smoothHelixSpeed.current, targetHelixSpd, dt * 4);
    if (helixGroupRef.current) {
      helixGroupRef.current.rotation.y = Math.sin(t * 0.28 * smoothHelixSpeed.current) * 0.12;
    }
    for (let i = 0; i < helixDropRefs.current.length; i++) {
      const drop = helixDropRefs.current[i];
      if (!drop) continue;
      const wave = Math.sin(t * 1.45 * smoothHelixSpeed.current - i * 0.38) * 0.085;
      drop.position.y = helixNodes[i].baseY + wave;
      drop.rotation.y += dt * (0.55 + (i % 3) * 0.2) * smoothHelixSpeed.current;
    }

    // 3. Upper Mezzanine Magnetic Levitation Astrolabe & 5 Floating Flux Capsules
    const targetAstroSpd = astrolabeMode === 0 ? 1.0 : astrolabeMode === 1 ? 2.4 : 4.0;
    smoothAstroSpeed.current = THREE.MathUtils.lerp(smoothAstroSpeed.current, targetAstroSpd, dt * 4.5);
    const aspd = smoothAstroSpeed.current;
    if (astroOuterRef.current) {
      astroOuterRef.current.rotation.y += dt * 0.52 * aspd;
      astroOuterRef.current.rotation.x = Math.sin(t * 0.6) * 0.24;
    }
    if (astroMidRef.current) {
      astroMidRef.current.rotation.x += dt * 0.75 * aspd;
      astroMidRef.current.rotation.z += dt * 0.34 * aspd;
    }
    if (astroCoreRef.current) {
      astroCoreRef.current.rotation.y -= dt * 0.9 * aspd;
      astroCoreRef.current.position.y = 0.64 + Math.sin(t * 2.0) * 0.025;
    }
    for (let i = 0; i < capsuleRefs.current.length; i++) {
      const cap = capsuleRefs.current[i];
      if (!cap) continue;
      const offsetY = i === 2 ? 0.66 : i === 1 || i === 3 ? 0.44 : 0.32;
      cap.position.y = offsetY + Math.sin(t * 2.1 * aspd + i * 0.95) * 0.055;
      cap.rotation.y += dt * (0.65 * aspd);
    }

    // 4. Upper Mezzanine West Wall Kinetic Swiveling Acoustic Louvers
    const mezzRate = mezzWaveMode === 0 ? 1.15 : -2.1;
    for (let i = 0; i < mezzLouverRefs.current.length; i++) {
      const fin = mezzLouverRefs.current[i];
      if (!fin) continue;
      fin.rotation.y = Math.sin(t * mezzRate + i * 0.36) * 0.42;
    }
  });

  const canInteract = () => !scrollProgressRef || scrollProgressRef.current >= 0.072;

  return (
    <group>
      {/* ==================== DOUBLE-HEIGHT ATRIUM GALLERY WALLS (x = +/-2.25, z = -5.85..-12.65) ==================== */}
      {[-2.25, 2.25].map((wx, wIdx) => {
        const inwardSign = wIdx === 0 ? 1 : -1;
        return (
          <group key={`atrium-wall-${wIdx}`}>
            {/* Structural full-height Venetian plaster stairwell wall */}
            <mesh position={[wx, 3.7, -9.25]} castShadow receiveShadow>
              <boxGeometry args={[0.22, 7.4, 6.8]} />
              <meshStandardMaterial
                map={atriumPlaster.map}
                normalMap={atriumPlaster.normalMap}
                roughness={0.82}
              />
            </mesh>
            {/* Fluted Oiled Walnut Lower Wainscot Band rising parallel along stairs */}
            <mesh
              position={[wx + inwardSign * 0.118, midY - 0.1, midZ]}
              rotation={[slopeAngle, 0, 0]}
              receiveShadow
            >
              <boxGeometry args={[0.025, 0.85, beamLength + 0.4]} />
              <meshStandardMaterial
                map={flutedWalnut.map}
                normalMap={flutedWalnut.normalMap}
                roughness={0.5}
              />
            </mesh>
            {/* Diagonal brushed brass chair-rail trim following stairwell pitch */}
            <mesh
              position={[wx + inwardSign * 0.132, midY + 0.34, midZ]}
              rotation={[slopeAngle, 0, 0]}
            >
              <boxGeometry args={[0.018, 0.03, beamLength + 0.45]} />
              <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.26} />
            </mesh>
            {/* Slim dark walnut vertical architectural cornice piers */}
            {[-5.9, -12.6].map((pz, pIdx) => (
              <mesh key={`at-pier-${pIdx}`} position={[wx + inwardSign * 0.125, 3.7, pz]}>
                <boxGeometry args={[0.04, 7.36, 0.14]} />
                <meshStandardMaterial map={walnut.map} roughness={0.46} />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* Finished Rear Under-Stair Partition closing North end cleanly at z = -12.65 (y = 0..3.6) */}
      <mesh position={[0, 1.8, -12.65]} castShadow receiveShadow>
        <boxGeometry args={[4.48, 3.6, 0.22]} />
        <meshStandardMaterial
          map={flutedWalnut.map}
          normalMap={flutedWalnut.normalMap}
          roughness={0.5}
        />
      </mesh>
      <mesh position={[0, 1.8, -12.53]}>
        <boxGeometry args={[3.9, 3.35, 0.03]} />
        <meshStandardMaterial map={atriumPlaster.map} roughness={0.8} />
      </mesh>

      {/* ==================== TWIN ANODIZED STEEL STRINGERS & 16 FLOATING TREADS ==================== */}
      {[-0.92, 0.92].map((sx, sIdx) => (
        <mesh
          key={`stringer-${sIdx}`}
          position={[sx, midY, midZ]}
          rotation={[slopeAngle, 0, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.14, 0.24, beamLength]} />
          <meshStandardMaterial color="#272421" metalness={0.72} roughness={0.32} />
        </mesh>
      ))}

      {steps.map(({ idx, yTop, zPos }) => (
        <group key={`tread-${idx}`} position={[0, yTop, zPos]}>
          {/* Solid Oiled Walnut Cantilevered Tread Slab */}
          <mesh position={[0, -0.038, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.64, 0.076, 0.46]} />
            <meshStandardMaterial
              map={walnut.map}
              normalMap={walnut.normalMap}
              roughnessMap={walnut.roughnessMap}
              roughness={0.42}
            />
          </mesh>
          {/* Brushed-Brass Front Edge Nosing Strip */}
          <mesh position={[0, -0.008, 0.222]}>
            <boxGeometry args={[3.64, 0.014, 0.018]} />
            <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.24} />
          </mesh>
          {/* Warm Amber Under-Tread Architectural LED Wash (reacts to climb step position) */}
          <mesh position={[0, -0.084, 0.14]}>
            <boxGeometry args={[3.42, 0.012, 0.022]} />
            <meshStandardMaterial
              ref={(el) => {
                treadLedRefs.current[idx] = el;
              }}
              color="#FFF7E2"
              emissive="#FFDFA8"
              emissiveIntensity={1.4}
            />
          </mesh>
          {/* Twin Brass Riser Cradles linking tread to sloped steel spine */}
          {[-0.92, 0.92].map((cx, cIdx) => (
            <mesh key={`cradle-${cIdx}`} position={[cx, -0.14, 0]}>
              <boxGeometry args={[0.16, 0.14, 0.18]} />
              <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.26} />
            </mesh>
          ))}
        </group>
      ))}

      {/* ==================== DIAGONAL FRAMELESS GLASS BALUSTRADES & WALNUT HANDRAILS ==================== */}
      {[-1.78, 1.78].map((rx, rIdx) => (
        <group key={`rail-${rIdx}`}>
          <mesh
            position={[rx, railMidY - 0.44, midZ]}
            rotation={[slopeAngle, 0, 0]}
          >
            <boxGeometry args={[0.024, 0.98, beamLength - 0.15]} />
            <meshStandardMaterial
              color="#DDE8EE"
              transparent
              opacity={0.24}
              roughness={0.08}
              metalness={0.18}
              depthWrite={false}
            />
          </mesh>
          {/* Continuous Oiled Walnut Handrail Cap */}
          <mesh
            position={[rx, railMidY + 0.06, midZ]}
            rotation={[slopeAngle, 0, 0]}
            castShadow
          >
            <boxGeometry args={[0.072, 0.048, beamLength + 0.05]} />
            <meshStandardMaterial map={walnut.map} roughness={0.4} />
          </mesh>
          {/* Brushed-Brass Cylindrical Baluster Posts at Base, Mid & Top */}
          {[0, 5, 10, 15].map((sIdx) => {
            const pY = (sIdx + 1) * STAIR_RISE;
            const pZ = STAIR_Z_START - sIdx * STAIR_RUN;
            return (
              <mesh key={`post-${sIdx}`} position={[rx, pY + 0.48, pZ]}>
                <cylinderGeometry args={[0.018, 0.018, 0.98, 10]} />
                <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* Upper Mezzanine Overlook Side Glass Balustrades */}
      {[-1.98, 1.98].map((mx, i) => (
        <group key={`mezz-rail-${i}`} position={[mx, UPPER_FLOOR_Y + 0.48, -12.6]}>
          <mesh>
            <boxGeometry args={[0.38, 0.96, 0.024]} />
            <meshStandardMaterial
              color="#DDE8EE"
              transparent
              opacity={0.26}
              roughness={0.08}
              metalness={0.18}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 0.49, 0]}>
            <boxGeometry args={[0.42, 0.045, 0.068]} />
            <meshStandardMaterial map={walnut.map} roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* ==================== 8 MUSEUM GALLERY PHOTOGRAPHS FLANKING LEFT & RIGHT WALLS ==================== */}
      {STAIRCASE_PHOTOS.map((photo) => {
        const isLeft = photo.side === "left";
        const xWall = isLeft ? -2.105 : 2.105;
        const rotY = isLeft ? Math.PI / 2 : -Math.PI / 2;
        const yCenter = (photo.stepIndex + 1) * STAIR_RISE + 1.52;
        const zCenter = STAIR_Z_START - photo.stepIndex * STAIR_RUN;
        return (
          <StaircasePhotoFrame
            key={photo.id}
            photo={photo}
            position={[xWall, yCenter, zCenter]}
            rotation={[0, rotY, 0]}
            onSelect={(p) => onInspect({ kind: "staircase-photo", photo: p })}
            scrollProgressRef={scrollProgressRef}
          />
        );
      })}

      {/* ==================== CATHEDRAL SKYLIGHT COFFER & KINETIC HELICAL CHANDELIER CASCADE ==================== */}
      <mesh position={[0, 7.39, -9.25]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.1, 6.4]} />
        <meshStandardMaterial color="#FFFDF7" emissive="#FFF8EB" emissiveIntensity={0.68} />
      </mesh>
      {/* Walnut Skylight Grid Mullions */}
      {[-7.2, -9.25, -11.3].map((mz, idx) => (
        <mesh key={`sky-m-${idx}`} position={[0, 7.36, mz]}>
          <boxGeometry args={[4.28, 0.06, 0.08]} />
          <meshStandardMaterial map={walnut.map} roughness={0.45} />
        </mesh>
      ))}

      {/* Ground Stair Foot Travertine & Brass Threshold Beacons flanking Step 1 */}
      {[-1.92, 1.92].map((bx, bIdx) => (
        <group key={`stair-beacon-${bIdx}`} position={[bx, 0, -5.82]}>
          <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.1, 0.12, 0.36, 20]} />
            <meshStandardMaterial map={travertine.map} roughness={0.58} />
          </mesh>
          <mesh position={[0, 0.37, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.02, 20]} />
            <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.08, 16]} />
            <meshStandardMaterial color="#FFF7E2" emissive="#FFD58E" emissiveIntensity={1.5} />
          </mesh>
        </group>
      ))}

      {/* 28-Node Kinetic Helical Brass & Amber-Prism Atrium Chandelier Cascade (strictly clear > 1.2m above stair headroom) */}
      <group
        ref={helixGroupRef}
        onPointerOver={(e) => {
          if (!canInteract()) return;
          e.stopPropagation();
          setHelixHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHelixHovered(false);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          if (!canInteract()) return;
          e.stopPropagation();
          const next = ((helixBoost + 1) % 3) as 0 | 1 | 2;
          setHelixBoost(next);
          archAudio.playHarmonicChord(next);
        }}
      >
        {helixNodes.map((node, idx) => (
          <group key={`helix-${idx}`} position={[node.x, 0, node.z + node.zOff]}>
            <mesh position={[0, 7.38 - node.cableLen / 2, 0]}>
              <cylinderGeometry args={[0.004, 0.004, node.cableLen, 6]} />
              <meshStandardMaterial color="#3A3530" metalness={0.82} roughness={0.3} />
            </mesh>
            <group
              ref={(el) => {
                helixDropRefs.current[idx] = el;
              }}
              position={[0, node.baseY, 0]}
            >
              <mesh rotation={[Math.PI / 2, 0, idx * 0.25]}>
                <torusGeometry args={[0.085, 0.011, 8, 22]} />
                <meshStandardMaterial
                  color={helixHovered ? "#F2CB81" : "#D4AC63"}
                  metalness={0.9}
                  roughness={0.18}
                />
              </mesh>
              <mesh>
                <octahedronGeometry args={[0.042, 0]} />
                <meshStandardMaterial
                  color="#FFF4D8"
                  emissive={helixBoost === 2 ? "#FFAA4C" : "#FFD280"}
                  emissiveIntensity={helixBoost === 0 ? 1.15 : 1.95}
                  roughness={0.15}
                />
              </mesh>
            </group>
          </group>
        ))}
      </group>
      <pointLight position={[0, 4.6, -9.0]} intensity={4.0} distance={16} decay={2} color="#FFF0D4" />

      {/* ==================== UPPER MEZZANINE STAIR CORRIDOR INSTALLATION (y = 4.02, z = -18.5..-12.45) ==================== */}
      <group position={[0, UPPER_FLOOR_Y, 0]}>
        <pointLight position={[0, 2.75, -16.0]} intensity={4.5} distance={12} decay={2} color="#FFF3DF" />

        {/* 1. North Mezzanine Clerestory Wall Transformation (Obsidian Plaster + 24 Contoured Walnut Louvers) */}
        <group position={[0, 0, -18.37]}>
          <mesh position={[0, 1.01, 0]} receiveShadow>
            <boxGeometry args={[6.82, 2.02, 0.022]} />
            <meshStandardMaterial
              map={mezzObsidian.map}
              normalMap={mezzObsidian.normalMap}
              roughnessMap={mezzObsidian.roughnessMap}
              roughness={0.76}
            />
          </mesh>
          <mesh position={[0, 2.025, 0.06]} castShadow receiveShadow>
            <boxGeometry args={[6.84, 0.055, 0.15]} />
            <meshStandardMaterial map={travertine.map} roughness={0.54} />
          </mesh>
          <mesh position={[0, 1.99, 0.05]}>
            <boxGeometry args={[6.7, 0.014, 0.018]} />
            <meshStandardMaterial color="#FFF6E0" emissive="#FFD58E" emissiveIntensity={1.45} />
          </mesh>
          <mesh position={[0, 0.06, 0.03]}>
            <boxGeometry args={[6.84, 0.12, 0.06]} />
            <meshStandardMaterial color="#23201D" roughness={0.5} />
          </mesh>
        </group>
        {mezzNorthFins.map((fin, idx) => (
          <mesh
            key={`mz-nfin-${idx}`}
            position={[fin.x, 1.06, -18.35 + fin.depth / 2]}
          >
            <boxGeometry args={[0.044, 1.88, fin.depth]} />
            <meshStandardMaterial map={walnut.map} roughness={0.44} />
          </mesh>
        ))}

        {/* 2. Hero Mezzanine Installation: Twin-Arch Magnetic Levitation Astrolabe & 5 Flux Capsules */}
        {/* Framed dead-ahead over Step 16 at [0, 0, -17.35] (3.75m clear north of 05 Achievements doorway turn) */}
        <group
          position={[0, 0, -17.35]}
          onPointerOver={(e) => {
            if (!canInteract()) return;
            e.stopPropagation();
            setAstrolabeHovered(true);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setAstrolabeHovered(false);
            document.body.style.cursor = "auto";
          }}
          onClick={(e) => {
            if (!canInteract()) return;
            e.stopPropagation();
            const next = ((astrolabeMode + 1) % 3) as 0 | 1 | 2;
            setAstrolabeMode(next);
            archAudio.playHarmonicChord(next);
          }}
        >
          {/* Low Carved Nero Marquina & Travertine Architectural Console Pedestal */}
          <mesh position={[0, 0.04, 0]} receiveShadow castShadow>
            <boxGeometry args={[2.56, 0.08, 0.82]} />
            <meshStandardMaterial map={neroMarble.map} roughness={0.28} metalness={0.08} />
          </mesh>
          <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.32, 0.72, 0.66]} />
            <meshStandardMaterial map={travertine.map} normalMap={travertine.normalMap} roughness={0.58} />
          </mesh>
          <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.52, 0.045, 0.78]} />
            <meshStandardMaterial map={walnut.map} roughness={0.42} />
          </mesh>
          <mesh position={[0, 0.85, 0]}>
            <boxGeometry args={[2.46, 0.014, 0.72]} />
            <meshStandardMaterial
              color={astrolabeHovered ? "#E2B96E" : "#C89D54"}
              metalness={0.88}
              roughness={0.2}
            />
          </mesh>

          {/* Twin Intersecting Brushed-Brass Parabolic Structural Arches */}
          <group position={[0, 0.86, 0]}>
            <mesh rotation={[0, 0, 0]} castShadow>
              <torusGeometry args={[0.98, 0.024, 16, 64, Math.PI]} />
              <meshStandardMaterial color="#C89D54" metalness={0.9} roughness={0.18} />
            </mesh>
            <mesh rotation={[0, Math.PI * 0.18, 0]} castShadow>
              <torusGeometry args={[0.84, 0.018, 16, 56, Math.PI]} />
              <meshStandardMaterial color="#272421" metalness={0.82} roughness={0.24} />
            </mesh>

            {/* Spinning Center Crystal Astrolabe Gyro at y = 0.64 */}
            <group position={[0, 0.64, 0]}>
              <mesh ref={astroOuterRef} castShadow>
                <torusGeometry args={[0.42, 0.018, 16, 56]} />
                <meshStandardMaterial
                  color={astrolabeHovered ? "#F2CB81" : "#D4AC63"}
                  metalness={0.9}
                  roughness={0.18}
                />
              </mesh>
              <mesh ref={astroMidRef} castShadow>
                <torusGeometry args={[0.3, 0.014, 16, 48]} />
                <meshStandardMaterial color="#C89D54" metalness={0.9} roughness={0.18} />
              </mesh>
              <mesh ref={astroCoreRef}>
                <octahedronGeometry args={[0.125, 0]} />
                <meshStandardMaterial
                  color="#FFF4D8"
                  emissive={astrolabeMode === 2 ? "#FF9F43" : "#FFB85C"}
                  emissiveIntensity={astrolabeMode === 0 ? 1.15 : 2.1}
                  roughness={0.14}
                />
              </mesh>
            </group>

            {/* 5 Levitating Magnetic Flux Capsules arrayed symmetrically across the Console */}
            {[-0.86, -0.46, 0, 0.46, 0.86].map((cx, ci) => (
              <group key={`flux-${ci}`} position={[cx, 0, 0]}>
                <mesh position={[0, 0.01, 0]}>
                  <cylinderGeometry args={[0.09, 0.1, 0.02, 20]} />
                  <meshStandardMaterial color="#272421" metalness={0.8} roughness={0.28} />
                </mesh>
                <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[0.04, 0.075, 20]} />
                  <meshStandardMaterial color="#FFF6E0" emissive="#FFD58E" emissiveIntensity={1.6} />
                </mesh>
                <mesh
                  ref={(el) => {
                    capsuleRefs.current[ci] = el;
                  }}
                  position={[0, 0.35, 0]}
                  castShadow
                >
                  <cylinderGeometry args={[0.028, 0.028, 0.16, 16]} />
                  <meshStandardMaterial
                    color="#D4AC63"
                    emissive="#FFB85C"
                    emissiveIntensity={astrolabeMode === 0 ? 0.45 : 1.05}
                    metalness={0.88}
                    roughness={0.2}
                  />
                </mesh>
              </group>
            ))}
          </group>
        </group>

        {/* 3. West Mezzanine Wall Transformation (x = -3.37, z = -15.4): 18 Dynamic Kinetic Wall Louvers */}
        <group
          position={[-3.37, 0, -15.4]}
          rotation={[0, Math.PI / 2, 0]}
          onPointerOver={(e) => {
            if (!canInteract()) return;
            e.stopPropagation();
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "auto";
          }}
          onClick={(e) => {
            if (!canInteract()) return;
            e.stopPropagation();
            const next = ((mezzWaveMode + 1) % 2) as 0 | 1;
            setMezzWaveMode(next);
            archAudio.playHarmonicChord(next + 1);
          }}
        >
          <mesh position={[0, 1.68, 0]} receiveShadow>
            <boxGeometry args={[5.82, 3.36, 0.02]} />
            <meshStandardMaterial map={mezzObsidian.map} normalMap={mezzObsidian.normalMap} roughness={0.76} />
          </mesh>
          <mesh position={[0, 0.1, 0.05]} castShadow>
            <boxGeometry args={[5.82, 0.2, 0.1]} />
            <meshStandardMaterial map={travertine.map} roughness={0.58} />
          </mesh>
          <mesh position={[0, 3.28, 0.05]} castShadow>
            <boxGeometry args={[5.82, 0.1, 0.1]} />
            <meshStandardMaterial map={walnut.map} roughness={0.44} />
          </mesh>
        </group>
        {mezzWestLouvers.map((lz, li) => (
          <mesh
            key={`mz-wluv-${li}`}
            ref={(el) => {
              mezzLouverRefs.current[li] = el;
            }}
            position={[-3.27, 1.68, lz]}
          >
            <boxGeometry args={[0.16, 2.86, 0.048]} />
            <meshStandardMaterial
              map={walnut.map}
              roughness={0.42}
              metalness={li % 3 === 0 ? 0.35 : 0.05}
            />
          </mesh>
        ))}

        {/* Low Architectural Travertine & Leather Gallery Bench along West Mezzanine */}
        <group position={[-2.55, 0, -15.4]}>
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.56, 0.08, 1.9]} />
            <meshStandardMaterial color="#3A2B1F" roughness={0.58} />
          </mesh>
          {[-0.68, 0.68].map((bz, bi) => (
            <mesh key={`mz-leg-${bi}`} position={[0, 0.2, bz]} castShadow>
              <boxGeometry args={[0.46, 0.38, 0.14]} />
              <meshStandardMaterial map={travertine.map} roughness={0.58} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}
