import type { Config } from 'tailwindcss';
export default {
  content: ['./app/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)', elevated: 'var(--bg-elevated)', sunken: 'var(--bg-sunken)',
        ink: 'var(--ink)', muted: 'var(--ink-muted)', faint: 'var(--ink-faint)',
        line: 'var(--line)', linestrong: 'var(--line-strong)',
        clay: 'var(--clay)', claydeep: 'var(--clay-deep)'
      },
      fontFamily: {
        display: ['var(--font-fraunces)', 'Georgia', 'serif'],
        body: ['var(--font-instrument)', 'system-ui', 'sans-serif']
      },
      borderRadius: { photo: '12px', btn: '10px' }
    }
  },
  plugins: []
} satisfies Config;
