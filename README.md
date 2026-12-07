# eych.dev

Personal website and technical write-ups for Sergey Smirnov ([eych.dev](https://eych.dev)).

## Stack

- Next.js (App Router, statically generated) + React 19 + Tailwind CSS v4
- Local MDX articles in `content/posts/*.mdx` compiled at build time (`@mdx-js/mdx`, `remark-gfm`, `rehype-slug`,
  `rehype-pretty-code` / Shiki)
- Auto-generated Open Graph images (`next/og`), `/rss.xml`, `/sitemap.xml`, and `/robots.txt`
- Deployed on Vercel

## Local development

```bash
pnpm install
pnpm dev
```

Draft posts (`draft: true` in frontmatter) appear locally in `pnpm dev` and are excluded from production builds
(`pnpm build`). Set `SHOW_DRAFTS=true` in a preview environment to inspect drafts on Vercel preview URLs.

## Writing a post

1. Add `content/posts/<slug>.mdx`:

```mdx
---
title: 'Article title'
date: '2026-12-05'
summary: 'One-sentence summary shown on the front page, RSS, and X cards.'
draft: true
---

Write in standard Markdown (or use `<Callout>` and React components where helpful).
```

2. Preview locally (`pnpm dev`), remove `draft: true` when ready, and push to `main`. The `pre-push` hook runs
   `pnpm check && pnpm build` first.

## Commands

- `pnpm dev` — local dev server
- `pnpm check` — Prettier check, typecheck, ESLint, and Vitest unit tests; also run with `pnpm build` by the husky
  `pre-push` hook
- `pnpm build` — static production build
- `pnpm format` — Prettier
- `pnpm deploy:preview` / `pnpm deploy:prod` — manual Vercel deploys via CLI
