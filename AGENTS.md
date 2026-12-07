# eych.dev

Personal site and technical writing for Sergey Smirnov (`eych.dev`).

## Structure

- `app/page.tsx` — minimal front page (interactive `EychMark` header, short bio, links, chronological article list)
- `app/writing/[slug]/page.tsx` — statically generated MDX articles + dynamic OG image (`opengraph-image.tsx`)
- `app/rss.xml/route.ts` — static RSS 2.0 feed of published articles
- `components/EychMark.tsx` — interactive dot-matrix canvas (`eych` / `H`), zero animation loop at rest, honours
  `prefers-reduced-motion`
- `content/posts/*.mdx` — articles with YAML frontmatter (`title`, `date`, `summary`, optional `draft: true`)
- `lib/posts.ts` — post loading, sorting, reading time, and draft filtering
- `lib/mdx.tsx` — `@mdx-js/mdx` server rendering with Shiki dual-theme highlighting and custom MDX components
- `lib/site.ts` — site metadata and social links

## Verification

Run before finishing changes:

```bash
pnpm check
pnpm build
```

`pnpm check` runs the Prettier check, `next typegen` plus `tsc`, ESLint (warnings fail) and Vitest. The husky
`pre-push` hook (`.husky/pre-push`, installed by `pnpm install`) runs both commands before every push; there is no CI.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
