"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { TOUR_WAYPOINTS } from "@/data/tour";
import { archAudio } from "@/lib/sound";
import type { InspectionTarget } from "@/types/inspection";
import { CentralStaircase } from "./CentralStaircase";
import { HouseArchitecture } from "./HouseArchitecture";
import { NorthCorridorGallery } from "./NorthCorridorGallery";
import { StairApproachSanctuary } from "./StairApproachSanctuary";
import { EntranceFoyerRoom } from "./rooms/EntranceFoyerRoom";
import { CertificationsRoom } from "./rooms/CertificationsRoom";
import { DeploymentsRoom } from "./rooms/DeploymentsRoom";
import { AchievementsRoom } from "./rooms/AchievementsRoom";
import { ProjectsRoom } from "./rooms/ProjectsRoom";
import { SkillsToolsRoom } from "./rooms/SkillsToolsRoom";
import { StudyResumeRoom } from "./rooms/StudyResumeRoom";

interface ResidenceCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  onInspect: (target: InspectionTarget) => void;
  onSceneReady?: () => void;
  onLoadProgress?: (progress: number) => void;
}

function ArchitecturalEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    const prevEnv = scene.environment;
    const prevIntensity = scene.environmentIntensity;

    Object.assign(scene, {
      environment: envTarget.texture,
      environmentIntensity: 0.68,
    });

    return () => {
      Object.assign(scene, {
        environment: prevEnv,
        environmentIntensity: prevIntensity,
      });
      envTarget.dispose();
      roomEnv.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
}

function CameraTourRig({
  scrollProgressRef,
  onSceneReady,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  onSceneReady?: () => void;
}) {
  const { size } = useThree();
  const smoothedT = useRef(0);
  const pointerSmooth = useRef(new THREE.Vector2(0, 0));
  const lookVec = useRef(new THREE.Vector3());
  const posVec = useRef(new THREE.Vector3());
  const forwardVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());
  const upVec = useRef(new THREE.Vector3(0, 1, 0));
  const readyFired = useRef(false);
  const renderedFrames = useRef(0);
  const lastStepIdxRef = useRef(-1);

  const aspect = size.width / Math.max(1, size.height);
  const targetFov = aspect < 0.78 ? 64 : aspect < 1.1 ? 54 : 46;

  const { posCurve, lookCurve } = useMemo(() => {
    const posPoints = TOUR_WAYPOINTS.map((w) => new THREE.Vector3(...w.position));
    const lookPoints = TOUR_WAYPOINTS.map((w) => new THREE.Vector3(...w.lookAt));
    return {
      posCurve: new THREE.CatmullRomCurve3(posPoints, false, "catmullrom", 0.3),
      lookCurve: new THREE.CatmullRomCurve3(lookPoints, false, "catmullrom", 0.3),
    };
  }, []);

  // Piecewise linear progress mapper matching uniform getPoint(u) 1:1 with TOUR_WAYPOINTS
  const getCurveU = (scrollT: number) => {
    const clamped = THREE.MathUtils.clamp(scrollT, 0, 1);
    const n = TOUR_WAYPOINTS.length - 1;
    for (let i = 0; i < n; i++) {
      const a = TOUR_WAYPOINTS[i].t;
      const b = TOUR_WAYPOINTS[i + 1].t;
      if (clamped >= a && clamped <= b) {
        const local = b > a ? (clamped - a) / (b - a) : 0;
        return (i + local) / n;
      }
    }
    return clamped;
  };

  useFrame((state, delta) => {
    if (
      state.camera instanceof THREE.PerspectiveCamera &&
      state.camera.fov !== targetFov
    ) {
      state.camera.fov = targetFov;
      state.camera.updateProjectionMatrix();
    }

    if (!readyFired.current) {
      renderedFrames.current += 1;
      if (renderedFrames.current >= 2) {
        readyFired.current = true;
        onSceneReady?.();
      }
    }

    const dt = Math.min(delta, 0.05);
    const dampFactor = 1 - Math.exp(-13.5 * dt);
    smoothedT.current = THREE.MathUtils.lerp(
      smoothedT.current,
      scrollProgressRef.current,
      dampFactor
    );

    const u = THREE.MathUtils.clamp(getCurveU(smoothedT.current), 0, 1);
    // Use getPoint (uniform parameter u) so posCurve and lookCurve stay 100% phase-locked
    posCurve.getPoint(u, posVec.current);
    lookCurve.getPoint(u, lookVec.current);

    // Tactile architectural stair-climb cadence & soft footstep acoustics (t in 0.472..0.558)
    const climbT = smoothedT.current;
    if (climbT >= 0.472 && climbT <= 0.558) {
      const climbFrac = (climbT - 0.472) / (0.558 - 0.472);
      const envelope = Math.sin(climbFrac * Math.PI);
      const stepPhase = climbFrac * 15;
      const bounce = Math.abs(Math.sin(stepPhase * Math.PI)) * 0.026 * envelope;
      const sway = Math.sin(stepPhase * Math.PI) * 0.015 * envelope;
      posVec.current.y += bounce;
      posVec.current.x += sway;

      const stepIdx = Math.floor(stepPhase);
      if (stepIdx !== lastStepIdxRef.current) {
        lastStepIdxRef.current = stepIdx;
        if (Math.abs(scrollProgressRef.current - climbT) > 0.002) {
          archAudio.playFootstep(stepIdx);
        }
      }
    } else {
      lastStepIdxRef.current = -1;
    }

    const pointerDamp = 1 - Math.exp(-9 * dt);
    pointerSmooth.current.x = THREE.MathUtils.lerp(
      pointerSmooth.current.x,
      state.pointer.x,
      pointerDamp
    );
    pointerSmooth.current.y = THREE.MathUtils.lerp(
      pointerSmooth.current.y,
      state.pointer.y,
      pointerDamp
    );

    forwardVec.current.subVectors(lookVec.current, posVec.current).normalize();
    rightVec.current.crossVectors(forwardVec.current, upVec.current).normalize();

    posVec.current.addScaledVector(rightVec.current, pointerSmooth.current.x * 0.1);
    posVec.current.y += pointerSmooth.current.y * 0.05;

    lookVec.current.addScaledVector(rightVec.current, pointerSmooth.current.x * 0.28);
    lookVec.current.y += pointerSmooth.current.y * 0.14;

    state.camera.position.copy(posVec.current);
    state.camera.lookAt(lookVec.current);
  });

  return null;
}

function ProceduralHouseGroup({ children }: { children: React.ReactNode }) {
  return <group>{children}</group>;
}

export function ResidenceCanvas({
  scrollProgressRef,
  onInspect,
  onSceneReady,
  onLoadProgress,
}: ResidenceCanvasProps) {
  useEffect(() => {
    if (!onLoadProgress) return;

    const manager = THREE.DefaultLoadingManager;
    const prevOnStart = manager.onStart;
    const prevOnProgress = manager.onProgress;
    const prevOnLoad = manager.onLoad;
    const prevOnError = manager.onError;

    manager.onStart = (url, itemsLoaded, itemsTotal) => {
      prevOnStart?.(url, itemsLoaded, itemsTotal);
      if (itemsTotal > 0) {
        onLoadProgress(itemsLoaded / itemsTotal);
      }
    };

    manager.onProgress = (url, itemsLoaded, itemsTotal) => {
      prevOnProgress?.(url, itemsLoaded, itemsTotal);
      if (itemsTotal > 0) {
        onLoadProgress(itemsLoaded / itemsTotal);
      }
    };

    manager.onLoad = () => {
      prevOnLoad?.();
      onLoadProgress(1);
    };

    manager.onError = (url) => {
      prevOnError?.(url);
    };

    return () => {
      manager.onStart = prevOnStart;
      manager.onProgress = prevOnProgress;
      manager.onLoad = prevOnLoad;
      manager.onError = prevOnError;
    };
  }, [onLoadProgress]);

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ fov: 46, near: 0.1, far: 210, position: [7.6, 2.75, 24.4] }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.04,
        powerPreference: "high-performance",
      }}
      onPointerMissed={() => {}}
      className="h-full w-full block"
    >
      <color attach="background" args={["#D7E6F2"]} />
      <fog attach="fog" args={["#E5E1D9", 58, 162]} />

      <ArchitecturalEnvironment />

      <hemisphereLight args={["#DCEEFF", "#CDBFA8", 0.92]} />
      <directionalLight
        position={[-5, 16, -26]}
        intensity={1.65}
        color="#FFEED6"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={82}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
        shadow-radius={2}
      />
      <directionalLight position={[14, 18, 22]} intensity={1.15} color="#FFF9F0" />

      {/* Balanced luminous ceiling lighting across Ground Level and Upper Level */}
      <pointLight position={[0, 3.1, 0]} intensity={4.0} distance={12} decay={2} color="#FFF3DF" />
      <pointLight position={[9.5, 3.2, -1.5]} intensity={5.4} distance={16} decay={2} color="#FFF5E6" />
      <pointLight position={[9.5, 3.2, -12.5]} intensity={5.4} distance={16} decay={2} color="#FFF5E6" />
      <pointLight position={[-9.0, 3.1, -11.0]} intensity={5.6} distance={16} decay={2} color="#FFF3DF" />
      <pointLight position={[-9.0, 3.1, 6.2]} intensity={4.6} distance={15} decay={2} color="#FFF0D6" />
      <pointLight position={[8.0, 6.9, -12.5]} intensity={5.4} distance={16} decay={2} color="#FFF5E6" />
      <pointLight position={[2.2, 6.9, -0.2]} intensity={5.6} distance={16} decay={2} color="#FFF5E6" />
      <pointLight position={[-8.85, 6.9, 6.2]} intensity={5.2} distance={16} decay={2} color="#FFF0D6" />

      <CameraTourRig scrollProgressRef={scrollProgressRef} onSceneReady={onSceneReady} />

      <ProceduralHouseGroup>
        <HouseArchitecture scrollProgressRef={scrollProgressRef} />
        <CentralStaircase onInspect={onInspect} scrollProgressRef={scrollProgressRef} />
        <NorthCorridorGallery scrollProgressRef={scrollProgressRef} />
        <StairApproachSanctuary scrollProgressRef={scrollProgressRef} />

        <EntranceFoyerRoom onInspect={onInspect} />
        <CertificationsRoom onInspect={onInspect} />
        <DeploymentsRoom onInspect={onInspect} />
        <SkillsToolsRoom onInspect={onInspect} scrollProgressRef={scrollProgressRef} />
        <AchievementsRoom onInspect={onInspect} />
        <ProjectsRoom onInspect={onInspect} />
        <StudyResumeRoom onInspect={onInspect} />
      </ProceduralHouseGroup>
    </Canvas>
  );
}
