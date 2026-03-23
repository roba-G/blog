/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // Scans all your components and pages],
  ],
  theme: {
    extend: {
      colors: {
        "brand-dark": "#0f172a",
      },
    },
  },
  plugins: [
    require("@tailwindcss/typography"), // For the professional blog look
  ],
};

