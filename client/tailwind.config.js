/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#7209b7",
          50: "#fbf4ff",
          100: "#f5e8ff",
          200: "#ecd4ff",
          300: "#d9a9ff",
          400: "#b46cf0",
          500: "#8a12c9",
          600: "#7209b7",
          700: "#5b0794",
          800: "#3a0ca3",
          900: "#2a087a",
        },
        berry: "#f72585",
        ink: "#111315",
        muted: "#6b7280",
        line: "#e7e8e7",
        canvas: "#fcfbfe",
      },
      fontFamily: {
        sans: ['"Inter Variable"', "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        script: ['"Segoe Script"', '"Bradley Hand"', "cursive"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16, 24, 40, 0.025)",
        soft: "0 14px 40px rgba(17, 24, 39, 0.06)",
        button: "0 3px 9px rgba(114, 9, 183, 0.18)",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translate3d(0, 0, 0)" },
          "100%": { transform: "translate3d(-50%, 0, 0)" },
        },
        marqueeReverse: {
          "0%": { transform: "translate3d(-50%, 0, 0)" },
          "100%": { transform: "translate3d(0, 0, 0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
      animation: {
        marquee: "marquee 72s linear infinite",
        "marquee-reverse": "marqueeReverse 82s linear infinite",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
