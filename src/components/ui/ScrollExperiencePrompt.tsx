"use client";

import React, { useEffect, useRef, useState } from "react";
import { Glass } from "@samasante/liquid-glass";
import { ChevronsDown } from "lucide-react";

interface ScrollExperiencePromptProps {
  scrollProgressRef: React.MutableRefObject<number>;
  hidden?: boolean;
  onBeginTour?: () => void;
}

const FADE_START_T = 0.001;
const FADE_END_T = 0.024;

function smoothstep(edge: number): number {
  const x = Math.max(0, Math.min(1, edge));
  return x * x * (3 - 2 * x);
}

export function ScrollExperiencePrompt({
  scrollProgressRef,
  hidden = false,
  onBeginTour,
}: ScrollExperiencePromptProps) {
  const [mounted, setMounted] = useState(false);
  const mountedRef = useRef(false);
  const varsHostRef = useRef<HTMLDivElement | null>(null);
  const reducedMotionRef = useRef(false);
  const revealStartRef = useRef<number | null>(null);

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
    if (hidden) {
      revealStartRef.current = null;
      if (mountedRef.current) {
        mountedRef.current = false;
        const id = window.requestAnimationFrame(() => setMounted(false));
        return () => window.cancelAnimationFrame(id);
      }
      return;
    }

    let rafId = 0;

    const tick = (now: number) => {
      const t = scrollProgressRef.current;
      const shouldShow = t < FADE_END_T;

      if (shouldShow && !mountedRef.current) {
        mountedRef.current = true;
        revealStartRef.current = now;
        setMounted(true);
      } else if (!shouldShow && mountedRef.current) {
        mountedRef.current = false;
        revealStartRef.current = null;
        setMounted(false);
      }

      const host = varsHostRef.current;
      if (host && shouldShow) {
        if (revealStartRef.current === null) {
          revealStartRef.current = now;
        }

        const revealProgress = reducedMotionRef.current
          ? 1
          : smoothstep((now - revealStartRef.current) / 420);

        const fadeProgress =
          t <= FADE_START_T
            ? 0
            : smoothstep((t - FADE_START_T) / (FADE_END_T - FADE_START_T));

        const opacity = Math.max(0, Math.min(1, revealProgress * (1 - fadeProgress)));
        const translateY = reducedMotionRef.current
          ? 0
          : (1 - revealProgress) * 18 - fadeProgress * 16;
        const scale = reducedMotionRef.current
          ? 1
          : (0.96 + 0.04 * revealProgress) * (1 - fadeProgress * 0.045);

        host.style.setProperty("--sp-opacity", opacity.toFixed(3));
        host.style.setProperty(
          "--sp-transform",
          reducedMotionRef.current
            ? "none"
            : `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`
        );
        host.style.setProperty(
          "--sp-pointer",
          opacity > 0.35 ? "auto" : "none"
        );
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [scrollProgressRef, hidden]);

  if (!mounted || hidden) {
    return null;
  }

  return (
    <div
      ref={varsHostRef}
      data-testid="scroll-experience-indicator"
      className="pointer-events-none fixed inset-x-0 bottom-7 z-20 flex justify-center px-5 sm:bottom-11"
    >
      <button
        type="button"
        onClick={onBeginTour}
        aria-label="Scroll to experience the 3D architectural portfolio"
        className="group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#92400E]"
        style={{
          pointerEvents: "var(--sp-pointer, auto)" as React.CSSProperties["pointerEvents"],
          opacity: "var(--sp-opacity, 0)" as unknown as number,
          transform: "var(--sp-transform, translate3d(0, 12px, 0) scale(0.98))",
          willChange: "transform, opacity",
          borderRadius: 999,
        }}
      >
        <Glass
          radius={999}
          optics={{
            mapSize: 128,
            frost: 5,
            saturate: 1.2,
            brightness: 0.16,
            dispersion: 0.5,
            curvature: 0.62,
            depth: 0.92,
            strength: 0.075,
            bend: 0.38,
            bendWidth: 0.18,
            specular: 1.4,
            sheen: 0.6,
            sheenAngle: 38,
            glow: 0.24,
          }}
          style={{
            background: "rgba(250, 248, 243, 0.34)",
            border: "1px solid rgba(255, 255, 255, 0.62)",
            boxShadow:
              "0 24px 60px rgba(24, 22, 20, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.7)",
          }}
          className="transition-transform duration-300 group-hover:scale-[1.015] group-active:scale-[0.985]"
        >
          <div className="relative z-10 flex items-center gap-5 px-8 py-4 sm:gap-7 sm:px-14 sm:py-6">
            {/* Tactile scroll mouse capsule */}
            <div
              aria-hidden="true"
              className="flex h-11 w-7 shrink-0 justify-center rounded-full border-2 border-[#181614]/65 bg-white/30 pt-2 sm:h-12 sm:w-7"
            >
              <span className="scroll-wheel-dot h-2 w-1 rounded-full bg-[#92400E]" />
            </div>

            {/* Large editorial display typography */}
            <div className="text-left">
              <div
                className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#44403C] sm:text-[11px]"
                style={{ textShadow: "0 1px 10px rgba(255, 255, 255, 0.75)" }}
              >
                Entrance Courtyard · 3D Residence Tour
              </div>
              <div
                className="mt-0.5 font-display text-2xl tracking-tight text-[#181614] sm:text-4xl md:text-[42px] md:leading-[1.08]"
                style={{ textShadow: "0 1px 14px rgba(255, 255, 255, 0.8)" }}
              >
                Scroll to Experience
              </div>
            </div>

            {/* Gliding downward chevrons */}
            <ChevronsDown
              aria-hidden="true"
              className="scroll-chevron-glide h-6 w-6 shrink-0 text-[#92400E] sm:h-7 sm:w-7"
              strokeWidth={1.75}
            />
          </div>
        </Glass>
      </button>
    </div>
  );
}
