"use client";

import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { PROFILE } from "@/data/profile";
import {
  createArchPlaqueTexture,
  getMarbleTextures,
  getTravertineTextures,
  getWalnutTextures,
} from "@/lib/textures";
import { archAudio } from "@/lib/sound";
import type { InspectionTarget } from "@/types/inspection";
import {
  AccentArmchair,
  BrassFloorLamp,
  BrassRingChandelier,
  IndoorOliveTree,
  LinenCurtainPair,
  LuxurySofa,
  MarbleCoffeeTable,
  WovenRug,
} from "../LuxuryFurniture";

interface RoomProps {
  onInspect: (target: InspectionTarget) => void;
}

export function StudyResumeRoom({ onInspect }: RoomProps) {
  const [resumeHovered, setResumeHovered] = useState(false);
  const [contactHovered, setContactHovered] = useState(false);
  const [resumeTex, setResumeTex] = useState<THREE.Texture | null>(null);

  const walnut = useMemo(() => getWalnutTextures(1, 1), []);
  const travertine = useMemo(() => getTravertineTextures(1, 1), []);
  const calacatta = useMemo(() => getMarbleTextures(false), []);

  useEffect(() => {
    let active = true;
    new THREE.TextureLoader().load(
      PROFILE.resumePreview,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.anisotropy = 16;
        tex.generateMipmaps = true;
        tex.needsUpdate = true;
        setResumeTex(tex);
      },
      undefined,
      () => {}
    );
    return () => {
      active = false;
    };
  }, []);

  const contactPlaque = useMemo(
    () =>
      createArchPlaqueTexture({
        eyebrow: "07 // PRIVATE STUDY & DIRECT SIGNALS",
        title: "Let's Build & Collaborate",
        subtitle: PROFILE.email,
        body: `GitHub: github.com/viswakpullepu  ·  LinkedIn: in/vishwakpullepu  ·  Web: vishwak.tech`,
        meta: "CLICK HERE TO SEND A MESSAGE OR DOWNLOAD FULL RESUME PDF",
        width: 1536,
        height: 920,
      }),
    []
  );

  const bookColors = ["#D7CEC0", "#5C4738", "#746250", "#8A5636", "#9E9281", "#48584C"];

  return (
    <group>
      {/* Heritage Woven Wool Rug, Chandelier & Window Linen Drapery */}
      <WovenRug
        position={[-9.0, 0, 8.2]}
        width={6.8}
        depth={5.2}
        baseHex="#DFD5C4"
        borderHex="#5B4136"
        accentHex="#B45309"
        nameKey="study"
      />
      <BrassRingChandelier position={[-9.0, 0, 7.6]} radius={0.82} dropY={3.06} />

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

      {/* Foreground Lounge Corners flanking Study (keeps center Resume view clear) */}
      <LuxurySofa
        position={[-4.95, 0, 6.2]}
        rotation={[0, -1.9, 0]}
        fabricHex="#6F4C3E"
        width={2.0}
      />
      <MarbleCoffeeTable position={[-6.15, 0, 5.7]} darkMarble={false} radius={0.44} height={0.39} />
      <AccentArmchair position={[-12.8, 0, 6.2]} rotation={[0, 2.0, 0]} fabricHex="#DFD5C4" />
      <BrassFloorLamp position={[-13.55, 0, 5.2]} />
      <IndoorOliveTree position={[-13.55, 0, 10.1]} scale={1.08} />
      <IndoorOliveTree position={[-4.45, 0, 10.1]} scale={1.0} />

      {/* Executive Solid Walnut & Brass Desk (x = -9.0, z = 8.45) */}
      <group position={[-9.0, 0, 8.45]}>
        <mesh position={[0, 0.76, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.5, 0.065, 1.15]} />
          <meshStandardMaterial
            map={walnut.map}
            normalMap={walnut.normalMap}
            roughness={0.4}
          />
        </mesh>
        {[-1.08, 1.08].map((lx, i) => (
          <mesh key={i} position={[lx, 0.37, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.14, 0.74, 0.96]} />
            <meshStandardMaterial map={walnut.map} roughness={0.46} />
          </mesh>
        ))}

        {/* Stitched Dark Espresso Leather Desk Pad */}
        <mesh position={[0, 0.796, -0.04]} receiveShadow>
          <boxGeometry args={[1.44, 0.008, 0.74]} />
          <meshStandardMaterial color="#2B2420" roughness={0.72} />
        </mesh>

        {/* Crisp High-Res Physical Resume Folio facing camera cleanly */}
        <group position={[0, 0.87, -0.05]} rotation={[0, Math.PI, 0]}>
          <group
            rotation={[-0.95, 0, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setResumeHovered(true);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setResumeHovered(false);
              document.body.style.cursor = "auto";
            }}
            onClick={(e) => {
              e.stopPropagation();
              archAudio.playTap(580);
              onInspect({ kind: "resume" });
            }}
          >
            <mesh castShadow>
              <boxGeometry args={[0.66, 0.9, 0.02]} />
              <meshStandardMaterial
                color={resumeHovered ? "#C89D54" : "#3A2B1F"}
                roughness={0.45}
              />
            </mesh>
            {resumeTex && (
              <mesh position={[0, 0, 0.012]}>
                <planeGeometry args={[0.62, 0.86]} />
                <meshStandardMaterial map={resumeTex} roughness={0.5} />
              </mesh>
            )}
          </group>
        </group>

        {/* Calacatta Marble Tray & Ceramic Espresso Cup */}
        <mesh position={[0.58, 0.8, -0.18]} castShadow>
          <boxGeometry args={[0.26, 0.022, 0.16]} />
          <meshStandardMaterial map={calacatta.map} roughness={0.22} />
        </mesh>
        <mesh position={[0.58, 0.84, -0.18]} castShadow>
          <cylinderGeometry args={[0.04, 0.032, 0.065, 20]} />
          <meshStandardMaterial color="#FAF8F3" roughness={0.3} />
        </mesh>

        {/* Warm Spun-Brass Study Lamp */}
        <group position={[0.92, 0.79, 0.24]}>
          <mesh position={[0, 0.015, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.1, 0.03, 24]} />
            <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.24, 0]} castShadow>
            <cylinderGeometry args={[0.014, 0.014, 0.45, 16]} />
            <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[-0.08, 0.44, -0.04]} rotation={[0.25, 0, 0.35]} castShadow>
            <coneGeometry args={[0.14, 0.16, 24, 1, false]} />
            <meshStandardMaterial color="#C89D54" metalness={0.85} roughness={0.26} />
          </mesh>
          <pointLight position={[-0.1, 0.36, -0.08]} intensity={2.1} distance={3.8} color="#FFE4B5" />
        </group>

        {/* Sleek Closed Aluminum Laptop & Stacked Study Books */}
        <mesh position={[-0.86, 0.805, 0.06]} rotation={[0, 0.24, 0]} castShadow>
          <boxGeometry args={[0.38, 0.018, 0.26]} />
          <meshStandardMaterial color="#C5C0B6" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[-0.88, 0.815, -0.26]} rotation={[0, -0.1, 0]} castShadow>
          <boxGeometry args={[0.24, 0.04, 0.18]} />
          <meshStandardMaterial color="#48584C" roughness={0.75} />
        </mesh>

        {/* Executive Cognac Leather & Walnut Chair (5-star bronze floor base + low-back profile clear of desk sightlines) */}
        <group position={[-0.36, 0, 0.84]} rotation={[0, 0.44, 0]}>
          <mesh position={[0, 0.44, 0]} castShadow>
            <boxGeometry args={[0.54, 0.075, 0.52]} />
            <meshStandardMaterial color="#6A4228" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.69, 0.22]} castShadow>
            <boxGeometry args={[0.52, 0.46, 0.075]} />
            <meshStandardMaterial color="#6A4228" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.24, 0]} castShadow>
            <cylinderGeometry args={[0.032, 0.036, 0.4, 16]} />
            <meshStandardMaterial color="#C89D54" metalness={0.82} roughness={0.26} />
          </mesh>
          {[0, 1, 2, 3, 4].map((arm) => (
            <mesh
              key={arm}
              position={[Math.cos((arm * Math.PI * 2) / 5) * 0.14, 0.03, Math.sin((arm * Math.PI * 2) / 5) * 0.14]}
              rotation={[0, -(arm * Math.PI * 2) / 5, 0]}
              castShadow
            >
              <boxGeometry args={[0.28, 0.028, 0.032]} />
              <meshStandardMaterial color="#272421" metalness={0.76} roughness={0.3} />
            </mesh>
          ))}
          <mesh position={[0, 0.035, 0]}>
            <cylinderGeometry args={[0.06, 0.07, 0.04, 20]} />
            <meshStandardMaterial color="#C89D54" metalness={0.84} roughness={0.26} />
          </mesh>
        </group>
      </group>

      {/* Built-In Architectural Walnut Bookcases */}
      {[-12.4, -5.6].map((bx, bIdx) => (
        <group key={bIdx} position={[bx, 0, 11.08]}>
          <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.3, 2.7, 0.42]} />
            <meshStandardMaterial map={walnut.map} roughness={0.48} />
          </mesh>
          {[0.55, 1.15, 1.75, 2.3].map((sy, sIdx) => (
            <group key={sIdx} position={[0, sy, -0.06]}>
              <mesh position={[0, -0.03, 0]}>
                <boxGeometry args={[2.16, 0.035, 0.36]} />
                <meshStandardMaterial color="#6A4D38" roughness={0.46} />
              </mesh>
              {Array.from({ length: 7 }).map((_, k) => (
                <mesh key={k} position={[-0.78 + k * 0.24, 0.14, -0.04]} castShadow>
                  <boxGeometry args={[0.11, 0.24 + ((k + sIdx) % 3) * 0.035, 0.22]} />
                  <meshStandardMaterial
                    color={bookColors[(k + sIdx + bIdx) % bookColors.length]}
                    roughness={0.84}
                  />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      ))}

      {/* Central Contact & Direct Signals Wall Plaque (flush on fluted walnut feature wall) */}
      <group
        position={[-9.0, 2.02, 11.345]}
        rotation={[0, Math.PI, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setContactHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setContactHovered(false);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          e.stopPropagation();
          archAudio.playTap(440);
          onInspect({ kind: "contact" });
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[2.92, 1.72, 0.05]} />
          <meshStandardMaterial
            color={contactHovered ? "#C89D54" : "#3E2D20"}
            roughness={0.44}
          />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[2.76, 1.58]} />
          <meshStandardMaterial map={contactPlaque} roughness={0.48} />
        </mesh>
      </group>

      {/* Low Travertine Planter Vessel */}
      <mesh position={[-13.8, 0.24, 7.6]} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.2, 0.48, 24]} />
        <meshStandardMaterial map={travertine.map} roughness={0.68} />
      </mesh>
    </group>
  );
}
