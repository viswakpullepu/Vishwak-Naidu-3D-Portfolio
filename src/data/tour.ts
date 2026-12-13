export type RoomId =
  | "entrance"
  | "foyer"
  | "certifications"
  | "deployments"
  | "skills"
  | "staircase"
  | "achievements"
  | "projects"
  | "study";

export type FloorLevel = "Exterior" | "Ground Floor" | "Staircase Atrium" | "Upper Level";

export interface RoomDefinition {
  id: RoomId;
  index: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  level: FloorLevel;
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
    level: "Exterior",
    description:
      "Scroll forward to cross the floating travertine bridge, swing open the walnut pivot portal, and enter the two-story residence.",
    startT: 0.0,
    endT: 0.075,
    focusT: 0.0,
    floorBounds: { xMin: -3.5, xMax: 3.5, zMin: 4.0, zMax: 15.0 },
    actionLabel: "Enter Residence",
  },
  {
    id: "foyer",
    index: "01",
    title: "Entrance Foyer",
    shortTitle: "Foyer",
    subtitle: "Ground Floor · Reception & Brief",
    level: "Ground Floor",
    description:
      "B.Tech CSE (Cybersecurity) at CVR College of Engineering. Designing autonomous intelligent systems, defensive pipelines, and hardware agents.",
    startT: 0.075,
    endT: 0.145,
    focusT: 0.11,
    floorBounds: { xMin: -3.5, xMax: 3.5, zMin: -4.0, zMax: 4.0 },
    actionLabel: "View Biography",
  },
  {
    id: "certifications",
    index: "02",
    title: "Certifications Gallery",
    shortTitle: "Certifications",
    subtitle: "Ground Floor · 34 Verified Credentials",
    level: "Ground Floor",
    description:
      "Sunlit east gallery wing housing 34 verified credentials across Qualys VMDR/CSAM, Cisco Ethical Hacker, Palo Alto, APIsec, AWS, and NVIDIA.",
    startT: 0.145,
    endT: 0.245,
    focusT: 0.195,
    floorBounds: { xMin: 3.5, xMax: 15.5, zMin: -6.5, zMax: 3.5 },
    actionLabel: "Browse All 34 Certs",
  },
  {
    id: "deployments",
    index: "03",
    title: "Deployments Observatory",
    shortTitle: "Deployments",
    subtitle: "Ground Floor · 11 Live Edge Services",
    level: "Ground Floor",
    description:
      "North-east observatory displaying live cloud deployments across security radar, WASM privacy tooling, AI agents, and bespoke web builds.",
    startT: 0.245,
    endT: 0.34,
    focusT: 0.295,
    floorBounds: { xMin: 3.5, xMax: 15.5, zMin: -18.5, zMax: -6.5 },
    actionLabel: "Inspect 11 Deployments",
  },
  {
    id: "skills",
    index: "04",
    title: "Skills & Tools Gallery",
    shortTitle: "Skills & Tools",
    subtitle: "Ground Floor · 40 Individual Tools",
    level: "Ground Floor",
    description:
      "Four-wall engineering studio on the ground west wing displaying all 40 tools individually before stepping into the conservatory and central stairs.",
    startT: 0.34,
    endT: 0.445,
    focusT: 0.395,
    floorBounds: { xMin: -14.5, xMax: -3.5, zMin: -16.0, zMax: -6.0 },
    actionLabel: "View 40 Tools",
  },
  {
    id: "staircase",
    index: "↑",
    title: "Grand Central Staircase",
    shortTitle: "Staircase Gallery",
    subtitle: "Atrium · Ascending Photo Exhibition",
    level: "Staircase Atrium",
    description:
      "Sculpted cantilevered walnut and brass treads rising beneath the cathedral skylight, flanked on both walls by eight illuminated gallery photographs.",
    startT: 0.445,
    endT: 0.59,
    focusT: 0.505,
    floorBounds: { xMin: -3.5, xMax: 3.5, zMin: -13.0, zMax: -4.0 },
    actionLabel: "Inspect Wall Exhibit",
  },
  {
    id: "achievements",
    index: "05",
    title: "Achievements Hall",
    shortTitle: "Achievements",
    subtitle: "Upper Level · Honors & Milestones",
    level: "Upper Level",
    description:
      "Upper terracotta Venetian plaster salon celebrating the SIH Hackathon win, #1 CSES NITW RL tournament finish, IEEE Hyderabad Congress, and CVR honors.",
    startT: 0.59,
    endT: 0.72,
    focusT: 0.655,
    floorBounds: { xMin: 3.5, xMax: 12.5, zMin: -18.5, zMax: -6.5 },
    actionLabel: "View Honors & Timeline",
  },
  {
    id: "projects",
    index: "06",
    title: "Greatest Projects Gallery",
    shortTitle: "Greatest Projects",
    subtitle: "Upper Level · Panoramic Flagship Salon",
    level: "Upper Level",
    description:
      "Second-story espresso-obsidian glass pavilion overlooking the courtyard, showcasing ThreatLens, ESP32 iPhone Agent, ShinForTheWin, Canarytoken, MailJury, and BOUU.",
    startT: 0.72,
    endT: 0.855,
    focusT: 0.785,
    floorBounds: { xMin: -3.8, xMax: 9.45, zMin: -4.2, zMax: 4.25 },
    actionLabel: "Explore 6 Projects",
  },
  {
    id: "study",
    index: "07",
    title: "Private Study & Resume",
    shortTitle: "Resume & Contact",
    subtitle: "Upper Level · Brise-Soleil Loft",
    level: "Upper Level",
    description:
      "Cantilevered second-floor cedar brise-soleil study overlooking the reflecting courtyard. Inspect the resume folio or send a direct signal.",
    startT: 0.855,
    endT: 1.0,
    focusT: 0.945,
    floorBounds: { xMin: -14.2, xMax: -3.8, zMin: -1.2, zMax: 10.45 },
    actionLabel: "Open Resume & Contact",
  },
];

// Smooth camera spline across Courtyard -> Ground Wings -> Central Staircase Climb -> Upper Level Wings.
export const TOUR_WAYPOINTS: TourWaypoint[] = [
  // 00 Entrance Courtyard -> Floating Bridge -> Open Pivot Portal
  { t: 0.0, position: [7.6, 2.75, 24.4], lookAt: [1.0, 3.8, 3.4] },
  { t: 0.032, position: [0.55, 1.72, 10.4], lookAt: [0.0, 1.62, 4.0] },
  { t: 0.072, position: [0.0, 1.65, 4.65], lookAt: [0.0, 1.56, 0.0] },

  // 01 Entrance Foyer -> East Doorway (x=3.5, z=-0.8)
  { t: 0.11, position: [0.2, 1.65, 0.8], lookAt: [0.4, 1.62, -3.2] },
  { t: 0.138, position: [2.65, 1.65, -0.8], lookAt: [7.4, 1.58, -0.8] },

  // 02 Certifications Gallery -> North Doorway (x=9.7, z=-6.5)
  { t: 0.165, position: [5.2, 1.65, -0.7], lookAt: [9.0, 1.62, -1.2] },
  { t: 0.195, position: [11.6, 1.65, -1.4], lookAt: [15.36, 1.78, -1.4] },
  { t: 0.232, position: [9.7, 1.65, -5.2], lookAt: [9.7, 1.56, -11.4] },

  // 03 Deployments Observatory -> West Doorway (x=3.5, z=-15.5) behind Stairs -> Kinetic North Passage
  { t: 0.265, position: [9.7, 1.65, -8.8], lookAt: [13.2, 1.42, -12.6] },
  { t: 0.295, position: [9.6, 1.62, -11.8], lookAt: [12.8, 1.38, -15.6] },
  { t: 0.322, position: [6.2, 1.65, -15.2], lookAt: [-0.2, 1.58, -16.1] },
  { t: 0.336, position: [2.2, 1.68, -15.55], lookAt: [-3.2, 1.66, -16.9] },
  { t: 0.35, position: [-3.4, 1.68, -16.65], lookAt: [-9.8, 1.65, -17.2] },

  // 04 Skills & Tools Atelier (z=-16.0..-6.0) -> Conservatory Pocket Door (z=-6.0)
  { t: 0.362, position: [-9.0, 1.65, -17.1], lookAt: [-9.0, 1.62, -13.2] },
  { t: 0.395, position: [-11.2, 1.68, -10.5], lookAt: [-3.9, 1.88, -10.8] },
  { t: 0.42, position: [-7.8, 1.66, -9.4], lookAt: [-13.6, 1.76, -10.3] },
  { t: 0.44, position: [-9.0, 1.65, -5.1], lookAt: [-5.8, 1.58, -4.9] },

  // Central Staircase Atrium: Step into Stair Foot -> Rhythmic Climb Looking Left & Right at Photos -> Upper Mezzanine
  { t: 0.456, position: [-3.0, 1.65, -5.0], lookAt: [0.0, 2.35, -8.8] },
  { t: 0.472, position: [0.0, 1.65, -5.4], lookAt: [0.0, 3.0, -10.4] },
  { t: 0.498, position: [0.24, 2.58, -7.25], lookAt: [-1.45, 3.15, -9.8] },
  { t: 0.525, position: [-0.24, 3.76, -9.2], lookAt: [1.45, 4.35, -11.4] },
  { t: 0.556, position: [0.0, 5.15, -11.35], lookAt: [0.0, 5.58, -14.8] },
  { t: 0.585, position: [0.4, 5.67, -13.6], lookAt: [5.0, 5.58, -12.8] },

  // 05 Achievements Hall (Upper Level, y=4.02, x: [3.5, 12.5], z: [-18.5, -6.5])
  { t: 0.618, position: [5.5, 5.67, -12.5], lookAt: [8.4, 5.56, -15.8] },
  { t: 0.655, position: [8.0, 5.67, -12.2], lookAt: [8.2, 5.54, -17.4] },
  { t: 0.698, position: [8.1, 5.67, -8.1], lookAt: [8.1, 5.56, -3.5] },

  // 06 Greatest Projects Gallery (Upper Front Panoramic Glass Pavilion, y=4.02)
  { t: 0.742, position: [8.0, 5.67, -4.5], lookAt: [5.4, 5.48, -1.5] },
  { t: 0.785, position: [4.4, 5.67, 0.9], lookAt: [0.2, 5.5, -2.55] },
  { t: 0.835, position: [-1.4, 5.67, 1.3], lookAt: [-6.8, 5.56, 1.8] },

  // 07 Private Study & Resume (Upper Front-Left Brise-Soleil Loft, y=4.02)
  { t: 0.885, position: [-5.6, 5.67, 2.2], lookAt: [-8.85, 5.38, 7.3] },
  { t: 0.945, position: [-8.85, 5.6, 4.75], lookAt: [-8.85, 5.32, 8.5] },
  { t: 1.0, position: [-8.85, 5.54, 5.5], lookAt: [-8.85, 5.34, 8.85] },
];

export function getRoomByProgress(t: number): RoomDefinition {
  const clamped = Math.max(0, Math.min(1, t));
  for (let i = ROOMS.length - 1; i >= 0; i--) {
    if (clamped >= ROOMS[i].startT) return ROOMS[i];
  }
  return ROOMS[0];
}
