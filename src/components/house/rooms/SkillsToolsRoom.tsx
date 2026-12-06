"use client";

import React, { useMemo, useState } from "react";
import { SKILLS, type SkillTool } from "@/data/skills";
import {
  createArchPlaqueTexture,
  createSingleToolPlaqueTexture,
  getOakFloorTextures,
  getWalnutTextures,
} from "@/lib/textures";
import { archAudio } from "@/lib/sound";
import type { InspectionTarget } from "@/types/inspection";
import {
  BrassRingChandelier,
  DraftingStool,
  IndoorOliveTree,
  LinenCurtainPair,
  WovenRug,
} from "../LuxuryFurniture";

interface RoomProps {
  onInspect: (target: InspectionTarget) => void;
  scrollProgressRef?: React.MutableRefObject<number>;
}

function SingleToolPlaque({
  tool,
  position,
  rotation = [0, 0, 0],
  scrollProgressRef,
}: {
  tool: SkillTool;
  position: [number, number, number];
  rotation?: [number, number, number];
  scrollProgressRef?: React.MutableRefObject<number>;
}) {
  const [hovered, setHovered] = useState(false);
  const plaqueTex = useMemo(() => createSingleToolPlaqueTexture(tool), [tool]);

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
        archAudio.playTap(540);
        window.open(tool.url, "_blank", "noopener,noreferrer");
      }}
    >
      {/* Solid walnut outer museum frame */}
      <mesh receiveShadow>
        <boxGeometry args={[0.9, 0.72, 0.036]} />
        <meshStandardMaterial
          color={hovered ? "#C89D54" : "#3E2D20"}
          roughness={0.42}
          metalness={hovered ? 0.16 : 0.03}
        />
      </mesh>
      {/* Brushed-brass inner liner reveal */}
      <mesh position={[0, 0, 0.017]}>
        <boxGeometry args={[0.84, 0.66, 0.008]} />
        <meshStandardMaterial
          color={hovered ? "#D4AC63" : "#B8914A"}
          metalness={0.85}
          roughness={0.26}
        />
      </mesh>
      {/* Crisp single-tool exhibit print with official logo & external link */}
      <mesh position={[0, 0, 0.023]}>
        <planeGeometry args={[0.8, 0.62]} />
        <meshStandardMaterial map={plaqueTex} roughness={0.46} />
      </mesh>
    </group>
  );
}

export function SkillsToolsRoom({ onInspect, scrollProgressRef }: RoomProps) {
  const oak = useMemo(() => getOakFloorTextures(2, 2), []);
  const walnut = useMemo(() => getWalnutTextures(1, 1), []);

  const headerPlaque = useMemo(
    () =>
      createArchPlaqueTexture({
        eyebrow: "04 // SKILLS & TOOLS GALLERY",
        title: "40 Individual Tools",
        subtitle: "Click any tool on all 4 walls to visit its official site",
        meta: "CLICK HEADER FOR SEARCHABLE TOOL INDEX",
        dark: true,
        width: 1400,
        height: 460,
      }),
    []
  );

  const laptopTex = useMemo(
    () =>
      createArchPlaqueTexture({
        eyebrow: "VISHWAK // WORKBENCH TERMINAL",
        title: "Agent Telemetry & Security Audit",
        subtitle: "ssh ops@vishwak.tech  ·  docker compose up -d",
        dark: true,
        width: 1024,
        height: 620,
      }),
    []
  );

  // Distribute all 40 tools cleanly as individual 1-tool plaques across all 4 walls:
  // East Wall: 16 tools | North Wall: 8 tools | South Wall: 8 tools | West Wall: 8 tools
  const eastTools = SKILLS.slice(0, 16);
  const northTools = SKILLS.slice(16, 24);
  const southTools = SKILLS.slice(24, 32);
  const westTools = SKILLS.slice(32, 40);

  return (
    <group position={[0, 0, -9.5]}>
      {/* Woven Studio Rug, Chandelier, Properly Sized Curtain Pair & SE Olive Tree */}
      <WovenRug
        position={[-8.8, 0, -1.5]}
        width={5.4}
        depth={6.2}
        baseHex="#D6CEC0"
        borderHex="#31423F"
        accentHex="#C89D54"
        nameKey="skills"
      />
      <BrassRingChandelier position={[-8.8, 0, -1.5]} radius={0.85} dropY={3.06} />
      <LinenCurtainPair
        position={[-14.3, 0, -1.3]}
        rotation={[0, Math.PI / 2, 0]}
        span={4.25}
        height={2.95}
        color="#DDD4C5"
      />
      <IndoorOliveTree position={[-4.38, 0, 2.78]} scale={0.9} />

      {/* Transom Header Plaque centered above North Entry Doorway (opens searchable index drawer) */}
      <group
        position={[-9.0, 3.16, -6.354]}
        onClick={(e) => {
          e.stopPropagation();
          archAudio.playTap();
          onInspect({ kind: "skills-all" });
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[2.18, 0.56, 0.036]} />
          <meshStandardMaterial color="#3E2D20" roughness={0.44} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[2.06, 0.48]} />
          <meshStandardMaterial map={headerPlaque} roughness={0.48} />
        </mesh>
      </group>

      {/* WALL 1 - EAST WALL (x = -3.646): 16 individual tools in 2 rows x 8 cols */}
      {eastTools.map((tool, idx) => {
        const col = idx % 8;
        const row = Math.floor(idx / 8);
        const z = -5.65 + col * 1.08;
        const y = row === 0 ? 2.4 : 1.5;
        return (
          <SingleToolPlaque
            key={tool.id}
            tool={tool}
            position={[-3.646, y, z]}
            rotation={[0, -Math.PI / 2, 0]}
            scrollProgressRef={scrollProgressRef}
          />
        );
      })}

      {/* WALL 2 - NORTH WALL (z = -6.354): 8 individual tools flanking doorway */}
      {northTools.map((tool, idx) => {
        const isWest = idx < 4;
        const localIdx = idx % 4;
        const col = localIdx % 2;
        const row = Math.floor(localIdx / 2);
        const x = isWest ? -13.1 + col * 1.35 : -6.25 + col * 1.35;
        const y = row === 0 ? 2.4 : 1.5;
        return (
          <SingleToolPlaque
            key={tool.id}
            tool={tool}
            position={[x, y, -6.354]}
            rotation={[0, 0, 0]}
            scrollProgressRef={scrollProgressRef}
          />
        );
      })}

      {/* WALL 3 - SOUTH WALL (z = 3.354): 8 individual tools flanking pocket doorway */}
      {southTools.map((tool, idx) => {
        const isWest = idx < 4;
        const localIdx = idx % 4;
        const col = localIdx % 2;
        const row = Math.floor(localIdx / 2);
        const x = isWest ? -13.1 + col * 1.35 : -6.25 + col * 1.35;
        const y = row === 0 ? 2.4 : 1.5;
        return (
          <SingleToolPlaque
            key={tool.id}
            tool={tool}
            position={[x, y, 3.354]}
            rotation={[0, Math.PI, 0]}
            scrollProgressRef={scrollProgressRef}
          />
        );
      })}

      {/* WALL 4 - WEST WALL (x = -14.354): 8 individual tools flanking window & workbench */}
      {westTools.map((tool, idx) => {
        const isNorth = idx < 4;
        const localIdx = idx % 4;
        const col = localIdx % 2;
        const row = Math.floor(localIdx / 2);
        const z = isNorth ? -5.52 + col * 1.16 : 1.52 + col * 1.16;
        const y = row === 0 ? 2.4 : 1.5;
        return (
          <SingleToolPlaque
            key={tool.id}
            tool={tool}
            position={[-14.354, y, z]}
            rotation={[0, Math.PI / 2, 0]}
            scrollProgressRef={scrollProgressRef}
          />
        );
      })}

      {/* Physical Architectural Oak Workbench centered below West Window */}
      <group position={[-13.55, 0, -1.3]}>
        <mesh position={[0, 0.86, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.08, 0.07, 3.7]} />
          <meshStandardMaterial
            map={oak.map}
            normalMap={oak.normalMap}
            roughness={0.46}
          />
        </mesh>
        {[-1.62, 1.62].map((lz, i) => (
          <mesh key={i} position={[0, 0.42, lz]} castShadow>
            <boxGeometry args={[0.92, 0.84, 0.08]} />
            <meshStandardMaterial color="#272421" metalness={0.65} roughness={0.35} />
          </mesh>
        ))}

        {/* Precision Aluminum Laptop with active terminal screen */}
        <group position={[0.05, 0.91, -0.45]} rotation={[0, Math.PI / 2, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.015, 0.28]} />
            <meshStandardMaterial color="#C8C4BC" metalness={0.75} roughness={0.28} />
          </mesh>
          <group position={[0, 0.13, -0.14]} rotation={[-0.22, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.42, 0.26, 0.012]} />
              <meshStandardMaterial color="#272421" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0, 0.008]}>
              <planeGeometry args={[0.38, 0.22]} />
              <meshStandardMaterial
                map={laptopTex}
                emissive="#FFFFFF"
                emissiveMap={laptopTex}
                emissiveIntensity={0.45}
                roughness={0.25}
              />
            </mesh>
          </group>
        </group>

        {/* Hardware Bench Multimeter / Logic Analyzer */}
        <group position={[-0.08, 0.99, 0.65]}>
          <mesh castShadow>
            <boxGeometry args={[0.38, 0.18, 0.44]} />
            <meshStandardMaterial color="#2E2B27" roughness={0.46} />
          </mesh>
          <mesh position={[0.194, 0.02, 0]}>
            <boxGeometry args={[0.008, 0.09, 0.24]} />
            <meshStandardMaterial
              color="#0F766E"
              emissive="#14B8A6"
              emissiveIntensity={0.55}
            />
          </mesh>
        </group>

        {/* Brass Architect Lamp, Ceramic Coffee Mug & Notebook */}
        <group position={[-0.12, 0.9, -1.28]}>
          <mesh position={[0, 0.02, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.09, 0.03, 20]} />
            <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.26, 0]} castShadow>
            <cylinderGeometry args={[0.014, 0.014, 0.48, 12]} />
            <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.24} />
          </mesh>
          <mesh position={[0.1, 0.48, 0.05]} rotation={[0.2, 0, -0.35]} castShadow>
            <coneGeometry args={[0.12, 0.14, 24]} />
            <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.24} />
          </mesh>
        </group>

        <mesh position={[0.22, 0.94, 0.05]} castShadow>
          <cylinderGeometry args={[0.045, 0.04, 0.1, 18]} />
          <meshStandardMaterial color="#EFECE4" roughness={0.4} />
        </mesh>

        <mesh position={[0.05, 0.91, 1.26]} castShadow>
          <boxGeometry args={[0.36, 0.035, 0.48]} />
          <meshStandardMaterial map={walnut.map} roughness={0.45} />
        </mesh>
      </group>

      {/* Brass & Leather Drafting Bar Stools tucked cleanly by workbench */}
      <DraftingStool position={[-12.6, 0, -1.95]} />
      <DraftingStool position={[-12.6, 0, -0.65]} />
    </group>
  );
}
