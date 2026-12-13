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
    url: "https://threatlens-sage.vercel.app",
    githubUrl: "https://github.com/viswakpullepu/threatlens",
    status: "Ready",
    framework: "Next.js / Python / MITRE ATT&CK",
    category: "Security & AI",
    region: "bom1 (Mumbai)",
    domain: "threatlens-sage.vercel.app",
    image: "/assets/projects/threatlens.png",
    accent: "#B45309",
    summary:
      "Real-time inbound email threat defense, MIME header forensics, origin coordinate plotting, and sub-2-second SOC severity scoring.",
    highlights: ["SIH Internal Hackathon Winner", "SPF/DKIM/DMARC alignment", "Live threat radar"],
  },
  {
    id: "canarytoken",
    name: "Canarytoken Intrusion Trap",
    url: "https://vwww-instagram-puce.vercel.app",
    githubUrl: "https://github.com/viswakpullepu/Canarytoken",
    status: "Ready",
    framework: "TypeScript / Docker / Linux",
    category: "Security & AI",
    region: "bom1 (Mumbai)",
    domain: "vwww-instagram-puce.vercel.app",
    accent: "#0F766E",
    summary:
      "Enterprise deception orchestration deploying credential traps across databases, file trees, and SMB shares for instant breach detection.",
    highlights: ["Decoy credential orchestration", "IP & user-agent forensics", "Lateral movement alerts"],
  },
  {
    id: "fileverse",
    name: "FileVerze WASM Suite",
    url: "https://fileverze.vercel.app",
    githubUrl: "https://github.com/viswakpullepu/fileverse-vibrant-sunset",
    status: "Ready",
    framework: "WebAssembly / JavaScript",
    category: "Tools & SaaS",
    region: "bom1 (Mumbai)",
    domain: "fileverze.vercel.app",
    image: "/assets/projects/fileverse.png",
    accent: "#4D7C0F",
    summary:
      "100% in-browser WASM file toolkit for zero-telemetry conversion, compression, and inspection with zero bytes leaving the device.",
    highlights: ["Zero network packet leakage", "66 native browser tools", "Client-side WASM engine"],
  },
  {
    id: "mailjury",
    name: "MailJury AI Courtroom",
    url: "https://wise-bell.vercel.app",
    githubUrl: "https://github.com/viswakpullepu/mailjury",
    status: "Ready",
    framework: "Next.js / Multi-Agent LLM",
    category: "Security & AI",
    region: "iad1 (Washington)",
    domain: "wise-bell.vercel.app",
    accent: "#1D4ED8",
    summary:
      "Multi-agent adversarial email risk courtroom where prosecutor, defender, and judge agents deliberate threats with 3D geolocation telemetry.",
    highlights: ["Adversarial multi-agent debate", "3D origin geolocation", "Verdict schema telemetry"],
  },
  {
    id: "sudarshan-ai",
    name: "Sudarshan AI Attribution",
    url: "https://sudarshan-ai-one.vercel.app",
    githubUrl: "https://github.com/viswakpullepu/sudarshan-ai",
    status: "Ready",
    framework: "Next.js / Blockchain Forensics",
    category: "Security & AI",
    region: "bom1 (Mumbai)",
    domain: "sudarshan-ai-one.vercel.app",
    accent: "#92400E",
    summary:
      "Sovereign cryptocurrency attribution, on-chain laundering cluster graph analysis, and illicit asset freezing workflow platform.",
    highlights: ["Cross-chain trace attribution", "Entity risk scoring", "Asset freezing case dossiers"],
  },
  {
    id: "praetor-cyber",
    name: "Praetor Cyber Academy",
    url: "https://praetor-cyber.vercel.app",
    githubUrl: "https://github.com/viswakpullepu/praetor-cyber",
    status: "Ready",
    framework: "Next.js / Interactive Terminal",
    category: "Security & AI",
    region: "bom1 (Mumbai)",
    domain: "praetor-cyber.vercel.app",
    accent: "#3F3F46",
    summary:
      "Tactical cybersecurity training portal featuring interactive cipher terminal challenges, offensive security drills, and defense labs.",
    highlights: ["Interactive CLI challenges", "Red & Blue Team tracks", "Zero-latency static edge"],
  },
  {
    id: "bouu",
    name: "BOUU Audio Player",
    url: "https://bouu-gamma.vercel.app",
    githubUrl: "https://github.com/viswakpullepu/bouu",
    status: "Ready",
    framework: "React / Web Audio DSP",
    category: "Tools & SaaS",
    region: "bom1 (Mumbai)",
    domain: "bouu-gamma.vercel.app",
    accent: "#7C2D12",
    summary:
      "High-fidelity Web Audio workstation pairing custom DSP equalization, FFmpeg stream handling, and 60 FPS FFT spectrum visualization.",
    highlights: ["Custom Web Audio DSP", "60 FPS spectrum canvas", "Cross-platform builds"],
  },
  {
    id: "cryptoknights-base",
    name: "CryptoKnights CVRCE Hub",
    url: "https://cryptoknights-base.vercel.app",
    githubUrl: "https://github.com/viswakpullepu/cryptoknights-base",
    status: "Ready",
    framework: "Next.js / Community Platform",
    category: "Security & AI",
    region: "bom1 (Mumbai)",
    domain: "cryptoknights-base.vercel.app",
    accent: "#0369A1",
    summary:
      "Official web platform for the CSE (Cyber Security) student collective at CVR College of Engineering showcasing CTF tracks and workshops.",
    highlights: ["CVRCE cybersecurity hub", "CTF & workshop tracks", "Responsive dark UI"],
  },
  {
    id: "kothas-atelier",
    name: "Kotha's Atelier Web",
    url: "https://kotha-s-atelier.vercel.app",
    githubUrl: "https://github.com/viswakpullepu/kotha-s-atelier",
    status: "Ready",
    framework: "Next.js / Motion",
    category: "Production",
    region: "bom1 (Mumbai)",
    domain: "kotha-s-atelier.vercel.app",
    accent: "#854D0E",
    summary:
      "Bespoke digital flagship for architectural and luxury interior design storytelling with tactile transitions and editorial typography.",
    highlights: ["Editorial grid pacing", "Smooth scroll choreography", "Custom brand presentation"],
  },
  {
    id: "lorven",
    name: "Lorven Wealth Advisory",
    url: "https://lorven.vercel.app",
    githubUrl: "https://github.com/viswakpullepu/LORVEN",
    status: "Ready",
    framework: "React / Supabase / TypeScript",
    category: "Production",
    region: "bom1 (Mumbai)",
    domain: "lorven.vercel.app",
    accent: "#991B1B",
    summary:
      "Private wealth advisory web platform with structured client onboarding, portfolio strategy modules, and authenticated workspace views.",
    highlights: ["Supabase auth integration", "Client advisory portal", "Production edge delivery"],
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
