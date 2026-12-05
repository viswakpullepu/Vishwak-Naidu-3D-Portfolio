"use client";

import React, { useMemo, useState } from "react";
import { createArchPlaqueTexture, getMarbleTextures } from "@/lib/textures";
import { archAudio } from "@/lib/sound";
import type { InspectionTarget } from "@/types/inspection";
import {
  AccentArmchair,
  BrassRingChandelier,
  IndoorOliveTree,
  MarbleCoffeeTable,
  WovenRug,
} from "../LuxuryFurniture";

interface RoomProps {
  onInspect: (target: InspectionTarget) => void;
}

export function EntranceFoyerRoom({ onInspect }: RoomProps) {
  const [hovered, setHovered] = useState(false);
  const neroMarble = useMemo(() => getMarbleTextures(true), []);

  const bioPlaque = useMemo(
    () =>
      createArchPlaqueTexture({
        eyebrow: "01 // ENTRANCE FOYER",
        title: "Vishwak Pullepu",
        subtitle: "Autonomous Agent Systems Architect & Cybersecurity Specialist",
        body: "Pursuing B.Tech CSE (Cybersecurity) at CVR College of Engineering, Hyderabad. Engineering real-time threat defense, reinforcement learning policies, and hardware-in-the-loop agents.",
        meta: "CLICK TO READ FULL BIO  ·  TURN RIGHT FOR CERTIFICATIONS WING",
        width: 1536,
        height: 920,
      }),
    []
  );

  const dirPlaque = useMemo(
    () =>
      createArchPlaqueTexture({
        eyebrow: "RESIDENCE DIRECTORY",
        title: "Gallery Guide",
        subtitle: "Scroll continuously to walk through each room",
        body: "02 Certifications (34)  ·  03 Deployments (11)  ·  04 Achievements Hall  ·  05 Greatest Projects  ·  06 Skills & Tools (40)  ·  07 Private Study",
        meta: "CLICK ANY EXHIBIT OR USE FLOORPLAN BELOW",
        width: 1200,
        height: 760,
      }),
    []
  );

  return (
    <group>
      {/* Woven Heritage Rug & Sculptural Chandelier */}
      <WovenRug
        position={[0, 0, -0.3]}
        width={3.6}
        depth={4.4}
        baseHex="#DDD2C0"
        borderHex="#4D3D30"
        accentHex="#92400E"
        nameKey="foyer"
      />
      <BrassRingChandelier position={[0, 0, -0.2]} radius={0.75} dropY={3.02} />

      {/* Bouclé Lounge Corner & Olive Tree */}
      <AccentArmchair position={[-2.35, 0, -2.2]} rotation={[0, 0.72, 0]} fabricHex="#E6DEC8" />
      <MarbleCoffeeTable position={[-2.45, 0, -1.25]} darkMarble radius={0.28} height={0.5} />
      <IndoorOliveTree position={[-2.55, 0, 2.55]} scale={1.08} />
      <IndoorOliveTree position={[2.55, 0, 2.55]} scale={0.95} />

      {/* Nero Marquina Black-Gold Marble Foyer Console */}
      <group position={[0, 0, -3.45]}>
        <mesh position={[0, 0.76, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.5, 0.08, 0.48]} />
          <meshStandardMaterial
            map={neroMarble.map}
            roughnessMap={neroMarble.roughnessMap}
            roughness={0.2}
            metalness={0.08}
          />
        </mesh>
        {[-1.05, 1.05].map((lx, i) => (
          <mesh key={i} position={[lx, 0.37, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.14, 0.74, 0.38]} />
            <meshStandardMaterial color="#C89D54" metalness={0.84} roughness={0.24} />
          </mesh>
        ))}

        {/* Compact ceramic sculptural vessel pushed clear of wall frame sightlines */}
        <mesh position={[-1.08, 0.91, 0.02]} castShadow>
          <cylinderGeometry args={[0.075, 0.1, 0.22, 24]} />
          <meshStandardMaterial color="#E6DFD2" roughness={0.68} />
        </mesh>
        <mesh position={[0.78, 0.87, 0]} castShadow>
          <boxGeometry args={[0.32, 0.14, 0.22]} />
          <meshStandardMaterial color="#3A2D22" roughness={0.5} />
        </mesh>
        <mesh position={[0.42, 0.87, 0.04]} castShadow>
          <sphereGeometry args={[0.07, 24, 24]} />
          <meshStandardMaterial color="#C89D54" metalness={0.9} roughness={0.18} />
        </mesh>
      </group>

      {/* Main Foyer Bio Frame on Fluted Walnut Wall (clear above console vessels) */}
      <group
        position={[0, 2.02, -3.84]}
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
          archAudio.playTap(440);
          onInspect({ kind: "about" });
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[3.14, 1.88, 0.05]} />
          <meshStandardMaterial color={hovered ? "#C89D54" : "#3E2D20"} roughness={0.42} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[2.98, 1.74]} />
          <meshStandardMaterial map={bioPlaque} roughness={0.52} />
        </mesh>
      </group>

      {/* East-North Foyer Directory Plaque beside Certifications Entrance */}
      <group position={[3.35, 1.78, -3.12]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.58, 1.02, 0.04]} />
          <meshStandardMaterial color="#3E2D20" roughness={0.44} />
        </mesh>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[1.46, 0.92]} />
          <meshStandardMaterial map={dirPlaque} roughness={0.52} />
        </mesh>
      </group>
    </group>
  );
}
