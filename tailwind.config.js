/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{js,ts,jsx,tsx,html}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Primary palette
        primary: {
          50: '#E6F0FF',
          100: '#CCE0FF',
          200: '#99C2FF',
          300: '#66A3FF',
          400: '#3385FF',
          500: '#0052CC', // Main primary
          600: '#0047B3',
          700: '#003D99',
          800: '#003380',
          900: '#002966',
        },
        // Secondary palette
        secondary: {
          50: '#F3F0FF',
          100: '#E6E0FF',
          200: '#CCC2FF',
          300: '#B3A3FF',
          400: '#9985FF',
          500: '#6554C0', // Main secondary
          600: '#5243A6',
          700: '#40338C',
          800: '#2D2473',
          900: '#1A1459',
        },
        // Success palette
        success: {
          50: '#E6FFF5',
          100: '#CCFFEB',
          200: '#99FFD6',
          300: '#66FFC2',
          400: '#33FFAD',
          500: '#00875A', // Main success
          600: '#006644',
          700: '#00442D',
          800: '#002217',
          900: '#001100',
        },
        // Warning palette
        warning: {
          50: '#FFF8E6',
          100: '#FFF1CC',
          200: '#FFE299',
          300: '#FFD466',
          400: '#FFC533',
          500: '#FF8B00', // Main warning
          600: '#CC7000',
          700: '#995400',
          800: '#663800',
          900: '#331C00',
        },
        // Error palette
        error: {
          50: '#FFEBE6',
          100: '#FFD6CC',
          200: '#FFAD99',
          300: '#FF8566',
          400: '#FF5C33',
          500: '#DE350B', // Main error
          600: '#B22A09',
          700: '#852007',
          800: '#591505',
          900: '#2C0B02',
        },
        // Neutral palette (for backgrounds, text, borders)
        neutral: {
          50: '#FAFBFC',
          100: '#F4F5F7',
          200: '#EBECF0',
          300: '#DFE1E6',
          400: '#C1C7D0',
          500: '#A5ADBA',
          600: '#6B778C',
          700: '#505F79',
          800: '#344563',
          900: '#172B4D',
        },
        // Dark mode specific
        dark: {
          bg: '#1D2125',
          card: '#22272B',
          border: '#2C333A',
          text: '#B6C2CF',
          muted: '#8C9BAB',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '0.875rem' }], // 10px
        xs: ['0.6875rem', { lineHeight: '1rem' }], // 11px
        sm: ['0.8125rem', { lineHeight: '1.25rem' }], // 13px
        base: ['0.875rem', { lineHeight: '1.375rem' }], // 14px
        lg: ['1rem', { lineHeight: '1.5rem' }], // 16px
        xl: ['1.25rem', { lineHeight: '1.75rem' }], // 20px
      },
      spacing: {
        '4.5': '1.125rem', // 18px
        '13': '3.25rem', // 52px
        '15': '3.75rem', // 60px
        '18': '4.5rem', // 72px
      },
      borderRadius: {
        sm: '0.25rem', // 4px
        DEFAULT: '0.375rem', // 6px
        md: '0.5rem', // 8px
        lg: '0.75rem', // 12px
        xl: '1rem', // 16px
      },
      boxShadow: {
        'sm': '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        'DEFAULT': '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        'md': '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        'lg': '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
        'popup': '0 4px 24px -4px rgb(0 0 0 / 0.15)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.2s ease-out',
        'slide-down': 'slideDown 0.2s ease-out',
        'scale-in': 'scaleIn 0.15s ease-out',
        'spin-slow': 'spin 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      transitionDuration: {
        DEFAULT: '150ms',
      },
    },
  },
  plugins: [],
};
