/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  safelist: [
    // dynamic classes used by getAvailabilityColor
    'bg-green-500',
    'bg-yellow-500',
    'bg-red-500',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}


