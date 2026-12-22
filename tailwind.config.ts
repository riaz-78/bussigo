import type { Config } from 'tailwindcss';
const config: Config = { content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}'], theme: { extend: { colors: { ink: '#172033', brand: '#176B5B', mist: '#F3F7F6' }, boxShadow: { soft: '0 12px 40px rgba(20,40,50,.07)' } } }, plugins: [] };
export default config;
