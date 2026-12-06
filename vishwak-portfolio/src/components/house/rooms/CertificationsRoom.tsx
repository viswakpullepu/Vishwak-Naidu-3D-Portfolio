"use client";

import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { CERTIFICATES, type Certificate } from "@/data/certificates";
import {
  createArchPlaqueTexture,
  createCertFallbackTexture,
  getTravertineTextures,
  getVenetianPlasterTextures,
} from "@/lib/textures";
import { archAudio } from "@/lib/sound";
import type { InspectionTarget } from "@/types/inspection";
import {
  AccentArmchair,
  BrassRingChandelier,
  IndoorOliveTree,
  LeatherGalleryBench,
  LinenCurtainPair,
  WovenRug,
} from "../LuxuryFurniture";

interface RoomProps {
  onInspect: (target: InspectionTarget) => void;
}

// Loads a real certificate image cleanly with anisotropic filtering & sRGB accuracy
function FramedCertificate({
  cert,
  position,
  rotation = [0, 0, 0],
  width = 1.24,
  height = 0.88,
  onSelect,
}: {
  cert: Certificate;
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
  onSelect: (cert: Certificate) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [loadedTex, setLoadedTex] = useState<THREE.Texture | null>(null);
  const fallbackTex = useMemo(() => createCertFallbackTexture(cert), [cert]);

  useEffect(() => {
    if (!cert.image) return;
    let active = true;
    let loaded: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();
    loader.load(
      cert.image,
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
        setLoadedTex(tex);
      },
      undefined,
      () => {
        // Fallback already covers missing/broken images cleanly
      }
    );
    return () => {
      active = false;
      loaded?.dispose();
    };
  }, [cert.image]);

  const activeMap = loadedTex ?? fallbackTex;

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
        onSelect(cert);
      }}
    >
      {/* Solid walnut outer museum frame */}
      <mesh receiveShadow>
        <boxGeometry args={[width + 0.1, height + 0.1, 0.045]} />
        <meshStandardMaterial
          color={hovered ? "#92400E" : "#443022"}
          roughness={0.4}
          metalness={hovered ? 0.15 : 0.02}
        />
      </mesh>

      {/* Acid-free archival white matboard */}
      <mesh position={[0, 0, 0.024]}>
        <planeGeometry args={[width + 0.03, height + 0.03]} />
        <meshStandardMaterial color="#FAF8F3" roughness={0.85} />
      </mesh>

      {/* Crisp certificate print */}
      <mesh position={[0, 0, 0.027]}>
        <planeGeometry args={[width - 0.08, height - 0.08]} />
        <meshStandardMaterial map={activeMap} roughness={0.48} metalness={0.0} />
      </mesh>

      {/* Subtle brass museum nameplate below frame */}
      <mesh position={[0, -height / 2 - 0.1, 0.01]}>
        <boxGeometry args={[0.38, 0.045, 0.012]} />
        <meshStandardMaterial color="#B8914A" metalness={0.85} roughness={0.28} />
      </mesh>
    </group>
  );
}

export function CertificationsRoom({ onInspect }: RoomProps) {
  const travertine = useMemo(() => getTravertineTextures(1, 1), []);
  const sagePlaster = useMemo(
    () => getVenetianPlasterTextures("#4E5D52", "#3D4A40", "sage-island", 2, 1),
    []
  );

  const roomHeaderPlaque = useMemo(
    () =>
      createArchPlaqueTexture({
        eyebrow: "02 // CERTIFICATIONS GALLERY",
        title: "34 Verified Credentials",
        subtitle: "Security · Cloud · AI & ML · Software Engineering",
        body: "Qualys VMDR & CSAM Certified Specialist, Cisco Ethical Hacker, Palo Alto Cybersecurity Foundation, APIsec University, AWS, Google Cloud, and NVIDIA DLI.",
        meta: "CLICK ANY FRAMED CREDENTIAL TO INSPECT FULL CERTIFICATE",
        width: 1400,
        height: 800,
      }),
    []
  );

  // Distribute all 34 certificates cleanly across 4 gallery displays:
  // 1. East Feature Wall (x = 15.36): 10 certs (2 rows x 5 cols)
  const eastCerts = CERTIFICATES.slice(0, 10);
  // 2. Central Island South Face (z = -1.32, facing +Z): 8 certs (2 rows x 4 cols)
  const islandSouthCerts = CERTIFICATES.slice(10, 18);
  // 3. Central Island North Face (z = -1.68, facing -Z): 8 certs (2 rows x 4 cols)
  const islandNorthCerts = CERTIFICATES.slice(18, 26);
  // 4. North Wall Flanks (z = -6.36, facing +Z): 8 certs (4 left of doorway + 4 right)
  const northFlankCerts = CERTIFICATES.slice(26, 34);

  return (
    <group>
      {/* Room Intro Plaque beside West Entry */}
      <group
        position={[3.64, 1.72, 2.05]}
        rotation={[0, Math.PI / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          archAudio.playTap();
          onInspect({ kind: "certifications-all" });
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
          <boxGeometry args={[1.95, 1.18, 0.04]} />
          <meshStandardMaterial color="#3E2D20" roughness={0.44} />
        </mesh>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[1.82, 1.06]} />
          <meshStandardMaterial map={roomHeaderPlaque} roughness={0.5} />
        </mesh>
      </group>

      {/* Luxury Woven Gallery Runner, Chandelier, Linen Drapery & Lounge Seating */}
      <WovenRug
        position={[13.2, 0, -1.4]}
        width={2.6}
        depth={7.2}
        baseHex="#E0D6C6"
        borderHex="#48564B"
        accentHex="#B45309"
        nameKey="certs-east"
      />
      <BrassRingChandelier position={[8.8, 0, 1.3]} radius={0.7} dropY={3.05} />
      <LinenCurtainPair
        position={[9.1, 0, 3.3]}
        span={7.45}
        height={2.95}
        color="#DFD7C9"
      />
      <LeatherGalleryBench position={[8.6, 0, 2.55]} width={2.4} />
      <AccentArmchair position={[14.2, 0, 2.3]} rotation={[0, -2.35, 0]} fabricHex="#DFD4C3" />
      <IndoorOliveTree position={[4.25, 0, 2.65]} scale={0.88} />

      {/* 1. East Hero Wall (10 certs: 2 rows x 5 cols along Z = -4.7 to +1.9) */}
      {eastCerts.map((cert, idx) => {
        const col = idx % 5;
        const row = Math.floor(idx / 5);
        const z = -4.7 + col * 1.65;
        const y = row === 0 ? 2.34 : 1.32;
        return (
          <FramedCertificate
            key={cert.id}
            cert={cert}
            position={[15.348, y, z]}
            rotation={[0, -Math.PI / 2, 0]}
            onSelect={(c) => onInspect({ kind: "certificate", cert: c })}
          />
        );
      })}

      {/* Central Double-Sided Heritage Sage Gallery Partition Island */}
      <group position={[8.6, 0, -1.5]}>
        <mesh position={[0, 1.32, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.2, 2.64, 0.28]} />
          <meshStandardMaterial
            map={sagePlaster.map}
            normalMap={sagePlaster.normalMap}
            roughness={0.78}
          />
        </mesh>
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <boxGeometry args={[5.28, 0.16, 0.34]} />
          <meshStandardMaterial map={travertine.map} roughness={0.68} />
        </mesh>
      </group>

      {/* 2. Island South Face (8 certs: 2 rows x 4 cols along X = 6.65 to 10.55) */}
      {islandSouthCerts.map((cert, idx) => {
        const col = idx % 4;
        const row = Math.floor(idx / 4);
        const x = 6.65 + col * 1.3;
        const y = row === 0 ? 2.18 : 1.24;
        return (
          <FramedCertificate
            key={cert.id}
            cert={cert}
            position={[x, y, -1.33]}
            rotation={[0, 0, 0]}
            width={1.04}
            height={0.74}
            onSelect={(c) => onInspect({ kind: "certificate", cert: c })}
          />
        );
      })}

      {/* 3. Island North Face (8 certs: 2 rows x 4 cols) */}
      {islandNorthCerts.map((cert, idx) => {
        const col = idx % 4;
        const row = Math.floor(idx / 4);
        const x = 10.55 - col * 1.3;
        const y = row === 0 ? 2.18 : 1.24;
        return (
          <FramedCertificate
            key={cert.id}
            cert={cert}
            position={[x, y, -1.67]}
            rotation={[0, Math.PI, 0]}
            width={1.04}
            height={0.74}
            onSelect={(c) => onInspect({ kind: "certificate", cert: c })}
          />
        );
      })}

      {/* 4. North Wall Flanks (8 certs flanking the North doorway x: 8.2..11.2) */}
      {northFlankCerts.map((cert, idx) => {
        const isLeft = idx < 4;
        const localIdx = idx % 4;
        const col = localIdx % 2;
        const row = Math.floor(localIdx / 2);
        const x = isLeft ? 4.8 + col * 1.65 : 12.6 + col * 1.65;
        const y = row === 0 ? 2.34 : 1.32;
        return (
          <FramedCertificate
            key={cert.id}
            cert={cert}
            position={[x, y, -6.348]}
            rotation={[0, 0, 0]}
            width={1.18}
            height={0.84}
            onSelect={(c) => onInspect({ kind: "certificate", cert: c })}
          />
        );
      })}
    </group>
  );
}
