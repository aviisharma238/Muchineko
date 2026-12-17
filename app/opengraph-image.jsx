import { ImageResponse } from 'next/og';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: '#F6F4EE',
          color: '#111111',
          fontFamily: 'sans-serif',
          position: 'relative',
        }}
      >
        {/* Bauhaus decorative skyline blocks */}
        <div
          style={{
            position: 'absolute',
            right: 80,
            bottom: 0,
            width: 160,
            height: 290,
            background: '#E6E1D7',
            display: 'flex',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: 260,
            bottom: 0,
            width: 140,
            height: 220,
            background: '#BEB8AD',
            display: 'flex',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: 120,
            bottom: 0,
            width: 240,
            height: 145,
            background: '#111111',
            display: 'flex',
          }}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: '0.16em',
            color: '#777777',
          }}
        >
          <span>BAUHAUS ROOFTOP RUNNER · 10 STAGES & ENDLESS</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 740 }}>
          <div
            style={{
              fontSize: 92,
              fontWeight: 900,
              lineHeight: 1.02,
              marginBottom: 18,
            }}
          >
            Muchineko
          </div>
          <div
            style={{
              fontSize: 34,
              fontWeight: 700,
              color: '#333333',
              lineHeight: 1.35,
            }}
          >
            Run the skyline, leap across skybridges, and collect every cat treat.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 16,
            fontSize: 22,
            fontWeight: 700,
          }}
        >
          <span
            style={{
              padding: '10px 22px',
              borderRadius: 999,
              background: '#111111',
              color: '#F6F4EE',
            }}
          >
            PLAY IN BROWSER
          </span>
          <span
            style={{
              padding: '10px 22px',
              borderRadius: 999,
              border: '3px solid #111111',
              background: '#E6E1D7',
            }}
          >
            EN / 日本語
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
