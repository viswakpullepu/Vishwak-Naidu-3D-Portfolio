"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { TOUR_WAYPOINTS } from "@/data/tour";
import type { InspectionTarget } from "@/types/inspection";
import { HouseArchitecture } from "./HouseArchitecture";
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
      environmentIntensity: 0.58,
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
      readyFired.current = true;
      onSceneReady?.();
    }

    const dampFactor = 1 - Math.exp(-8.5 * Math.min(delta, 0.05));
    smoothedT.current = THREE.MathUtils.lerp(
      smoothedT.current,
      scrollProgressRef.current,
      dampFactor
    );

    const u = THREE.MathUtils.clamp(getCurveU(smoothedT.current), 0, 1);
    // Use getPoint (uniform parameter u) so posCurve and lookCurve stay 100% phase-locked
    posCurve.getPoint(u, posVec.current);
    lookCurve.getPoint(u, lookVec.current);

    pointerSmooth.current.x = THREE.MathUtils.lerp(
      pointerSmooth.current.x,
      state.pointer.x,
      0.07
    );
    pointerSmooth.current.y = THREE.MathUtils.lerp(
      pointerSmooth.current.y,
      state.pointer.y,
      0.07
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

export function ResidenceCanvas({
  scrollProgressRef,
  onInspect,
  onSceneReady,
}: ResidenceCanvasProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ fov: 46, near: 0.1, far: 180, position: [6.0, 2.25, 20.6] }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.03,
        powerPreference: "high-performance",
      }}
      onPointerMissed={() => {}}
      className="h-full w-full block"
    >
      <color attach="background" args={["#EFE8D9"]} />
      <fog attach="fog" args={["#EDE4D3", 46, 122]} />

      <ArchitecturalEnvironment />

      <hemisphereLight args={["#FBF8F1", "#C6BDAE", 0.76]} />
      <directionalLight
        position={[16, 22, 16]}
        intensity={1.82}
        color="#FFF8EC"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={82}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
        shadow-bias={-0.00025}
        shadow-normalBias={0.02}
        shadow-radius={3}
      />

      <pointLight position={[0, 3.1, 0]} intensity={3.8} distance={11} decay={2} color="#FFF3DF" />
      <pointLight position={[9.5, 3.2, -1.5]} intensity={5.2} distance={15} decay={2} color="#FFF5E6" />
      <pointLight position={[9.5, 3.2, -12.5]} intensity={5.2} distance={15} decay={2} color="#FFF5E6" />
      <pointLight position={[-1.0, 3.1, -12.5]} intensity={5.4} distance={15} decay={2} color="#FFF5E6" />
      <pointLight position={[-10.0, 3.1, -12.5]} intensity={5.6} distance={16} decay={2} color="#FFF5E6" />
      <pointLight position={[-9.0, 3.1, -1.5]} intensity={5.4} distance={16} decay={2} color="#FFF3DF" />
      <pointLight position={[-9.0, 3.1, 7.5]} intensity={4.6} distance={14} decay={2} color="#FFF0D6" />

      <CameraTourRig scrollProgressRef={scrollProgressRef} onSceneReady={onSceneReady} />

      <HouseArchitecture scrollProgressRef={scrollProgressRef} />

      <EntranceFoyerRoom onInspect={onInspect} />
      <CertificationsRoom onInspect={onInspect} />
      <DeploymentsRoom onInspect={onInspect} />
      <AchievementsRoom onInspect={onInspect} />
      <ProjectsRoom onInspect={onInspect} />
      <SkillsToolsRoom onInspect={onInspect} scrollProgressRef={scrollProgressRef} />
      <StudyResumeRoom onInspect={onInspect} />
    </Canvas>
  );
}
