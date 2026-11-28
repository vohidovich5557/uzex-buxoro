import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'UZEX Buxoro',
    short_name: 'UZEX Buxoro',
    start_url: '/uz',
    display: 'standalone',
    background_color: '#14213F',
    theme_color: '#14213F',
    icons: [
      { src: '/icon/192', sizes: '192x192', type: 'image/png' },
      { src: '/icon/512', sizes: '512x512', type: 'image/png' },
    ],
  };
}
