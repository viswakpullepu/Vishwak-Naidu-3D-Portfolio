import type { Metadata } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ACADEMIC_TIMELINE, PROFILE } from "@/data/profile";
import { GREATEST_PROJECTS } from "@/data/projects";
import { DEPLOYMENTS } from "@/data/deployments";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const SITE_URL = "https://vishwaknaidu.vercel.app";
const PRIMARY_PERSON_ID = `${PROFILE.site}/#person`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${PROFILE.name} (${PROFILE.alternateName}) | 3D Architectural Residence & Portfolio`,
  description:
    "Interactive 3D architectural residence portfolio of Vishwak Pullepu (Viswak Pullepu / Vishwak Naidu), B.Tech CSE (Cybersecurity) student at CVR College of Engineering, Hyderabad. Showcasing ThreatLens, MailJury, ShinForTheWin, Canarytoken, and autonomous AI systems.",
  keywords: [
    "viswak",
    "viswak pullepu",
    "pullepu viswak",
    "vishwak",
    "vishwak naidu",
    "pullepu vishwak",
    "vishwak pullepu",
    "pullepu vishwak naidu",
    "Vishwak Naidu Pullepu",
    "viswakpullepu",
    "CVR College of Engineering",
    "Cybersecurity",
    "Autonomous AI Agents",
    "Three.js Portfolio",
    "Hyderabad",
  ],
  authors: [{ name: PROFILE.name, url: PROFILE.site }],
  creator: PROFILE.name,
  publisher: PROFILE.name,
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: {
    google: "WabVCi-sAdi9wF72pNg7aBLPgO6DxzBkvD0X7gJLXXc",
  },
  openGraph: {
    type: "profile",
    locale: "en_IN",
    url: `${SITE_URL}/`,
    siteName: `${PROFILE.name} — 3D Residence`,
    title: `${PROFILE.name} (${PROFILE.alternateName}) | 3D Architectural Portfolio`,
    description: PROFILE.summary,
    images: [
      {
        url: "/assets/resume-preview.png",
        alt: "Vishwak Pullepu 3D Architectural Residence & Portfolio preview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${PROFILE.name} (${PROFILE.alternateName}) | 3D Architectural Portfolio`,
    description: PROFILE.summary,
    images: ["/assets/resume-preview.png"],
  },
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": PRIMARY_PERSON_ID,
      name: PROFILE.name,
      givenName: "Vishwak",
      familyName: "Pullepu",
      alternateName: [
        "Viswak",
        "Viswak Pullepu",
        "Pullepu Viswak",
        "Vishwak",
        PROFILE.alternateName,
        "Pullepu Vishwak",
        "Pullepu Vishwak Naidu",
        "Vishwak Naidu Pullepu",
        PROFILE.githubUsername,
      ],
      url: `${PROFILE.site}/`,
      mainEntityOfPage: `${SITE_URL}/`,
      image: `${PROFILE.site}/assets/profile.jpg`,
      email: `mailto:${PROFILE.email}`,
      jobTitle: PROFILE.role,
      description: PROFILE.summary,
      homeLocation: {
        "@type": "Place",
        name: "Hyderabad, Telangana, India",
      },
      alumniOf: [
        {
          "@type": "CollegeOrUniversity",
          name: PROFILE.institution,
        },
        {
          "@type": "EducationalOrganization",
          name: "Sri Chaitanya Junior College",
        },
      ],
      knowsAbout: [
        "Cybersecurity",
        "Autonomous AI Agents",
        "Email Forensics",
        "Deception Engineering",
        "Reinforcement Learning",
        "Three.js",
        "React Three Fiber",
        "Next.js",
        "Python",
        "TypeScript",
      ],
      sameAs: [
        PROFILE.social.github,
        PROFILE.social.linkedin,
        PROFILE.social.instagram,
        `${PROFILE.site}/`,
        "https://viswak-portfolio.vercel.app/",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: `${PROFILE.name} — 3D Architectural Residence`,
      alternateName: ["Vishwak Naidu 3D Portfolio", "Viswak Pullepu Portfolio"],
      inLanguage: "en",
      publisher: { "@id": PRIMARY_PERSON_ID },
      about: { "@id": PRIMARY_PERSON_ID },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profilepage`,
      url: `${SITE_URL}/`,
      name: `${PROFILE.name} (${PROFILE.alternateName}) | 3D Architectural Residence`,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: { "@id": PRIMARY_PERSON_ID },
      dateModified: "2026-12-15",
    },
    {
      "@type": "ItemList",
      "@id": `${SITE_URL}/#projects`,
      name: "Flagship Engineering Projects by Vishwak Pullepu",
      itemListElement: GREATEST_PROJECTS.map((project, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: project.title,
        description: project.summary,
        url: project.live ?? project.github ?? `${SITE_URL}/`,
      })),
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={[sans.variable, display.variable, mono.variable, "font-sans"].join(" ")}
      style={{ colorScheme: "light" }}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="bg-[#F6F4EF] text-[#181614] antialiased selection:bg-amber-900/15 selection:text-amber-950">
        {children}
        <noscript>
          <article className="mx-auto max-w-3xl space-y-6 px-6 py-12 text-[#181614]">
            <header>
              <h1>
                {PROFILE.name} ({PROFILE.alternateName} / Viswak Pullepu)
              </h1>
              <p>{PROFILE.role}</p>
              <p>{PROFILE.summary}</p>
              <p>
                Official Hub: <a href={PROFILE.site}>{PROFILE.site}</a> | GitHub:{" "}
                <a href={PROFILE.social.github}>@{PROFILE.githubUsername}</a> | LinkedIn:{" "}
                <a href={PROFILE.social.linkedin}>linkedin.com/in/vishwakpullepu</a> | Email:{" "}
                <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
              </p>
            </header>
            <section>
              <h2>Education</h2>
              <ul>
                {ACADEMIC_TIMELINE.map((item) => (
                  <li key={item.institution}>
                    <strong>{item.institution}</strong> ({item.year}) — {item.degree}
                    {item.specialization ? `, ${item.specialization}` : ""}
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h2>Flagship Projects</h2>
              <ul>
                {GREATEST_PROJECTS.map((project) => (
                  <li key={project.id}>
                    <strong>{project.title}</strong> — {project.subtitle}. {project.summary}{" "}
                    {project.live ? <a href={project.live}>Live Demo</a> : null}{" "}
                    {project.github ? <a href={project.github}>GitHub</a> : null}
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h2>Live Deployments</h2>
              <ul>
                {DEPLOYMENTS.map((deployment) => (
                  <li key={deployment.id}>
                    <a href={deployment.url}>{deployment.name}</a> — {deployment.summary}
                  </li>
                ))}
              </ul>
            </section>
          </article>
        </noscript>
      </body>
    </html>
  );
}
