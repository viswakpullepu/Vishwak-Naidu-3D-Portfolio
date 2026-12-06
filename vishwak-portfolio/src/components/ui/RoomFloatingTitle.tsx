"use client";

import React, { useEffect, useRef, useState } from "react";
import { Glass } from "@samasante/liquid-glass";
import { ROOMS, type RoomDefinition } from "@/data/tour";

interface RoomFloatingTitleProps {
  scrollProgressRef: React.MutableRefObject<number>;
  hidden?: boolean;
}

const ENTRY_ROOMS = ROOMS.filter((r) => r.id !== "entrance");

function smoothstep(edge: number): number {
  const x = Math.max(0, Math.min(1, edge));
  return x * x * (3 - 2 * x);
}

function getRoomTitleState(t: number): {
  room: RoomDefinition;
  opacity: number;
  scale: number;
  translateY: number;
} | null {
  for (const room of ENTRY_ROOMS) {
    const span = Math.min(0.064, (room.endT - room.startT) * 0.72);
    const local = (t - room.startT) / span;
    if (local <= 0 || local >= 1) continue;

    if (local < 0.22) {
      const p = smoothstep(local / 0.22);
      return {
        room,
        opacity: p,
        scale: 0.92 + 0.08 * p,
        translateY: (1 - p) * 14,
      };
    }

    if (local < 0.56) {
      const p = (local - 0.22) / 0.34;
      return {
        room,
        opacity: 1,
        scale: 1 + 0.03 * p,
        translateY: 0,
      };
    }

    const p = smoothstep((local - 0.56) / 0.44);
    return {
      room,
      opacity: 1 - p,
      scale: 1.03 + 0.11 * p,
      translateY: -10 * p,
    };
  }

  return null;
}

export function RoomFloatingTitle({
  scrollProgressRef,
  hidden = false,
}: RoomFloatingTitleProps) {
  const [activeRoom, setActiveRoom] = useState<RoomDefinition | null>(null);
  const activeIdRef = useRef<string | null>(null);
  const varsHostRef = useRef<HTMLDivElement | null>(null);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const next = hidden ? null : getRoomTitleState(scrollProgressRef.current);
      const nextId = next?.room.id ?? null;

      if (nextId !== activeIdRef.current) {
        activeIdRef.current = nextId;
        setActiveRoom(next?.room ?? null);
      }

      const host = varsHostRef.current;
      if (host) {
        if (next) {
          host.style.setProperty("--rt-opacity", next.opacity.toFixed(3));
          host.style.setProperty(
            "--rt-transform",
            reducedMotionRef.current
              ? "none"
              : `translate3d(0, ${next.translateY.toFixed(2)}px, 0) scale(${next.scale.toFixed(4)})`
          );
        } else {
          host.style.setProperty("--rt-opacity", "0");
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [scrollProgressRef, hidden]);

  if (!activeRoom || hidden) {
    return null;
  }

  return (
    <div
      ref={varsHostRef}
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-center px-6 pt-36 sm:pt-24"
    >
      <Glass
        radius={999}
        optics={{
          mapSize: 128,
          frost: 4,
          saturate: 1.15,
          brightness: 0.14,
          dispersion: 0.42,
          curvature: 0.56,
          depth: 0.85,
          strength: 0.065,
          bend: 0.34,
          bendWidth: 0.16,
          specular: 1.25,
          sheen: 0.52,
          sheenAngle: 40,
          glow: 0.2,
        }}
        style={{
          opacity: "var(--rt-opacity, 0)" as unknown as number,
          transform: "var(--rt-transform, translate3d(0, 0, 0) scale(1))",
          willChange: "transform, opacity",
          background: "rgba(250, 248, 243, 0.24)",
          border: "1px solid rgba(255, 255, 255, 0.44)",
          boxShadow: "0 20px 50px rgba(24, 22, 20, 0.14)",
        }}
        className="pointer-events-none px-8 py-3.5 sm:px-12 sm:py-5"
      >
        <span
          className="relative z-10 block text-center font-display text-3xl tracking-tight text-[#181614]/90 sm:text-5xl md:text-[54px] md:leading-none"
          style={{
            textShadow: "0 1px 14px rgba(255, 255, 255, 0.65)",
          }}
        >
          {activeRoom.title}
        </span>
      </Glass>
    </div>
  );
}
