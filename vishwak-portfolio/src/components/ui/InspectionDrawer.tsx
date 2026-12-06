"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  X,
  ExternalLink,
  Download,
  Search,
  Check,
  Copy,
  Send,
  Award,
  GraduationCap,
} from "lucide-react";
import { SiGithub, SiX, SiInstagram } from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa6";
import { ACHIEVEMENT_ITEMS } from "@/data/achievements";
import { CERTIFICATES, type CertCategory } from "@/data/certificates";
import { DEPLOYMENTS, type DeploymentCategory } from "@/data/deployments";
import { ACADEMIC_TIMELINE, PROFILE } from "@/data/profile";
import { GREATEST_PROJECTS } from "@/data/projects";
import { SKILL_GROUPS, SKILLS, type SkillGroupId } from "@/data/skills";
import { ROOMS } from "@/data/tour";
import { archAudio } from "@/lib/sound";
import type { InspectionTarget } from "@/types/inspection";

interface InspectionDrawerProps {
  target: InspectionTarget | null;
  onClose: () => void;
  onChangeTarget: (target: InspectionTarget) => void;
}

export function InspectionDrawer({
  target,
  onClose,
  onChangeTarget,
}: InspectionDrawerProps) {
  const [certFilter, setCertFilter] = useState<string>("All");
  const [certQuery, setCertQuery] = useState("");
  const [depFilter, setDepFilter] = useState<string>("All");
  const [skillGroup, setSkillGroup] = useState<SkillGroupId | "all">("all");
  const [skillQuery, setSkillQuery] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Contact form state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [formResult, setFormResult] = useState<{
    type: "idle" | "success" | "fallback" | "error";
    text?: string;
  }>({ type: "idle" });

  const [lastTarget, setLastTarget] = useState<InspectionTarget | null>(target);
  if (target !== lastTarget) {
    setLastTarget(target);
    if (target?.kind === "certifications-all" && target.initialCategory) {
      setCertFilter(target.initialCategory);
    }
    if (target?.kind === "skills-all") {
      setSkillGroup(target.initialGroup ?? "all");
    }
    if (target?.kind === "skill") {
      setSkillGroup(target.skill.group);
    }
  }

  useEffect(() => {
    if (!target) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        archAudio.playTap(380);
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [target, onClose]);

  const filteredCerts = useMemo(() => {
    return CERTIFICATES.filter((c) => {
      const catOk = certFilter === "All" || c.category === (certFilter as CertCategory);
      const q = certQuery.trim().toLowerCase();
      const qOk =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.issuer.toLowerCase().includes(q) ||
        c.serial.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [certFilter, certQuery]);

  const filteredDeployments = useMemo(() => {
    return DEPLOYMENTS.filter(
      (d) => depFilter === "All" || d.category === (depFilter as DeploymentCategory)
    );
  }, [depFilter]);

  const filteredSkills = useMemo(() => {
    return SKILLS.filter((s) => {
      const grpOk = skillGroup === "all" || s.group === skillGroup;
      const q = skillQuery.trim().toLowerCase();
      const qOk =
        !q ||
        s.label.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q);
      return grpOk && qOk;
    });
  }, [skillGroup, skillQuery]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      archAudio.playTap(600);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Fallback noop
    }
  };

  const submitContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setFormResult({ type: "idle" });

    try {
      const res = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormResult({
          type: "error",
          text: data.error || "Unable to send message. Check your entries.",
        });
      } else if (data.mailtoFallback) {
        setFormResult({
          type: "fallback",
          text: `Local preview mode: click "Open Email Client" below or write directly to ${PROFILE.email}.`,
        });
      } else {
        setFormResult({
          type: "success",
          text: "Message delivered directly to Vishwak's inbox.",
        });
        setFullName("");
        setEmail("");
        setMessage("");
      }
    } catch {
      setFormResult({
        type: "error",
        text: "Network error submitting form. Use the direct email link below.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {target && (
          <motion.div
            key="inspection-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.32, 0.72, 0, 1] }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#181614]/40 p-3 sm:p-6 backdrop-blur-[3px]"
            onWheel={(e) => e.stopPropagation()}
            onClick={() => {
              archAudio.playTap(380);
              onClose();
            }}
            role="dialog"
            aria-modal="true"
          >
            <motion.aside
              key="inspection-modal"
              initial={{ opacity: 0, y: 42, scale: 0.96 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { type: "spring", stiffness: 320, damping: 30, mass: 0.85 },
              }}
              exit={{
                opacity: 0,
                y: 26,
                scale: 0.96,
                transition: { duration: 0.22, ease: [0.32, 0.72, 0, 1] },
              }}
              className="relative flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#DED6C8] bg-[#F8F6F1] text-[#181614] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
              onWheel={(e) => e.stopPropagation()}
            >
              {/* Top Modal Header */}
              <div className="flex shrink-0 items-center justify-between border-b border-[#E4DDD0] bg-[#F8F6F1] px-6 py-4">
                <div className="font-mono text-xs uppercase tracking-[0.14em] text-[#92400E]">
                  {target.kind === "certificate" && "Credential Archive"}
                  {target.kind === "certifications-all" && "All 34 Certifications"}
                  {target.kind === "deployment" && "Live Production Edge"}
                  {target.kind === "deployments-all" && "11 Vercel Deployments"}
                  {target.kind === "achievement" && "Honors & Milestone Archive"}
                  {target.kind === "achievements-all" && "Achievements & Academic Milestones"}
                  {target.kind === "project" && "Flagship Engineering Case Study"}
                  {target.kind === "projects-all" && "Greatest Projects (6)"}
                  {(target.kind === "skill" || target.kind === "skills-all") && "Skills & Tools Index (40)"}
                  {target.kind === "staircase-photo" && "Staircase Gallery Exhibit"}
                  {target.kind === "resume" && "Curriculum Vitae"}
                  {target.kind === "contact" && "Direct Correspondence"}
                  {target.kind === "about" && "Residence Overview & Biography"}
                  {target.kind === "room" && "Residence Wing"}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    archAudio.playTap(380);
                    onClose();
                  }}
                  aria-label="Close panel"
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[#DED6C8] bg-white text-[#44403C] transition hover:border-[#92400E] hover:text-[#181614] active:scale-95"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Scrollable Modal Body */}
              <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-6">
          {/* 1. Single Certificate View */}
          {target.kind === "certificate" && (
            <div className="space-y-5">
              <div>
                <span className="inline-block rounded-md bg-[#EAE4D9] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#78350F]">
                  {target.cert.category} · {target.cert.date}
                </span>
                <h2 className="mt-2 font-display text-3xl text-[#181614]">
                  {target.cert.title}
                </h2>
                <p className="mt-1 text-sm font-medium text-[#57534E]">
                  Issued by {target.cert.issuer}
                </p>
              </div>

              {target.cert.image ? (
                <div className="overflow-hidden rounded-xl border border-[#DED6C8] bg-white p-2 shadow-sm">
                  <img
                    src={target.cert.image}
                    alt={target.cert.title}
                    className="h-auto w-full rounded-lg object-contain"
                  />
                </div>
              ) : (
                <div className="rounded-xl border border-[#DED6C8] bg-white p-8 text-center">
                  <Award className="mx-auto h-10 w-10 text-[#92400E]" />
                  <p className="mt-3 font-display text-2xl">{target.cert.title}</p>
                  <p className="mt-1 text-sm text-[#57534E]">{target.cert.issuer}</p>
                </div>
              )}

              <div className="rounded-xl border border-[#E4DDD0] bg-white p-4 font-mono text-xs text-[#57534E]">
                VERIFICATION REFERENCE: {target.cert.serial}
              </div>

              <button
                type="button"
                onClick={() => onChangeTarget({ kind: "certifications-all" })}
                className="inline-flex min-h-[42px] items-center rounded-lg border border-[#181614] px-4 py-2 text-xs font-semibold text-[#181614] transition hover:bg-[#181614] hover:text-white"
              >
                Browse All 34 Certifications
              </button>
            </div>
          )}

          {/* 2. All 34 Certifications View */}
          {target.kind === "certifications-all" && (
            <div className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {["All", "Security", "Cloud", "AI & ML", "Software", "Business"].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCertFilter(cat)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                        certFilter === cat
                          ? "bg-[#181614] text-white"
                          : "border border-[#DED6C8] bg-white text-[#44403C] hover:border-[#92400E]"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="relative w-full sm:w-56">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#78716C]" />
                  <input
                    type="text"
                    value={certQuery}
                    onChange={(e) => setCertQuery(e.target.value)}
                    placeholder="Filter credentials..."
                    className="w-full rounded-lg border border-[#DED6C8] bg-white py-2 pl-8 pr-3 text-xs text-[#181614] placeholder:text-[#78716C] focus:border-[#92400E] focus:outline-none"
                  />
                </div>
              </div>

              {filteredCerts.length === 0 ? (
                <div className="rounded-xl border border-[#E4DDD0] bg-white p-8 text-center text-sm text-[#57534E]">
                  No credentials matched &ldquo;{certQuery}&rdquo;. Clear search or choose All.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {filteredCerts.map((cert) => (
                    <button
                      key={cert.id}
                      type="button"
                      onClick={() => onChangeTarget({ kind: "certificate", cert })}
                      className="flex flex-col overflow-hidden rounded-xl border border-[#E4DDD0] bg-white text-left transition hover:border-[#92400E] hover:shadow-sm"
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#F2EFE7]">
                        {cert.image ? (
                          <img
                            src={cert.image}
                            alt={cert.title}
                            className="h-full w-full object-cover object-top"
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center p-4 text-center">
                            <span className="font-mono text-xs font-semibold text-[#92400E]">
                              {cert.issuer}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="p-3.5">
                        <div className="font-mono text-[10px] uppercase text-[#92400E]">
                          {cert.category} · {cert.date}
                        </div>
                        <div className="mt-1 text-sm font-semibold text-[#181614]">
                          {cert.title}
                        </div>
                        <div className="mt-0.5 text-xs text-[#57534E]">{cert.issuer}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 3. Single Deployment View */}
          {target.kind === "deployment" && (
            <div className="space-y-5">
              <div>
                <span className="inline-block rounded-md bg-emerald-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-800 border border-emerald-200">
                  READY · {target.deployment.region}
                </span>
                <h2 className="mt-2 font-display text-3xl text-[#181614]">
                  {target.deployment.name}
                </h2>
                <p className="mt-1 font-mono text-xs text-[#6B645B]">
                  {target.deployment.domain} · {target.deployment.framework}
                </p>
              </div>

              {target.deployment.image && (
                <div className="overflow-hidden rounded-xl border border-[#DED6C8] bg-white p-2">
                  <img
                    src={target.deployment.image}
                    alt={target.deployment.name}
                    className="h-auto w-full rounded-lg object-cover"
                  />
                </div>
              )}

              <p className="text-sm leading-relaxed text-[#44403C]">
                {target.deployment.summary}
              </p>

              <div className="space-y-2 rounded-xl border border-[#E4DDD0] bg-white p-4">
                <div className="font-mono text-[11px] uppercase text-[#92400E]">
                  Engineering Highlights
                </div>
                {target.deployment.highlights.map((h) => (
                  <div key={h} className="text-sm text-[#181614]">
                    · {h}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={target.deployment.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#181614] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#92400E]"
                >
                  <span>Visit Live Deployment</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={target.deployment.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DED6C8] bg-white px-4 py-2 text-xs font-semibold text-[#181614] transition hover:border-[#92400E]"
                >
                  <SiGithub className="h-3.5 w-3.5" />
                  <span>Source Code</span>
                </a>
                <button
                  type="button"
                  onClick={() => onChangeTarget({ kind: "deployments-all" })}
                  className="inline-flex min-h-[42px] items-center rounded-lg border border-[#DED6C8] px-4 py-2 text-xs font-medium text-[#57534E] hover:text-[#181614]"
                >
                  All 11 Deployments
                </button>
              </div>
            </div>
          )}

          {/* 4. All 11 Deployments View */}
          {target.kind === "deployments-all" && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-1.5">
                {["All", "Production", "Security & AI", "Tools & SaaS"].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setDepFilter(cat)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      depFilter === cat
                        ? "bg-[#181614] text-white"
                        : "border border-[#DED6C8] bg-white text-[#44403C] hover:border-[#92400E]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {filteredDeployments.map((dep) => (
                  <div
                    key={dep.id}
                    className="rounded-xl border border-[#E4DDD0] bg-white p-4 transition hover:border-[#92400E]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="font-mono text-[10px] uppercase text-[#92400E]">
                          {dep.category} · {dep.region}
                        </div>
                        <h3 className="mt-0.5 text-base font-bold text-[#181614]">{dep.name}</h3>
                        <p className="font-mono text-xs text-[#6B645B]">{dep.framework}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onChangeTarget({ kind: "deployment", deployment: dep })}
                        className="rounded-lg border border-[#DED6C8] px-3 py-1.5 text-xs font-medium text-[#181614] hover:border-[#92400E]"
                      >
                        Inspect
                      </button>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#57534E]">{dep.summary}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <a
                        href={dep.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#92400E] hover:underline"
                      >
                        {dep.domain} <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. Single Achievement / Honor */}
          {target.kind === "achievement" && (
            <div className="space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-block rounded-md bg-amber-100/80 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#78350F]">
                    {target.achievement.badge} · {target.achievement.year}
                  </span>
                  <span className="inline-block rounded-md border border-[#DED6C8] bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-[#44403C]">
                    {target.achievement.category}
                  </span>
                </div>
                <h2 className="mt-2.5 font-display text-3xl text-[#181614]">
                  {target.achievement.title}
                </h2>
                <p className="mt-1 text-sm font-medium text-[#57534E]">
                  {target.achievement.subtitle}
                </p>
              </div>

              <p className="text-sm leading-relaxed text-[#44403C]">
                {target.achievement.summary}
              </p>

              <div className="space-y-2 rounded-xl border border-[#E4DDD0] bg-white p-4">
                <div className="font-mono text-[11px] uppercase text-[#92400E]">
                  Verified Highlights
                </div>
                {target.achievement.highlights.map((line) => (
                  <div key={line} className="text-sm text-[#181614]">
                    · {line}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                {target.achievement.linkUrl && (
                  <a
                    href={target.achievement.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#181614] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#92400E]"
                  >
                    <span>{target.achievement.linkLabel || "View Reference"}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onChangeTarget({ kind: "achievements-all" })}
                  className="inline-flex min-h-[42px] items-center rounded-lg border border-[#DED6C8] bg-white px-4 py-2 text-xs font-semibold text-[#181614] transition hover:border-[#92400E]"
                >
                  All Honors & Academic Timeline
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTarget({ kind: "projects-all" })}
                  className="inline-flex min-h-[42px] items-center rounded-lg border border-[#DED6C8] px-4 py-2 text-xs font-medium text-[#57534E] transition hover:border-[#92400E] hover:text-[#181614]"
                >
                  Greatest Projects
                </button>
              </div>
            </div>
          )}

          {/* 6. All Achievements + Academic Timeline */}
          {target.kind === "achievements-all" && (
            <div className="space-y-7">
              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-display text-2xl text-[#181614]">Achievements & Honors</h2>
                  <span className="font-mono text-[11px] uppercase text-[#6B645B]">
                    {ACHIEVEMENT_ITEMS.length} Milestones
                  </span>
                </div>
                {ACHIEVEMENT_ITEMS.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-xl border border-[#E4DDD0] bg-white p-4 transition hover:border-[#92400E]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-mono text-[10px] uppercase text-[#92400E]">
                          {a.badge} · {a.year}
                        </div>
                        <h3 className="mt-0.5 text-base font-bold text-[#181614]">{a.title}</h3>
                        <p className="text-xs text-[#57534E]">{a.subtitle}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onChangeTarget({ kind: "achievement", achievement: a })}
                        className="shrink-0 rounded-lg border border-[#DED6C8] px-3 py-1.5 text-xs font-medium text-[#181614] transition hover:border-[#92400E]"
                      >
                        Inspect
                      </button>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#57534E]">{a.summary}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-3 border-t border-[#E4DDD0] pt-5">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-[#92400E]" />
                  <h2 className="font-display text-2xl text-[#181614]">Academic Milestones</h2>
                </div>
                {ACADEMIC_TIMELINE.map((m) => (
                  <div
                    key={m.institution}
                    className="rounded-xl border border-[#E4DDD0] bg-white p-4"
                  >
                    <div className="font-mono text-[10px] text-[#92400E]">
                      {m.year} · {m.location}
                    </div>
                    <h3 className="mt-1 text-base font-bold text-[#181614]">{m.institution}</h3>
                    <p className="text-xs font-medium text-[#44403C]">
                      {m.degree}
                      {m.specialization ? ` (${m.specialization})` : ""}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#57534E]">{m.description}</p>
                    {m.highlights.length > 0 && (
                      <div className="mt-2.5 space-y-1 border-t border-[#F0ECE4] pt-2.5">
                        {m.highlights.map((hl) => (
                          <div key={hl} className="text-xs text-[#44403C]">
                            · {hl}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6b. Single Flagship Project */}
          {target.kind === "project" && (
            <div className="space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-block rounded-md bg-amber-100/80 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#78350F]">
                    {target.project.badge} · {target.project.year}
                  </span>
                  <span className="inline-block rounded-md border border-[#DED6C8] bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-[#44403C]">
                    {target.project.category}
                  </span>
                </div>
                <h2 className="mt-2.5 font-display text-3xl text-[#181614]">
                  {target.project.title}
                </h2>
                <p className="mt-1 text-sm font-medium text-[#57534E]">
                  {target.project.subtitle}
                </p>
              </div>

              {target.project.image && (
                <div className="overflow-hidden rounded-xl border border-[#DED6C8] bg-white p-2">
                  <img
                    src={target.project.image}
                    alt={target.project.title}
                    className="h-auto w-full rounded-lg object-cover"
                  />
                </div>
              )}

              <p className="text-sm leading-relaxed text-[#44403C]">
                {target.project.summary}
              </p>

              <div className="space-y-2 rounded-xl border border-[#E4DDD0] bg-white p-4">
                <div className="font-mono text-[11px] uppercase text-[#92400E]">
                  Core Architecture
                </div>
                {target.project.architecture.map((line) => (
                  <div key={line} className="text-sm text-[#181614]">
                    · {line}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {target.project.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-[#DED6C8] bg-white px-2.5 py-1 font-mono text-xs text-[#44403C]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                {target.project.github && (
                  <a
                    href={target.project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#181614] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#92400E]"
                  >
                    <SiGithub className="h-3.5 w-3.5" />
                    <span>View Repository</span>
                  </a>
                )}
                {target.project.live && (
                  <a
                    href={target.project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DED6C8] bg-white px-4 py-2 text-xs font-semibold text-[#181614] transition hover:border-[#92400E]"
                  >
                    <span>Live Site</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onChangeTarget({ kind: "projects-all" })}
                  className="inline-flex min-h-[42px] items-center rounded-lg border border-[#DED6C8] px-4 py-2 text-xs font-medium text-[#44403C] transition hover:border-[#92400E] hover:text-[#181614]"
                >
                  All 6 Greatest Projects
                </button>
              </div>
            </div>
          )}

          {/* 6c. All Greatest Projects */}
          {target.kind === "projects-all" && (
            <div className="space-y-4">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl text-[#181614]">Greatest Projects</h2>
                <span className="font-mono text-[11px] uppercase text-[#6B645B]">
                  {GREATEST_PROJECTS.length} Flagship Systems
                </span>
              </div>
              <div className="space-y-3">
                {GREATEST_PROJECTS.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-[#E4DDD0] bg-white p-4 transition hover:border-[#92400E]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-mono text-[10px] uppercase text-[#92400E]">
                          {p.badge} · {p.year}
                        </div>
                        <h3 className="mt-0.5 text-base font-bold text-[#181614]">{p.title}</h3>
                        <p className="text-xs text-[#57534E]">{p.subtitle}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onChangeTarget({ kind: "project", project: p })}
                        className="shrink-0 rounded-lg border border-[#DED6C8] px-3 py-1.5 text-xs font-medium text-[#181614] transition hover:border-[#92400E]"
                      >
                        Case Study
                      </button>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#57534E]">{p.summary}</p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0ECE4] pt-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        {p.stack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="rounded border border-[#EAE4D9] bg-[#FAF8F3] px-2 py-0.5 font-mono text-[10px] text-[#44403C]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-3">
                        {p.github && (
                          <a
                            href={p.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#44403C] hover:text-[#92400E]"
                          >
                            <SiGithub className="h-3 w-3" />
                            <span>GitHub</span>
                          </a>
                        )}
                        {p.live && (
                          <a
                            href={p.live}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#92400E] hover:underline"
                          >
                            <span>Live</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. Skills & Tools Index */}
          {(target.kind === "skills-all" || target.kind === "skill") && (
            <div className="space-y-5">
              {target.kind === "skill" && (
                <div className="flex items-start justify-between gap-3 rounded-xl border border-[#92400E]/40 bg-white p-4">
                  <div>
                    <div className="font-mono text-[10px] uppercase text-[#92400E]">
                      Selected Tool · {target.skill.groupTitle}
                    </div>
                    <h3 className="mt-1 font-display text-2xl text-[#181614]">
                      {target.skill.label}
                    </h3>
                    <p className="mt-1 text-xs text-[#57534E]">{target.skill.description}</p>
                  </div>
                  <a
                    href={target.skill.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#181614] px-3 py-2 text-xs font-semibold text-white hover:bg-[#92400E]"
                  >
                    <span>Open Site</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSkillGroup("all")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      skillGroup === "all"
                        ? "bg-[#181614] text-white"
                        : "border border-[#DED6C8] bg-white text-[#44403C]"
                    }`}
                  >
                    All (40)
                  </button>
                  {SKILL_GROUPS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setSkillGroup(g.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                        skillGroup === g.id
                          ? "bg-[#181614] text-white"
                          : "border border-[#DED6C8] bg-white text-[#44403C]"
                      }`}
                    >
                      {g.title.split(",")[0]}
                    </button>
                  ))}
                </div>
                <div className="relative w-full sm:w-48">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#78716C]" />
                  <input
                    type="text"
                    value={skillQuery}
                    onChange={(e) => setSkillQuery(e.target.value)}
                    placeholder="Search tool..."
                    className="w-full rounded-lg border border-[#DED6C8] bg-white py-2 pl-8 pr-3 text-xs focus:border-[#92400E] focus:outline-none"
                  />
                </div>
              </div>

              {filteredSkills.length === 0 ? (
                <div className="rounded-xl border border-[#E4DDD0] bg-white p-8 text-center text-sm text-[#57534E]">
                  No tools matched &ldquo;{skillQuery}&rdquo;.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {filteredSkills.map((s) => (
                    <a
                      key={s.id}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-start gap-3 rounded-xl border border-[#E4DDD0] bg-white p-3.5 transition hover:border-[#92400E] hover:bg-[#FAF8F3]"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#272421] p-1.5">
                        <img src={s.icon} alt={s.label} className="h-5 w-5 object-contain" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#181614] group-hover:text-[#92400E]">
                            {s.label}
                          </span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#78716C] group-hover:text-[#92400E]" />
                        </div>
                        <p className="mt-0.5 text-xs leading-snug text-[#57534E]">
                          {s.description}
                        </p>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 8. Resume Viewer & Download */}
          {target.kind === "resume" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-3xl text-[#181614]">{PROFILE.name}</h2>
                  <p className="text-xs text-[#57534E]">{PROFILE.role}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={PROFILE.resumePdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#DED6C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#181614] transition hover:border-[#92400E]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Open PDF</span>
                  </a>
                  <a
                    href={PROFILE.resumePdf}
                    download="Vishwak_Pullepu_Resume.pdf"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#181614] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#92400E]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download PDF</span>
                  </a>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-[#DED6C8] bg-white p-2 shadow-sm">
                <img
                  src={PROFILE.resumePreview}
                  alt="Vishwak Pullepu Resume"
                  className="h-auto w-full rounded-lg border border-[#EAE4D9] object-contain"
                />
              </div>
            </div>
          )}

          {/* 9. Contact & Correspondence */}
          {target.kind === "contact" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-3xl text-[#181614]">Send a Note</h2>
                <p className="mt-1 text-sm text-[#57534E]">
                  Open to security engineering internships, autonomous agent research, and collaborative software builds.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4DDD0] bg-white p-4">
                <div>
                  <div className="font-mono text-[10px] uppercase text-[#92400E]">Direct Email</div>
                  <div className="font-mono text-sm font-medium text-[#181614]">
                    {PROFILE.email}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#DED6C8] px-3 py-1.5 text-xs font-medium text-[#181614] hover:border-[#92400E]"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <form onSubmit={submitContact} className="space-y-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-[#44403C]">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    required
                    minLength={2}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ada Lovelace"
                    className="mt-1 w-full rounded-lg border border-[#DED6C8] bg-white px-3.5 py-2.5 text-sm text-[#181614] focus:border-[#92400E] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[#44403C]">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="mt-1 w-full rounded-lg border border-[#DED6C8] bg-white px-3.5 py-2.5 text-sm text-[#181614] focus:border-[#92400E] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-msg" className="block text-xs font-medium text-[#44403C]">
                    Message
                  </label>
                  <textarea
                    id="contact-msg"
                    required
                    minLength={10}
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell me about the project, security research, or role..."
                    className="mt-1 w-full rounded-lg border border-[#DED6C8] bg-white px-3.5 py-2.5 text-sm text-[#181614] focus:border-[#92400E] focus:outline-none"
                  />
                </div>

                {formResult.type !== "idle" && (
                  <div
                    className={`rounded-lg border p-3 text-xs ${
                      formResult.type === "error"
                        ? "border-red-300 bg-red-50 text-red-900"
                        : "border-emerald-300 bg-emerald-50 text-emerald-900"
                    }`}
                  >
                    <p>{formResult.text}</p>
                    {formResult.type === "fallback" && (
                      <a
                        href={`mailto:${PROFILE.email}?subject=${encodeURIComponent(
                          `Portfolio message from ${fullName || "Visitor"}`
                        )}&body=${encodeURIComponent(message)}`}
                        className="mt-2 inline-block font-semibold underline"
                      >
                        Open Email Client
                      </a>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#181614] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#92400E] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  <span>{sending ? "Sending..." : "Send Message"}</span>
                </button>
              </form>

              <div className="flex flex-wrap gap-3 border-t border-[#E4DDD0] pt-4">
                {[
                  { label: "GitHub", href: PROFILE.social.github, icon: SiGithub },
                  { label: "LinkedIn", href: PROFILE.social.linkedin, icon: FaLinkedinIn },
                  { label: "X", href: PROFILE.social.twitter, icon: SiX },
                  { label: "Instagram", href: PROFILE.social.instagram, icon: SiInstagram },
                ].map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#DED6C8] bg-white px-3 py-2 text-xs font-medium text-[#181614] hover:border-[#92400E]"
                  >
                    <s.icon className="h-3.5 w-3.5" />
                    <span>{s.label}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* 9B. Staircase Gallery Exhibit */}
          {target.kind === "staircase-photo" && (
            <div className="space-y-5">
              <div>
                <span className="inline-block rounded-md bg-[#EAE4D9] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#78350F]">
                  {target.photo.eyebrow} · {target.photo.year}
                </span>
                <h2 className="mt-2 font-display text-3xl text-[#181614]">
                  {target.photo.title}
                </h2>
                <p className="mt-1 text-sm font-medium text-[#92400E]">
                  {target.photo.subtitle}
                </p>
              </div>

              <div className="overflow-hidden rounded-xl border border-[#DED6C8] bg-white p-2 shadow-sm">
                <img
                  src={target.photo.image}
                  alt={target.photo.title}
                  className="h-auto w-full rounded-lg object-contain"
                />
              </div>

              <p className="text-sm leading-relaxed text-[#44403C]">
                {target.photo.caption}
              </p>
            </div>
          )}

          {/* 10. About / Residence Overview */}
          {target.kind === "about" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-3xl text-[#181614]">{PROFILE.name}</h2>
                <p className="mt-1 text-sm font-medium text-[#92400E]">{PROFILE.role}</p>
              </div>

              <p className="text-sm leading-relaxed text-[#44403C]">{PROFILE.summary}</p>

              <div className="rounded-xl border border-[#E4DDD0] bg-white p-4 space-y-2">
                <div className="font-mono text-[11px] uppercase text-[#92400E]">
                  Education & Affiliations
                </div>
                <p className="text-sm font-semibold text-[#181614]">
                  {PROFILE.institution} ({PROFILE.graduation})
                </p>
                <p className="text-xs text-[#57534E]">{PROFILE.degree}</p>
                {PROFILE.affiliations.map((aff) => (
                  <div key={aff} className="text-xs text-[#44403C]">
                    · {aff}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onChangeTarget({ kind: "certifications-all" })}
                  className="rounded-xl border border-[#DED6C8] bg-white p-4 text-left hover:border-[#92400E]"
                >
                  <div className="font-display text-2xl text-[#181614]">34</div>
                  <div className="text-xs text-[#57534E]">Verified Credentials</div>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTarget({ kind: "deployments-all" })}
                  className="rounded-xl border border-[#DED6C8] bg-white p-4 text-left hover:border-[#92400E]"
                >
                  <div className="font-display text-2xl text-[#181614]">11</div>
                  <div className="text-xs text-[#57534E]">Live Edge Deployments</div>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTarget({ kind: "achievements-all" })}
                  className="rounded-xl border border-[#DED6C8] bg-white p-4 text-left hover:border-[#92400E]"
                >
                  <div className="font-display text-2xl text-[#181614]">{ACHIEVEMENT_ITEMS.length}</div>
                  <div className="text-xs text-[#57534E]">Honors & Milestones</div>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTarget({ kind: "projects-all" })}
                  className="rounded-xl border border-[#DED6C8] bg-white p-4 text-left hover:border-[#92400E]"
                >
                  <div className="font-display text-2xl text-[#181614]">{GREATEST_PROJECTS.length}</div>
                  <div className="text-xs text-[#57534E]">Greatest Projects</div>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTarget({ kind: "skills-all" })}
                  className="rounded-xl border border-[#DED6C8] bg-white p-4 text-left hover:border-[#92400E]"
                >
                  <div className="font-display text-2xl text-[#181614]">40</div>
                  <div className="text-xs text-[#57534E]">Tools & Technologies</div>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTarget({ kind: "resume" })}
                  className="rounded-xl border border-[#DED6C8] bg-white p-4 text-left hover:border-[#92400E]"
                >
                  <div className="font-display text-2xl text-[#181614]">CV</div>
                  <div className="text-xs text-[#57534E]">Resume & Direct Note</div>
                </button>
              </div>
            </div>
          )}
          {/* 11. Room Overview */}
          {target.kind === "room" && (() => {
            const room = ROOMS.find((r) => r.id === target.roomId);
            if (!room) return null;
            return (
              <div className="space-y-4">
                <div className="font-mono text-[11px] uppercase text-[#92400E]">
                  {room.level} · {room.subtitle}
                </div>
                <h2 className="font-display text-3xl text-[#181614]">{room.title}</h2>
                <p className="text-sm leading-relaxed text-[#44403C]">{room.description}</p>
              </div>
            );
          })()}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
