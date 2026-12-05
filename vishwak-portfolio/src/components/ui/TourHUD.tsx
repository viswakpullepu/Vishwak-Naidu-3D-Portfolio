"use client";

import React from "react";
import {
  Compass,
  FileText,
  Layers,
  Mail,
  Mouse,
  Volume2,
  VolumeX,
  ArrowRight,
} from "lucide-react";
import { PROFILE } from "@/data/profile";
import { ROOMS, type RoomDefinition, type RoomId } from "@/data/tour";
import type { InspectionTarget } from "@/types/inspection";

interface TourHUDProps {
  progress: number;
  currentRoom: RoomDefinition;
  cameraXZ: [number, number];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onJumpToRoom: (roomId: RoomId) => void;
  onInspect: (target: InspectionTarget) => void;
  onSwitchEditorial: () => void;
}

// Map world coordinates x: [-15..16], z: [-19..12] into SVG floorplan viewBox (0..180, 0..180)
function worldToSvg(x: number, z: number): [number, number] {
  const sx = Math.min(172, Math.max(8, ((x + 15.5) / 32) * 168 + 6));
  const sy = Math.min(168, Math.max(8, ((z + 19.5) / 32) * 168 + 6));
  return [sx, sy];
}

export function TourHUD({
  progress,
  currentRoom,
  cameraXZ,
  soundEnabled,
  onToggleSound,
  onJumpToRoom,
  onInspect,
  onSwitchEditorial,
}: TourHUDProps) {
  const [dotX, dotY] = worldToSvg(cameraXZ[0], cameraXZ[1]);

  const handleRoomAction = () => {
    switch (currentRoom.id) {
      case "entrance":
        onJumpToRoom("foyer");
        break;
      case "foyer":
        onInspect({ kind: "about" });
        break;
      case "certifications":
        onInspect({ kind: "certifications-all" });
        break;
      case "deployments":
        onInspect({ kind: "deployments-all" });
        break;
      case "achievements":
        onInspect({ kind: "achievements-all" });
        break;
      case "projects":
        onInspect({ kind: "projects-all" });
        break;
      case "skills":
        onInspect({ kind: "skills-all" });
        break;
      case "study":
        onInspect({ kind: "resume" });
        break;
    }
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6">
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
              Architectural Residence · {currentRoom.index} {currentRoom.shortTitle}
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
            aria-label={soundEnabled ? "Mute acoustic sound" : "Enable acoustic sound"}
            title={soundEnabled ? "Mute UI acoustics" : "Enable subtle UI acoustics"}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[#DED6C8] bg-[#FAF8F3]/95 text-[#44403C] shadow-sm transition hover:border-[#92400E] hover:text-[#92400E] active:scale-[0.98]"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </nav>
      </header>

      {/* Bottom Area: Room Plaque (left) + Live Architectural Floorplan & Nav (right) */}
      <div className="flex flex-col-reverse gap-3 md:flex-row md:items-end md:justify-between">
        {/* Current Room Plaque */}
        <section
          aria-live="polite"
          className="pointer-events-auto w-full max-w-sm lg:max-w-md rounded-2xl border border-[#DED6C8] bg-[#FAF8F3]/95 p-4 shadow-sm sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#92400E]">
              Room {currentRoom.index} · {currentRoom.subtitle}
            </span>
            <span className="font-mono text-[11px] text-[#6B645B]">
              {Math.round(progress * 100)}%
            </span>
          </div>

          <h1 className="mt-1 font-display text-2xl leading-tight text-[#181614] sm:text-[28px]">
            {currentRoom.title}
          </h1>

          <p className="mt-1.5 text-xs leading-relaxed text-[#57534E] sm:text-sm">
            {currentRoom.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EAE4D9]">
            <button
              type="button"
              onClick={handleRoomAction}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#181614] px-3.5 py-2 text-xs font-medium text-[#FAF8F3] transition hover:bg-[#92400E] active:scale-[0.98]"
            >
              <span>{currentRoom.actionLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#6B645B]">
              <Mouse className="h-3.5 w-3.5 text-[#92400E]" />
              {progress < 0.04 ? "Scroll to open door" : "Scroll to walk"}
            </span>
          </div>
        </section>

        {/* Architectural Floorplan Minimap + Room Stepper */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          {/* Top-down SVG Architectural Floorplan (Desktop / Tablet md+) */}
          <div className="hidden md:flex items-center gap-3 rounded-2xl border border-[#DED6C8] bg-[#FAF8F3]/95 p-3 shadow-sm">
            <svg
              width="144"
              height="144"
              viewBox="0 0 180 180"
              className="shrink-0 rounded-lg border border-[#EAE4D9] bg-[#F4F0E7]"
              aria-label="Live architectural residence floorplan"
            >
              {/* 05 Greatest Projects Gallery (x: [-14.5, -5.5], z: [-18.5, -6.5]) */}
              <rect
                x="11"
                y="11"
                width="47.5"
                height="63"
                fill={currentRoom.id === "projects" ? "#EFE5D4" : "#FAF8F3"}
                stroke={currentRoom.id === "projects" ? "#92400E" : "#9A9184"}
                strokeWidth={currentRoom.id === "projects" ? "2" : "1.5"}
                className="cursor-pointer transition-colors"
                onClick={() => onJumpToRoom("projects")}
              >
                <title>05 Greatest Projects Gallery</title>
              </rect>

              {/* 04 Achievements Hall (x: [-5.5, 3.5], z: [-18.5, -6.5]) */}
              <rect
                x="58.5"
                y="11"
                width="47.5"
                height="63"
                fill={currentRoom.id === "achievements" ? "#EFE5D4" : "#FAF8F3"}
                stroke={currentRoom.id === "achievements" ? "#92400E" : "#9A9184"}
                strokeWidth={currentRoom.id === "achievements" ? "2" : "1.5"}
                className="cursor-pointer transition-colors"
                onClick={() => onJumpToRoom("achievements")}
              >
                <title>04 Achievements Hall</title>
              </rect>

              {/* 03 Deployments Observatory (x: [3.5, 15.5], z: [-18.5, -6.5]) */}
              <rect
                x="106"
                y="11"
                width="63"
                height="63"
                fill={currentRoom.id === "deployments" ? "#EFE5D4" : "#FAF8F3"}
                stroke={currentRoom.id === "deployments" ? "#92400E" : "#9A9184"}
                strokeWidth={currentRoom.id === "deployments" ? "2" : "1.5"}
                className="cursor-pointer transition-colors"
                onClick={() => onJumpToRoom("deployments")}
              >
                <title>03 Deployments Observatory</title>
              </rect>

              {/* 06 Skills & Tools Workshop (x: [-14.5, -3.5], z: [-6.5, 3.5]) */}
              <rect
                x="11"
                y="74"
                width="58"
                height="53"
                fill={currentRoom.id === "skills" ? "#EFE5D4" : "#FAF8F3"}
                stroke={currentRoom.id === "skills" ? "#92400E" : "#9A9184"}
                strokeWidth={currentRoom.id === "skills" ? "2" : "1.5"}
                className="cursor-pointer transition-colors"
                onClick={() => onJumpToRoom("skills")}
              >
                <title>06 Skills &amp; Tools Workshop</title>
              </rect>

              {/* 01 Entrance Foyer (x: [-3.5, 3.5], z: [-4.0, 4.0]) */}
              <rect
                x="69"
                y="87.5"
                width="37"
                height="42"
                fill={currentRoom.id === "foyer" ? "#EFE5D4" : "#FAF8F3"}
                stroke={currentRoom.id === "foyer" ? "#92400E" : "#9A9184"}
                strokeWidth={currentRoom.id === "foyer" ? "2" : "1.5"}
                className="cursor-pointer transition-colors"
                onClick={() => onJumpToRoom("foyer")}
              >
                <title>01 Entrance Foyer</title>
              </rect>

              {/* 02 Certifications Gallery (x: [3.5, 15.5], z: [-6.5, 3.5]) */}
              <rect
                x="106"
                y="74"
                width="63"
                height="53"
                fill={currentRoom.id === "certifications" ? "#EFE5D4" : "#FAF8F3"}
                stroke={currentRoom.id === "certifications" ? "#92400E" : "#9A9184"}
                strokeWidth={currentRoom.id === "certifications" ? "2" : "1.5"}
                className="cursor-pointer transition-colors"
                onClick={() => onJumpToRoom("certifications")}
              >
                <title>02 Certifications Gallery</title>
              </rect>

              {/* 07 Private Study & Resume (x: [-14.5, -3.5], z: [3.5, 11.5]) */}
              <rect
                x="11"
                y="127"
                width="58"
                height="42"
                fill={currentRoom.id === "study" ? "#EFE5D4" : "#FAF8F3"}
                stroke={currentRoom.id === "study" ? "#92400E" : "#9A9184"}
                strokeWidth={currentRoom.id === "study" ? "2" : "1.5"}
                className="cursor-pointer transition-colors"
                onClick={() => onJumpToRoom("study")}
              >
                <title>07 Private Study &amp; Resume</title>
              </rect>

              {/* 00 House Entrance Porch (x: [-3.5, 3.5], z: [4.0, 11.5]) */}
              <rect
                x="72"
                y="129.5"
                width="31"
                height="39"
                fill={currentRoom.id === "entrance" ? "#E7DAC4" : "#EAE4D9"}
                stroke={currentRoom.id === "entrance" ? "#92400E" : "#B8AE9C"}
                strokeWidth={currentRoom.id === "entrance" ? "1.6" : "1"}
                strokeDasharray="3 2"
                className="cursor-pointer transition-colors"
                onClick={() => onJumpToRoom("entrance")}
              >
                <title>00 House Entrance</title>
              </rect>

              {/* Architectural Doorway & Archway Thresholds */}
              <line x1="83" y1="129.5" x2="92" y2="129.5" stroke="#FAF8F3" strokeWidth="2.5" />
              <line x1="106" y1="100" x2="106" y2="109" stroke="#FAF8F3" strokeWidth="2.5" />
              <line x1="133" y1="74" x2="143" y2="74" stroke="#FAF8F3" strokeWidth="2.5" />
              <line x1="106" y1="36" x2="106" y2="47" stroke="#FAF8F3" strokeWidth="2.5" />
              <line x1="58.5" y1="34" x2="58.5" y2="49" stroke="#FAF8F3" strokeWidth="3" />
              <line x1="34" y1="74" x2="46" y2="74" stroke="#FAF8F3" strokeWidth="2.5" />
              <line x1="35" y1="127" x2="45" y2="127" stroke="#FAF8F3" strokeWidth="2.5" />

              {/* Room Labels */}
              <g className="pointer-events-none select-none" fontFamily="monospace" textAnchor="middle">
                <text x="34.75" y="38" fontSize="6.2" fill="#92400E" fontWeight="700">05</text>
                <text x="34.75" y="48" fontSize="6.8" fill="#44403C" fontWeight="600">PROJECTS</text>

                <text x="82.25" y="38" fontSize="6.2" fill="#92400E" fontWeight="700">04</text>
                <text x="82.25" y="48" fontSize="6.8" fill="#44403C" fontWeight="600">HONORS</text>

                <text x="137.5" y="38" fontSize="6.2" fill="#92400E" fontWeight="700">03</text>
                <text x="137.5" y="48" fontSize="7" fill="#44403C" fontWeight="600">DEPLOY</text>

                <text x="137.5" y="96" fontSize="6.2" fill="#92400E" fontWeight="700">02</text>
                <text x="137.5" y="106" fontSize="7" fill="#44403C" fontWeight="600">CERTS</text>

                <text x="87.5" y="105" fontSize="6" fill="#92400E" fontWeight="700">01</text>
                <text x="87.5" y="114" fontSize="6.5" fill="#44403C" fontWeight="600">FOYER</text>

                <text x="40" y="96" fontSize="6.2" fill="#92400E" fontWeight="700">06</text>
                <text x="40" y="106" fontSize="7" fill="#44403C" fontWeight="600">SKILLS</text>

                <text x="40" y="144" fontSize="6.2" fill="#92400E" fontWeight="700">07</text>
                <text x="40" y="154" fontSize="7" fill="#44403C" fontWeight="600">STUDY</text>

                <text x="87.5" y="151" fontSize="6.2" fill="#6B645B" fontWeight="600">00</text>
              </g>

              {/* Live POV Marker */}
              <circle cx={dotX} cy={dotY} r="7.5" fill="#92400E" fillOpacity="0.22" />
              <circle cx={dotX} cy={dotY} r="4" fill="#92400E" stroke="#FAF8F3" strokeWidth="1.5" />
            </svg>

            <div className="flex flex-col gap-0.5 pr-1">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#6B645B] mb-1">
                <Compass className="h-3 w-3 text-[#92400E]" />
                <span>Floorplan</span>
              </div>
              {ROOMS.map((r) => {
                const active = r.id === currentRoom.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onJumpToRoom(r.id)}
                    className={`flex items-center justify-between gap-2.5 rounded-md px-2.5 py-1 text-left text-xs transition ${
                      active
                        ? "bg-[#181614] font-semibold text-[#FAF8F3]"
                        : "text-[#44403C] hover:bg-[#EAE4D9]/70"
                    }`}
                  >
                    <span>
                      <span className="mr-1.5 font-mono text-[10px] opacity-70">{r.index}</span>
                      {r.shortTitle}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile compact room pill strip */}
          <div className="no-scrollbar flex md:hidden w-full overflow-x-auto gap-1.5 rounded-xl border border-[#DED6C8] bg-[#FAF8F3]/95 p-1.5 shadow-sm">
            {ROOMS.map((r) => {
              const active = r.id === currentRoom.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onJumpToRoom(r.id)}
                  className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition ${
                    active
                      ? "bg-[#181614] text-[#FAF8F3]"
                      : "text-[#57534E] hover:bg-[#EAE4D9]"
                  }`}
                >
                  {r.index} {r.shortTitle}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
