/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        grave: {
          black: "#090909",
          panel: "#171717",
          elevated: "#202020",
          red: "#8F252B",
        },
      },
    },
  },
  plugins: [],
};
