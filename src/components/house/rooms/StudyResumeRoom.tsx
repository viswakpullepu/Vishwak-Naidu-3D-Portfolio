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
import { ArchitectSeatedSculpture } from "../ArchitectSculpture";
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
    let loadedTex: THREE.Texture | null = null;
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
        tex.anisotropy = 4;
        tex.generateMipmaps = true;
        tex.needsUpdate = true;
        loadedTex = tex;
        setResumeTex(tex);
      },
      undefined,
      () => {}
    );
    return () => {
      active = false;
      loadedTex?.dispose();
    };
  }, []);

  const contactPlaque = useMemo(
    () =>
      createArchPlaqueTexture({
        eyebrow: "07 // PRIVATE STUDY & DIRECT SIGNALS",
        title: "Let's Build & Collaborate",
        subtitle: PROFILE.email,
        body: `GitHub: github.com/viswakpullepu  Â·  LinkedIn: in/vishwakpullepu  Â·  Web: vishwak.tech`,
        meta: "CLICK HERE TO SEND A MESSAGE OR DOWNLOAD FULL RESUME PDF",
        width: 1536,
        height: 920,
      }),
    []
  );

  const bookColors = ["#D7CEC0", "#5C4738", "#746250", "#8A5636", "#9E9281", "#48584C"];

  return (
    <group position={[0.15, 4.02, -1.05]}>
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
      <BrassRingChandelier position={[-9.0, 0, 7.6]} radius={0.82} dropY={2.96} />

      <LinenCurtainPair
        position={[-14.12, 0, 7.4]}
        rotation={[0, Math.PI / 2, 0]}
        span={4.3}
        height={2.8}
        color="#DDD4C5"
      />
      <LinenCurtainPair
        position={[-4.08, 0, 7.4]}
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
        <mesh position={[0, 0.796, -0.12]} receiveShadow>
          <boxGeometry args={[1.44, 0.008, 0.82]} />
          <meshStandardMaterial color="#2B2420" roughness={0.72} />
        </mesh>

        {/* Crisp High-Res Physical Resume Folio on Low-Profile Front Brass Lectern (zero occlusion of Vishwak above desk edge) */}
        <group position={[0, 0.8, -0.21]} rotation={[0, Math.PI, 0]}>
          {/* Front brushed brass cradle lip strictly below folio bottom edge */}
          <mesh position={[0, 0.007, 0.308]} castShadow>
            <boxGeometry args={[0.48, 0.012, 0.018]} />
            <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.24} />
          </mesh>
          {/* Concealed rear brass wedge strictly underneath back plane */}
          <mesh position={[0, 0.036, -0.2]} castShadow>
            <boxGeometry args={[0.24, 0.064, 0.018]} />
            <meshStandardMaterial color="#B58A42" metalness={0.82} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.004, -0.19]}>
            <boxGeometry args={[0.28, 0.008, 0.06]} />
            <meshStandardMaterial color="#C89D54" metalness={0.84} roughness={0.26} />
          </mesh>

          <group
            position={[0, 0.052, 0]}
            rotation={[-1.43, 0, 0]}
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
              <boxGeometry args={[0.48, 0.6, 0.014]} />
              <meshStandardMaterial
                color={resumeHovered ? "#C89D54" : "#3A2B1F"}
                roughness={0.45}
              />
            </mesh>
            {resumeTex && (
              <mesh position={[0, 0, 0.009]}>
                <planeGeometry args={[0.45, 0.56, 2, 1]} userData={{ facesDoubled: true }} />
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

        {/* High-Back Executive Walnut & Cognac Leather Chair Centered Directly Behind Resume + Seated Sculpted Architect Figure */}
        <group position={[0, 0, 0.8]} rotation={[0, 0, 0]}>
          {/* Balanced warm studio key illumination across seated portrait & desk */}
          <pointLight position={[0.25, 1.85, -0.85]} intensity={2.6} distance={5.5} decay={2} color="#FFF3E0" />

          {/* Seated Architectural Sculpture of Vishwak */}
          <ArchitectSeatedSculpture onSelect={() => onInspect({ kind: "about" })} />

          {/* Leather Seat Cushion */}
          <mesh position={[0, 0.44, 0]} castShadow>
            <boxGeometry args={[0.58, 0.08, 0.54]} />
            <meshStandardMaterial color="#6A4228" roughness={0.58} />
          </mesh>
          {/* High Walnut & Leather Contoured Backrest Framing Seated Head & Shoulders */}
          <mesh position={[0, 0.97, 0.24]} rotation={[0.07, 0, 0]} castShadow>
            <boxGeometry args={[0.56, 1.02, 0.072]} />
            <meshStandardMaterial color="#6A4228" roughness={0.58} />
          </mesh>
          <mesh position={[0, 0.98, 0.275]} rotation={[0.07, 0, 0]} castShadow>
            <boxGeometry args={[0.59, 1.05, 0.025]} />
            <meshStandardMaterial map={walnut.map} roughness={0.42} />
          </mesh>
          {/* Sculpted Walnut & Brass Armrests */}
          {[-0.31, 0.31].map((ax, ai) => (
            <group key={`arm-${ai}`} position={[ax, 0, 0]}>
              <mesh position={[0, 0.56, 0.08]} castShadow>
                <boxGeometry args={[0.045, 0.22, 0.05]} />
                <meshStandardMaterial color="#C89D54" metalness={0.84} roughness={0.26} />
              </mesh>
              <mesh position={[0, 0.67, -0.02]} castShadow>
                <boxGeometry args={[0.06, 0.036, 0.42]} />
                <meshStandardMaterial map={walnut.map} roughness={0.42} />
              </mesh>
            </group>
          ))}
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

      {/* Built-In Architectural Walnut Bookcases (true recessed shelves clear of back panel to prevent Z-fighting) */}
      {[-12.4, -5.6].map((bx, bIdx) => (
        <group key={bIdx} position={[bx, 0, 11.17]}>
          {/* Solid rear backing panel */}
          <mesh position={[0, 1.35, 0.175]} receiveShadow>
            <boxGeometry args={[2.3, 2.7, 0.05]} />
            <meshStandardMaterial map={walnut.map} roughness={0.48} />
          </mesh>
          {/* Left & Right side uprights */}
          {[-1.11, 1.11].map((sx, sUi) => (
            <mesh key={`side-${sUi}`} position={[sx, 1.35, -0.015]} castShadow receiveShadow>
              <boxGeometry args={[0.08, 2.7, 0.36]} />
              <meshStandardMaterial map={walnut.map} roughness={0.46} />
            </mesh>
          ))}
          {/* Top crown & bottom plinth */}
          <mesh position={[0, 2.66, -0.015]} castShadow>
            <boxGeometry args={[2.3, 0.08, 0.36]} />
            <meshStandardMaterial map={walnut.map} roughness={0.46} />
          </mesh>
          <mesh position={[0, 0.06, -0.015]} receiveShadow>
            <boxGeometry args={[2.3, 0.12, 0.36]} />
            <meshStandardMaterial map={walnut.map} roughness={0.48} />
          </mesh>
          {[0.55, 1.15, 1.75, 2.3].map((sy, sIdx) => (
            <group key={sIdx} position={[0, sy, -0.02]}>
              <mesh position={[0, -0.03, 0]} receiveShadow>
                <boxGeometry args={[2.14, 0.035, 0.33]} />
                <meshStandardMaterial color="#6A4D38" roughness={0.46} />
              </mesh>
              {Array.from({ length: 7 }).map((_, k) => (
                <mesh key={k} position={[-0.78 + k * 0.24, 0.14, -0.015]}>
                  <boxGeometry args={[0.11, 0.24 + ((k + sIdx) % 3) * 0.035, 0.21]} />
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

      {/* Central Contact & Direct Signals Wall Plaque (raised cleanly above seated sculpture & chair backrest) */}
      <group
        position={[-9.0, 2.34, 11.345]}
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
          <boxGeometry args={[2.92, 1.56, 0.05]} />
          <meshStandardMaterial
            color={contactHovered ? "#C89D54" : "#3E2D20"}
            roughness={0.44}
          />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[2.76, 1.42]} />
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
