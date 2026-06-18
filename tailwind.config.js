/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Arial', 'Helvetica Neue', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        panel: '0 22px 70px rgba(15, 23, 42, 0.12)',
      },
    },
  },
  plugins: [],
}
