/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{js,jsx,ts,tsx}",
    "./src/components/**/*.{js,jsx,ts,tsx}",
    "./src/views/**/*.{js,jsx,ts,tsx}",
    "./src/data/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "'Inter'", "system-ui", "sans-serif"],
        body: ["var(--font-sans)", "'Inter'", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "'Bricolage Grotesque'", "var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      colors: {
        surface: {
          DEFAULT: "#141210",
          card: "#1f1b17",
          border: "#342c25",
          hover: "#29231d",
          text: "#f5efe6",
          muted: "#c2b5a7",
        },
        light: {
          bg: "#ffffff",
          "bg-secondary": "#f7f3ed",
          paper: "#faf7f2",
          card: "#ffffff",
          border: "#e6dfd5",
          "border-strong": "#c9bfb0",
          hover: "#f3ede4",
          text: "#1f1b18",
          "text-secondary": "#5c4d40",
        },
        band: {
          peach: "var(--band-peach)",
          sky: "var(--band-sky)",
          lavender: "var(--band-lavender)",
          sage: "var(--band-sage)",
          paper: "var(--band-paper)",
          ink: "var(--ink-band)",
          "ink-soft": "var(--ink-band-soft)",
        },
        brand: {
          50: "#fff6ee",
          100: "#fde9d7",
          200: "#f9cea8",
          300: "#f3ab70",
          400: "#e9833a",
          500: "#d95f18",
          600: "#c2410c",
          700: "#9a3412",
          800: "#7c2d12",
        },
      },
      boxShadow: {
        soft: "0 12px 32px -12px rgba(36, 29, 23, 0.10)",
        "soft-lg": "0 20px 48px -18px rgba(36, 29, 23, 0.14)",
        cta: "0 6px 18px -6px rgba(154, 52, 18, 0.35)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};
