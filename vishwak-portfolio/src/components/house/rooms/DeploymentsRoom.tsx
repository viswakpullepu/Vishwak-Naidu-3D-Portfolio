"use client";

import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { DEPLOYMENTS, type Deployment } from "@/data/deployments";
import {
  createArchPlaqueTexture,
  createDeploymentScreenTexture,
  getMarbleTextures,
  getWalnutTextures,
} from "@/lib/textures";
import { archAudio } from "@/lib/sound";
import type { InspectionTarget } from "@/types/inspection";
import {
  BrassRingChandelier,
  IndoorOliveTree,
  LinenCurtainPair,
  LuxurySofa,
  MarbleCoffeeTable,
  StudioChair,
  WovenRug,
} from "../LuxuryFurniture";

interface RoomProps {
  onInspect: (target: InspectionTarget) => void;
}

function StudioMonitor({
  deployment,
  position,
  rotation = [0, 0, 0],
  onSelect,
}: {
  deployment: Deployment;
  position: [number, number, number];
  rotation?: [number, number, number];
  onSelect: (dep: Deployment) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [realTex, setRealTex] = useState<THREE.Texture | null>(null);
  const fallbackScreenTex = useMemo(
    () => createDeploymentScreenTexture(deployment),
    [deployment]
  );

  useEffect(() => {
    if (!deployment.image) return;
    let active = true;
    let loaded: THREE.Texture | null = null;
    new THREE.TextureLoader().load(
      deployment.image,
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
        setRealTex(tex);
      },
      undefined,
      () => {}
    );
    return () => {
      active = false;
      loaded?.dispose();
    };
  }, [deployment.image]);

  const screenMap = realTex ?? fallbackScreenTex;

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
        archAudio.playTap(560);
        onSelect(deployment);
      }}
    >
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <boxGeometry args={[0.42, 0.025, 0.24]} />
        <meshStandardMaterial color="#B9B4AA" metalness={0.78} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.24, -0.06]}>
        <boxGeometry args={[0.075, 0.45, 0.04]} />
        <meshStandardMaterial color="#A8A298" metalness={0.75} roughness={0.3} />
      </mesh>

      <mesh position={[0, 0.62, 0]}>
        <boxGeometry args={[1.52, 0.96, 0.045]} />
        <meshStandardMaterial
          color={hovered ? "#92400E" : "#272421"}
          metalness={0.62}
          roughness={0.32}
        />
      </mesh>

      <mesh position={[0, 0.62, 0.025]}>
        <planeGeometry args={[1.44, 0.88]} />
        <meshStandardMaterial
          map={screenMap}
          emissive="#FFFFFF"
          emissiveMap={screenMap}
          emissiveIntensity={realTex ? 0.62 : 0.36}
          roughness={0.22}
          metalness={0.04}
        />
      </mesh>

      <mesh position={[0.64, 0.17, 0.025]}>
        <sphereGeometry args={[0.012, 12, 12]} />
        <meshStandardMaterial
          color="#16A34A"
          emissive="#16A34A"
          emissiveIntensity={1.2}
        />
      </mesh>
    </group>
  );
}

export function DeploymentsRoom({ onInspect }: RoomProps) {
  const walnut = useMemo(() => getWalnutTextures(1, 1), []);
  const calacatta = useMemo(() => getMarbleTextures(false), []);

  const roomPlaque = useMemo(
    () =>
      createArchPlaqueTexture({
        eyebrow: "03 // DEPLOYMENTS OBSERVATORY",
        title: "11 Live Production Edge Services",
        subtitle: "Vercel Edge · Next.js · FastAPI · WASM · WebSockets",
        body: "Active deployments spanning ThreatLens AI, Canarytoken deception traps, FileVerze browser WASM tools, PPT Reviewer AI, Anon Chat, and vishwak.tech.",
        meta: "CLICK ANY MONITOR TO OPEN DEPLOYMENT DOSSIER & LIVE URL",
        width: 1400,
        height: 820,
      }),
    []
  );

  // Perimeter studio layout: zero central visual occlusion!
  // 6 monitors along East Credenza (facing -X)
  const eastStations = DEPLOYMENTS.slice(0, 6);
  // 5 monitors along North Panoramic Bay Credenza (facing +Z)
  const northStations = DEPLOYMENTS.slice(6, 11);

  return (
    <group>
      {/* Room Overview Plaque near South Entry (flush to fluted walnut) */}
      <group
        position={[13.2, 1.72, -6.652]}
        rotation={[0, Math.PI, 0]}
        onClick={(e) => {
          e.stopPropagation();
          archAudio.playTap();
          onInspect({ kind: "deployments-all" });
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
          <boxGeometry args={[2.1, 1.24, 0.04]} />
          <meshStandardMaterial color="#3E2D20" roughness={0.44} />
        </mesh>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[1.96, 1.12]} />
          <meshStandardMaterial map={roomPlaque} roughness={0.5} />
        </mesh>
      </group>

      {/* East Architectural Walnut Credenza */}
      <group position={[14.95, 0, -12.5]}>
        <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.78, 0.06, 11.0]} />
          <meshStandardMaterial
            map={walnut.map}
            normalMap={walnut.normalMap}
            roughness={0.42}
          />
        </mesh>
        <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.66, 0.7, 10.6]} />
          <meshStandardMaterial color="#2D2722" roughness={0.62} />
        </mesh>
      </group>

      {/* 6 East Wall Studio Monitors */}
      {eastStations.map((dep, idx) => {
        const z = -17.0 + idx * 1.76;
        return (
          <StudioMonitor
            key={dep.id}
            deployment={dep}
            position={[14.88, 0.77, z]}
            rotation={[0, -Math.PI / 2, 0]}
            onSelect={(d) => onInspect({ kind: "deployment", deployment: d })}
          />
        );
      })}

      {/* North Panoramic Bay Credenza (below North window) */}
      <group position={[9.2, 0, -17.85]}>
        <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
          <boxGeometry args={[9.4, 0.06, 0.78]} />
          <meshStandardMaterial
            map={walnut.map}
            normalMap={walnut.normalMap}
            roughness={0.42}
          />
        </mesh>
        <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
          <boxGeometry args={[9.0, 0.7, 0.66]} />
          <meshStandardMaterial color="#2D2722" roughness={0.62} />
        </mesh>
      </group>

      {/* 5 North Wall Studio Monitors */}
      {northStations.map((dep, idx) => {
        const x = 5.4 + idx * 1.85;
        return (
          <StudioMonitor
            key={dep.id}
            deployment={dep}
            position={[x, 0.77, -17.78]}
            rotation={[0, 0, 0]}
            onSelect={(d) => onInspect({ kind: "deployment", deployment: d })}
          />
        );
      })}

      {/* Luxury Home Observatory Furnishings: Velvet Lounge, Marble Table, Rug, Studio Chairs */}
      <WovenRug
        position={[9.6, 0, -12.6]}
        width={6.8}
        depth={7.2}
        baseHex="#D6CEC0"
        borderHex="#2A3139"
        accentHex="#C89D54"
        nameKey="deployments"
      />
      <BrassRingChandelier position={[9.6, 0, -12.6]} radius={0.95} dropY={3.06} />
      <LinenCurtainPair
        position={[9.5, 0, -18.3]}
        span={8.15}
        height={2.95}
        color="#D5CFC4"
      />

      {/* Ergonomic Cognac Leather Chairs at Credenzas */}
      <StudioChair position={[13.95, 0, -14.2]} rotation={[0, -Math.PI / 2, 0]} />
      <StudioChair position={[13.95, 0, -10.5]} rotation={[0, -Math.PI / 2, 0]} />
      <StudioChair position={[7.2, 0, -16.85]} rotation={[0, 0, 0]} />

      {/* Lounge Sofa tucked in South-West corner facing North-East (never blocks path) */}
      <LuxurySofa
        position={[5.7, 0, -8.5]}
        rotation={[0, 2.45, 0]}
        fabricHex="#5D493D"
        width={2.15}
      />
      <MarbleCoffeeTable position={[7.0, 0, -9.8]} darkMarble={false} radius={0.58} height={0.38} />
      <IndoorOliveTree position={[14.3, 0, -17.7]} scale={1.08} />
      <IndoorOliveTree position={[4.3, 0, -17.6]} scale={0.98} />

      {/* Low Architectural Calacatta Marble Center Table (zero sightline obstruction) */}
      <group position={[9.2, 0, -13.2]}>
        <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.1, 0.06, 1.05]} />
          <meshStandardMaterial
            map={calacatta.map}
            roughnessMap={calacatta.roughnessMap}
            roughness={0.22}
          />
        </mesh>
        {[-0.82, 0.82].map((lx, i) => (
          <mesh key={i} position={[lx, 0.16, 0]} castShadow>
            <boxGeometry args={[0.14, 0.32, 0.78]} />
            <meshStandardMaterial color="#272421" roughness={0.4} metalness={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
