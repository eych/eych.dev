'use client'

import { useState } from 'react'

export function CopyCodeButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      window.setTimeout(() => {
        setCopied(false)
      }, 1600)
    })
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="absolute top-2.5 right-2.5 rounded border border-hairline bg-surface/90 px-2 py-0.5 font-mono text-[11px] text-muted transition-colors hover:text-ink"
      aria-label="Copy code to clipboard"
    >
      {copied ? 'copied' : 'copy'}
    </button>
  )
}
