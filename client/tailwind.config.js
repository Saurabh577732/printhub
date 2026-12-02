/** Palette comes from the print trade: process inks (cyan, magenta, yellow, key) on cool paper. */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        key: '#14181F', paper: '#F5F7F9', rule: '#D9DEE4',
        cyan: { DEFAULT: '#0090BC', dark: '#006F92', soft: '#E3F4FA' },
        magenta: { DEFAULT: '#CF1B5E', soft: '#FCE7EF' },
        yellow: { DEFAULT: '#F2B705', soft: '#FFF6D6' },
      },
      fontFamily: { display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'], sans: ['"Public Sans"', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
