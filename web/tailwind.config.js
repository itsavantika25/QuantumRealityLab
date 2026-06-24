/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        lab: {
          bg: "#0F172A",
          surface: "#1E293B",
          panel: "rgba(15, 23, 42, 0.82)",
          border: "rgba(253, 224, 71, 0.10)",
          primary: "#FDE047",
          secondary: "#0D9488",
          tertiary: "#94A3B8",
          detect: "#4ADE80",
          pathA: "#38BDF8",
          pathB: "#FB7185",
          muted: "#64748B",
          text: "#F1F5F9",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        headline: ["Newsreader", "Georgia", "serif"],
        mono: ["IBM Plex Mono", "Consolas", "monospace"],
        math: ["Cambria Math", "Times New Roman", "serif"],
      },
      backdropBlur: {
        glass: "12px",
      },
    },
  },
  plugins: [],
};
