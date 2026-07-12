import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0a0c10",
        surface: "#11141d",
        card: "#161b26",
        border: "#232b3b",
        primary: {
          50: "#ecfdf5",
          100: "#d1fae5",
          400: "#34d399",
          500: "#10b981",
          600: "#059669",
        },
        accent: {
          500: "#6366f1",
          600: "#4f46e5",
        },
      },
      boxShadow: {
        glow: "0 0 25px -5px rgba(16, 185, 129, 0.25)",
        "glow-accent": "0 0 25px -5px rgba(99, 102, 241, 0.25)",
      },
    },
  },
  plugins: [],
};
export default config;
