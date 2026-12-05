import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { renderMdx } from '@/lib/mdx'
import { formatPostDate, getAllPosts, getPostBySlug } from '@/lib/posts'
import { site } from '@/lib/site'

interface PageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams(): { slug: string }[] {
  return getAllPosts().map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const post = getPostBySlug(slug)
  if (!post) {
    return {}
  }

  const url = `${site.url}/writing/${post.slug}`

  return {
    title: post.title,
    description: post.summary,
    alternates: {
      canonical: `/writing/${post.slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.summary,
      url,
      type: 'article',
      publishedTime: post.date,
      authors: [site.name],
    },
    twitter: {
      card: 'summary_large_image',
      creator: `@${site.handle}`,
      title: post.title,
      description: post.summary,
    },
  }
}

export default async function WritingPostPage({ params }: PageProps) {
  const { slug } = await params
  const post = getPostBySlug(slug)
  if (!post) {
    notFound()
  }

  const content = await renderMdx(post.content)

  return (
    <article>
      <nav aria-label="Breadcrumb" className="mb-10">
        <Link href="/" className="font-mono text-xs text-muted transition-colors hover:text-ink">
          ← {site.domain}
        </Link>
      </nav>

      <header className="mb-10 space-y-3 border-b border-hairline pb-7">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted tabular-nums">
          <time dateTime={post.date}>{formatPostDate(post.date)}</time>
          <span aria-hidden="true">·</span>
          <span>{post.readingTimeMinutes} min read</span>
          {post.draft ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-accent uppercase">draft</span>
            </>
          ) : null}
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-[1.75rem] sm:leading-tight">
          {post.title}
        </h1>

        <p className="text-[15px] leading-relaxed text-muted">{post.summary}</p>
      </header>

      <div className="prose-eych">{content}</div>

      <footer className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6 font-mono text-xs">
        <Link href="/" className="text-muted transition-colors hover:text-ink">
          ← all writing
        </Link>
        <a
          href={site.links.x}
          target="_blank"
          rel="noopener noreferrer"
          className="text-muted transition-colors hover:text-accent"
        >
          discuss on x.com/eych ↗
        </a>
      </footer>
    </article>
  )
}
