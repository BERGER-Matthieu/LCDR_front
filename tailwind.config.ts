import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F1EFE9",
        ink: "#15140F",
        card: "#FFFFFF",
        line: "#E4E1D6",
        poster: {
          rust: "#FF4715",
          forest: "#232A1E",
          sky: "#2E6690",
          sand: "#EFE6D3",
          plum: "#4A2E3A",
          ink: "#15140F",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        sans: ["var(--font-sans)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};

export default config;
