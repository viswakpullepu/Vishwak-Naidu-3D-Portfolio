export interface StaircasePhoto {
  id: string;
  side: "left" | "right";
  stepIndex: number;
  eyebrow: string;
  title: string;
  subtitle: string;
  year: string;
  caption: string;
  image: string;
}

export const STAIRCASE_PHOTOS: StaircasePhoto[] = [
  // Left Staircase Gallery Wall (East-facing, x = -2.11)
  {
    id: "courtyard-light",
    side: "left",
    stepIndex: 2,
    eyebrow: "STAIRCASE GALLERY // L01",
    title: "Hyderabad Courtyard & Pergola Study",
    subtitle: "Architectural Space & Morning Daylight",
    year: "2026",
    caption:
      "Golden-hour travertine courtyard colonnades and timber louvers inspiring the spatial pacing and daylight rhythm of this two-story residence.",
    image: "/assets/staircase/courtyard-light.jpg",
  },
  {
    id: "threatlens-win",
    side: "left",
    stepIndex: 6,
    eyebrow: "STAIRCASE GALLERY // L02",
    title: "ThreatLens // SIH Internal Winner",
    subtitle: "Smart India Hackathon 5-Hour Sprint",
    year: "2026",
    caption:
      "Live MIME email telemetry radar and sub-2-second automated SPF/DKIM/DMARC alignment capture built at CVR College of Engineering.",
    image: "/assets/projects/threatlens.png",
  },
  {
    id: "esp32-bench",
    side: "left",
    stepIndex: 10,
    eyebrow: "STAIRCASE GALLERY // L03",
    title: "ESP32 Hardware-in-the-Loop Workbench",
    subtitle: "Physical USB HID & AirPlay Vision",
    year: "2026",
    caption:
      "Microcontroller instrumentation pairing a matte custom ESP32 PCB, logic probes, and physical actuator feedback on stock iOS hardware.",
    image: "/assets/staircase/esp32-workbench.jpg",
  },
  {
    id: "qualys-csam",
    side: "left",
    stepIndex: 14,
    eyebrow: "STAIRCASE GALLERY // L04",
    title: "Qualys CyberSecurity Asset Management",
    subtitle: "Certified Cloud Platform Specialist",
    year: "2026",
    caption:
      "Enterprise asset discovery, telemetry surface mapping, and continuous risk posture credential verified under Qualys Specialist examination.",
    image: "/assets/certificates/cert_p2_X50.jpg",
  },

  // Right Staircase Gallery Wall (West-facing, x = +2.11)
  {
    id: "telemetry-rack",
    side: "right",
    stepIndex: 2,
    eyebrow: "STAIRCASE GALLERY // R01",
    title: "Autonomous Telemetry & Cryptographic Prism",
    subtitle: "Systems Architecture Studio Still",
    year: "2026",
    caption:
      "Anodized instrumentation hardware and precision brass geometric prism studied under warm gallery directional lighting.",
    image: "/assets/staircase/telemetry-rack.jpg",
  },
  {
    id: "fileverze-wasm",
    side: "right",
    stepIndex: 6,
    eyebrow: "STAIRCASE GALLERY // R02",
    title: "FileVerze // Client-Side WASM Engine",
    subtitle: "66 Browser-Native Zero-Packet Utilities",
    year: "2026",
    caption:
      "Zero-telemetry file inspection and media processing executed locally in WebAssembly with zero outbound server packets.",
    image: "/assets/projects/fileverse.png",
  },
  {
    id: "paloalto-sec",
    side: "right",
    stepIndex: 10,
    eyebrow: "STAIRCASE GALLERY // R03",
    title: "Palo Alto Networks Foundation",
    subtitle: "Network & Cloud Defense Certification",
    year: "2025",
    caption:
      "Foundational perimeter inspection, zero-trust segmentation, and SOC detection engineering credential from Palo Alto Networks Academy.",
    image: "/assets/certificates/paloalto_cybersec.png",
  },
  {
    id: "aws-essentials",
    side: "right",
    stepIndex: 14,
    eyebrow: "STAIRCASE GALLERY // R04",
    title: "AWS Technical Essentials",
    subtitle: "Cloud Compute & Identity Foundations",
    year: "2024",
    caption:
      "Foundational IAM boundary hardening, VPC routing architecture, and managed compute credential under AWS Training and Certification.",
    image: "/assets/certificates/cert_p24_X433.jpg",
  },
];
