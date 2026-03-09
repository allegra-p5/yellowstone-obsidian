/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#0a0a0a',
          900: '#111111',
          800: '#1a1a1a',
          700: '#222222',
          600: '#2d2d2d',
          500: '#3d3d3d',
          400: '#555555',
          300: '#777777',
          200: '#999999',
          100: '#bbbbbb'
        },
        cream: {
          DEFAULT: '#f5f2eb',
          light: '#faf8f4',
          dark: '#e8e4da'
        },
        gold: {
          DEFAULT: '#c5a44a',
          light: '#d4b86a',
          dark: '#a68b35',
          muted: 'rgba(197,164,74,0.08)'
        },
        navy: {
          DEFAULT: '#1a3a5c',
          deep: '#142840',
          light: '#2c5282'
        },
        warm: {
          gray: '#9a9590'
        }
      },
      fontFamily: {
        display: ['Playfair Display', 'Georgia', 'serif'],
        body: ['DM Sans', 'sans-serif']
      },
      animation: {
        'fade-in': 'fadeIn 0.7s ease-out forwards',
        'fade-in-up': 'fadeInUp 0.7s ease-out forwards',
        'pulse-subtle': 'pulseSubtle 2s ease-in-out infinite'
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(32px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' }
        }
      }
    }
  },
  plugins: []
};
