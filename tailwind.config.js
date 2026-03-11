/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        'wakanda': {
          deep: '#0a0515',
          purple: '#1a0b2e',
          vibranium: '#6b2dff',
          gold: '#fbbf24',
          light: '#2d1b4e',
        },
      },
      animation: {
        'vibranium-pulse': 'vibranium-pulse 2s ease-in-out infinite',
        'vibranium-glow': 'vibranium-glow 3s ease-in-out infinite',
        'vibranium-wave': 'vibranium-wave 3s ease infinite',
        'gold-pulse': 'gold-pulse 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}