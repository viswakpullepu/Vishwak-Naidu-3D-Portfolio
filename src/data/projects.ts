export interface FlagshipProject {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  category: string;
  year: string;
  summary: string;
  architecture: string[];
  stack: string[];
  github?: string;
  live?: string;
  image?: string;
  sculptureType:
    | "sih-trophy"
    | "rl-neural"
    | "esp32-rig"
    | "canary-shield"
    | "mailjury-scales"
    | "bouu-acoustic";
}

export const GREATEST_PROJECTS: FlagshipProject[] = [
  {
    id: "threatlens",
    badge: "SIH INTERNAL HACKATHON WINNER",
    title: "ThreatLens",
    subtitle: "Real-Time Email Telemetry & Automated SOC Triage",
    category: "Threat Intelligence",
    year: "2026",
    summary:
      "Built in a 5-hour Smart India Hackathon sprint at CVR College of Engineering. Ingests raw MIME email headers, validates SPF/DKIM/DMARC alignment, extracts IOCs, and maps attack vectors to MITRE ATT&CK in under 2 seconds.",
    architecture: [
      "MIME header forensics & automated domain spoof scoring",
      "Origin IP geolocation radar and severity index scoring",
      "Automated MITRE ATT&CK kill-chain mapping for SOC analysts",
    ],
    stack: ["Next.js", "React", "Python", "Docker", "Tailwind CSS"],
    github: "https://github.com/viswakpullepu/threatlens",
    live: "https://threatlens-sage.vercel.app",
    image: "/assets/projects/threatlens.png",
    sculptureType: "sih-trophy",
  },
  {
    id: "esp32-iphone-agent",
    badge: "HARDWARE-IN-THE-LOOP ROBOTICS",
    title: "ESP32 iPhone Agent",
    subtitle: "Physical USB HID Hands & AirPlay Vision for Autonomous Mobile Control",
    category: "Autonomous Hardware",
    year: "2026",
    summary:
      "Bridges OpenAI-compatible vision models with physical microcontroller hardware using a $7 ESP32. Delivers AirPlay visual feedback and USB HID / actuator interaction on real iOS devices with zero jailbreak or developer account.",
    architecture: [
      "C++ / FreeRTOS firmware driving low-latency BLE & USB HID streams",
      "Bidirectional state estimation and fail-safe command queuing",
      "Works natively on stock iPhone hardware with zero OS hooks",
    ],
    stack: ["C++", "FreeRTOS", "ESP32", "Python", "Vision LLM"],
    github: "https://github.com/viswakpullepu/esp32-iphone-agent",
    sculptureType: "esp32-rig",
  },
  {
    id: "shinforthewin",
    badge: "RANK #1 // 42.5% TOURNAMENT WIN RATE",
    title: "ShinForTheWin",
    subtitle: "Apex Deep Q-Network Agent (CSES NITW Technozion '26)",
    category: "Reinforcement Learning",
    year: "2026",
    summary:
      "Ranked #1 (+0.3500 avg points, 42.50% win rate across 120 2-to-4 player tournament permutations; 87.0% 1v1 win rate vs random_bot) at NIT Warangal CSES Arcade RL Hackathon using an MLP (18 -> 48 -> 24 -> 7) DQN with exact Bayesian shell-counting.",
    architecture: [
      "Exact Bayesian shell-counter tracking live vs blank chamber probabilities",
      "MLP (18 -> 48 -> 24 -> 7) Deep Q-Network with hierarchical action-masking",
      "Zero-dependency pure Python stdlib runtime meeting <1ms decision latency",
    ],
    stack: ["Python", "DQN", "Bayesian Inference", "Monte Carlo", "Game AI"],
    github: "https://github.com/viswakpullepu/ShinForTheWin",
    sculptureType: "rl-neural",
  },
  {
    id: "canarytoken",
    badge: "ENTERPRISE DECEPTION",
    title: "Canarytoken Pipeline",
    subtitle: "Distributed Honeypot & Lateral Movement Intrusion Detection",
    category: "Defensive Security",
    year: "2026",
    summary:
      "Deception engineering pipeline planting instrumented decoy credentials across file trees, database records, and SMB shares to catch reconnaissance and trigger immediate forensic telemetry before exfiltration.",
    architecture: [
      "Automated honeytoken generation and cross-environment placement",
      "Instant trigger capture of IP reputation, headers, and access traces",
      "Zero-false-positive breach signal for early lateral movement defense",
    ],
    stack: ["TypeScript", "Python", "Docker", "Linux", "Next.js"],
    github: "https://github.com/viswakpullepu/Canarytoken",
    live: "https://vwww-instagram-puce.vercel.app",
    sculptureType: "canary-shield",
  },
  {
    id: "mailjury",
    badge: "MULTI-AGENT SECURITY",
    title: "MailJury",
    subtitle: "Adversarial Multi-Agent Email Risk Courtroom & Autonomous Daemon",
    category: "Agentic AI Security",
    year: "2026",
    summary:
      "Multi-agent adversarial deliberation system where prosecutor, defender, and judge agents debate inbound email payloads, attachments, and behavioral headers to eliminate single-model phishing blind spots.",
    architecture: [
      "Structured multi-agent debate protocol with evidence citations",
      "Autonomous daemon triage pipeline for continuous inbox defense",
      "Typed verdict schema blocking social engineering & BEC payloads",
    ],
    stack: ["TypeScript", "Node.js", "Autonomous Agents", "MCP"],
    github: "https://github.com/viswakpullepu/mailjury",
    live: "https://wise-bell.vercel.app",
    sculptureType: "mailjury-scales",
  },
  {
    id: "bouu-app",
    badge: "AUDIO DSP ENGINE",
    title: "BOUU Music Player",
    subtitle: "Ultra-Low Latency Audio Workstation & Cross-Platform Player",
    category: "Audio Systems",
    year: "2025",
    summary:
      "Dedicated lightweight audio engine pairing custom biquad Web Audio DSP filters and FFmpeg decoding with real-time 60 FPS FFT waveform visualization and native Android/Windows builds.",
    architecture: [
      "Zero-stutter Web Audio API buffer scheduling and equalizer DSP",
      "FFmpeg automated metadata parsing and lossless stream handling",
      "Hardware-accelerated 60 FPS acoustic spectrum canvas",
    ],
    stack: ["TypeScript", "React", "Node.js", "FFmpeg", "Web Audio"],
    github: "https://github.com/viswakpullepu/bouu",
    live: "https://bouu-gamma.vercel.app",
    sculptureType: "bouu-acoustic",
  },
];
