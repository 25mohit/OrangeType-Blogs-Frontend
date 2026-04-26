import type { Config } from "tailwindcss";
import colors from "tailwindcss/colors";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        mist: "#eff6ff",
        brand: "#f97316",
        orange: colors.orange,
        sand: "#fff7ed",
        sky: "#0f766e",
      },
      fontFamily: {
        display: ["Georgia", "serif"],
        body: ["Segoe UI", "sans-serif"]
      },
      boxShadow: {
        glow: "0 20px 50px rgba(249, 115, 22, 0.16)"
      }
    }
  },
  plugins: [
    require("@tailwindcss/typography"),
  ]
};

export default config;
