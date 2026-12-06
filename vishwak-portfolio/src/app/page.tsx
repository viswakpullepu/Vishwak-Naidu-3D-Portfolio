"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Lenis from "lenis";
import { ROOMS, getRoomByProgress, type RoomId } from "@/data/tour";
import { archAudio } from "@/lib/sound";
import type { InspectionTarget } from "@/types/inspection";
import { TourHUD } from "@/components/ui/TourHUD";
import { InspectionDrawer } from "@/components/ui/InspectionDrawer";
import { EditorialOverview } from "@/components/ui/EditorialOverview";
import { LoadingCurtain } from "@/components/ui/LoadingCurtain";
import { RoomFloatingTitle } from "@/components/ui/RoomFloatingTitle";
import { ScrollExperiencePrompt } from "@/components/ui/ScrollExperiencePrompt";

const ResidenceCanvas = dynamic(
  () => import("@/components/house/ResidenceCanvas").then((m) => m.ResidenceCanvas),
  { ssr: false }
);

export default function HomePage() {
  const scrollProgressRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);
  const doorSoundFiredRef = useRef(false);
  const lastRoomIdRef = useRef<RoomId>("entrance");
  const assetProgressRef = useRef(0);
  const sceneReadyRef = useRef(false);
  const sceneReadyAtRef = useRef<number | null>(null);
  const curtainVisibleRef = useRef(true);

  const [currentRoomId, setCurrentRoomId] = useState<RoomId>("entrance");
  const [inspectTarget, setInspectTarget] = useState<InspectionTarget | null>(null);
  const [editorialMode, setEditorialMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [curtainVisible, setCurtainVisible] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);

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

  // Coordinate architectural loading curtain progress and upward reveal
  useEffect(() => {
    curtainVisibleRef.current = curtainVisible;
  }, [curtainVisible]);

  useEffect(() => {
    if (!curtainVisible || editorialMode || !webglSupported) return;

    const mountTime = performance.now();
    const MIN_CURTAIN_MS = 500;
    const ASSET_WAIT_CEILING_MS = 900;
    let rafId = 0;
    let currentDisplay = 0;
    let completedAt: number | null = null;
    let dismissed = false;

    const tick = (now: number) => {
      const elapsed = now - mountTime;
      const minBeatElapsed = elapsed >= MIN_CURTAIN_MS;
      const isSceneReady = sceneReadyRef.current;
      const readySince = sceneReadyAtRef.current;
      const assetsSettled =
        assetProgressRef.current >= 0.999 ||
        (readySince !== null && now - readySince >= ASSET_WAIT_CEILING_MS);

      const readyToComplete = isSceneReady && minBeatElapsed && assetsSettled;

      let target: number;
      if (readyToComplete) {
        target = 1;
      } else {
        const timeRamp = Math.min(0.78, (elapsed / MIN_CURTAIN_MS) * 0.78);
        const assetComponent = assetProgressRef.current * 0.9;
        target = Math.min(0.95, Math.max(timeRamp, assetComponent));
      }

      currentDisplay += (target - currentDisplay) * 0.24;
      if (target === 1 && currentDisplay > 0.985) {
        currentDisplay = 1;
      }

      setLoadProgress((prev) =>
        Math.abs(currentDisplay - prev) >= 0.015 || currentDisplay === 1 ? currentDisplay : prev
      );

      if (currentDisplay >= 1) {
        if (completedAt === null) {
          completedAt = now;
        } else if (now - completedAt >= 90 && !dismissed) {
          dismissed = true;
          curtainVisibleRef.current = false;
          setCurtainVisible(false);
          return;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [curtainVisible, editorialMode, webglSupported]);

  // Initialize Lenis smooth scroll + scroll progress tracking
  useEffect(() => {
    if (editorialMode) return;

    const lenis = new Lenis({
      duration: 0.72,
      smoothWheel: true,
      wheelMultiplier: 1.35,
      touchMultiplier: 1.75,
    });
    lenisRef.current = lenis;

    const updateFromScroll = () => {
      if (curtainVisibleRef.current) {
        if (window.scrollY !== 0) {
          window.scrollTo(0, 0);
        }
        scrollProgressRef.current = 0;
        return;
      }

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const raw = maxScroll > 0 ? window.scrollY / maxScroll : 0;
      const clamped = Math.max(0, Math.min(1, raw));
      scrollProgressRef.current = clamped;

      const nextRoomId = getRoomByProgress(clamped).id;
      if (nextRoomId !== lastRoomIdRef.current) {
        lastRoomIdRef.current = nextRoomId;
        setCurrentRoomId(nextRoomId);
      }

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

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [editorialMode]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (inspectTarget || curtainVisible) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [inspectTarget, curtainVisible]);

  const currentRoom = useMemo(
    () => ROOMS.find((r) => r.id === currentRoomId) ?? ROOMS[0],
    [currentRoomId]
  );

  const handleSceneReady = useCallback(() => {
    if (!sceneReadyRef.current) {
      sceneReadyRef.current = true;
      sceneReadyAtRef.current = performance.now();
    }
  }, []);

  const handleLoadProgress = useCallback((value: number) => {
    if (value > assetProgressRef.current) {
      assetProgressRef.current = value;
    }
  }, []);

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
      lenisRef.current.scrollTo(targetY, { duration: 0.95 });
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
          {/* 820vh Two-Story Architectural Walkthrough Track */}
          <div className="h-[820vh] w-full" aria-hidden="true" />

          {/* Full-bleed Fixed 3D Architectural Residence Viewport */}
          <div className="fixed inset-0 z-10 h-[100dvh] w-full overflow-hidden bg-[#ECE7DC]">
            <ResidenceCanvas
              scrollProgressRef={scrollProgressRef}
              onInspect={(t) => {
                // Prevent accidental interior popup clicks while standing at the exterior entrance
                if (curtainVisibleRef.current || scrollProgressRef.current < 0.072) return;
                setInspectTarget(t);
              }}
              onSceneReady={handleSceneReady}
              onLoadProgress={handleLoadProgress}
            />
          </div>

          <TourHUD
            currentRoom={currentRoom}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onJumpToRoom={handleJumpToRoom}
            onInspect={(t) => setInspectTarget(t)}
            onSwitchEditorial={() => {
              window.scrollTo(0, 0);
              setEditorialMode(true);
            }}
          />

          <RoomFloatingTitle
            scrollProgressRef={scrollProgressRef}
            hidden={curtainVisible || inspectTarget !== null}
          />

          <ScrollExperiencePrompt
            scrollProgressRef={scrollProgressRef}
            hidden={curtainVisible || inspectTarget !== null}
            onBeginTour={() => handleJumpToRoom("foyer")}
          />

          <LoadingCurtain
            visible={curtainVisible && !editorialMode && webglSupported}
            progress={loadProgress}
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
