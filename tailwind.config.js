/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: '#4C51BF', // A deep indigo for primary branding
        accent: '#F6AD55', // A warm orange for highlights and actions
        danger: '#EF4444', // A standard red for risk signals
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
      },
    },
  },
  plugins: [],
}