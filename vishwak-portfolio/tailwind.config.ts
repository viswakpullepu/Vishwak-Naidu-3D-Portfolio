import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/app/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      colors: {
        stone: {
          50: "#FAF9F6",
          100: "#F6F4EF",
          200: "#EAE4D9",
          300: "#D7CFC2",
          400: "#B8AEA0",
          600: "#6B645B",
          800: "#2C2925",
          900: "#181614",
        },
        brass: {
          500: "#B45309",
          600: "#92400E",
          700: "#78350F",
        },
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
