import tunavTheme from './src/backoffice/theme/tailwind-theme.js';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Client (Frontend) semantic tokens
        border: {
          DEFAULT: 'hsl(var(--border))',
          subtle: tunavTheme.colors.border.subtle,
          strong: tunavTheme.colors.border.strong,
        },
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        // Prefer TUNAV brand primary for the unified product
        primary: {
          DEFAULT: tunavTheme.colors.primary.DEFAULT,
          foreground: '#FFFFFF',
          hover: tunavTheme.colors.primary.hover,
          active: tunavTheme.colors.primary.active,
          50: tunavTheme.colors.primary[50],
          100: tunavTheme.colors.primary[100],
          200: tunavTheme.colors.primary[200],
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: tunavTheme.colors.accent.DEFAULT,
          foreground: 'hsl(var(--accent-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        severity: {
          critical: '#e11d48',
          high: '#ea580c',
          medium: '#d97706',
          info: '#2563eb',
          healthy: '#059669',
          unknown: '#64748b',
        },
        // Merged surface tokens (client + backoffice)
        surface: {
          DEFAULT: tunavTheme.colors.surface.DEFAULT,
          muted: tunavTheme.colors.surface.muted,
          page: tunavTheme.colors.surface.page,
          card: '#ffffff',
          sidebar: '#0f172a',
          elevated: '#1e293b',
          inverse: tunavTheme.colors.surface.inverse,
          'inverse-hover': tunavTheme.colors.surface['inverse-hover'],
        },
        // Backoffice text / status / chart / focus / tunav palette
        text: tunavTheme.colors.text,
        tunav: tunavTheme.colors.tunav,
        success: tunavTheme.colors.success,
        warning: tunavTheme.colors.warning,
        danger: tunavTheme.colors.danger,
        info: tunavTheme.colors.info,
        neutral: tunavTheme.colors.neutral,
        chart: tunavTheme.colors.chart,
        focus: tunavTheme.colors.focus,
      },
      fontFamily: tunavTheme.fontFamily,
      fontSize: tunavTheme.fontSize,
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
        ...tunavTheme.borderRadius,
      },
      boxShadow: {
        card: '0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.06)',
        elevated: '0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -4px rgb(0 0 0 / 0.08)',
        drawer: '0 25px 50px -12px rgb(0 0 0 / 0.25)',
        ...tunavTheme.boxShadow,
      },
      spacing: tunavTheme.spacing,
      maxWidth: tunavTheme.maxWidth,
      zIndex: tunavTheme.zIndex,
      ringWidth: tunavTheme.ringWidth,
      transitionDuration: {
        fast: '150ms',
        normal: '250ms',
        slow: '400ms',
        ...tunavTheme.transitionDuration,
      },
      transitionTimingFunction: tunavTheme.transitionTimingFunction,
      keyframes: {
        'pulse-critical': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.6', transform: 'scale(1.15)' },
        },
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'pulse-critical': 'pulse-critical 1.5s ease-in-out infinite',
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [],
};
