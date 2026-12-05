import Link from 'next/link'

import { site } from '@/lib/site'

export default function NotFound() {
  return (
    <div className="space-y-4 py-12">
      <p className="font-mono text-xs text-muted">404</p>
      <h1 className="text-xl font-semibold tracking-tight text-ink">Page not found</h1>
      <p className="text-sm text-muted">Nothing lives at this URL.</p>
      <Link href="/" className="inline-block font-mono text-xs text-ink transition-colors hover:text-accent">
        ← back to {site.domain}
      </Link>
    </div>
  )
}
