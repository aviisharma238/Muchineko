export default function manifest() {
  return {
    name: 'Muchineko — Bauhaus Rooftop Cat Runner',
    short_name: 'Muchineko',
    description:
      'Run across 10 Bauhaus Tokyo rooftops, collect cat treats, and climb the Endless leaderboard.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F6F4EE',
    theme_color: '#111111',
    icons: [
      {
        src: '/icon.png',
        sizes: '256x256',
        type: 'image/png',
      },
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  };
}
