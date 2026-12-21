import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        creme: { DEFAULT: "#FDF6EC", 200: "#F6EADB", 300: "#E9D9C8" },
        vinho: { DEFAULT: "#6B1F2E", escuro: "#4A1420" },
        terracota: "#A65A3E",
        verde: { DEFAULT: "#2E3D30", claro: "#E3E6DA" },
        rose: "#E9B8BC",
        tinta: { DEFAULT: "#2B1A1C", suave: "#5A4346", muted: "#8A7375" },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', "Georgia", "serif"],
        sans: ['"Manrope Variable"', "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      borderRadius: {
        card: "16px",
      },
      maxWidth: {
        site: "1200px",
      },
      keyframes: {
        "sobe": { from: { transform: "translateY(0)" }, to: { transform: "translateY(-50%)" } },
        "desce": { from: { transform: "translateY(-50%)" }, to: { transform: "translateY(0)" } },
      },
      animation: {
        sobe: "sobe 40s linear infinite",
        desce: "desce 40s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
