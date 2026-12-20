import type { Config } from "tailwindcss";

/**
 * Rose palette tokens.
 * The app currently uses Tailwind CSS v4; the same tokens are registered
 * through @theme in app/globals.css. This config is retained for tooling
 * and compatibility with Tailwind-aware editors.
 */
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        rose: {
          pale: "#F7E7E8",
          antique: "#D89A9E",
          gold: "#C5A059",
          pearl: "#FDF8F8",
        },
      },
      fontFamily: {
        heading: ["var(--font-amiri)", "Amiri", "serif"],
        body: ["var(--font-tajawal)", "Tajawal", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
