import { EychMark } from '@/components/EychMark'
import { site } from '@/lib/site'

export default function HomePage() {
  return (
    // Free space split 2:3 above/below puts the block at the optical centre, slightly above the true middle.
    <div className="flex flex-1 flex-col items-center text-center before:flex-[2] before:content-[''] after:flex-[3] after:content-['']">
      <div className="flex w-full flex-col items-center gap-10">
        <div className="w-full max-w-[460px]">
          <EychMark />
        </div>

        <div className="space-y-3">
          <h1 className="text-xl font-semibold tracking-tight text-ink">{site.name}</h1>

          <p className="mx-auto max-w-[460px] text-[15px] leading-relaxed text-ink">
            Software architect and builder. I design and ship software products end to end — currently focused on
            AI-native software engineering and practical multi-agent delivery systems.
          </p>
        </div>

        <nav
          aria-label="Links"
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-mono text-xs"
        >
          <a
            href={site.links.x}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted transition-colors hover:text-accent"
          >
            x.com/eych ↗
          </a>
          <a
            href={site.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted transition-colors hover:text-accent"
          >
            github.com/eych ↗
          </a>
          <a
            href={site.links.humara}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted transition-colors hover:text-accent"
          >
            humara.com ↗
          </a>
        </nav>
      </div>
    </div>
  )
}
