export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F7F4EE',
        surface: '#FFFFFF',
        electric: '#2857F5',
        ink: '#171717',
        muted: '#777777',
        mutedBg: '#E9E9E6',
        softPink: '#F5DCE8',
        softPeach: '#F5E4D3',
        softYellow: '#F5EFD9',
        border: '#EAE8E2',
        successBg: '#DDF2DF',
        warningBg: '#FFF0CF',
        errorBg: '#FBE1DF',
      },
      fontFamily: {
        display: ['Outfit', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px rgba(23, 23, 23, 0.04)',
        card: '0 10px 34px rgba(23, 23, 23, 0.06)',
      },
    },
  },
  plugins: [],
};
