import type { Metadata } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { PROFILE } from "@/data/profile";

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

export const metadata: Metadata = {
  metadataBase: new URL(PROFILE.site),
  title: `${PROFILE.name} | Architectural 3D Residence & Portfolio`,
  description: PROFILE.summary,
  authors: [{ name: PROFILE.name }],
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
  },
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
      <body className="bg-[#F6F4EF] text-[#181614] antialiased selection:bg-amber-900/15 selection:text-amber-950">
        {children}
      </body>
    </html>
  );
}
