import matter from 'gray-matter'
import fs from 'node:fs'
import path from 'node:path'

export interface PostMeta {
  slug: string
  title: string
  date: string
  summary: string
  draft: boolean
  readingTimeMinutes: number
}

export interface Post extends PostMeta {
  content: string
}

export interface GetPostsOptions {
  postsDir?: string
  includeDrafts?: boolean
}

const WORDS_PER_MINUTE = 220

export function shouldIncludeDrafts(): boolean {
  return process.env.NODE_ENV !== 'production' || process.env.SHOW_DRAFTS === 'true'
}

export function estimateReadingTime(markdown: string): number {
  const plainText = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/[#>*_[\]()!-]/g, ' ')
  const words = plainText.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE))
}

function normalizeDate(value: unknown, filePath: string): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10)
  }
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    return value.trim()
  }
  throw new Error(`Invalid or missing "date" (YYYY-MM-DD) in ${filePath}`)
}

function parsePostSource(raw: string, filePath: string, slug: string): Post {
  const { data, content } = matter(raw)
  const record = data as Record<string, unknown>

  if (typeof record.title !== 'string' || record.title.trim().length === 0) {
    throw new Error(`Missing "title" in ${filePath}`)
  }

  if (typeof record.summary !== 'string' || record.summary.trim().length === 0) {
    throw new Error(`Missing "summary" in ${filePath}`)
  }

  const date = normalizeDate(record.date, filePath)
  const draft = record.draft === true

  return {
    slug,
    title: record.title.trim(),
    date,
    summary: record.summary.trim(),
    draft,
    readingTimeMinutes: estimateReadingTime(content),
    content: content.trim(),
  }
}

function listPostFiles(customDir?: string): { slug: string; filePath: string; raw: string }[] {
  if (customDir) {
    if (!fs.existsSync(/*turbopackIgnore: true*/ customDir)) {
      return []
    }
    return fs
      .readdirSync(/*turbopackIgnore: true*/ customDir)
      .filter((file) => file.endsWith('.mdx') || file.endsWith('.md'))
      .sort()
      .map((file) => {
        const filePath = path.join(/*turbopackIgnore: true*/ customDir, file)
        return {
          slug: file.replace(/\.mdx?$/, ''),
          filePath,
          raw: fs.readFileSync(/*turbopackIgnore: true*/ filePath, 'utf8'),
        }
      })
  }

  const defaultDir = path.join(process.cwd(), 'content', 'posts')
  if (!fs.existsSync(defaultDir)) {
    return []
  }

  return fs
    .readdirSync(defaultDir)
    .filter((file) => file.endsWith('.mdx') || file.endsWith('.md'))
    .sort()
    .map((file) => {
      const filePath = path.join(process.cwd(), 'content', 'posts', file)
      return {
        slug: file.replace(/\.mdx?$/, ''),
        filePath,
        raw: fs.readFileSync(filePath, 'utf8'),
      }
    })
}

export function getAllPosts(options: GetPostsOptions = {}): PostMeta[] {
  const includeDrafts = options.includeDrafts ?? shouldIncludeDrafts()
  const entries = listPostFiles(options.postsDir)

  const posts: PostMeta[] = []
  for (const entry of entries) {
    const post = parsePostSource(entry.raw, entry.filePath, entry.slug)
    if (post.draft && !includeDrafts) {
      continue
    }
    posts.push({
      slug: post.slug,
      title: post.title,
      date: post.date,
      summary: post.summary,
      draft: post.draft,
      readingTimeMinutes: post.readingTimeMinutes,
    })
  }

  return posts.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)))
}

export function getPostBySlug(slug: string, options: GetPostsOptions = {}): Post | null {
  const includeDrafts = options.includeDrafts ?? shouldIncludeDrafts()

  if (!/^[a-z0-9-]+$/i.test(slug)) {
    return null
  }

  const entries = listPostFiles(options.postsDir)
  const match = entries.find((entry) => entry.slug === slug)
  if (!match) {
    return null
  }

  const post = parsePostSource(match.raw, match.filePath, match.slug)
  if (post.draft && !includeDrafts) {
    return null
  }
  return post
}

export function formatPostDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  if (!year || !month || !day) {
    return isoDate
  }
  const date = new Date(Date.UTC(year, month - 1, day))
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}
