"use client";

import React from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";

interface LoadingCurtainProps {
  visible: boolean;
  progress: number;
  onExited?: () => void;
}

export function LoadingCurtain({
  visible,
  progress,
  onExited,
}: LoadingCurtainProps) {
  const pct = Math.max(0, Math.min(100, Math.round(progress * 100)));

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence onExitComplete={onExited}>
        {visible && (
          <motion.div
            key="architectural-loading-curtain"
            role="status"
            aria-live="polite"
            aria-label="Loading Vishwak Pullepu architectural portfolio"
            initial={{ y: "0%" }}
            animate={{ y: "0%" }}
            exit={{ y: "-100%" }}
            transition={{
              duration: 0.58,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center border-b border-[#DED6C8] bg-[#F6F4EF] px-6 select-none"
          >
            <div className="flex w-full max-w-md flex-col items-center text-center">
              <h1 className="font-display text-4xl tracking-tight text-[#181614] sm:text-6xl">
                Vishwak Pullepu
              </h1>

              <div className="mt-6 h-[2px] w-48 overflow-hidden rounded-full bg-[#EAE4D9] sm:w-56">
                <div
                  className="h-full bg-[#92400E] transition-[width] duration-150 ease-out"
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="mt-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[#6B645B] tabular-nums">
                {pct}%
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
