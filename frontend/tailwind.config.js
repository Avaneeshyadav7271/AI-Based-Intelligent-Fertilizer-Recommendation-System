/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        agro: {
          bg: '#F5F6F4',
          primary: '#2E6B45',
          dark: '#245438',
          white: '#FFFFFF',
          text: '#222222',
          muted: '#666666',
          border: '#E0E0E0',
          error: '#D64545',
          lightGreen: '#EBF3ED',
          surface: '#FFFFFF',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
