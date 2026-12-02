/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        surface: '#f2fcf2',
        'surface-dim': '#d3ddd3',
        'surface-bright': '#f2fcf2',
        'surface-container-lowest': '#ffffff',
        'surface-container-low': '#ecf6ed',
        'surface-container': '#e6f1e7',
        'surface-container-high': '#e1ebe1',
        'surface-container-highest': '#dbe5dc',
        'surface-variant': '#dbe5dc',
        'surface-tint': '#376852',
        'on-surface': '#151e18',
        'on-surface-variant': '#404944',
        'inverse-surface': '#29332c',
        'inverse-on-surface': '#e9f3ea',
        outline: '#717973',
        'outline-variant': '#c0c9c2',
        primary: {
          DEFAULT: '#003322',
          foreground: '#ffffff'
        },
        'on-primary': '#ffffff',
        'primary-container': '#174a36',
        'on-primary-container': '#86b99f',
        'primary-fixed': '#b9eed2',
        'primary-fixed-dim': '#9ed2b7',
        'on-primary-fixed': '#002114',
        'on-primary-fixed-variant': '#1d4f3b',
        secondary: {
          DEFAULT: '#2c694e',
          foreground: '#ffffff'
        },
        'on-secondary': '#ffffff',
        'secondary-container': '#aeeecb',
        'on-secondary-container': '#316e52',
        'secondary-fixed': '#b1f0ce',
        'secondary-fixed-dim': '#95d4b3',
        'on-secondary-fixed': '#002114',
        'on-secondary-fixed-variant': '#0e5138',
        tertiary: '#462200',
        'on-tertiary': '#ffffff',
        'tertiary-container': '#663500',
        'on-tertiary-container': '#fe942c',
        'tertiary-fixed': '#ffdcc3',
        'tertiary-fixed-dim': '#ffb77d',
        'on-tertiary-fixed': '#2f1500',
        'on-tertiary-fixed-variant': '#6e3900',
        error: '#ba1a1a',
        'on-error': '#ffffff',
        'error-container': '#ffdad6',
        'on-error-container': '#93000a',
        destructive: {
          DEFAULT: '#ba1a1a',
          foreground: '#ffffff'
        },
        muted: {
          DEFAULT: '#e6f1e7',
          foreground: '#404944'
        },
        accent: {
          DEFAULT: '#ffdcc3',
          foreground: '#462200'
        },
        card: {
          DEFAULT: '#ffffff',
          foreground: '#151e18'
        },
        krishi: {
          50: '#f2fcf2',
          100: '#e6f1e7',
          200: '#aeeecb',
          500: '#2c694e',
          600: '#174a36',
          700: '#174a36',
          800: '#003322',
          900: '#002114'
        }
      },
      borderRadius: {
        lg: '0.5rem',
        md: '0.375rem',
        sm: '0.25rem',
        xl: '0.75rem'
      },
      fontFamily: {
        sans: ['"Noto Sans"', '"Noto Sans Devanagari"', '"Inter"', 'system-ui', 'sans-serif'],
        label: ['"Inter"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
