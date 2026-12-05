import { evaluate } from '@mdx-js/mdx'
import type { MDXComponents } from 'mdx/types'
import Link from 'next/link'
import { isValidElement, type ComponentPropsWithoutRef, type ReactElement, type ReactNode } from 'react'
import * as runtime from 'react/jsx-runtime'
import rehypePrettyCode, { type Options as PrettyCodeOptions } from 'rehype-pretty-code'
import rehypeSlug from 'rehype-slug'
import remarkGfm from 'remark-gfm'

import { CopyCodeButton } from '@/components/CopyCodeButton'

function extractText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node)
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join('')
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractText(node.props.children)
  }
  return ''
}

function Callout({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="my-6 rounded-md border-l-2 border-accent/50 bg-surface-subtle px-4 py-3 text-[15px] leading-relaxed">
      {title ? <p className="mb-1 font-medium text-ink">{title}</p> : null}
      <div className="text-muted [&>p:last-child]:mb-0">{children}</div>
    </aside>
  )
}

function Anchor({ href = '', children, ...props }: ComponentPropsWithoutRef<'a'>) {
  if (href.startsWith('/')) {
    return (
      <Link href={href} {...props}>
        {children}
      </Link>
    )
  }
  if (href.startsWith('#')) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    )
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  )
}

function Pre({ children, ...props }: ComponentPropsWithoutRef<'pre'>) {
  const codeText = extractText(children).trimEnd()

  return (
    <div className="group relative my-6">
      <pre {...props}>{children}</pre>
      {codeText ? <CopyCodeButton text={codeText} /> : null}
    </div>
  )
}

const mdxComponents: MDXComponents = {
  a: Anchor,
  pre: Pre,
  Callout,
}

const prettyCodeOptions: PrettyCodeOptions = {
  theme: {
    light: 'github-light',
    dark: 'github-dark-dimmed',
  },
  keepBackground: false,
}

export async function renderMdx(source: string): Promise<ReactElement> {
  const { default: Content } = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeSlug, [rehypePrettyCode, prettyCodeOptions]],
  })

  return <Content components={mdxComponents} />
}
