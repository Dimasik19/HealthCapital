/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        parchment: {
          DEFAULT: '#f5e6c8',
          light: '#faf3e6',
          dark: '#e8d5b0',
          darker: '#d4bc8e',
        },
        ink: {
          DEFAULT: '#3d2b1f',
          light: '#6b5344',
          muted: '#8b7355',
          faint: '#b09a7a',
          ghost: '#c8b89a',
        },
        pencil: {
          DEFAULT: '#5a4a3a',
          light: '#7a6a5a',
        },
      },
      fontFamily: {
        sans: ['"Manrope"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        pencil: ['"Manrope"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
