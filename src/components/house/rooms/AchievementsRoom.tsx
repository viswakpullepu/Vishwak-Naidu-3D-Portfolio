"use client";

import React, { useMemo, useState } from "react";
import { ACHIEVEMENT_ITEMS, type AchievementItem } from "@/data/achievements";
import { ACADEMIC_TIMELINE } from "@/data/profile";
import {
  createAchievementHonorTexture,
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
  LuxurySofa,
  MarbleCoffeeTable,
  WovenRug,
} from "../LuxuryFurniture";

interface RoomProps {
  onInspect: (target: InspectionTarget) => void;
}

function FramedHonorPlaque({
  achievement,
  position,
  rotation = [0, 0, 0],
  width = 1.72,
  height = 1.16,
  onSelect,
}: {
  achievement: AchievementItem;
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  onSelect: (item: AchievementItem) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const honorTex = useMemo(
    () => createAchievementHonorTexture(achievement),
    [achievement]
  );

  return (
    <group
      position={position}
      rotation={rotation}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onClick={(e) => {
        e.stopPropagation();
        archAudio.playTap(520);
        onSelect(achievement);
      }}
    >
      {/* Solid walnut outer museum frame */}
      <mesh receiveShadow>
        <boxGeometry args={[width + 0.1, height + 0.1, 0.06]} />
        <meshStandardMaterial
          color={hovered ? "#B45309" : "#3E2D20"}
          roughness={0.42}
          metalness={hovered ? 0.18 : 0.04}
        />
      </mesh>
      {/* Brass inner liner reveal */}
      <mesh position={[0, 0, 0.031]}>
        <boxGeometry args={[width + 0.02, height + 0.02, 0.008]} />
        <meshStandardMaterial color="#C89D54" metalness={0.85} roughness={0.26} />
      </mesh>
      {/* Crisp honor plaque artwork */}
      <mesh position={[0, 0, 0.037]}>
        <planeGeometry args={[width - 0.04, height - 0.04]} />
        <meshStandardMaterial map={honorTex} roughness={0.48} />
      </mesh>
      {/* Brushed brass museum nameplate */}
      <mesh position={[0, -height / 2 - 0.08, 0.01]}>
        <boxGeometry args={[0.42, 0.042, 0.014]} />
        <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.24} />
      </mesh>
    </group>
  );
}

function HonorVitrinePedestal({
  achievement,
  variant,
  position,
  onSelect,
}: {
  achievement: AchievementItem;
  variant: "sih-trophy" | "rl-academic";
  position: [number, number, number];
  onSelect: (item: AchievementItem) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const travertine = useMemo(() => getTravertineTextures(1, 1), []);
  const calacatta = useMemo(() => getMarbleTextures(false), []);

  const plinthLabel = useMemo(
    () =>
      createArchPlaqueTexture({
        eyebrow: achievement.badge,
        title: achievement.title,
        subtitle: `${achievement.category}  ·  ${achievement.year}`,
        meta: "CLICK VITRINE TO INSPECT",
        dark: true,
        width: 1024,
        height: 540,
      }),
    [achievement]
  );

  return (
    <group
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onClick={(e) => {
        e.stopPropagation();
        archAudio.playTap(560);
        onSelect(achievement);
      }}
    >
      {/* Recessed dark bronze toe-kick */}
      <mesh position={[0, 0.025, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.68, 0.05, 0.68]} />
        <meshStandardMaterial color="#272421" metalness={0.65} roughness={0.35} />
      </mesh>

      {/* Travertine pedestal column (sleek low gallery height keeps wall honors 100% clear) */}
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.62, 0.72]} />
        <meshStandardMaterial
          map={travertine.map}
          normalMap={travertine.normalMap}
          roughness={0.62}
        />
      </mesh>

      {/* Calacatta Gold marble display deck */}
      <mesh position={[0, 0.695, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.78, 0.05, 0.78]} />
        <meshStandardMaterial
          map={calacatta.map}
          roughnessMap={calacatta.roughnessMap}
          roughness={0.22}
          metalness={0.04}
        />
      </mesh>

      {/* Brushed brass collar reveal */}
      <mesh position={[0, 0.727, 0]}>
        <boxGeometry args={[0.8, 0.014, 0.8]} />
        <meshStandardMaterial
          color={hovered ? "#B45309" : "#C89D54"}
          metalness={0.88}
          roughness={0.22}
        />
      </mesh>

      {/* Front brass-trimmed plinth placard */}
      <group position={[0, 0.42, 0.368]}>
        <mesh>
          <boxGeometry args={[0.54, 0.28, 0.016]} />
          <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0, 0.01]}>
          <planeGeometry args={[0.5, 0.25]} />
          <meshStandardMaterial map={plinthLabel} roughness={0.45} />
        </mesh>
      </group>

      {/* Brass & Museum Glass Vitrine Enclosure (low profile 0.42m canopy) */}
      <group position={[0, 0.734, 0]}>
        {[
          [-0.27, -0.27],
          [0.27, -0.27],
          [-0.27, 0.27],
          [0.27, 0.27],
        ].map(([rx, rz], i) => (
          <mesh key={i} position={[rx, 0.21, rz]} castShadow>
            <boxGeometry args={[0.016, 0.42, 0.016]} />
            <meshStandardMaterial
              color={hovered ? "#D4AC63" : "#C89D54"}
              metalness={0.9}
              roughness={0.2}
            />
          </mesh>
        ))}

        {/* Top brass canopy & warm vitrine puck */}
        <mesh position={[0, 0.425, 0]} castShadow>
          <boxGeometry args={[0.58, 0.022, 0.58]} />
          <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.41, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.08, 24]} />
          <meshStandardMaterial
            color="#FFF7E2"
            emissive="#FFE4B5"
            emissiveIntensity={1.4}
          />
        </mesh>

        {/* Museum glass walls */}
        {[
          { pos: [0, 0.21, 0.27] as [number, number, number], args: [0.52, 0.4, 0.008] as [number, number, number] },
          { pos: [0, 0.21, -0.27] as [number, number, number], args: [0.52, 0.4, 0.008] as [number, number, number] },
          { pos: [-0.27, 0.21, 0] as [number, number, number], args: [0.008, 0.4, 0.52] as [number, number, number] },
          { pos: [0.27, 0.21, 0] as [number, number, number], args: [0.008, 0.4, 0.52] as [number, number, number] },
        ].map((pane, idx) => (
          <mesh key={idx} position={pane.pos}>
            <boxGeometry args={pane.args} />
            <meshStandardMaterial
              color="#EDF5F8"
              transparent
              opacity={0.14}
              roughness={0.08}
              metalness={0.18}
              depthWrite={false}
            />
          </mesh>
        ))}

        {/* Sculptural Honor Artifact (proportioned cleanly inside 0.42m vitrine) */}
        {variant === "sih-trophy" ? (
          <group position={[0, 0.01, 0]} scale={[0.72, 0.72, 0.72]}>
            <mesh position={[0, 0.035, 0]} castShadow>
              <cylinderGeometry args={[0.17, 0.2, 0.07, 32]} />
              <meshStandardMaterial color="#1F1D1B" roughness={0.32} metalness={0.45} />
            </mesh>
            <mesh position={[0, 0.085, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.16, 0.03, 32]} />
              <meshStandardMaterial color="#C89D54" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.24, 0]} castShadow>
              <cylinderGeometry args={[0.042, 0.1, 0.28, 24]} />
              <meshStandardMaterial color="#C89D54" metalness={0.92} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.43, 0]} rotation={[0.25, 0.55, 0]} castShadow>
              <octahedronGeometry args={[0.12, 0]} />
              <meshStandardMaterial color="#DFB86B" metalness={0.94} roughness={0.16} />
            </mesh>
            <mesh position={[0, 0.3, 0]} rotation={[0, 0.4, 0]}>
              <torusGeometry args={[0.17, 0.009, 12, 48, Math.PI * 1.4]} />
              <meshStandardMaterial color="#C89D54" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        ) : (
          <group position={[0, 0.01, 0]} scale={[0.7, 0.7, 0.7]}>
            {/* Stepped obsidian riser */}
            <mesh position={[0, 0.035, 0]} castShadow>
              <cylinderGeometry args={[0.18, 0.2, 0.07, 32]} />
              <meshStandardMaterial color="#1F1D1B" roughness={0.32} metalness={0.45} />
            </mesh>
            {/* Academic honor brass seal medallion */}
            <mesh position={[0, 0.085, 0.11]} rotation={[0.45, 0, 0]} castShadow>
              <cylinderGeometry args={[0.065, 0.065, 0.016, 28]} />
              <meshStandardMaterial color="#D4AC63" metalness={0.9} roughness={0.2} />
            </mesh>
            {/* Neural RL tetrahedral nodes */}
            <group position={[0, 0.31, -0.02]}>
              {[
                [0, 0.14, 0],
                [-0.14, -0.06, 0.08],
                [0.14, -0.06, 0.08],
                [0, -0.06, -0.14],
              ].map(([nx, ny, nz], idx) => (
                <mesh key={idx} position={[nx, ny, nz]} castShadow>
                  <sphereGeometry args={[0.048, 24, 24]} />
                  <meshStandardMaterial color="#C89D54" metalness={0.9} roughness={0.18} />
                </mesh>
              ))}
              <mesh rotation={[0.45, 0.45, 0]}>
                <torusGeometry args={[0.2, 0.011, 16, 48]} />
                <meshStandardMaterial color="#272421" metalness={0.75} roughness={0.28} />
              </mesh>
              <mesh rotation={[-0.55, 0.2, 0.4]}>
                <torusGeometry args={[0.16, 0.008, 14, 48]} />
                <meshStandardMaterial color="#C89D54" metalness={0.9} roughness={0.2} />
              </mesh>
            </group>
          </group>
        )}
      </group>
    </group>
  );
}

export function AchievementsRoom({ onInspect }: RoomProps) {
  const walnut = useMemo(() => getWalnutTextures(1, 1), []);

  const roomIntro = useMemo(
    () =>
      createArchPlaqueTexture({
        eyebrow: "05 // ACHIEVEMENTS HALL",
        title: "Honors, Hackathons & Academic Milestones",
        subtitle: "SIH Winner  ·  #1 CSES RL Agent  ·  34 Credentials  ·  IEEE & CVR",
        body: "Warm terracotta Venetian plaster salon celebrating competitive engineering honors, security community leadership, and academic progression at CVR College of Engineering.",
        meta: "CLICK ANY HONOR PLAQUE OR VITRINE TO VIEW TIMELINE & CREDENTIALS",
        width: 1400,
        height: 820,
      }),
    []
  );

  const academicPlaques = useMemo(
    () =>
      ACADEMIC_TIMELINE.map((m, i) =>
        createArchPlaqueTexture({
          eyebrow: `ACADEMIC MILESTONE 0${i + 1}  ·  ${m.year}`,
          title: m.institution,
          subtitle: m.specialization ? `${m.degree} (${m.specialization})` : m.degree,
          body: `${m.description} Highlights: ${m.highlights.join("; ")}.`,
          meta: m.location.toUpperCase(),
          width: 1400,
          height: 860,
        })
      ),
    []
  );

  const northHonors = ACHIEVEMENT_ITEMS.slice(0, 3);
  const southLeftHonor = ACHIEVEMENT_ITEMS[3];
  const eastHonor = ACHIEVEMENT_ITEMS[4];
  const southRightHonor = ACHIEVEMENT_ITEMS[5];
  const xSlots = [-3.35, -1.0, 1.35];

  return (
    <group position={[9.0, 4.02, 0]}>
      {/* Room Intro Plaque flush on West-North Pier (visible upon entry) */}
      <group
        position={[-5.35, 1.74, -15.9]}
        rotation={[0, Math.PI / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          archAudio.playTap();
          onInspect({ kind: "achievements-all" });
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
          <boxGeometry args={[1.95, 1.18, 0.045]} />
          <meshStandardMaterial color="#3E2D20" roughness={0.44} />
        </mesh>
        <mesh position={[0, 0, 0.025]}>
          <planeGeometry args={[1.82, 1.06]} />
          <meshStandardMaterial map={roomIntro} roughness={0.5} />
        </mesh>
      </group>

      {/* Academic Milestone Plaques flush against East & West Piers */}
      {[
        { pos: [3.35, 1.74, -15.9] as [number, number, number], rot: [0, -Math.PI / 2, 0] as [number, number, number], tex: academicPlaques[0] },
        { pos: [3.35, 1.74, -8.9] as [number, number, number], rot: [0, -Math.PI / 2, 0] as [number, number, number], tex: academicPlaques[1] },
        { pos: [-5.35, 1.74, -8.9] as [number, number, number], rot: [0, Math.PI / 2, 0] as [number, number, number], tex: academicPlaques[2] },
      ].map((item, idx) => (
        <group
          key={idx}
          position={item.pos}
          rotation={item.rot}
          onClick={(e) => {
            e.stopPropagation();
            archAudio.playTap();
            onInspect({ kind: "achievements-all" });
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
            <boxGeometry args={[1.95, 1.22, 0.045]} />
            <meshStandardMaterial map={walnut.map} roughness={0.44} />
          </mesh>
          <mesh position={[0, 0, 0.025]}>
            <planeGeometry args={[1.82, 1.1]} />
            <meshStandardMaterial map={item.tex} roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* North Terracotta Wall: 3 Framed Honor Museum Plaques (flush at z = -18.342, clear below 2.15m window sill) */}
      {northHonors.map((achievement, idx) => (
        <FramedHonorPlaque
          key={achievement.id}
          achievement={achievement}
          position={[xSlots[idx], 1.56, -18.342]}
          rotation={[0, 0, 0]}
          width={1.62}
          height={1.02}
          onSelect={(a) => onInspect({ kind: "achievement", achievement: a })}
        />
      ))}

      {/* South Terracotta Wall: Framed Honor Plaques flanking South Exit Doorway (x=-2.2..0.4 local) */}
      <FramedHonorPlaque
        key={southLeftHonor.id}
        achievement={southLeftHonor}
        position={[-4.05, 1.76, -6.658]}
        rotation={[0, Math.PI, 0]}
        onSelect={(a) => onInspect({ kind: "achievement", achievement: a })}
      />
      <FramedHonorPlaque
        key={southRightHonor.id}
        achievement={southRightHonor}
        position={[1.95, 1.76, -6.658]}
        rotation={[0, Math.PI, 0]}
        onSelect={(a) => onInspect({ kind: "achievement", achievement: a })}
      />

      {/* East Terracotta Wall Center Honor Plaque */}
      <FramedHonorPlaque
        key={eastHonor.id}
        achievement={eastHonor}
        position={[3.35, 1.76, -12.4]}
        rotation={[0, -Math.PI / 2, 0]}
        onSelect={(a) => onInspect({ kind: "achievement", achievement: a })}
      />

      {/* 2 Low-Profile Brass & Glass Honor Vitrines (zero sightline overlap with wall plaques) */}
      <HonorVitrinePedestal
        achievement={ACHIEVEMENT_ITEMS[0]}
        variant="sih-trophy"
        position={[-2.35, 0, -15.85]}
        onSelect={(a) => onInspect({ kind: "achievement", achievement: a })}
      />
      <HonorVitrinePedestal
        achievement={ACHIEVEMENT_ITEMS[1]}
        variant="rl-academic"
        position={[0.35, 0, -15.85]}
        onSelect={(a) => onInspect({ kind: "achievement", achievement: a })}
      />

      {/* Luxury Residence Furnishings: Woven Rug, Brass Chandelier, Velvet Sofa & Olive Trees */}
      <WovenRug
        position={[-1.0, 0, -12.5]}
        width={6.8}
        depth={7.4}
        baseHex="#DFD5C5"
        borderHex="#7A4C3A"
        accentHex="#C89D54"
        nameKey="achievements"
      />
      <BrassRingChandelier position={[-1.0, 0, -12.5]} radius={0.98} dropY={3.02} />
      <LuxurySofa
        position={[1.55, 0, -8.85]}
        rotation={[0, -2.55, 0]}
        fabricHex="#47554B"
        width={2.05}
      />
      <MarbleCoffeeTable position={[0.15, 0, -9.65]} darkMarble={false} radius={0.48} height={0.4} />
      <AccentArmchair position={[-3.35, 0, -8.85]} rotation={[0, 2.45, 0]} fabricHex="#DFD5C5" />
      <BrassFloorLamp position={[-4.25, 0, -8.15]} />
      <IndoorOliveTree position={[-4.8, 0, -17.65]} scale={0.96} />
      <IndoorOliveTree position={[2.8, 0, -17.65]} scale={0.96} />
    </group>
  );
}
