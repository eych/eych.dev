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

`pnpm check` runs the Prettier check, `next typegen` plus `tsc`, ESLint (warnings fail) and Vitest. The husky `pre-push`
hook (`.husky/pre-push`, installed by `pnpm install`) runs both commands before every push; there is no CI.

## Next.js

The installed Next.js has breaking changes — APIs, conventions and file structure may differ from your training data.
Read the relevant guide in `node_modules/next/dist/docs/` before writing any Next.js code, and heed deprecation notices.

`next dev` does not manage this file: `agentRules` and `experimental.agentUpgrade` are both `false` in `next.config.ts`.
