/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      keyframes: {
        "avatar-speak": {
          "0%, 100%": { transform: "scale(1)", opacity: "0.4" },
          "50%": { transform: "scale(1.08)", opacity: "0.6" },
        },
        "avatar-mouth": {
          "0%, 100%": { transform: "scaleX(1)" },
          "50%": { transform: "scaleX(1.3)" },
        },
        blink: {
          "0%, 90%, 100%": { opacity: "1" },
          "95%": { opacity: "0.3" },
        },
      },
      animation: {
        "avatar-speak": "avatar-speak 1.5s ease-in-out infinite",
        "avatar-mouth": "avatar-mouth 0.8s ease-in-out infinite",
        blink: "blink 3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
