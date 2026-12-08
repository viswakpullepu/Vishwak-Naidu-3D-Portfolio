"use client";

import React, { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { archAudio } from "@/lib/sound";

const HEAD_TRACK_SCRATCH = {
  headWorld: new THREE.Vector3(),
  camRight: new THREE.Vector3(),
  camUp: new THREE.Vector3(),
  toCam: new THREE.Vector3(),
  gazeTarget: new THREE.Vector3(),
  toGaze: new THREE.Vector3(),
};

export function ArchitectSeatedSculpture({
  onSelect,
}: {
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const upperBodyRef = useRef<THREE.Group>(null);
  const headGroupRef = useRef<THREE.Group>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const trackingRef = useRef({ torsoYaw: 0, headYaw: 0, headPitch: 0 });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handlePointerMove = (e: PointerEvent) => {
      if (window.innerWidth <= 0 || window.innerHeight <= 0) return;
      pointerRef.current.x = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1));
      pointerRef.current.y = Math.max(-1, Math.min(1, -((e.clientY / window.innerHeight) * 2 - 1)));
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const body = upperBodyRef.current;
    if (!body) return;

    const t = state.clock.elapsedTime;
    // Subtle living breathing poise
    body.position.y = Math.sin(t * 1.15) * 0.003;

    // World position of cervical eye/head focal center
    body.getWorldPosition(HEAD_TRACK_SCRATCH.headWorld);
    HEAD_TRACK_SCRATCH.headWorld.y += 1.28;

    // Camera-plane pointer ray target so sculpture tracks viewer & cursor naturally
    HEAD_TRACK_SCRATCH.camRight.setFromMatrixColumn(state.camera.matrixWorld, 0).normalize();
    HEAD_TRACK_SCRATCH.camUp.setFromMatrixColumn(state.camera.matrixWorld, 1).normalize();

    HEAD_TRACK_SCRATCH.toCam.copy(state.camera.position).sub(HEAD_TRACK_SCRATCH.headWorld);
    const camDist = Math.max(1.2, HEAD_TRACK_SCRATCH.toCam.length());
    const lateralSpan = Math.min(2.6, camDist * 0.65);
    const verticalSpan = Math.min(1.6, camDist * 0.42);

    HEAD_TRACK_SCRATCH.gazeTarget
      .copy(state.camera.position)
      .addScaledVector(HEAD_TRACK_SCRATCH.camRight, pointerRef.current.x * lateralSpan)
      .addScaledVector(HEAD_TRACK_SCRATCH.camUp, pointerRef.current.y * verticalSpan);

    HEAD_TRACK_SCRATCH.toGaze.copy(HEAD_TRACK_SCRATCH.gazeTarget).sub(HEAD_TRACK_SCRATCH.headWorld);

    // Sculpture faces -Z in local space. Only track camera when viewer is in front/upper hemisphere.
    const inStudyHemisphere = state.camera.position.y > 3.2 && HEAD_TRACK_SCRATCH.toGaze.z < 1.2;
    const forwardZ = inStudyHemisphere ? Math.max(0.75, -HEAD_TRACK_SCRATCH.toGaze.z) : 3.2;
    const lateralX = inStudyHemisphere ? HEAD_TRACK_SCRATCH.toGaze.x : pointerRef.current.x * 1.6;
    const verticalY = inStudyHemisphere ? HEAD_TRACK_SCRATCH.toGaze.y : pointerRef.current.y * 0.8 + 0.12;

    // -X is character's right, +X is character's left when facing -Z
    const totalYaw = THREE.MathUtils.clamp(Math.atan2(-lateralX, forwardZ), -1.15, 1.15);
    const horizDist = Math.hypot(lateralX, forwardZ);
    const totalPitch = THREE.MathUtils.clamp(Math.atan2(verticalY, horizDist), -0.35, 0.42);

    // Natural anatomical distribution: torso turns ~25% of yaw, neck/head turns the rest
    const torsoTargetYaw = totalYaw * 0.25;
    const headTargetYaw = THREE.MathUtils.clamp(totalYaw - torsoTargetYaw, -0.85, 0.85);

    const tr = trackingRef.current;
    tr.torsoYaw = THREE.MathUtils.damp(tr.torsoYaw, torsoTargetYaw, 6.0, dt);
    tr.headYaw = THREE.MathUtils.damp(tr.headYaw, headTargetYaw, 8.5, dt);
    tr.headPitch = THREE.MathUtils.damp(tr.headPitch, totalPitch, 8.5, dt);

    body.rotation.y = tr.torsoYaw;
    if (headGroupRef.current) {
      headGroupRef.current.rotation.set(tr.headPitch, tr.headYaw, 0, "YXZ");
    }
  });

  // Calibrated architectural palette
  const blazerHex = hovered ? "#2B292A" : "#222124";
  const pantsHex = "#1E1D1F";
  const shirtHex = "#EFECE6";
  const skinHex = "#B97D56";
  const skinShadowHex = "#A36945";
  const hairHex = "#161312";
  const glassesHex = "#141416";

  return (
    <group
      userData={{ isSculpture: true }}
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
        onSelect();
      }}
    >
      {/* ==================== LOWER BODY (Seated Pelvis, Trousers & Dress Oxfords) ==================== */}
      <mesh position={[0, 0.545, 0.035]} scale={[1.18, 0.5, 0.84]} castShadow>
        <sphereGeometry args={[0.195, 24, 18]} />
        <meshStandardMaterial color={pantsHex} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.575, 0.03]} scale={[1.12, 1.0, 0.72]} castShadow>
        <cylinderGeometry args={[0.186, 0.194, 0.055, 24]} />
        <meshStandardMaterial color="#121214" roughness={0.48} />
      </mesh>
      <mesh position={[-0.042, 0.575, -0.104]} castShadow>
        <boxGeometry args={[0.04, 0.032, 0.012]} />
        <meshStandardMaterial color="#B8B3A8" metalness={0.82} roughness={0.26} />
      </mesh>

      {[-0.125, 0.125].map((lx, idx) => (
        <group key={`leg-${idx}`} position={[lx, 0, 0]} rotation={[0, idx === 0 ? 0.095 : -0.095, 0]}>
          <mesh position={[0, 0.555, -0.19]} rotation={[Math.PI / 2, 0, 0]} scale={[1.06, 1.0, 0.88]} castShadow>
            <cylinderGeometry args={[0.068, 0.084, 0.42, 22]} />
            <meshStandardMaterial color={pantsHex} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.55, -0.405]} scale={[1.02, 0.94, 1.02]} castShadow>
            <sphereGeometry args={[0.07, 18, 18]} />
            <meshStandardMaterial color={pantsHex} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.315, -0.408]} castShadow>
            <cylinderGeometry args={[0.068, 0.056, 0.46, 22]} />
            <meshStandardMaterial color={pantsHex} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.065, -0.408]} castShadow>
            <cylinderGeometry args={[0.044, 0.04, 0.055, 16]} />
            <meshStandardMaterial color="#101012" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.036, -0.415]} castShadow>
            <boxGeometry args={[0.096, 0.066, 0.125]} />
            <meshStandardMaterial color="#121111" roughness={0.34} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0.028, -0.515]} scale={[0.92, 0.56, 1.55]} castShadow>
            <sphereGeometry args={[0.052, 18, 16]} />
            <meshStandardMaterial color="#121111" roughness={0.32} metalness={0.22} />
          </mesh>
          <mesh position={[0, 0.008, -0.472]} castShadow>
            <boxGeometry args={[0.1, 0.016, 0.255]} />
            <meshStandardMaterial color="#0A0909" roughness={0.44} />
          </mesh>
        </group>
      ))}

      {/* ==================== UPPER BODY (Tailored Blazer, Shirt, Crossed Arms & Sculpted Head) ==================== */}
      <group ref={upperBodyRef}>
        {/* Ribcage & Blazer Torso */}
        <mesh position={[0, 0.84, 0.04]} rotation={[0.04, 0, 0]} scale={[1.28, 1.0, 0.64]} castShadow>
          <cylinderGeometry args={[0.185, 0.165, 0.52, 28]} />
          <meshStandardMaterial color={blazerHex} roughness={0.78} />
        </mesh>
        {/* Upper Chest Volume */}
        <mesh position={[0, 1.01, 0.025]} scale={[1.32, 0.72, 0.68]} castShadow>
          <sphereGeometry args={[0.175, 24, 18]} />
          <meshStandardMaterial color={blazerHex} roughness={0.78} />
        </mesh>
        {/* Blazer Lower Tails */}
        <mesh position={[-0.13, 0.63, 0.01]} scale={[1.1, 1.0, 0.55]} castShadow>
          <capsuleGeometry args={[0.08, 0.14, 8, 18]} />
          <meshStandardMaterial color={blazerHex} roughness={0.78} />
        </mesh>
        <mesh position={[0.13, 0.63, 0.01]} scale={[1.1, 1.0, 0.55]} castShadow>
          <capsuleGeometry args={[0.08, 0.14, 8, 18]} />
          <meshStandardMaterial color={blazerHex} roughness={0.78} />
        </mesh>

        {/* Crisp White Dress Shirt V-Front & Collar */}
        <mesh position={[0, 1.01, -0.052]} rotation={[0.12, 0, 0]} scale={[0.75, 1.0, 0.4]} castShadow>
          <cylinderGeometry args={[0.095, 0.055, 0.22, 18]} />
          <meshStandardMaterial color={shirtHex} roughness={0.62} />
        </mesh>
        <mesh position={[0, 1.125, -0.005]} scale={[1.05, 0.65, 0.95]} castShadow>
          <cylinderGeometry args={[0.068, 0.078, 0.06, 20]} />
          <meshStandardMaterial color={shirtHex} roughness={0.6} />
        </mesh>

        {/* Tailored Blazer Lapels */}
        <mesh position={[-0.068, 0.99, -0.068]} rotation={[0.14, 0.2, -0.26]} castShadow>
          <boxGeometry args={[0.048, 0.22, 0.022]} />
          <meshStandardMaterial color={blazerHex} roughness={0.72} />
        </mesh>
        <mesh position={[0.068, 0.99, -0.068]} rotation={[0.14, -0.2, 0.26]} castShadow>
          <boxGeometry args={[0.048, 0.22, 0.022]} />
          <meshStandardMaterial color={blazerHex} roughness={0.72} />
        </mesh>

        {/* Structured Shoulders & Crossed Arms */}
        {[-1, 1].map((side) => (
          <group key={`arm-${side}`}>
            {/* Deltoid / Shoulder */}
            <mesh position={[side * 0.225, 1.05, 0.01]} scale={[1.0, 0.95, 0.9]} castShadow>
              <sphereGeometry args={[0.072, 18, 16]} />
              <meshStandardMaterial color={blazerHex} roughness={0.78} />
            </mesh>
            {/* Upper Arm */}
            <mesh
              position={[side * 0.235, 0.90, -0.02]}
              rotation={[0.28, 0, side * -0.14]}
              castShadow
            >
              <capsuleGeometry args={[0.056, 0.22, 10, 18]} />
              <meshStandardMaterial color={blazerHex} roughness={0.78} />
            </mesh>
            {/* Elbow */}
            <mesh position={[side * 0.21, 0.77, -0.075]} castShadow>
              <sphereGeometry args={[0.056, 16, 14]} />
              <meshStandardMaterial color={blazerHex} roughness={0.78} />
            </mesh>
          </group>
        ))}

        {/* Left Forearm (crossing in front) */}
        <mesh position={[0.045, 0.775, -0.135]} rotation={[0.08, 0.26, Math.PI / 2 - 0.1]} castShadow>
          <capsuleGeometry args={[0.05, 0.24, 10, 18]} />
          <meshStandardMaterial color={blazerHex} roughness={0.78} />
        </mesh>
        {/* Left Shirt Cuff & Hand */}
        <mesh position={[-0.085, 0.79, -0.155]} rotation={[0.08, 0.26, Math.PI / 2 - 0.1]} castShadow>
          <cylinderGeometry args={[0.044, 0.044, 0.028, 16]} />
          <meshStandardMaterial color={shirtHex} roughness={0.62} />
        </mesh>
        <mesh position={[-0.125, 0.795, -0.158]} scale={[1.1, 0.78, 0.85]} castShadow>
          <sphereGeometry args={[0.036, 14, 12]} />
          <meshStandardMaterial color={skinHex} roughness={0.58} />
        </mesh>

        {/* Right Forearm (resting slightly above/over left) */}
        <mesh position={[-0.045, 0.815, -0.155]} rotation={[-0.08, -0.24, Math.PI / 2 + 0.08]} castShadow>
          <capsuleGeometry args={[0.05, 0.24, 10, 18]} />
          <meshStandardMaterial color={blazerHex} roughness={0.78} />
        </mesh>
        {/* Right Shirt Cuff & Hand */}
        <mesh position={[0.085, 0.825, -0.168]} rotation={[-0.08, -0.24, Math.PI / 2 + 0.08]} castShadow>
          <cylinderGeometry args={[0.044, 0.044, 0.028, 16]} />
          <meshStandardMaterial color={shirtHex} roughness={0.62} />
        </mesh>
        <mesh position={[0.125, 0.828, -0.168]} scale={[1.1, 0.78, 0.85]} castShadow>
          <sphereGeometry args={[0.036, 14, 12]} />
          <meshStandardMaterial color={skinHex} roughness={0.58} />
        </mesh>

        {/* ==================== UNIFIED HEAD GROUP (100% Non-Sinking Facial Anatomy) ==================== */}
        <group ref={headGroupRef} position={[0, 1.15, 0.015]}>
          {/* Neck */}
          <mesh position={[0, 0.025, 0]} castShadow>
            <cylinderGeometry args={[0.052, 0.058, 0.1, 20]} />
            <meshStandardMaterial color={skinShadowHex} roughness={0.6} />
          </mesh>

          {/* Cranium */}
          <mesh position={[0, 0.145, 0.005]} scale={[0.92, 1.06, 1.0]} castShadow>
            <sphereGeometry args={[0.1, 28, 24]} />
            <meshStandardMaterial color={skinHex} roughness={0.56} />
          </mesh>

          {/* Jaw & Lower Face */}
          <mesh position={[0, 0.09, -0.018]} scale={[0.85, 0.92, 0.94]} castShadow>
            <sphereGeometry args={[0.084, 24, 20]} />
            <meshStandardMaterial color={skinHex} roughness={0.56} />
          </mesh>

          {/* Sculpted Chin */}
          <mesh position={[0, 0.046, -0.068]} scale={[1.05, 0.85, 0.9]} castShadow>
            <sphereGeometry args={[0.03, 18, 16]} />
            <meshStandardMaterial color={skinHex} roughness={0.56} />
          </mesh>

          {/* Cheekbones */}
          {[-1, 1].map((side) => (
            <mesh
              key={`cheek-${side}`}
              position={[side * 0.048, 0.112, -0.066]}
              scale={[1.05, 0.85, 0.85]}
            >
              <sphereGeometry args={[0.028, 16, 14]} />
              <meshStandardMaterial color={skinHex} roughness={0.56} />
            </mesh>
          ))}

          {/* Ears */}
          {[-1, 1].map((side) => (
            <mesh
              key={`ear-${side}`}
              position={[side * 0.09, 0.132, 0.004]}
              rotation={[0, side * 0.18, 0]}
              scale={[0.35, 0.95, 0.65]}
              castShadow
            >
              <sphereGeometry args={[0.026, 14, 12]} />
              <meshStandardMaterial color={skinShadowHex} roughness={0.6} />
            </mesh>
          ))}

          {/* ==================== NOSE (Crisp Forward Bridge & Tip - Zero Sinking) ==================== */}
          <mesh position={[0, 0.125, -0.098]} rotation={[0.32, 0, 0]} castShadow>
            <capsuleGeometry args={[0.0085, 0.032, 8, 12]} />
            <meshStandardMaterial color={skinHex} roughness={0.54} />
          </mesh>
          <mesh position={[0, 0.102, -0.109]} castShadow>
            <sphereGeometry args={[0.0135, 16, 14]} />
            <meshStandardMaterial color={skinHex} roughness={0.54} />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={`nostril-${side}`} position={[side * 0.01, 0.099, -0.102]}>
              <sphereGeometry args={[0.0085, 12, 10]} />
              <meshStandardMaterial color={skinShadowHex} roughness={0.58} />
            </mesh>
          ))}

          {/* ==================== EYES & EYEBROWS (Forward-Set & Expressive) ==================== */}
          {[-1, 1].map((side) => (
            <group key={`eye-${side}`} position={[side * 0.033, 0.14, -0.086]}>
              {/* Sclera */}
              <mesh scale={[1.08, 0.88, 0.82]}>
                <sphereGeometry args={[0.013, 18, 16]} />
                <meshStandardMaterial color="#F7F6F2" roughness={0.25} />
              </mesh>
              {/* Iris */}
              <mesh position={[0, 0, -0.0075]}>
                <sphereGeometry args={[0.0076, 16, 14]} />
                <meshStandardMaterial color="#2A1B12" roughness={0.2} />
              </mesh>
              {/* Pupil */}
              <mesh position={[0, 0, -0.0105]}>
                <sphereGeometry args={[0.0042, 12, 10]} />
                <meshStandardMaterial color="#09090B" roughness={0.15} />
              </mesh>
              {/* Catchlight */}
              <mesh position={[0.0028, 0.0028, -0.0128]}>
                <sphereGeometry args={[0.0015, 8, 8]} />
                <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.6} />
              </mesh>
              {/* Upper Eyelid */}
              <mesh position={[0, 0.0065, -0.003]} rotation={[0.25, 0, side * -0.06]} scale={[1.15, 0.45, 0.9]}>
                <sphereGeometry args={[0.0135, 14, 10]} />
                <meshStandardMaterial color={skinShadowHex} roughness={0.58} />
              </mesh>
              {/* Eyebrow */}
              <mesh position={[0, 0.022, -0.006]} rotation={[0, 0, side * -0.08]}>
                <capsuleGeometry args={[0.0036, 0.024, 6, 10]} />
                <meshStandardMaterial color={hairHex} roughness={0.78} />
              </mesh>
            </group>
          ))}

          {/* ==================== MOUTH & LIPS (Confident Slight Smile) ==================== */}
          <mesh position={[0, 0.072, -0.093]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.0055, 0.026, 8, 12]} />
            <meshStandardMaterial color="#8F5343" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.063, -0.092]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.0062, 0.022, 8, 12]} />
            <meshStandardMaterial color="#9C5D4B" roughness={0.48} />
          </mesh>

          {/* ==================== STYLED HAIR VOLUME ==================== */}
          <mesh position={[0, 0.172, 0.012]} scale={[0.96, 0.94, 1.04]} castShadow>
            <sphereGeometry args={[0.102, 24, 20]} />
            <meshStandardMaterial color={hairHex} roughness={0.78} />
          </mesh>
          {/* Swept Front Hair */}
          <mesh position={[0.01, 0.215, -0.035]} rotation={[0.25, 0.15, -0.1]} scale={[1.15, 0.55, 0.95]} castShadow>
            <sphereGeometry args={[0.068, 18, 14]} />
            <meshStandardMaterial color={hairHex} roughness={0.76} />
          </mesh>

          {/* ==================== ARCHITECTURAL GLASSES (Synced to Head) ==================== */}
          <group position={[0, 0.14, -0.108]}>
            {/* Left & Right Rims */}
            {[-1, 1].map((side) => (
              <group key={`lens-${side}`} position={[side * 0.034, 0, 0]}>
                {/* Top & Bottom Rim Bars */}
                <mesh position={[0, 0.014, 0]}>
                  <boxGeometry args={[0.044, 0.0045, 0.005]} />
                  <meshStandardMaterial color={glassesHex} roughness={0.28} metalness={0.12} />
                </mesh>
                <mesh position={[0, -0.014, 0]}>
                  <boxGeometry args={[0.042, 0.004, 0.005]} />
                  <meshStandardMaterial color={glassesHex} roughness={0.28} metalness={0.12} />
                </mesh>
                {/* Inner & Outer Rim Bars */}
                <mesh position={[-side * 0.02, 0, 0]}>
                  <boxGeometry args={[0.0042, 0.028, 0.005]} />
                  <meshStandardMaterial color={glassesHex} roughness={0.28} metalness={0.12} />
                </mesh>
                <mesh position={[side * 0.021, 0, 0]}>
                  <boxGeometry args={[0.0045, 0.028, 0.005]} />
                  <meshStandardMaterial color={glassesHex} roughness={0.28} metalness={0.12} />
                </mesh>
                {/* Subtle Glass Lens */}
                <mesh>
                  <planeGeometry args={[0.038, 0.025]} />
                  <meshStandardMaterial
                    color="#D8E8F4"
                    transparent
                    opacity={0.14}
                    roughness={0.08}
                    metalness={0.2}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              </group>
            ))}

            {/* Nose Bridge */}
            <mesh position={[0, 0.008, 0]}>
              <boxGeometry args={[0.024, 0.0045, 0.005]} />
              <meshStandardMaterial color={glassesHex} roughness={0.28} metalness={0.12} />
            </mesh>

            {/* Temple Arms extending cleanly back to Ears */}
            {[-1, 1].map((side) => (
              <mesh
                key={`temple-${side}`}
                position={[side * 0.072, 0.006, 0.056]}
                rotation={[0.05, side * -0.28, 0]}
              >
                <boxGeometry args={[0.004, 0.0055, 0.118]} />
                <meshStandardMaterial color={glassesHex} roughness={0.28} metalness={0.12} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}
