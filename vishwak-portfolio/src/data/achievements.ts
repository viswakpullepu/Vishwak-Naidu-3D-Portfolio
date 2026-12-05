export interface AchievementItem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  year: string;
  category: string;
  summary: string;
  highlights: string[];
  linkLabel?: string;
  linkUrl?: string;
}

export const ACHIEVEMENT_ITEMS: AchievementItem[] = [
  {
    id: "sih-internal-winner",
    badge: "FIRST PLACE // HACKATHON",
    title: "SIH Internal Hackathon Winner",
    subtitle: "Smart India Hackathon Internal Round at CVR College of Engineering",
    year: "2026",
    category: "Hackathon Victory",
    summary:
      "Built ThreatLens during a 5-hour Smart India Hackathon sprint at CVR College of Engineering, delivering real-time MIME email forensics, SPF/DKIM/DMARC alignment checks, and automated MITRE ATT&CK kill-chain mapping in under 2 seconds.",
    highlights: [
      "5-hour rapid sprint victory at CVR College of Engineering",
      "Sub-2-second automated email header triage and IOC extraction",
      "Origin IP geolocation radar and SOC severity scoring",
    ],
    linkLabel: "View ThreatLens Repository",
    linkUrl: "https://github.com/viswakpullepu/ThreatLens",
  },
  {
    id: "cses-nitw-rl-tournament",
    badge: "98% WIN RATE // RL AGENT",
    title: "CSES NITW 98% RL Tournament Win Rate",
    subtitle: "Reinforcement Learning Policy Engine (ShinForTheWin)",
    year: "2025",
    category: "Competitive AI",
    summary:
      "Trained an autonomous reinforcement learning policy network for adversarial Buckshot Roulette tournament play at the CSES NITW Hackathon, combining chamber entropy tracking with dynamic risk-reward forecasting to converge at a 98% win rate.",
    highlights: [
      "Custom Gymnasium state model tracking live vs blank chamber entropy",
      "Deep Q-Network and Actor-Critic policy with prioritized replay",
      "Monte Carlo rollout verification against adversarial heuristics",
    ],
    linkLabel: "View ShinForTheWin Repository",
    linkUrl: "https://github.com/viswakpullepu/ShinForTheWin",
  },
  {
    id: "verified-certifications-milestone",
    badge: "34 VERIFIED CREDENTIALS",
    title: "34 Verified Industry Certifications Milestone",
    subtitle: "Qualys VMDR & CSAM, Cisco, Palo Alto, APIsec, AWS & NVIDIA DLI",
    year: "2024 - 2026",
    category: "Security & Cloud",
    summary:
      "Earned 34 verified industry credentials spanning Qualys CyberSecurity Asset Management and VMDR, APIsec University, Cisco Networking Academy, Palo Alto Networks, AWS Technical Essentials, Google Cloud, and NVIDIA Deep Learning Institute.",
    highlights: [
      "Qualys Certified Specialist in CSAM and VMDR",
      "Cisco NetAcad, Palo Alto Networks, and APIsec Security Fundamentals",
      "AWS Cloud & Bedrock, Google Cloud GenAI, and NVIDIA Jetson AI",
    ],
  },
  {
    id: "ieee-ssc-2025",
    badge: "CONGRESS DELEGATE // 2025",
    title: "IEEE Hyderabad Section Student Congress 2025",
    subtitle: "IEEE Section Student Congress (SSC 2025) & IEEE CVR Student Branch",
    year: "2025",
    category: "Technical Leadership",
    summary:
      "Represented the IEEE CVR Student Branch at the IEEE Hyderabad Section Student Congress (SSC 2025), participating in engineering leadership tracks, systems workshops, and regional technical collaboration.",
    highlights: [
      "Active member of IEEE CVR Student Branch",
      "Verified IEEE Hyderabad Section SSC 2025 credential",
      "Cross-campus engineering collaboration across Hyderabad chapters",
    ],
  },
  {
    id: "cryptoknights-contributor",
    badge: "CYBERSECURITY COLLECTIVE",
    title: "CryptoKnights Cybersecurity Club Technical Contributor",
    subtitle: "Offensive & Defensive Security Engineering at CVR College",
    year: "2025 - Present",
    category: "Security Community",
    summary:
      "Active technical contributor to the CryptoKnights Cybersecurity Club, researching enterprise deception pipelines, automated SOC phishing triage, packet forensics, and hands-on security tooling.",
    highlights: [
      "Deception engineering with distributed Canarytoken traps",
      "Multi-agent email security deliberation via MailJury",
      "Applied defensive tooling across Wireshark, Docker, and Linux",
    ],
    linkLabel: "Explore GitHub Security Builds",
    linkUrl: "https://github.com/viswakpullepu",
  },
  {
    id: "cvr-btech-cybersecurity",
    badge: "ACADEMIC EXCELLENCE",
    title: "CVR College B.Tech CSE Cybersecurity Track",
    subtitle: "Bachelor of Technology in Computer Science (Cybersecurity)",
    year: "2025 - 2029",
    category: "Academic Foundation",
    summary:
      "Pursuing B.Tech in Computer Science and Engineering with Cybersecurity specialization at CVR College of Engineering, Hyderabad, pairing foundational cryptography and systems security with autonomous AI and hardware engineering.",
    highlights: [
      "Specialization in Cybersecurity, cryptography, and cloud defense",
      "Bridging LLM vision models with physical ESP32 hardware rigs",
      "11 live edge deployments and 40 production tools mastered",
    ],
    linkLabel: "Visit Portfolio Domain",
    linkUrl: "https://www.vishwak.tech",
  },
];
