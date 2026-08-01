/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#101E1A',
        surface: '#16261F',
        raised: '#1D3128',
        canvas: '#0C1613',
        parchment: '#F1ECDD',
        muted: '#8FA79A',
        border: '#28392F',
        borderStrong: '#3A4F42',
        gold: '#CB9A44',
        goldSoft: '#E3C077',
        mint: '#6FCF9E',
        rust: '#E0705A',
        dusk: '#7FA3C9',
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        sans: ['"IBM Plex Sans"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      borderRadius: {
        card: '0.625rem',
        control: '0.375rem',
      },
      boxShadow: {
        panel: '0 1px 0 0 rgba(241,236,221,0.04) inset, 0 12px 30px -18px rgba(0,0,0,0.55)',
      },
    },
  },
  plugins: [],
};
