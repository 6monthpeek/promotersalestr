module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}", "./lib/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#F1F8FF",
          100: "#E1F0FE",
          200: "#C4DEFC",
          300: "#9CC5F8",
          400: "#6EA4F3",
          500: "#3C7AEB",
          600: "#1F5DDC",
          700: "#184AC0",
          800: "#173E99",
          900: "#153578",
        },
      },
      boxShadow: {
        card: "0 20px 45px -20px rgba(15, 23, 42, 0.45)",
      },
      backgroundImage: {
        "grid-pattern": "linear-gradient(rgba(148, 163, 184, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.05) 1px, transparent 1px)",
      },
      backgroundSize: {
        "grid-pattern": "36px 36px",
      },
    },
  },
  plugins: [],
};
