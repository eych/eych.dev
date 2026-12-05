import { ImageResponse } from 'next/og'

import { formatPostDate, getPostBySlug } from '@/lib/posts'
import { site } from '@/lib/site'

export const alt = site.title
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

export default async function PostOpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = getPostBySlug(slug)

  const title = post?.title ?? site.title
  const summary = post?.summary ?? site.description
  const metaLine = post ? `${formatPostDate(post.date)} · ${String(post.readingTimeMinutes)} min read` : site.domain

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
        <span style={{ color: '#e58e3c' }}>{metaLine}</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ fontSize: 56, fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1.12, maxWidth: 1020 }}>
          {title}
        </div>
        <div style={{ fontSize: 26, color: '#98938a', lineHeight: 1.45, maxWidth: 960 }}>{summary}</div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 22,
          color: '#98938a',
          fontFamily: 'monospace',
        }}
      >
        <span>{site.name}</span>
        <span>x.com/eych</span>
      </div>
    </div>,
    { ...size },
  )
}
