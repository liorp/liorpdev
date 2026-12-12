# App landing pages

One landing page per app at `liorp.dev/<slug>/`, for eight apps: `evade`, `taleme`, `offcut`,
`cashout`, `heatcheck`, `cuecard`, `acreage`, `deepwave`. The contract for each page is
`~/Web/apps/app-machine/LANDING_BRIEF.md`. Copy rules are `~/Web/apps/app-machine/COPY.md`. This file is how the
code fits together.

## The rule

A page agent edits only `src/apps/<their slug>/` and `<their slug>/index.html`.

Everything else is shared: `src/apps/shared/`, `src/components/magicui/`, `src/lib/`, `src/apps/data.gen.ts`,
`vite.config.ts`, `package.json`, the home page, `public/`. If a shared piece is wrong or missing, tell the lead
instead of changing it, because other pages depend on it. Two additive exceptions: adding a Magic UI
component and adding a screenshot to `public/<slug>/` (both below). Do not commit, push or deploy.

## How the pieces fit

```
<slug>/index.html              entry HTML: static head tags, <noscript> support text, loads the script below
src/apps/<slug>/main.tsx       imports app.css and fonts, mounts the page
src/apps/<slug>/...            the page itself. Yours.
src/apps/shared/               tokens, theme, fonts, shared components (import from "../shared")
src/apps/shared/app.css        Tailwind 4 + design tokens + Magic UI animations, for app pages only
src/apps/data.gen.ts           generated facts for all apps. Never edit by hand
src/components/magicui/        Magic UI components, installed with the shadcn CLI
src/lib/utils.ts               cn() = clsx + tailwind-merge, aware of the app tokens
public/<slug>/                 icon.png, s1.jpg to s4.jpg (real screenshots, 506x1100)
scripts/shot.mjs               headless Chrome screenshot at an exact viewport, with console errors
vite.config.ts                 multi-page build: every src/apps/<slug>/main.tsx with a <slug>/index.html is an entry
```

The home page (`index.html`, `src/main.tsx`, `src/index.css`) and the static pages in `public/support`,
`public/privacy`, `public/terms` are separate and unchanged. The two stylesheets do not see each other's classes.

### Free web tools

Each free tool is a section on its app page at `/<slug>/#tool`. Place the controls in
`shared/ToolSection.tsx` via its children after the hero or features. The tool title is
the search phrase (H2), followed by the direct answer, controls, steps and questions.
Reserve room for results and use `useToolCore` to defer WASM until the section enters view.

The factory reads `faq.json` under `_pages.<slug>` for the introduction and optional tool.
Run the generator after changes to the listing, copy, prices or sales. It refreshes
the app's canonical metadata, JSON-LD, FAQs, sitemap, robots.txt and llms.txt.
Keep font preloads outside the generated blocks and the share image in `public/<slug>/share.jpg`.

The checked-in WASM modules
keep the site build independent of the native repos. After a core change, rebuild
with wasm-pack and the app checkout at `~/Web/apps/<slug>/core`. Run from the site root.

```sh
sh src/apps/acreage/build-wasm.sh
sh src/apps/cashout/build-wasm.sh
sh src/apps/cuecard/build-wasm.sh
sh src/apps/offcut/wasm/rebuild.sh && bun src/apps/offcut/wasm/check.mjs
sh src/apps/heatcheck/wasm/rebuild.sh && node src/apps/heatcheck/check-thresholds.mjs
```

### Entry HTML

`<slug>/index.html` has two generated blocks, between `<!-- gen:head -->` and `<!-- gen:noscript -->` markers.
`site_build.py` rewrites them from the store listing (title, description, canonical, Open Graph, icon, the
Smart App Banner once the app is live, and a no-JavaScript block with the app name, one line and the support
email). Leave those blocks alone. Everything outside the markers is yours: add `theme-color`, a font preload,
an inline `<style>html{background:#...}</style>` to avoid a flash before React mounts. Use absolute URLs
(`/evade/s1.jpg`, never `s1.jpg`), because the page is served at both `/evade` and `/evade/`. Tailwind does not
scan the entry HTML, so use plain CSS there.

### Data

```ts
import { apps } from "../shared";
const app = apps.evade;
```

`app` has `name`, `shortName`, `subtitle`, `pitch`, `description` (the store description as sections of
paragraphs and lists), `prices`, `appStoreId`, `storeUrl` (null until the app is live), `accent`, `icon`,
`screenshots` (`src`, `width`, `height`, `caption`), `support` (how to use it, purchases, refunds, contact) and
`questions` (the few picked questions the page shows, from `faq.json` `_pages.<slug>.questions`). The full support
text as questions goes to `public/support/index.html` under `#<slug>`, not into the page data. Those questions are in
`~/Web/apps/app-machine/faq.json`: each one names the support lines that answer it, and the answers are those lines
unchanged. After an app's support text changes, check the script's `faq.json:` warnings and update that file.
One question list per page: keep the picked questions few, and put everything else on /support/.
Rich text is structured data. Render it with `<RichText blocks={...} />`, or read it with `plain()`. Helpers:
`priceRows(app)`, `hasPro(app)`, `otherApps(slug)`, `usd(n)`, `supportEmail`.

To refresh the data after a listing, price or screenshot changes:

```sh
python3 ~/Web/apps/app-machine/site_build.py --site ~/Web/liorpdev          # all apps
python3 ~/Web/apps/app-machine/site_build.py --site ~/Web/liorpdev acreage  # also refresh one app's images
```

It writes `src/apps/data.gen.ts`, `public/<slug>/icon.png` and `s1..s4.jpg`, the marked blocks in each entry
HTML, and the app lists in `public/support` and `public/privacy`. For a slug with no entry yet it also creates
`<slug>/index.html` and a placeholder `src/apps/<slug>/main.tsx`. Need a fifth screenshot: resize it yourself
into `public/<slug>/` with another name (`sips -Z 1100 -s format jpeg in.png --out public/<slug>/extra1.jpg`).

### Theme

A `Theme` is a palette (`bg`, `surface`, `text`, `muted`, `line`, `accent`, `onAccent`), fonts (`display`,
`body`, optional `mono`), a `scheme` (`light` or `dark`) and optional radii. Every shared component takes
`theme` and scopes it to its own root, so one section can use a different palette. Start from
`darkTheme(accent, overrides)` or `lightTheme(accent, overrides)`, or write the object by hand. Keep it in
`src/apps/<slug>/theme.ts`.

The theme becomes CSS variables, and `app.css` turns them and the shared scales into Tailwind utilities:

| Kind | Utilities |
|---|---|
| Colour | `bg-app-bg` `bg-app-surface` `text-app-text` `text-app-muted` `border-app-line` `bg-app-accent` `text-app-on-accent` |
| Type scale | `text-app-hero` `text-app-title` `text-app-heading` `text-app-lead` `text-app-body` `text-app-small` `text-app-label` |
| Fonts | `font-app-display` `font-app-body` `font-app-mono` |
| Spacing | `px-app-gutter` `py-app-section` `gap-app-stack` `gap-app-gap` (any spacing utility takes these names) |
| Width | `max-w-app` (72rem page) `max-w-app-text` (40rem text) |
| Radius | `rounded-app-sm` `rounded-app` `rounded-app-lg` `rounded-app-button` |

The accent is a fill colour. Put `onAccent` text on it. Do not set body text in the accent on a light page.
Magic UI's own colour names (`bg-background`, `text-muted-foreground`, `bg-primary` ...) are mapped onto the
same palette, and its `dark:` styles turn on when `scheme` is `"dark"`.

### Fonts

No Google Fonts request is needed. `src/apps/shared/fonts.ts` has system stacks (`systemFonts`) and seven
self-hosted pairings (`pairings`) from `@fontsource-variable/*`, already installed, `font-display: swap`:
Bricolage Grotesque + Hanken Grotesk, Unbounded + Onest, Big Shoulders Display + Public Sans, Newsreader +
Figtree, Archivo, Schibsted Grotesk + Martian Mono, Fredoka + Figtree. Import the packages in your `main.tsx`
and put the pairing in your theme. Only what you import ships. Mixing faces across pairings is fine.
If none fits, ask the lead for another `@fontsource-variable/<name>` package. If a face only exists on Google
Fonts, load it in your entry HTML with `preconnect` to `fonts.googleapis.com` and `fonts.gstatic.com` and
`&display=swap`.

### Shared components

All from `"../shared"`. All take `theme`, and `className` for local styling.

| Component | Use |
|---|---|
| `Page` | The shell. Sets the theme, paints the canvas, adds a skip link to `<main id="main">`. |
| `TopBar` | 1. Optional winter-sale ribbon (top, sticky), then app name, anchors to `#features` `#price` `#support`, store button. The ribbon + header stick as one stack. |
| `StoreButton` | "Download on the App Store" when `app.storeUrl` exists, "Coming to the App Store" until then. |
| `PhoneFrame` | A real screenshot in a device frame. Sized, lazy by default, `priority` for the hero. |
| `Section` | The section rhythm: band, container, optional `title` and `intro`. Give the features one `id="features"`. |
| `Steps` | 3. How it works: steps with `title`, `body`, `shot`. |
| `FeatureGrid` | 4. Features with `tier: "free" \| "pro"`. |
| `PriceTable` | 5. A whole section (`id="price"`). Pro Yearly is featured with its trial. |
| `Support` | 6. A whole section (`id="support"`). The contact email and links are always visible. Then `app.questions` as an accordion on native `<details>` (first one open) and a link to `/support/#<slug>` with every support question. The page's only question list. Apple reviews it. |
| `Footer` | 7. Privacy, terms, support, email, the other six apps, copyright. |
| `RichText`, `Runs` | Render generated paragraphs, lists, links. |

The hero (2) is not shared. Each page builds its own around its signature interaction.

Restyle through `theme` and `className` first. If a page needs a different layout for a shared section, build
it in your folder on the same data (`priceRows(app)`, `app.support`) and keep the section order, the ids and the
facts. The wording in `priceRows` already follows COPY.md.

### The example

`src/apps/evade/` is the wiring reference: `main.tsx` (CSS, fonts, mount), `theme.ts`, and `EvadePage.tsx`,
which uses every shared component in the brief's order with real data. It is a placeholder with no design.
The other six entries render the same thing generically through `src/apps/shared/placeholder.tsx`, which stays
as the reference after Evade's page is replaced. Each placeholder shows a notice and sets `noindex`. When you
build your page, replace your `main.tsx` and drop `PlaceholderNotice`.

## Run it

Use bun. Each agent takes its own port.

```sh
bun install
bun run dev -- --port 5181 --strictPort      # http://localhost:5181/<slug>/
bun run check                                # Biome. bun run check:fix to format
bun run build                                # tsc, then vite build into dist/
bun run preview -- --port 5191 --strictPort  # serves dist/
```

`/<slug>` and `/<slug>/` both work in dev, in preview and on Vercel. Vercel serves a static
`<dir>/index.html` at both forms when `trailingSlash` is unset in `vercel.json`, which it is. Vite does not do
that by itself, so the `directory-index` plugin in `vite.config.ts` does it for dev and preview. Unknown paths
fall back to the home page locally and are 404 on Vercel.

`dist/` is shared by everyone in this worktree. If two agents build at once, one preview may briefly serve the
other's build. Rebuild before your final check.

## Add a Magic UI component

Installed: `marquee`, `bento-grid`, `blur-fade`, `text-animate`, `number-ticker`, `border-beam`,
`shimmer-button`, `magic-card`, `dot-pattern`, `grid-pattern`, `particles`, `ripple`, `iphone`,
`animated-list`, `scroll-progress`, `animated-shiny-text` (plus shadcn's `button`, which `bento-grid` uses).
Import them from `@/components/magicui/<name>`. They animate with `motion` (`import { motion } from "motion/react"`).

To add one (catalogue at https://magicui.design/docs/components):

```sh
bunx --bun shadcn@latest add @magicui/<name>
bun run check:fix && bun run build
```

`components.json` points the CLI at `src/components/magicui/` and at `src/apps/shared/app.css`, so the home
page CSS is never touched. The CLI may add an animation to `app.css` and a dependency to `package.json`. That is
expected. Rules: add, never overwrite (answer no if it asks to replace an existing file). Run it when nobody
else is installing. Do not edit a component in `src/components/magicui/` for your page. Wrap it or copy it into
your folder. Known CLI slips to fix by hand if they come back: an import of `cn` from `"cn"` (should be
`@/lib/utils`) and `NodeJS.Timeout` (use `ReturnType<typeof setTimeout>`). The folder is excluded from Biome.

Respect `prefers-reduced-motion`. Several of these components loop. Gate them with
`useReducedMotion()` from `motion/react` or a `motion-reduce:` class.

## Screenshots at 390x844 and 1440x900

Headless Chrome will not make a window narrower than 500 px, so `--window-size=390,844` gives a 500 px layout.
`scripts/shot.mjs` sets the viewport through DevTools device emulation instead, which gives a true 390 px
mobile viewport with touch. It has no dependencies.

```sh
node scripts/shot.mjs http://localhost:5181/evade/ /tmp/evade-390.png                  # 390x844 phone, 2x
node scripts/shot.mjs http://localhost:5181/evade/ /tmp/evade-1440.png --desktop       # 1440x900
node scripts/shot.mjs http://localhost:5181/evade/ /tmp/evade-390-full.png --full      # whole page
node scripts/shot.mjs http://localhost:5181/evade/ /tmp/evade-360.png --width 360 --height 780
node scripts/shot.mjs http://localhost:5181/evade/ /tmp/evade-rm.png --reduced-motion
```

It also prints console errors, uncaught exceptions, failed requests and horizontal overflow, and exits 1 when
it finds any. Options: `--wait <ms>` (default 1500) before the capture. Then open the PNG and look at it.

Without the script, the same trick by hand is an iframe: screenshot a small local HTML file that holds
`<iframe src="http://localhost:5181/evade/" width="390" height="844">` at `--window-size=600,900`. The page
inside the iframe lays out at 390 px.

To drive the signature interaction, use the Playwright MCP tools or a one-off script with the same DevTools
calls (`Input.dispatchTouchEvent`, `Input.dispatchMouseEvent`).

## Impeccable

The design skill is in `.claude/skills/impeccable/` (copied by hand, version 4.13.8, no hook installed). Read
`SKILL.md` and `reference/craft-floor.md` before designing. Its telemetry is off for this project
(`.impeccable/config.json` has `"telemetry": false`), which also means the skill fetches no catalogue directions.

Run the detector on your rendered page and fix what it finds:

```sh
DO_NOT_TRACK=1 npx impeccable detect http://localhost:5181/<slug>/
```

It needs the dev or preview server running and uses the installed Chrome. Exit code 2 means findings, 1 means
the page could not be scanned. On the Evade placeholder it reports `oversized-h1`, which is correct: the
placeholder sets a full sentence at hero size. `npx impeccable detect --list-rules` lists every rule.
`npx impeccable detect src/apps/<slug>/` scans source without a browser, with fewer rules.

## Before you report

1. Screenshots at 390x844 and 1440x900, looked at.
2. `node scripts/shot.mjs` prints no problems at both sizes, for `/<slug>` and `/<slug>/`.
3. `npx impeccable detect` findings fixed.
4. `bun run check` and `bun run build` pass. `bun run preview`, then both URL forms return 200:
   `curl -s -o /dev/null -w '%{http_code}\n' http://localhost:5191/<slug> http://localhost:5191/<slug>/`
