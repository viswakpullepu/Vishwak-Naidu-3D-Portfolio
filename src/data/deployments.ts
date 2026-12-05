export type DeploymentCategory = "Production" | "Security & AI" | "Tools & SaaS";

export interface Deployment {
  id: string;
  name: string;
  url: string;
  githubUrl: string;
  status: "Ready";
  framework: string;
  category: DeploymentCategory;
  region: string;
  domain: string;
  image?: string;
  accent: string;
  summary: string;
  highlights: string[];
}

export const DEPLOYMENTS: Deployment[] = [
  {
    id: "threatlens",
    name: "ThreatLens AI Radar",
    url: "https://github.com/viswakpullepu/ThreatLens",
    githubUrl: "https://github.com/viswakpullepu/ThreatLens",
    status: "Ready",
    framework: "Next.js / Python / MITRE ATT&CK",
    category: "Security & AI",
    region: "bom1 (Mumbai)",
    domain: "threatlens-sih.vercel.app",
    image: "/assets/projects/threatlens.png",
    accent: "#B45309",
    summary:
      "Real-time inbound email threat defense, MIME header forensics, origin coordinate plotting, and sub-2-second SOC severity scoring.",
    highlights: ["SIH Internal Hackathon Winner", "SPF/DKIM/DMARC alignment", "Live threat radar"],
  },
  {
    id: "canarytoken",
    name: "Canarytoken Intrusion Trap",
    url: "https://canarytoken.vercel.app",
    githubUrl: "https://github.com/viswakpullepu/Canarytoken",
    status: "Ready",
    framework: "TypeScript / Docker / Linux",
    category: "Security & AI",
    region: "bom1 (Mumbai)",
    domain: "canarytoken.vercel.app",
    accent: "#0F766E",
    summary:
      "Enterprise deception orchestration deploying credential traps across databases, file trees, and SMB shares for instant breach detection.",
    highlights: ["Decoy credential orchestration", "IP & user-agent forensics", "Lateral movement alerts"],
  },
  {
    id: "fileverse",
    name: "FileVerze WASM Suite",
    url: "https://github.com/viswakpullepu/fileverse-vibrant-sunset",
    githubUrl: "https://github.com/viswakpullepu/fileverse-vibrant-sunset",
    status: "Ready",
    framework: "WebAssembly / JavaScript",
    category: "Tools & SaaS",
    region: "bom1 (Mumbai)",
    domain: "fileverse.vercel.app",
    image: "/assets/projects/fileverse.png",
    accent: "#4D7C0F",
    summary:
      "100% in-browser WASM file toolkit for zero-telemetry conversion, compression, and inspection with zero bytes leaving the device.",
    highlights: ["Zero network packet leakage", "66 native browser tools", "Client-side WASM engine"],
  },
  {
    id: "ppt-reviewer-agent",
    name: "PPT Reviewer AI Agent",
    url: "https://ppt-reviewer-agent.vercel.app",
    githubUrl: "https://github.com/viswakpullepu/ppt-reviewer-agent",
    status: "Ready",
    framework: "FastAPI / Next.js / Python",
    category: "Security & AI",
    region: "iad1 (Washington)",
    domain: "ppt-reviewer-agent.vercel.app",
    accent: "#1D4ED8",
    summary:
      "Automated slide-deck analyzer built with Python and FastAPI that evaluates clarity, structure, and visual hierarchy.",
    highlights: ["FastAPI async pipeline", "Deck structure heuristics", "Actionable slide feedback"],
  },
  {
    id: "resume-builder-app",
    name: "Resume Builder AI App",
    url: "https://resume-builder-app.vercel.app",
    githubUrl: "https://github.com/viswakpullepu/resume-builder-app",
    status: "Ready",
    framework: "Next.js / Node.js",
    category: "Tools & SaaS",
    region: "bom1 (Mumbai)",
    domain: "resume-builder-app.vercel.app",
    accent: "#92400E",
    summary:
      "Full-stack resume studio with structured template rendering, ATS phrasing guidance, and instant PDF export.",
    highlights: ["Real-time ATS feedback", "Multi-template builder", "Clean PDF export"],
  },
  {
    id: "professional-resume",
    name: "Professional Code Resume",
    url: "https://professional-resume.vercel.app",
    githubUrl: "https://github.com/viswakpullepu/professional-resume",
    status: "Ready",
    framework: "React / HTML5",
    category: "Production",
    region: "bom1 (Mumbai)",
    domain: "professional-resume.vercel.app",
    accent: "#3F3F46",
    summary:
      "Code-authored digital curriculum vitae formatted for crisp technical scanning and rapid recruiter review.",
    highlights: ["Zero-clutter typography", "Print-ready layout", "Fast static delivery"],
  },
  {
    id: "anon-chat",
    name: "Anon Chat Realtime",
    url: "https://anon-chat.vercel.app",
    githubUrl: "https://github.com/viswakpullepu/anon-chat",
    status: "Ready",
    framework: "Node.js / WebSockets",
    category: "Security & AI",
    region: "iad1 (Washington)",
    domain: "anon-chat.vercel.app",
    accent: "#0369A1",
    summary:
      "Ephemeral real-time messaging room engineered for low-latency encrypted channels with minimal metadata retention.",
    highlights: ["WebSocket room channels", "Ephemeral message lifecycle", "Zero-telemetry focus"],
  },
  {
    id: "vn-music-assistant",
    name: "VN Music Assistant",
    url: "https://vn-music-assistant.vercel.app",
    githubUrl: "https://github.com/viswakpullepu/vn-music-assistant",
    status: "Ready",
    framework: "Web Audio / React",
    category: "Tools & SaaS",
    region: "bom1 (Mumbai)",
    domain: "vn-music-assistant.vercel.app",
    accent: "#7C2D12",
    summary:
      "Browser audio utility combining real-time DSP filtering and smooth 60 FPS frequency spectrum visualization.",
    highlights: ["Custom Web Audio DSP", "60 FPS spectrum canvas", "Playlist queue engine"],
  },
  {
    id: "kothas-atelier",
    name: "Kotha's Atelier Web",
    url: "https://kothas-atelier.vercel.app",
    githubUrl: "https://github.com/viswakpullepu/kotha-s-atelier",
    status: "Ready",
    framework: "Next.js / Motion",
    category: "Production",
    region: "bom1 (Mumbai)",
    domain: "kothas-atelier.vercel.app",
    accent: "#854D0E",
    summary:
      "Bespoke digital flagship for luxury fashion storytelling with tactile transitions and editorial typography.",
    highlights: ["Editorial grid pacing", "Smooth scroll choreography", "Custom brand presentation"],
  },
  {
    id: "password-strength-checker",
    name: "Password Entropy Checker",
    url: "https://password-strength-checker.vercel.app",
    githubUrl: "https://github.com/viswakpullepu/password-strength-checker",
    status: "Ready",
    framework: "Python / Security Utility",
    category: "Security & AI",
    region: "bom1 (Mumbai)",
    domain: "password-strength-checker.vercel.app",
    accent: "#991B1B",
    summary:
      "Cryptographic auditor evaluating password entropy bits, dictionary collisions, and brute-force crack resistance.",
    highlights: ["Entropy bit estimation", "Dictionary collision checks", "Real-time strength audit"],
  },
  {
    id: "vishwak-tech",
    name: "Vishwak.tech Domain Hub",
    url: "https://www.vishwak.tech",
    githubUrl: "https://github.com/viswakpullepu/Vishwak-Naidu",
    status: "Ready",
    framework: "Next.js / Three.js",
    category: "Production",
    region: "bom1 (Mumbai) Edge",
    domain: "vishwak.tech",
    accent: "#18181B",
    summary:
      "Primary personal domain serving interactive engineering showcases, credentials, and live system telemetry.",
    highlights: ["Custom domain edge routing", "Security headers hardened", "Interactive web flagship"],
  },
];
