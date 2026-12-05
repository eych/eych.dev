import Link from 'next/link'

import { EychMark } from '@/components/EychMark'
import { formatPostDate, getAllPosts } from '@/lib/posts'
import { site } from '@/lib/site'

export default function HomePage() {
  const posts = getAllPosts()

  return (
    <div className="space-y-12">
      <header className="space-y-6">
        <EychMark />

        <div className="space-y-3">
          <div className="flex items-baseline justify-between gap-4">
            <h1 className="text-xl font-semibold tracking-tight text-ink">{site.name}</h1>
            <span className="font-mono text-xs text-muted">{site.location}</span>
          </div>

          <p className="text-[15px] leading-relaxed text-muted">
            Software architect and builder. I design and ship software products end to end — currently focused on
            AI-native software engineering and practical multi-agent delivery systems.
          </p>
          <p className="text-[15px] leading-relaxed text-muted">
            Shorter notes and takes live on{' '}
            <a
              href={site.links.x}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline decoration-hairline underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
            >
              X
            </a>
            ; longer technical write-ups go here.
          </p>
        </div>

        <nav aria-label="Links" className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs">
          <a
            href={site.links.x}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink transition-colors hover:text-accent"
          >
            x.com/eych ↗
          </a>
          <a
            href={site.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ink transition-colors hover:text-accent"
          >
            github.com/eych ↗
          </a>
          <a href={site.links.rss} className="text-muted transition-colors hover:text-ink">
            rss.xml
          </a>
        </nav>
      </header>

      <section aria-labelledby="writing-heading" className="space-y-4">
        <div className="flex items-baseline justify-between border-b border-hairline pb-2">
          <h2 id="writing-heading" className="font-mono text-xs tracking-wider text-muted uppercase">
            Writing
          </h2>
          {posts.length > 0 ? <span className="font-mono text-xs text-muted">{posts.length}</span> : null}
        </div>

        {posts.length === 0 ? (
          <p className="text-sm leading-relaxed text-muted">
            First write-ups are on the way. In the meantime, shorter thoughts are on{' '}
            <a
              href={site.links.x}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline decoration-hairline underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
            >
              x.com/eych
            </a>
            .
          </p>
        ) : (
          <ul className="divide-y divide-hairline">
            {posts.map((post) => (
              <li key={post.slug} className="py-4 first:pt-1">
                <Link href={`/writing/${post.slug}`} className="group block space-y-1">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                    <span className="font-medium tracking-tight text-ink transition-colors group-hover:text-accent">
                      {post.title}
                      {post.draft ? (
                        <span className="py-0.2 ml-2 inline-block rounded border border-accent/40 px-1.5 align-middle font-mono text-[10px] font-normal text-accent uppercase">
                          draft
                        </span>
                      ) : null}
                    </span>
                    <time dateTime={post.date} className="shrink-0 font-mono text-xs text-muted tabular-nums">
                      {formatPostDate(post.date)}
                    </time>
                  </div>
                  <p className="text-sm leading-relaxed text-muted">{post.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
