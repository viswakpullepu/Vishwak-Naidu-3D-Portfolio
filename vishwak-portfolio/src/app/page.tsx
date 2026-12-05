"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Lenis from "lenis";
import { ROOMS, TOUR_WAYPOINTS, getRoomByProgress, type RoomId } from "@/data/tour";
import { archAudio } from "@/lib/sound";
import type { InspectionTarget } from "@/types/inspection";
import { TourHUD } from "@/components/ui/TourHUD";
import { InspectionDrawer } from "@/components/ui/InspectionDrawer";
import { EditorialOverview } from "@/components/ui/EditorialOverview";

const ResidenceCanvas = dynamic(
  () => import("@/components/house/ResidenceCanvas").then((m) => m.ResidenceCanvas),
  { ssr: false }
);

function interpolateCameraXZ(t: number): [number, number] {
  const clamped = Math.max(0, Math.min(1, t));
  for (let i = 0; i < TOUR_WAYPOINTS.length - 1; i++) {
    const a = TOUR_WAYPOINTS[i];
    const b = TOUR_WAYPOINTS[i + 1];
    if (clamped >= a.t && clamped <= b.t) {
      const local = b.t > a.t ? (clamped - a.t) / (b.t - a.t) : 0;
      const x = a.position[0] + (b.position[0] - a.position[0]) * local;
      const z = a.position[2] + (b.position[2] - a.position[2]) * local;
      return [x, z];
    }
  }
  const last = TOUR_WAYPOINTS[TOUR_WAYPOINTS.length - 1];
  return [last.position[0], last.position[2]];
}

export default function HomePage() {
  const scrollProgressRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);
  const doorSoundFiredRef = useRef(false);

  const [progress, setProgress] = useState(0);
  const [inspectTarget, setInspectTarget] = useState<InspectionTarget | null>(null);
  const [editorialMode, setEditorialMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

  // Detect WebGL capability asynchronously on mount so hydration stays clean
  const [webglSupported, setWebglSupported] = useState(true);
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      try {
        const testCanvas = document.createElement("canvas");
        const gl =
          testCanvas.getContext("webgl2") ||
          testCanvas.getContext("webgl") ||
          testCanvas.getContext("experimental-webgl");
        if (!gl) {
          setWebglSupported(false);
          setEditorialMode(true);
        }
      } catch {
        setWebglSupported(false);
        setEditorialMode(true);
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  // Initialize Lenis smooth scroll + scroll progress tracking
  useEffect(() => {
    if (editorialMode) return;

    const lenis = new Lenis({
      duration: 1.25,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    const updateFromScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const raw = maxScroll > 0 ? window.scrollY / maxScroll : 0;
      const clamped = Math.max(0, Math.min(1, raw));
      scrollProgressRef.current = clamped;
      setProgress(clamped);

      if (clamped > 0.035 && !doorSoundFiredRef.current) {
        doorSoundFiredRef.current = true;
        archAudio.playDoorLatch();
      } else if (clamped < 0.015) {
        doorSoundFiredRef.current = false;
      }
    };

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      updateFromScroll();
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    window.addEventListener("scroll", updateFromScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateFromScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [editorialMode]);

  const currentRoom = useMemo(() => getRoomByProgress(progress), [progress]);
  const cameraXZ = useMemo(() => interpolateCameraXZ(progress), [progress]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      archAudio.setEnabled(next);
      if (next) archAudio.playTap(520);
      return next;
    });
  }, []);

  const handleJumpToRoom = useCallback((roomId: RoomId) => {
    const room = ROOMS.find((r) => r.id === roomId);
    if (!room) return;
    archAudio.playTap(460);
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const targetY = room.focusT * maxScroll;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.5 });
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  }, []);

  return (
    <>
      {editorialMode || !webglSupported ? (
        <EditorialOverview
          onReturnTo3D={() => {
            if (webglSupported) {
              window.scrollTo(0, 0);
              setEditorialMode(false);
            }
          }}
          onInspect={(t) => setInspectTarget(t)}
        />
      ) : (
        <main className="relative w-full">
          {/* 1120vh Architectural Walkthrough Track */}
          <div className="h-[1120vh] w-full" aria-hidden="true" />

          {/* Full-bleed Fixed 3D Architectural Residence Viewport */}
          <div className="fixed inset-0 z-10 h-[100dvh] w-full overflow-hidden bg-[#ECE7DC]">
            <ResidenceCanvas
              scrollProgressRef={scrollProgressRef}
              onInspect={(t) => {
                // Prevent accidental interior popup clicks while standing at the exterior entrance
                if (scrollProgressRef.current < 0.085) return;
                setInspectTarget(t);
              }}
              onSceneReady={() => setSceneReady(true)}
            />

            {/* Subtle initial architectural loading curtain */}
            {!sceneReady && (
              <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#F6F4EF] transition-opacity duration-500">
                <div className="font-display text-3xl text-[#181614]">Vishwak Pullepu</div>
                <div className="mt-2 font-mono text-xs uppercase tracking-[0.2em] text-[#92400E]">
                  Preparing 3D Architectural Residence
                </div>
              </div>
            )}
          </div>

          <TourHUD
            progress={progress}
            currentRoom={currentRoom}
            cameraXZ={cameraXZ}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onJumpToRoom={handleJumpToRoom}
            onInspect={(t) => setInspectTarget(t)}
            onSwitchEditorial={() => {
              window.scrollTo(0, 0);
              setEditorialMode(true);
            }}
          />
        </main>
      )}

      <InspectionDrawer
        target={inspectTarget}
        onClose={() => setInspectTarget(null)}
        onChangeTarget={(t) => setInspectTarget(t)}
      />
    </>
  );
}
