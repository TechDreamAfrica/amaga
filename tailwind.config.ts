import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#0B1D3A", 800: "#12294F", 900: "#0B1D3A", 700: "#1B3A66" },
        gold: { DEFAULT: "#E9B44C", dark: "#C9932B", light: "#F5D98B" },
        ghana: { red: "#CE1126", green: "#006B3F", gold: "#E9B44C" },
        ink: "#14213D",
        paper: "#FFFFFF",
        mist: "#F7F5EF"
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        serif: ["Georgia", "serif"]
      }
    }
  },
  plugins: []
};
export default config;
