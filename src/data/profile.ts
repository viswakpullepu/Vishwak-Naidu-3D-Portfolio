export interface AcademicMilestone {
  year: string;
  institution: string;
  degree: string;
  specialization?: string;
  location: string;
  description: string;
  highlights: string[];
}

export const PROFILE = {
  name: "Vishwak Pullepu",
  alternateName: "Vishwak Naidu",
  role: "Autonomous Agent Systems Architect & Cybersecurity Specialist",
  shortRole: "Cybersecurity, Autonomous AI & Systems Engineer",
  location: "Hyderabad, India",
  institution: "CVR College of Engineering",
  degree: "B.Tech CSE (Cybersecurity Specialization)",
  graduation: "2025 - 2029 (Expected)",
  email: "viswakpullepu1@gmail.com",
  site: "https://www.vishwak.tech",
  githubUsername: "viswakpullepu",
  resumePdf: "/Vishwak_Pullepu_Resume.pdf",
  resumePreview: "/assets/resume-preview.png",
  summary:
    "Systems-focused software engineer and cybersecurity specialist pursuing B.Tech in Computer Science (Cybersecurity) at CVR College of Engineering. Specializing in autonomous intelligent agent architectures, enterprise deception pipelines (Canarytokens), and hardware-in-the-loop microcontroller telemetry (ESP32).",
  social: {
    github: "https://github.com/viswakpullepu",
    linkedin: "https://www.linkedin.com/in/vishwakpullepu/",
    twitter: "https://x.com/vishwakpullepu",
    instagram: "https://www.instagram.com/vishwak_pullepu/",
  },
  affiliations: [
    "CryptoKnights Cybersecurity Club (Technical Contributor)",
    "IEEE CVR Student Branch",
  ],
} as const;

export const ACADEMIC_TIMELINE: AcademicMilestone[] = [
  {
    year: "2025 - 2029 (Expected)",
    institution: "CVR College of Engineering",
    degree: "Bachelor of Technology (B.Tech)",
    specialization: "Computer Science & Engineering (Cybersecurity)",
    location: "Hyderabad, Telangana, India",
    description:
      "Researching systems security, cryptographic protocols, cloud infrastructure defense, and autonomous intelligent agent architectures. Active technical contributor in CryptoKnights Cybersecurity Club and IEEE CVR Student Branch.",
    highlights: [
      "5-Hour SIH Internal Hackathon Winner with ThreatLens",
      "Built ESP32 hardware-in-the-loop autonomous mobile agent",
      "34 verified credentials across Qualys VMDR, Cisco, Palo Alto, and AWS",
    ],
  },
  {
    year: "2023 - 2025",
    institution: "Sri Chaitanya Junior College",
    degree: "Intermediate Education (Class XI & XII)",
    specialization: "Mathematics, Physics, Chemistry (MPC)",
    location: "Hyderabad, Telangana, India",
    description:
      "Pre-engineering analytical curriculum focused on discrete mathematics, probability, classical mechanics, and algorithmic problem solving.",
    highlights: [
      "Strong quantitative foundation for reinforcement learning & cryptography",
      "Built foundational web & systems prototypes alongside coursework",
    ],
  },
  {
    year: "Completed 2023",
    institution: "Sri Chaitanya Techno School",
    degree: "Secondary School Certificate (Class X)",
    location: "Telangana / Andhra Pradesh, India",
    description:
      "Formative STEM education with early programming exploration in C++ and modern web engineering.",
    highlights: [
      "Distinction in Mathematics and Computer Applications",
      "Early systems experimentation in C++ and web technologies",
    ],
  },
];
