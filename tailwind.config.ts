import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        shell: "var(--color-shell)",
        menu: "var(--color-menu)",
        panel: "var(--color-panel)",
        surface: "var(--color-surface)",
        surfaceHover: "var(--color-surface-hover)",
        border: {
          DEFAULT: "var(--color-border)",
          soft: "var(--color-border-soft)",
        },
        surround: "var(--color-surround)",
        paper: "var(--color-paper)",
        ink: "var(--color-ink)",
        inkSoft: "var(--color-ink-soft)",
        inkStrong: "var(--color-ink-strong)",
        chrome: {
          text: "var(--color-chrome-text)",
          muted: "var(--color-chrome-muted)",
          dim: "var(--color-chrome-dim)",
        },
        accent: {
          DEFAULT: "#ff6b45",
          strong: "#df4f2e",
          soft: "#ffb5a2",
          bg: "rgba(255,107,69,0.10)",
          line: "rgba(255,107,69,0.45)",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "Arial", "sans-serif"],
        display: ["var(--font-geist-sans)", "Arial", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      fontSize: {
        micro: ["10.5px", { lineHeight: "14px", letterSpacing: "0.01em" }],
        ui: ["11px", { lineHeight: "16px" }],
      },
      boxShadow: {
        float: "0 2px 14px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.05)",
        pop: "0 8px 28px rgba(0,0,0,0.16), 0 0 0 1px rgba(0,0,0,0.06)",
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.16,1,0.3,1) both",
        "pop-in": "pop-in 0.16s cubic-bezier(0.16,1,0.3,1) both",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "pop-in": {
          from: { opacity: "0", transform: "translateY(4px) scale(0.98)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
