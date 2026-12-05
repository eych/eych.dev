import { EychMark } from '@/components/EychMark'
import { site } from '@/lib/site'

export default function HomePage() {
  return (
    <div className="my-auto flex flex-col items-center space-y-8 text-center">
      <div className="w-full max-w-[460px]">
        <EychMark />
      </div>

      <div className="space-y-3">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-ink">{site.name}</h1>
          <p className="font-mono text-xs text-muted">{site.location}</p>
        </div>

        <p className="mx-auto max-w-[460px] text-[15px] leading-relaxed text-muted">
          Software architect and builder. I design and ship software products end to end — currently focused on
          AI-native software engineering and practical multi-agent delivery systems.
        </p>
      </div>

      <nav aria-label="Links" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-mono text-xs">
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
        <a
          href={site.links.humara}
          target="_blank"
          rel="noopener noreferrer"
          className="text-ink transition-colors hover:text-accent"
        >
          humara.com ↗
        </a>
      </nav>
    </div>
  )
}
