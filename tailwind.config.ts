import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-jakarta)", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
      },
      colors: {
        "soft-pink": "#FF8FB1",
        rose: "#FF4F87",
        lavender: "#B69CFF",
        purple: "#8B5CF6",
        peach: "#FFC6A8",
        "dark-text": "#30233B",
      },
    },
  },
  plugins: [],
};

export default config;
