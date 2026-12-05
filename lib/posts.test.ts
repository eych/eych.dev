import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

import { estimateReadingTime, formatPostDate, getAllPosts, getPostBySlug } from './posts'

const tempDirs: string[] = []

function makeTempPostsDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eych-posts-'))
  tempDirs.push(dir)
  return dir
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()
    if (dir) {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  }
})

describe('posts', () => {
  it('loads posts sorted newest first and filters drafts when excluded', () => {
    const dir = makeTempPostsDir()

    fs.writeFileSync(
      path.join(dir, 'older.mdx'),
      `---\ntitle: Older Post\ndate: '2026-01-10'\nsummary: First piece.\n---\n\nHello world.`,
    )
    fs.writeFileSync(
      path.join(dir, 'newer.mdx'),
      `---\ntitle: Newer Post\ndate: '2026-12-01'\nsummary: Second piece.\n---\n\nMore text here.`,
    )
    fs.writeFileSync(
      path.join(dir, 'wip.mdx'),
      `---\ntitle: Work in Progress\ndate: '2026-12-05'\nsummary: Not ready yet.\ndraft: true\n---\n\nDraft body.`,
    )

    const published = getAllPosts({ postsDir: dir, includeDrafts: false })
    expect(published.map((post) => post.slug)).toEqual(['newer', 'older'])

    const all = getAllPosts({ postsDir: dir, includeDrafts: true })
    expect(all.map((post) => post.slug)).toEqual(['wip', 'newer', 'older'])
  })

  it('returns null for hidden drafts and unsafe slugs', () => {
    const dir = makeTempPostsDir()

    fs.writeFileSync(
      path.join(dir, 'secret.mdx'),
      `---\ntitle: Secret Draft\ndate: '2026-12-05'\nsummary: Hidden.\ndraft: true\n---\n\nBody.`,
    )

    expect(getPostBySlug('secret', { postsDir: dir, includeDrafts: false })).toBeNull()
    expect(getPostBySlug('secret', { postsDir: dir, includeDrafts: true })?.title).toBe('Secret Draft')
    expect(getPostBySlug('../etc/passwd', { postsDir: dir, includeDrafts: true })).toBeNull()
  })

  it('formats ISO dates in British style and estimates reading time', () => {
    expect(formatPostDate('2026-12-05')).toBe('5 Dec 2026')
    expect(estimateReadingTime('short note')).toBe(1)
    expect(estimateReadingTime(Array.from({ length: 440 }, () => 'word').join(' '))).toBe(2)
  })
})
