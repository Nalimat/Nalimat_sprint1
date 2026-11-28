/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "#264653", 600: "#1D3640", 700: "#152830", 50: "#EEF4F5", 100: "#E3EEF0" },
        teal: { DEFAULT: "#2A9D8F", 700: "#1E6F65", 50: "#DDF3EF" },
        mustard: { DEFAULT: "#E9C46A", 800: "#7A5B00", 50: "#FBF0D2" },
        sandy: { DEFAULT: "#F4A261", 800: "#A4521A", 50: "#FDEBDC" },
        coral: { DEFAULT: "#E76F51", 800: "#B2452C", 50: "#FCE6DF" },
        cream: { DEFAULT: "#FBF7F0", 200: "#F5F0E6", 300: "#EFE9E0" },
        ink: { DEFAULT: "#1F1F1F", 2: "#444746", 3: "#5F6368" },
        line: "#E6E3DD",
        night: { DEFAULT: "#0F2A33", 2: "#16353F", 3: "#1E4450" },
        mist: { DEFAULT: "#F3F6F7", 2: "#E8EEF0" },
        rule: "#DCE4E6",
      },
      fontFamily: {
        sans: ["'Schibsted Grotesk'", "Segoe UI", "system-ui", "-apple-system", "Roboto", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(45,35,25,.06), 0 0 0 1px rgba(45,35,25,.06)",
        lift: "0 12px 28px -12px rgba(38,70,83,.28), 0 0 0 1px rgba(45,35,25,.06)",
      },
      keyframes: {
        in: { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "none" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-7px)" } },
        row: { from: { opacity: "0", transform: "translateX(-6px)" }, to: { opacity: "1", transform: "none" } },
        stamp: {
          "0%": { opacity: "0", transform: "rotate(-14deg) scale(1.6)" },
          "60%": { opacity: "1", transform: "rotate(-9deg) scale(.94)" },
          "100%": { opacity: "1", transform: "rotate(-9deg) scale(1)" },
        },
      },
      animation: { float: "float 6s ease-in-out infinite", in: "in .3s ease-out both", row: "row .45s ease-out both", stamp: "stamp .5s cubic-bezier(.2,.9,.3,1.2) both" },
    },
  },
  plugins: [],
};
