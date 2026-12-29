# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Package manager is pnpm (`pnpm-lock.yaml`, `pnpm-workspace.yaml`).

- `pnpm dev` — dev server on http://localhost:3000
- `pnpm build` / `pnpm start` — production build / serve
- `pnpm lint` — `next lint` (extends `next/core-web-vitals`)
- `pnpm clean` — removes `.next` and `node_modules`

There is no test suite. Type-check with `npx tsc --noEmit`.

## Architecture

Personal portfolio + MDX blog on the Next.js **Pages Router** (`pages/`, not `app/` — the README's mention of `app/page.tsx` is stale boilerplate). UI is MUI v5 with Emotion, forced dark theme.

### Blog pipeline
- Posts are `.mdx` files in `_posts/`, with frontmatter: `title`, `date` (display string), `description`, `image` (path under `public/`), `attribution`, `tags` (array).
- `utils/mdx.ts` is the loader: `getAllPosts()` reads frontmatter with `gray-matter` (for the index and `getStaticPaths`); `getPost(slug)` compiles the MDX with `mdx-bundler` (esbuild) at build time.
- `pages/blog/posts/[slug].tsx` is statically generated (`fallback: false`) and renders the compiled code client-side via `getMDXComponent`. Only `BlogImage` and `Caption` are exposed to MDX as custom components. Post typography is styled in `PostContainer` in that file.
- `mdx.ts` sets `ESBUILD_BINARY_PATH` to the binary in `node_modules/esbuild`, so esbuild must be installed and allowed to run its build script (see `allowBuilds` in `pnpm-workspace.yaml`).

### Component layers (`src/`, alias `@core/*`)
Imported via the `@core/*` path alias (e.g. `@core/atoms`, `@core/Layout`, `@core/theme`). Each component lives in its own folder with an `index.ts` barrel.
- `atoms/` — thin re-exports/wrappers of MUI components. Import MUI primitives from `@core/atoms`, not directly from `@mui/material` (pages follow this convention).
- `molecules/`, `organisms/` — composed pieces (NavigationBar, Footer, PostsCard, ProjectCard, etc.).
- `Layout/` wraps pages with nav/footer; `seo/MetaGen` sets page meta tags (used on every page).
- `theme/` — `darkTheme`, palette, and a shared Emotion cache; wired up in `pages/_app.tsx` (with `pages/_document.tsx` for SSR style extraction).
- `storageUtils/` — localStorage helpers (used by the contact form to remember submission).

### Other
- `next.config.js` rewrites `/home` → `/`.
- Contact form (`pages/contact`) uses react-hook-form + yup and posts to a third-party web form service using `NEXT_PUBLIC_WEB_FORM_ACCESS_KEY` from `.env`.
- Vercel Analytics is mounted in `_app.tsx`.
