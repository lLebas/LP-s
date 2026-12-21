import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Nada de branco: o "papel" dos cards e inputs é um creme bem claro.
        creme: { DEFAULT: "#FDF6EC", 200: "#F6EADB", 300: "#E9D9C8" },
        papel: "#FFFBF5",
        vinho: { DEFAULT: "#6B1F2E", escuro: "#4A1420" },
        terracota: "#A65A3E",
        verde: { DEFAULT: "#2E3D30", claro: "#E3E6DA" },
        rose: "#E9B8BC",
        tinta: { DEFAULT: "#2B1A1C", suave: "#5A4346", muted: "#7A6467" },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', "Georgia", "serif"],
        sans: ['"Inter Variable"', "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      borderRadius: {
        card: "16px",
      },
      maxWidth: {
        site: "1200px",
      },
      transitionTimingFunction: {
        onda: "cubic-bezier(.7,0,.2,1)",
      },
    },
  },
  plugins: [],
};

export default config;
