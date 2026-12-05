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
