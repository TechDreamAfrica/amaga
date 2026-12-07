import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#0E1F3C",
          dark: "#0A1830",
          light: "#1E3A66",
        },
        gold: {
          DEFAULT: "#C99A2B",
          dark: "#8A6A12",
          light: "#F5E7C1",
          pale: "#FDF6E3",
        },
        ghana: {
          red: "#CE1126",
          gold: "#FCD116",
          green: "#006B3F",
        },
        cream: "#F8F7F4",
        ink: "#1F2937",
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
