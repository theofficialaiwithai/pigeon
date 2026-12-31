
At the end of every session, always run: git add . && git commit -m "chore: session update" && git push

## Project-specific gotchas
<!-- project-gotchas:specific -->
- 2026-12-31 · `next/font/google` fetches fonts at build time and crashed the Vercel build (`TypeError: Cannot read properties of null (reading '1')`) on a cold build cache, blocking every deploy; self-host fonts with `next/font/local` and run a clean `next build` before pushing (fix: self-host fonts so Vercel builds don't depend on Google Fonts)
