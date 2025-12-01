/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./screens/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: '#0A0A0A', // Black background
        accent: '#8A2BE2', // Purple
        success: '#00FA9A', // Mint green
        darkGray: '#1E1E1E', // Cards
        midGray: '#2E2E2E', // Secondary
        lightGray: '#B0B0B0', // Text
        textWhite: '#FFFFFF',
        textLight: '#E0E0E0',
        textSecondary: '#A0A0A0',
      },
    },
  },
  plugins: [],
}