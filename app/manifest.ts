import type { MetadataRoute } from 'next';
export default function manifest(): MetadataRoute.Manifest { return { name: 'Bussigo Online Tools', short_name: 'Bussigo', description: 'Free online calculators and file converters.', start_url: '/', display: 'standalone', background_color: '#ffffff', theme_color: '#176b5b', icons: [{ src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' }] }; }
