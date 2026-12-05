import { ImageResponse } from 'next/og'

import { site } from '@/lib/site'

export const alt = site.title
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 72,
        backgroundColor: '#121210',
        color: '#efede8',
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 24,
          color: '#98938a',
          fontFamily: 'monospace',
        }}
      >
        <span>{site.domain}</span>
        <span style={{ color: '#e58e3c' }}>eych · /eɪtʃ/</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ fontSize: 64, fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1.1 }}>{site.name}</div>
        <div style={{ fontSize: 28, color: '#98938a', lineHeight: 1.45, maxWidth: 960 }}>{site.description}</div>
      </div>

      <div style={{ display: 'flex', gap: 36, fontSize: 22, color: '#98938a', fontFamily: 'monospace' }}>
        <span>x.com/eych</span>
        <span>github.com/eych</span>
      </div>
    </div>,
    { ...size },
  )
}
