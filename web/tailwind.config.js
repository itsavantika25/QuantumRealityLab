/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        lab: {
          bg: "#050505",
          surface: "#0a0a0f",
          panel: "rgba(10, 12, 20, 0.65)",
          border: "rgba(255, 255, 255, 0.08)",
          primary: "#00F2FF",
          secondary: "#2D5BFF",
          tertiary: "#8A2BE2",
          detect: "#39FF14",
          pathA: "#2D5BFF",
          pathB: "#FF3131",
          muted: "#8b949e",
          text: "#e6edf3",
        },
      },
      fontFamily: {
        sans: ["Geist", "Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Consolas", "monospace"],
        math: ["Cambria Math", "Times New Roman", "serif"],
      },
      backdropBlur: {
        glass: "12px",
      },
    },
  },
  plugins: [],
};
