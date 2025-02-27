/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary': "#C11A06",
        'secondary': "#C17806",
        'tertiary': "#C1064F"
      }
    }
  },
  plugins: [],
}