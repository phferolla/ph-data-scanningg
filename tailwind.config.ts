import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        void: '#0A0D12',
        panel: '#141922',
        'panel-raised': '#1A2029',
        border: {
          DEFAULT: '#242C38',
          bright: '#343E4E',
        },
        ink: {
          primary: '#E7EAEE',
          muted: '#7C8798',
          dim: '#4E5866',
        },
        amber: { DEFAULT: '#F2A93B', dim: '#8A6423' },
        steel: { DEFAULT: '#4C86A8', dim: '#2A4C5F' },
        danger: { DEFAULT: '#D14343', dim: '#5C2323' },
        healthy: { DEFAULT: '#3FA772', dim: '#1F4A36' },
      },
      fontFamily: {
        display: ['Oswald', 'sans-serif'],
        body: ['"IBM Plex Sans"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
