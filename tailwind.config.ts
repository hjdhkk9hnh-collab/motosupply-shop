import type { Config } from 'tailwindcss';
export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0B0C0E', coal: '#16181C', paper: '#F5F5F3', line: '#DCDCD8', mute: '#666B73',
        race: { DEFAULT: '#D6001C', dark: '#A80016', soft: '#FBE9EC' }, ok: '#14733F', warn: '#9A5B00'
      },
      fontFamily: {
        sans: ['Heebo', 'Noto Sans Arabic', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"Barlow Condensed"', 'Heebo', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace']
      },
      borderRadius: { DEFAULT: '3px' },
      maxWidth: { page: '1280px' }
    }
  },
  plugins: []
} satisfies Config;
