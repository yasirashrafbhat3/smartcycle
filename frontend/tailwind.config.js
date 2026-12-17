/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        asip: {
          bg: '#0B1210',
          card: '#172820',
          green: '#39E875',
          gold: '#F4C64E',
          text: '#F2F5F3',
        },
      },
    },
  },
  plugins: [],
};
