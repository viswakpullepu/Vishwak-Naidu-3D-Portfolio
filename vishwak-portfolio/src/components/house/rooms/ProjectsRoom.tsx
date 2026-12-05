"use client";

import React, { useMemo, useState } from "react";
import { GREATEST_PROJECTS, type FlagshipProject } from "@/data/projects";
import {
  createArchPlaqueTexture,
  createProjectPanelTexture,
  getMarbleTextures,
  getTravertineTextures,
} from "@/lib/textures";
import { archAudio } from "@/lib/sound";
import type { InspectionTarget } from "@/types/inspection";
import {
  AccentArmchair,
  BrassFloorLamp,
  BrassRingChandelier,
  IndoorOliveTree,
  MarbleCoffeeTable,
  WovenRug,
} from "../LuxuryFurniture";

interface RoomProps {
  onInspect: (target: InspectionTarget) => void;
}

function ProjectSculpture({ type }: { type: FlagshipProject["sculptureType"] }) {
  switch (type) {
    case "sih-trophy":
      return (
        <group position={[0, 0.99, 0]}>
          {/* Dark anodized telemetry chassis */}
          <mesh position={[0, 0.04, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.19, 0.08, 32]} />
            <meshStandardMaterial color="#1F1D1B" roughness={0.32} metalness={0.45} />
          </mesh>
          {/* Brushed brass beacon stem */}
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.038, 0.095, 0.3, 24]} />
            <meshStandardMaterial color="#C89D54" metalness={0.92} roughness={0.2} />
          </mesh>
          {/* Faceted ThreatLens optical prism */}
          <mesh position={[0, 0.41, 0]} rotation={[0.3, 0.5, 0]} castShadow>
            <octahedronGeometry args={[0.125, 0]} />
            <meshStandardMaterial color="#D4AC63" metalness={0.94} roughness={0.16} />
          </mesh>
          <mesh position={[0, 0.41, 0]} rotation={[Math.PI / 2.4, 0.2, 0]}>
            <torusGeometry args={[0.18, 0.008, 12, 48]} />
            <meshStandardMaterial color="#272421" metalness={0.75} roughness={0.28} />
          </mesh>
        </group>
      );
    case "esp32-rig":
      return (
        <group position={[0, 0.99, 0]}>
          {/* iPhone test chassis */}
          <mesh position={[0.14, 0.02, 0]} castShadow>
            <boxGeometry args={[0.23, 0.028, 0.42]} />
            <meshStandardMaterial color="#27272A" metalness={0.78} roughness={0.26} />
          </mesh>
          <mesh position={[0.14, 0.036, 0]}>
            <boxGeometry args={[0.19, 0.004, 0.37]} />
            <meshStandardMaterial color="#141417" roughness={0.12} metalness={0.32} />
          </mesh>
          {/* ESP32 PCB, RF shield & pin headers */}
          <mesh position={[-0.16, 0.022, 0.03]} castShadow>
            <boxGeometry args={[0.18, 0.022, 0.28]} />
            <meshStandardMaterial color="#1D352B" roughness={0.54} />
          </mesh>
          <mesh position={[-0.16, 0.052, 0.01]} castShadow>
            <boxGeometry args={[0.09, 0.034, 0.09]} />
            <meshStandardMaterial color="#B5B0A6" metalness={0.86} roughness={0.24} />
          </mesh>
          {[-0.08, -0.02, 0.04, 0.1].map((pz, idx) => (
            <mesh key={idx} position={[-0.22, 0.044, pz]} castShadow>
              <cylinderGeometry args={[0.006, 0.006, 0.028, 8]} />
              <meshStandardMaterial color="#C89D54" metalness={0.9} roughness={0.2} />
            </mesh>
          ))}
          {/* Brass USB HID actuator arm */}
          <mesh position={[0.0, 0.105, 0.02]} rotation={[0, 0, -0.2]} castShadow>
            <boxGeometry args={[0.26, 0.016, 0.028]} />
            <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0.12, 0.068, 0.02]} castShadow>
            <cylinderGeometry args={[0.008, 0.005, 0.065, 12]} />
            <meshStandardMaterial color="#272421" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      );
    case "rl-neural":
      return (
        <group position={[0, 1.18, 0]}>
          {[
            [0, 0.13, 0],
            [-0.15, -0.06, 0.08],
            [0.15, -0.06, 0.08],
            [0, -0.06, -0.14],
          ].map(([nx, ny, nz], idx) => (
            <mesh key={idx} position={[nx, ny, nz]} castShadow>
              <sphereGeometry args={[0.05, 24, 24]} />
              <meshStandardMaterial color="#C89D54" metalness={0.9} roughness={0.18} />
            </mesh>
          ))}
          <mesh rotation={[0.42, 0.42, 0]}>
            <torusGeometry args={[0.21, 0.012, 16, 48]} />
            <meshStandardMaterial color="#272421" metalness={0.75} roughness={0.28} />
          </mesh>
          <mesh rotation={[-0.5, 0.25, 0.35]}>
            <torusGeometry args={[0.16, 0.009, 14, 48]} />
            <meshStandardMaterial color="#C89D54" metalness={0.9} roughness={0.22} />
          </mesh>
        </group>
      );
    case "canary-shield":
      return (
        <group position={[0, 1.14, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.19, 0.21, 0.045, 6]} />
            <meshStandardMaterial color="#272421" metalness={0.72} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.13, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.145, 0.02, 16, 36]} />
            <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.13, 0]}>
            <octahedronGeometry args={[0.055, 0]} />
            <meshStandardMaterial
              color="#D97706"
              emissive="#B45309"
              emissiveIntensity={0.45}
              metalness={0.4}
              roughness={0.25}
            />
          </mesh>
        </group>
      );
    case "mailjury-scales":
      return (
        <group position={[0, 0.99, 0]}>
          <mesh position={[0, 0.025, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.14, 0.04, 24]} />
            <meshStandardMaterial color="#1F1D1B" roughness={0.35} metalness={0.45} />
          </mesh>
          <mesh position={[0, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.015, 0.02, 0.34, 16]} />
            <meshStandardMaterial color="#C89D54" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.35, 0]} castShadow>
            <boxGeometry args={[0.42, 0.018, 0.018]} />
            <meshStandardMaterial color="#272421" metalness={0.76} roughness={0.28} />
          </mesh>
          {[-0.18, 0.18].map((sx, i) => (
            <group key={i} position={[sx, 0.24, 0]}>
              <mesh position={[0, 0.055, 0]}>
                <cylinderGeometry args={[0.004, 0.004, 0.11, 8]} />
                <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
              </mesh>
              <mesh castShadow>
                <cylinderGeometry args={[0.075, 0.06, 0.016, 24]} />
                <meshStandardMaterial color="#C89D54" metalness={0.88} roughness={0.22} />
              </mesh>
            </group>
          ))}
        </group>
      );
    case "bouu-acoustic":
    default:
      return (
        <group position={[0, 0.99, 0]}>
          <mesh position={[0, 0.02, 0]} castShadow>
            <boxGeometry args={[0.48, 0.036, 0.18]} />
            <meshStandardMaterial color="#1F1D1B" metalness={0.5} roughness={0.35} />
          </mesh>
          {[-0.18, -0.09, 0, 0.09, 0.18].map((bx, i) => {
            const h = [0.16, 0.28, 0.38, 0.24, 0.14][i];
            return (
              <mesh key={i} position={[bx, 0.038 + h / 2, 0]} castShadow>
                <boxGeometry args={[0.044, h, 0.044]} />
                <meshStandardMaterial
                  color={i === 2 ? "#C89D54" : "#272421"}
                  metalness={0.82}
                  roughness={0.24}
                />
              </mesh>
            );
          })}
        </group>
      );
  }
}

function ProjectExhibitionPedestal({
  project,
  position,
  rotation = [0, 0, 0],
  darkMarble = false,
  onSelect,
}: {
  project: FlagshipProject;
  position: [number, number, number];
  rotation?: [number, number, number];
  darkMarble?: boolean;
  onSelect: (p: FlagshipProject) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const travertine = useMemo(() => getTravertineTextures(1, 1), []);
  const marble = useMemo(() => getMarbleTextures(darkMarble), [darkMarble]);
  const panelTex = useMemo(() => createProjectPanelTexture(project), [project]);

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
        archAudio.playTap(490);
        onSelect(project);
      }}
    >
      {/* Recessed dark bronze shadow base */}
      <mesh position={[0, 0.025, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.05, 0.7]} />
        <meshStandardMaterial color="#23201D" metalness={0.65} roughness={0.35} />
      </mesh>

      {/* Travertine architectural column (lowered to clear elevated spec panel cleanly) */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.78, 0.7, 0.78]} />
        <meshStandardMaterial
          map={travertine.map}
          normalMap={travertine.normalMap}
          roughness={0.62}
        />
      </mesh>

      {/* Veined marble exhibition top slab */}
      <mesh position={[0, 0.775, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.86, 0.05, 0.86]} />
        <meshStandardMaterial
          map={marble.map}
          roughnessMap={marble.roughnessMap}
          roughness={0.22}
          metalness={0.05}
        />
      </mesh>

      {/* Brushed brass rim reveal */}
      <mesh position={[0, 0.807, 0]}>
        <boxGeometry args={[0.88, 0.014, 0.88]} />
        <meshStandardMaterial
          color={hovered ? "#B45309" : "#C89D54"}
          metalness={0.88}
          roughness={0.24}
        />
      </mesh>

      {/* Front brass nameplate */}
      <mesh position={[0, 0.64, 0.398]}>
        <boxGeometry args={[0.42, 0.06, 0.014]} />
        <meshStandardMaterial color="#C89D54" metalness={0.86} roughness={0.24} />
      </mesh>

      {/* Realistic hardware/symbolic sculpture seated on lowered y=0.81 deck */}
      <group position={[0, -0.17, 0]} scale={[0.9, 0.9, 0.9]}>
        <ProjectSculpture type={project.sculptureType} />
      </group>

      {/* Elevated backlit architectural spec panel (100% unobstructed above every sculpture) */}
      <mesh position={[0, 1.94, -0.44]} castShadow>
        <boxGeometry args={[1.44, 1.04, 0.045]} />
        <meshStandardMaterial
          color={hovered ? "#92400E" : "#3A2B1F"}
          roughness={0.42}
        />
      </mesh>
      <mesh position={[0, 1.94, -0.414]}>
        <planeGeometry args={[1.36, 0.96]} />
        <meshStandardMaterial map={panelTex} roughness={0.48} />
      </mesh>
    </group>
  );
}

export function ProjectsRoom({ onInspect }: RoomProps) {
  const roomIntro = useMemo(
    () =>
      createArchPlaqueTexture({
        eyebrow: "05 // GREATEST PROJECTS GALLERY",
        title: "Six Flagship Engineered Systems",
        subtitle: "ThreatLens  ·  ESP32 Agent  ·  ShinForTheWin  ·  Canarytoken  ·  MailJury  ·  BOUU",
        body: "Collector salon clad in espresso-obsidian plaster and fluted walnut showcasing autonomous hardware robotics, RL policies, multi-agent SOC defense, and audio DSP.",
        meta: "CLICK ANY EXHIBITION PEDESTAL TO INSPECT FULL TECHNICAL ARCHITECTURE",
        width: 1400,
        height: 820,
      }),
    []
  );

  // North Row (z=-16.3, x=-7.2, -10.0, -12.8 facing +Z)
  const northRow = GREATEST_PROJECTS.slice(0, 3);
  const northX = [-7.2, -10.0, -12.8];

  // South Row (z=-8.8, x=-7.2, -11.4, -13.2 facing -Z; leaves x=-9.0 South doorway aisle open)
  const southRow = GREATEST_PROJECTS.slice(3, 6);
  const southX = [-7.2, -11.4, -13.2];

  return (
    <group>
      {/* Collector Salon Intro Plaque flush on West Fluted Walnut Feature Wall */}
      <group
        position={[-14.338, 1.84, -12.5]}
        rotation={[0, Math.PI / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          archAudio.playTap();
          onInspect({ kind: "projects-all" });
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
          <boxGeometry args={[2.08, 1.22, 0.048]} />
          <meshStandardMaterial color="#3A2B1F" roughness={0.44} />
        </mesh>
        <mesh position={[0, 0, 0.025]}>
          <boxGeometry args={[1.98, 1.14, 0.008]} />
          <meshStandardMaterial color="#C89D54" metalness={0.85} roughness={0.26} />
        </mesh>
        <mesh position={[0, 0, 0.031]}>
          <planeGeometry args={[1.92, 1.08]} />
          <meshStandardMaterial map={roomIntro} roughness={0.5} />
        </mesh>
      </group>

      {/* North Row Exhibition Pedestals */}
      {northRow.map((project, idx) => (
        <ProjectExhibitionPedestal
          key={project.id}
          project={project}
          position={[northX[idx], 0, -16.3]}
          rotation={[0, 0, 0]}
          darkMarble={idx % 2 === 1}
          onSelect={(p) => onInspect({ kind: "project", project: p })}
        />
      ))}

      {/* South Row Exhibition Pedestals */}
      {southRow.map((project, idx) => (
        <ProjectExhibitionPedestal
          key={project.id}
          project={project}
          position={[southX[idx], 0, -8.8]}
          rotation={[0, Math.PI, 0]}
          darkMarble={idx % 2 === 0}
          onSelect={(p) => onInspect({ kind: "project", project: p })}
        />
      ))}

      {/* Luxury Collector Salon Furnishings */}
      <WovenRug
        position={[-9.9, 0, -12.5]}
        width={6.6}
        depth={4.8}
        baseHex="#DDD3C3"
        borderHex="#261F1B"
        accentHex="#C89D54"
        nameKey="projects"
      />
      <BrassRingChandelier position={[-10.0, 0, -12.5]} radius={0.96} dropY={3.08} />
      <AccentArmchair position={[-13.35, 0, -11.35]} rotation={[0, 1.15, 0]} fabricHex="#E4DDD1" />
      <MarbleCoffeeTable position={[-12.65, 0, -10.85]} darkMarble radius={0.34} height={0.44} />
      <BrassFloorLamp position={[-13.85, 0, -10.45]} />
      <IndoorOliveTree position={[-13.85, 0, -14.85]} scale={0.96} />
      <IndoorOliveTree position={[-6.15, 0, -7.35]} scale={0.96} />
    </group>
  );
}
