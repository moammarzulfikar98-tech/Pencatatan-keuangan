/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
      },
      colors: {
        arta: {
          bg: 'var(--color-background)',
          surface: 'var(--color-surface)',
          elevated: 'var(--color-surface-elevated)',
          fg: 'var(--color-fg)',
          'fg-secondary': 'var(--color-fg-secondary)',
          muted: 'var(--color-muted)',
          border: 'var(--color-border)',
          subtle: 'var(--color-border-subtle)',
          primary: 'var(--color-primary)',
          'primary-fg': 'var(--color-primary-fg)',
          'primary-hover': 'var(--color-primary-hover)',
          income: 'var(--color-income)',
          expense: 'var(--color-expense)',
          warning: 'var(--color-warning)',
          transfer: 'var(--color-transfer)',
        },
      },
      borderRadius: {
        control: '10px',
        wallet: '14px',
        card: '16px',
        lux: '20px',
        modal: '20px',
      },
      boxShadow: {
        lux: 'var(--shadow-lux)',
      },
    },
  },
  plugins: [],
};

