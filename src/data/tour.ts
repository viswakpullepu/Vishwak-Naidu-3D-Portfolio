export type RoomId =
  | "entrance"
  | "foyer"
  | "certifications"
  | "deployments"
  | "achievements"
  | "projects"
  | "skills"
  | "study";

export interface RoomDefinition {
  id: RoomId;
  index: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  startT: number;
  endT: number;
  focusT: number;
  floorBounds: { xMin: number; xMax: number; zMin: number; zMax: number };
  actionLabel: string;
}

export interface TourWaypoint {
  t: number;
  position: [number, number, number];
  lookAt: [number, number, number];
}

export const ROOMS: RoomDefinition[] = [
  {
    id: "entrance",
    index: "00",
    title: "House Entrance",
    shortTitle: "Entrance",
    subtitle: "Reflecting Court & Walnut Threshold",
    description:
      "Scroll forward to cross the floating travertine bridge, swing open the walnut pivot portal, and enter the residence.",
    startT: 0.0,
    endT: 0.1,
    focusT: 0.0,
    floorBounds: { xMin: -3.5, xMax: 3.5, zMin: 4.0, zMax: 11.5 },
    actionLabel: "Enter Residence",
  },
  {
    id: "foyer",
    index: "01",
    title: "Entrance Foyer",
    shortTitle: "Foyer",
    subtitle: "Reception & Architectural Brief",
    description:
      "B.Tech CSE (Cybersecurity) at CVR College of Engineering. Designing autonomous intelligent systems, defensive pipelines, and hardware agents.",
    startT: 0.1,
    endT: 0.175,
    focusT: 0.135,
    floorBounds: { xMin: -3.5, xMax: 3.5, zMin: -4.0, zMax: 4.0 },
    actionLabel: "View Biography",
  },
  {
    id: "certifications",
    index: "02",
    title: "Certifications Gallery",
    shortTitle: "Certifications",
    subtitle: "34 Verified Industry Credentials",
    description:
      "Sunlit east gallery wing housing 34 verified credentials across Qualys VMDR/CSAM, Cisco Ethical Hacker, Palo Alto, APIsec, AWS, and NVIDIA.",
    startT: 0.175,
    endT: 0.34,
    focusT: 0.25,
    floorBounds: { xMin: 3.5, xMax: 15.5, zMin: -6.5, zMax: 3.5 },
    actionLabel: "Browse All 34 Certs",
  },
  {
    id: "deployments",
    index: "03",
    title: "Deployments Observatory",
    shortTitle: "Deployments",
    subtitle: "11 Live Production Edge Applications",
    description:
      "North studio observatory displaying live cloud deployments across security radar, WASM privacy tooling, AI agents, and bespoke web builds.",
    startT: 0.34,
    endT: 0.49,
    focusT: 0.415,
    floorBounds: { xMin: 3.5, xMax: 15.5, zMin: -18.5, zMax: -6.5 },
    actionLabel: "Inspect 11 Deployments",
  },
  {
    id: "achievements",
    index: "04",
    title: "Achievements Hall",
    shortTitle: "Achievements",
    subtitle: "Honors, Hackathons & Academic Milestones",
    description:
      "Warm terracotta Venetian plaster salon celebrating the SIH Hackathon win, 98% RL tournament rate, IEEE Hyderabad Congress, and CVR honors.",
    startT: 0.49,
    endT: 0.625,
    focusT: 0.56,
    floorBounds: { xMin: -5.5, xMax: 3.5, zMin: -18.5, zMax: -6.5 },
    actionLabel: "View Honors & Timeline",
  },
  {
    id: "projects",
    index: "05",
    title: "Greatest Projects Gallery",
    shortTitle: "Greatest Projects",
    subtitle: "6 Flagship Engineered Systems",
    description:
      "Collector salon clad in espresso-obsidian plaster and fluted walnut showcasing ThreatLens, ESP32 iPhone Agent, ShinForTheWin, Canarytoken, MailJury, and BOUU.",
    startT: 0.625,
    endT: 0.77,
    focusT: 0.695,
    floorBounds: { xMin: -14.5, xMax: -5.5, zMin: -18.5, zMax: -6.5 },
    actionLabel: "Explore 6 Projects",
  },
  {
    id: "skills",
    index: "06",
    title: "Skills & Tools Gallery",
    shortTitle: "Skills & Tools",
    subtitle: "40 Individual Tools Across All Four Walls",
    description:
      "Four-wall engineering studio displaying all 40 tools individually; click any framed tool to visit its official website or browse the index.",
    startT: 0.77,
    endT: 0.885,
    focusT: 0.83,
    floorBounds: { xMin: -14.5, xMax: -3.5, zMin: -6.5, zMax: 3.5 },
    actionLabel: "View 40 Tools",
  },
  {
    id: "study",
    index: "07",
    title: "Private Study & Resume",
    shortTitle: "Resume & Contact",
    subtitle: "Executive Desk, Full Resume PDF & Direct Signals",
    description:
      "Sunlit private study overlooking the front garden. Inspect the full resume folio on the oak desk or send a direct message.",
    startT: 0.885,
    endT: 1.0,
    focusT: 0.96,
    floorBounds: { xMin: -14.5, xMax: -3.5, zMin: 3.5, zMax: 11.5 },
    actionLabel: "Open Resume & Contact",
  },
];

// Smooth camera spline through every doorway with exact phase-locked lookAt points.
export const TOUR_WAYPOINTS: TourWaypoint[] = [
  // 00 Entrance Courtyard -> Floating Bridge -> Open Pivot Portal
  { t: 0.0, position: [6.0, 2.25, 20.6], lookAt: [-0.8, 2.85, 3.6] },
  { t: 0.038, position: [0.55, 1.72, 10.4], lookAt: [0.0, 1.62, 4.0] },
  { t: 0.088, position: [0.0, 1.65, 4.65], lookAt: [0.0, 1.56, 0.0] },

  // 01 Entrance Foyer -> East Doorway
  { t: 0.135, position: [0.0, 1.65, 1.4], lookAt: [0.0, 1.62, -3.8] },
  { t: 0.16, position: [1.8, 1.65, -0.75], lookAt: [6.4, 1.58, -0.8] },

  // 02 Certifications Gallery -> North Doorway
  { t: 0.19, position: [5.2, 1.65, -0.7], lookAt: [9.0, 1.62, -1.2] },
  { t: 0.22, position: [8.8, 1.65, 1.55], lookAt: [9.0, 1.62, -1.35] },
  { t: 0.25, position: [11.8, 1.65, -1.4], lookAt: [15.36, 1.78, -1.4] },
  { t: 0.29, position: [12.0, 1.65, -4.3], lookAt: [10.4, 1.66, -5.6] },
  { t: 0.325, position: [9.7, 1.65, -5.4], lookAt: [9.7, 1.56, -11.4] },

  // 03 Deployments Observatory -> West Portal (x=3.5, z=-12.7)
  { t: 0.37, position: [9.7, 1.65, -8.8], lookAt: [13.2, 1.42, -12.6] },
  { t: 0.415, position: [9.6, 1.62, -11.6], lookAt: [12.8, 1.38, -15.6] },
  { t: 0.45, position: [8.4, 1.65, -12.9], lookAt: [5.4, 1.48, -13.2] },
  { t: 0.475, position: [5.2, 1.65, -12.7], lookAt: [-1.0, 1.54, -12.7] },

  // 04 Achievements Hall (x: [-5.5, 3.5]) -> Oak-Cased Archway (x=-5.5, z=-12.7)
  { t: 0.51, position: [1.8, 1.65, -12.7], lookAt: [-1.0, 1.54, -16.2] },
  { t: 0.56, position: [-1.0, 1.65, -12.7], lookAt: [-1.2, 1.52, -17.4] },
  { t: 0.605, position: [-3.6, 1.65, -12.7], lookAt: [-9.8, 1.48, -12.7] },

  // 05 Greatest Projects Gallery (x: [-14.5, -5.5]) -> South Doorway (x=-9.0, z=-6.5)
  { t: 0.645, position: [-7.4, 1.65, -12.7], lookAt: [-10.8, 1.46, -14.2] },
  { t: 0.695, position: [-9.8, 1.65, -12.7], lookAt: [-10.6, 1.44, -15.6] },
  { t: 0.73, position: [-9.2, 1.65, -11.0], lookAt: [-11.0, 1.42, -9.0] },
  { t: 0.755, position: [-9.0, 1.65, -8.3], lookAt: [-9.0, 1.54, -3.5] },

  // 06 Skills & Tools Workshop -> Study Pocket Door (x=-9.0, z=3.5)
  { t: 0.79, position: [-10.8, 1.66, -3.8], lookAt: [-4.0, 1.85, -1.4] },
  { t: 0.83, position: [-11.4, 1.68, -1.0], lookAt: [-3.9, 1.88, -1.3] },
  { t: 0.86, position: [-7.6, 1.66, 0.2], lookAt: [-13.8, 1.76, -0.8] },
  { t: 0.88, position: [-9.0, 1.65, 2.0], lookAt: [-9.0, 1.56, 7.6] },

  // 07 Private Study -> Executive Resume Desk
  { t: 0.91, position: [-9.0, 1.65, 4.9], lookAt: [-9.0, 1.32, 8.7] },
  { t: 0.96, position: [-9.0, 1.6, 5.45], lookAt: [-9.0, 1.24, 8.85] },
  { t: 1.0, position: [-9.0, 1.56, 5.65], lookAt: [-9.0, 1.22, 8.9] },
];

export function getRoomByProgress(t: number): RoomDefinition {
  const clamped = Math.max(0, Math.min(1, t));
  for (let i = ROOMS.length - 1; i >= 0; i--) {
    if (clamped >= ROOMS[i].startT) return ROOMS[i];
  }
  return ROOMS[0];
}
