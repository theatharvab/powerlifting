/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Graphite Racing palette
        bg: {
          primary: '#101214',
          secondary: '#171A1D',
          panel: '#1D2125',
          elevated: '#262B30',
          carbon: '#30363B',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          highlight: 'var(--accent-highlight)',
          muted: 'var(--accent-muted)',
        },
        text: {
          primary: '#F1F2F2',
          secondary: '#92999F',
          muted: '#626A71',
        },
        border: '#30363B',
        success: '#55A878',
        warning: '#D5A044',
      },
      fontFamily: {
        heading: ['"Barlow Condensed"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      borderRadius: {
        card: '6px',
        btn: '4px',
      },
      fontSize: {
        '2xs': '0.65rem',
      },
    },
  },
  plugins: [],
}
