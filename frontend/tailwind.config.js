export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#140a0b',
        wine: { 700: '#4a1d1a', 800: '#331413', 900: '#220e0f' },
        coral: { 400: '#ff6b73', 500: '#ff4655', 600: '#e8303f' }
      },
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
      boxShadow: {
        glow: '0 14px 34px -12px rgba(255, 70, 85, 0.65)',
        card: '0 24px 50px -24px rgba(0, 0, 0, 0.8)'
      }
    }
  },
  plugins: []
};
