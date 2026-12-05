"use client";

import React from "react";
import { ArrowLeft, Download, ExternalLink, Mail } from "lucide-react";
import { SiGithub, SiX } from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa6";
import { ACHIEVEMENT_ITEMS } from "@/data/achievements";
import { CERTIFICATES } from "@/data/certificates";
import { DEPLOYMENTS } from "@/data/deployments";
import { ACADEMIC_TIMELINE, PROFILE } from "@/data/profile";
import { GREATEST_PROJECTS } from "@/data/projects";
import { SKILLS } from "@/data/skills";
import type { InspectionTarget } from "@/types/inspection";

interface EditorialOverviewProps {
  onReturnTo3D: () => void;
  onInspect: (target: InspectionTarget) => void;
}

export function EditorialOverview({
  onReturnTo3D,
  onInspect,
}: EditorialOverviewProps) {
  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#181614]">
      <header className="sticky top-0 z-30 border-b border-[#DED6C8] bg-[#F6F4EF]/95 px-6 py-4 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div>
            <span className="font-display text-xl text-[#181614]">{PROFILE.name}</span>
            <span className="ml-3 hidden font-mono text-xs text-[#6B645B] sm:inline">
              Architectural Index
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onInspect({ kind: "resume" })}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DED6C8] bg-white px-3 py-2 text-xs font-medium hover:border-[#92400E]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Resume</span>
            </button>
            <button
              type="button"
              onClick={onReturnTo3D}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#181614] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#92400E]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to 3D Home Tour</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-16 px-6 py-12">
        {/* Hero */}
        <section className="border-b border-[#DED6C8] pb-12">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#92400E]">
            {PROFILE.institution} · {PROFILE.location}
          </p>
          <h1 className="mt-3 font-display text-5xl leading-none tracking-tight sm:text-7xl">
            {PROFILE.name}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#57534E]">
            {PROFILE.summary}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onInspect({ kind: "contact" })}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#181614] px-4 py-2 text-xs font-semibold text-white hover:bg-[#92400E]"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Contact Vishwak</span>
            </button>
            <a
              href={PROFILE.social.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DED6C8] bg-white px-4 py-2 text-xs font-medium hover:border-[#92400E]"
            >
              <SiGithub className="h-3.5 w-3.5" />
              <span>GitHub</span>
            </a>
            <a
              href={PROFILE.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DED6C8] bg-white px-4 py-2 text-xs font-medium hover:border-[#92400E]"
            >
              <FaLinkedinIn className="h-3.5 w-3.5" />
              <span>LinkedIn</span>
            </a>
            <a
              href={PROFILE.social.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DED6C8] bg-white px-4 py-2 text-xs font-medium hover:border-[#92400E]"
            >
              <SiX className="h-3.5 w-3.5" />
              <span>X</span>
            </a>
          </div>
        </section>

        {/* Achievements & Honors */}
        <section>
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2 className="font-display text-3xl">Achievements & Honors</h2>
            <button
              type="button"
              onClick={() => onInspect({ kind: "achievements-all" })}
              className="font-mono text-xs font-semibold text-[#92400E] hover:underline"
            >
              View All {ACHIEVEMENT_ITEMS.length} Honors
            </button>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {ACHIEVEMENT_ITEMS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => onInspect({ kind: "achievement", achievement: a })}
                className="flex flex-col justify-between rounded-xl border border-[#DED6C8] bg-white p-5 text-left transition hover:border-[#92400E]"
              >
                <div>
                  <div className="font-mono text-[10px] uppercase text-[#92400E]">
                    {a.badge} · {a.year}
                  </div>
                  <h3 className="mt-1.5 text-lg font-bold text-[#181614]">{a.title}</h3>
                  <p className="mt-0.5 text-xs font-medium text-[#44403C]">{a.subtitle}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#57534E]">{a.summary}</p>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#F0ECE4] pt-3">
                  <span className="font-mono text-[10px] uppercase text-[#6B645B]">
                    {a.category}
                  </span>
                  <span className="font-mono text-[10px] font-semibold text-[#92400E]">
                    Inspect Honor
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Greatest Projects */}
        <section>
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2 className="font-display text-3xl">Greatest Projects</h2>
            <button
              type="button"
              onClick={() => onInspect({ kind: "projects-all" })}
              className="font-mono text-xs font-semibold text-[#92400E] hover:underline"
            >
              Explore All {GREATEST_PROJECTS.length} Systems
            </button>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {GREATEST_PROJECTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onInspect({ kind: "project", project: p })}
                className="flex flex-col justify-between rounded-xl border border-[#DED6C8] bg-white p-5 text-left transition hover:border-[#92400E]"
              >
                <div>
                  <div className="font-mono text-[10px] uppercase text-[#92400E]">
                    {p.badge} · {p.year}
                  </div>
                  <h3 className="mt-1.5 text-lg font-bold text-[#181614]">{p.title}</h3>
                  <p className="mt-0.5 text-xs font-medium text-[#44403C]">{p.subtitle}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#57534E]">{p.summary}</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#F0ECE4] pt-3">
                  {p.stack.slice(0, 3).map((t) => (
                    <span
                      key={t}
                      className="rounded border border-[#EAE4D9] bg-[#FAF8F3] px-2 py-0.5 font-mono text-[10px] text-[#44403C]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Deployments */}
        <section>
          <div className="mb-6 flex items-baseline justify-between">
            <h2 className="font-display text-3xl">Live Deployments</h2>
            <span className="font-mono text-xs text-[#6B645B]">{DEPLOYMENTS.length} Services</span>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {DEPLOYMENTS.map((d) => (
              <div
                key={d.id}
                className="flex flex-col justify-between rounded-xl border border-[#DED6C8] bg-white p-4"
              >
                <div>
                  <div className="font-mono text-[10px] uppercase text-[#92400E]">
                    {d.category} · {d.framework}
                  </div>
                  <h3 className="mt-1 text-base font-bold">{d.name}</h3>
                  <p className="mt-1 text-xs text-[#57534E]">{d.summary}</p>
                </div>
                <div className="mt-4 flex items-center justify-between pt-3 border-t border-[#F0ECE4]">
                  <a
                    href={d.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#92400E] hover:underline"
                  >
                    Visit <ExternalLink className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onInspect({ kind: "deployment", deployment: d })}
                    className="text-xs font-medium text-[#44403C] hover:text-[#181614]"
                  >
                    Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Certifications */}
        <section>
          <div className="mb-6 flex items-baseline justify-between">
            <h2 className="font-display text-3xl">Certifications Vault</h2>
            <button
              type="button"
              onClick={() => onInspect({ kind: "certifications-all" })}
              className="font-mono text-xs font-semibold text-[#92400E] hover:underline"
            >
              Browse All {CERTIFICATES.length}
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {CERTIFICATES.slice(0, 8).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onInspect({ kind: "certificate", cert: c })}
                className="rounded-xl border border-[#DED6C8] bg-white p-3.5 text-left transition hover:border-[#92400E]"
              >
                <div className="font-mono text-[10px] uppercase text-[#92400E]">{c.category}</div>
                <div className="mt-1 text-sm font-semibold">{c.title}</div>
                <div className="mt-0.5 text-xs text-[#57534E]">{c.issuer}</div>
              </button>
            ))}
          </div>
        </section>

        {/* Skills & Academics */}
        <section className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div>
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="font-display text-3xl">Skills & Tools</h2>
              <button
                type="button"
                onClick={() => onInspect({ kind: "skills-all" })}
                className="font-mono text-xs font-semibold text-[#92400E] hover:underline"
              >
                All {SKILLS.length}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {SKILLS.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#DED6C8] bg-white px-3 py-1.5 text-xs font-medium text-[#181614] transition hover:border-[#92400E] hover:text-[#92400E]"
                >
                  <span className="flex h-4 w-4 items-center justify-center rounded bg-[#272421] p-0.5">
                    <img src={s.icon} alt="" className="h-3 w-3 object-contain" />
                  </span>
                  <span>{s.label}</span>
                  <ExternalLink className="h-3 w-3 opacity-55" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h2 className="mb-4 font-display text-3xl">Academic Timeline</h2>
            <div className="space-y-3">
              {ACADEMIC_TIMELINE.map((a) => (
                <div key={a.institution} className="rounded-xl border border-[#DED6C8] bg-white p-4">
                  <div className="font-mono text-[10px] text-[#92400E]">{a.year}</div>
                  <div className="mt-0.5 text-sm font-bold">{a.institution}</div>
                  <div className="text-xs text-[#57534E]">{a.degree}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
