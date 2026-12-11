# Repository Guidelines

## Project Structure & Module Organization
- `src/` holds all TypeScript React code: `main.tsx` bootstraps the app, `App.tsx` defines the page layout and Konami/DVD behavior, `AppCard.tsx` renders link cards, `index.css` carries shared styles, `types/` stores shared definitions, and `klaro.d.ts`/`vite-env.d.ts` house ambient typings.
- `public/` contains static assets and favicons referenced by components (e.g., `profile.webp`, `favicon_*`).
- Tooling lives at the root: `vite.config.ts` for bundling, `tsconfig.json` for TypeScript settings, and `biome.json` for lint/format rules.

## Build, Test, and Development Commands
Use `bun` (the lockfile is `bun.lock`).

```sh
bun run dev        # Vite dev server with HMR
bun run build      # Type-check via tsc, then Vite production bundle
bun run preview    # Serve the built bundle locally
bun run check      # Biome static analysis (format + lint checks)
bun run check:fix  # Apply Biome formatting and safe fixes
```

## App Landing Pages
- `/<slug>/` pages for the apps are separate Vite entries: `<slug>/index.html` loads `src/apps/<slug>/main.tsx`. Shared tokens, theme and components are in `src/apps/shared/`, Magic UI components in `src/components/magicui/`, generated data in `src/apps/data.gen.ts`.
- Read `docs/landings.md` before touching them. A page agent edits only `src/apps/<slug>/` and `<slug>/index.html`.

## Coding Style & Naming Conventions
- Language stack: React 19 + TypeScript + Vite. Favor functional components and hooks.
- Indentation follows the current codebase (tabs with trailing commas where Biome applies them).
- Components and files use `PascalCase` (`AppCard.tsx`), functions/hooks/constants use `camelCase` (`useKonami`, `setShowDvdPlayer`), and shared types belong in `types/`.
- Styling is primarily Tailwind utility classes; keep inline styles minimal and scoped. Reuse DaisyUI classes where available.

## Testing Guidelines
- No automated test suite is present yet. When adding tests, prefer Vitest + React Testing Library (works smoothly with Vite) and place specs alongside components or in `src/__tests__/`.
- Keep tests focused on rendered output and behavior of `AppCard` and Konami/DVD toggling; avoid brittle snapshots of Tailwind class lists.

## Commit & Pull Request Guidelines
- Recent history favors short conventional prefixes (`feat:`, `fix:`, `chore:`). Write imperative, concise subjects (≈50 chars) and keep scope narrow.
- For PRs: include a brief summary of intent, mention affected routes/components, add before/after screenshots for UI changes, and list manual checks (e.g., `bun run check`, `bun run build`). Link related issues when relevant.
