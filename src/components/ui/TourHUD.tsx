"use client";

import React, { memo } from "react";
import {
  FileText,
  Layers,
  Mail,
  Volume2,
  VolumeX,
} from "lucide-react";
import { PROFILE } from "@/data/profile";
import { type RoomDefinition, type RoomId } from "@/data/tour";
import type { InspectionTarget } from "@/types/inspection";

interface TourHUDProps {
  currentRoom: RoomDefinition;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onJumpToRoom: (roomId: RoomId) => void;
  onInspect: (target: InspectionTarget) => void;
  onSwitchEditorial: () => void;
}

export const TourHUD = memo(function TourHUD({
  currentRoom,
  soundEnabled,
  onToggleSound,
  onJumpToRoom,
  onInspect,
  onSwitchEditorial,
}: TourHUDProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-20 p-4 sm:p-6">
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onJumpToRoom("entrance")}
          className="pointer-events-auto flex items-center gap-3 rounded-xl border border-[#DED6C8] bg-[#FAF8F3]/95 px-4 py-2.5 text-left shadow-sm transition hover:border-[#B45309] focus-visible:outline-2 focus-visible:outline-[#92400E]"
        >
          <div>
            <div className="font-display text-lg leading-none tracking-tight text-[#181614]">
              {PROFILE.name}
            </div>
            <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#6B645B]">
              {currentRoom.level} · {currentRoom.index} {currentRoom.shortTitle}
            </div>
          </div>
        </button>

        <nav
          aria-label="Residence quick controls"
          className="pointer-events-auto flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            onClick={() => onInspect({ kind: "resume" })}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DED6C8] bg-[#FAF8F3]/95 px-3 py-2 text-xs font-medium text-[#181614] shadow-sm transition hover:border-[#92400E] hover:text-[#92400E] active:scale-[0.98]"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Resume</span>
          </button>

          <button
            type="button"
            onClick={() => onInspect({ kind: "contact" })}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DED6C8] bg-[#FAF8F3]/95 px-3 py-2 text-xs font-medium text-[#181614] shadow-sm transition hover:border-[#92400E] hover:text-[#92400E] active:scale-[0.98]"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>Contact</span>
          </button>

          <button
            type="button"
            onClick={onSwitchEditorial}
            aria-label="Open 2D Index"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DED6C8] bg-[#FAF8F3]/95 px-3 py-2 text-xs font-medium text-[#181614] shadow-sm transition hover:border-[#92400E] hover:text-[#92400E] active:scale-[0.98]"
          >
            <Layers className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">2D Index</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? "Mute acoustic sound" : "Enable acoustic sound"}
            title={soundEnabled ? "Mute UI acoustics" : "Enable subtle UI acoustics"}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[#DED6C8] bg-[#FAF8F3]/95 text-[#44403C] shadow-sm transition hover:border-[#92400E] hover:text-[#92400E] active:scale-[0.98]"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </nav>
      </header>
    </div>
  );
});
