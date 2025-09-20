/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        shardeum: {
          50: "#f0f7ff",
          100: "#e0efff",
          200: "#bae0ff",
          300: "#7cc7ff",
          400: "#36aaff",
          500: "#0c8ff1",
          600: "#006fd1",
          700: "#0058aa",
          800: "#004b8c",
          900: "#063e73",
        },
        verified: {
          50: "#f0fdf4",
          500: "#22c55e",
          600: "#16a34a",
        },
        unverified: {
          50: "#fef2f2",
          500: "#ef4444",
          600: "#dc2626",
        },
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-in-out",
        "slide-up": "slideUp 0.3s ease-out",
        "bounce-gentle": "bounceGentle 2s infinite",
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        bounceGentle: {
          "0%, 20%, 53%, 80%, 100%": { transform: "translate3d(0,0,0)" },
          "40%, 43%": { transform: "translate3d(0, -5px, 0)" },
          "70%": { transform: "translate3d(0, -3px, 0)" },
          "90%": { transform: "translate3d(0, -1px, 0)" },
        },
      },
      boxShadow: {
        certificate:
          "0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
        "certificate-hover":
          "0 20px 40px -4px rgba(0, 0, 0, 0.15), 0 8px 16px -4px rgba(0, 0, 0, 0.1)",
      },
    },
  },
  plugins: [],
};
