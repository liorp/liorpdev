# CTO Profile Repositioning Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Present Lior consistently as a hands-on `CTO at Stealth` across the terminal portfolio.

**Architecture:** Keep the current React terminal and command handler intact. Replace public profile copy in its existing render paths, reuse the existing shared `skills` export in the interactive command handler, and update HTML metadata without adding a profile configuration layer.

**Tech Stack:** React 19, TypeScript, Vite, Biome, Bun

## Global Constraints

- Role must be exactly `CTO at Stealth`.
- Shell must be exactly `zsh 6.7`.
- Specialty must be exactly `AI Systems & Platforms`.
- Do not identify the stealth company or add confidential details.
- Do not change layout, animation, styling, projects, social links, or imagery.
- Add no components, dependencies, or content-management abstraction.

---

### Task 1: Reposition the Public Profile

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/util/commandHandler.tsx`
- Modify: `src/const/projects.ts`
- Modify: `index.html`

**Interfaces:**
- Consumes: the existing `skills: string[]` export from `src/const/projects.ts` through `src/const/index.ts`
- Produces: consistent startup and interactive terminal copy, shared skill rendering, and matching page metadata

- [ ] **Step 1: Confirm the stale public copy is present**

Run:

```bash
rg -n 'Software Engineer|zsh 5\.9|AI Agents Manager|Building at the intersection' src index.html
```

Expected: matches in `src/App.tsx`, `src/util/commandHandler.tsx`, and `index.html`.

- [ ] **Step 2: Update the startup terminal**

In `src/App.tsx`, set the rendered values to:

```tsx
<span className="text-[#888]">CTO at Stealth</span>
<span className="text-[#888]">zsh 6.7</span>
<span className="text-[#888]">AI Systems & Platforms</span>
```

Replace the three-line about output with:

```tsx
Building AI-native products and the platforms behind them.
<br />I lead technology from zero to production — setting direction, building
teams, and staying close to the code.
<br />
Hands-on builder. Systems thinker. Operator.
```

- [ ] **Step 3: Update interactive terminal commands**

In `src/util/commandHandler.tsx`, import the existing shared skill list:

```tsx
import { LIOR_ASCII, skills } from "../const";
```

Use the same role, shell, specialty, and about copy from Step 2. Replace the
inline skills array with:

```tsx
{skills.map((skill) => (
	<span key={skill} className="skill-tag">
		{skill}
	</span>
))}
```

- [ ] **Step 4: Replace the shared skill list**

In `src/const/projects.ts`, set `skills` to:

```ts
export const skills = [
	"AI/ML",
	"LLMs & Agents",
	"Systems Architecture",
	"Platform Engineering",
	"Engineering Leadership",
	"Product Strategy",
	"Python",
	"TypeScript",
	"PostgreSQL",
	"Kubernetes",
	"Cloud Infrastructure",
];
```

- [ ] **Step 5: Update search and social metadata**

In `index.html`, set both description values to:

```html
content="CTO at Stealth building AI-native products, teams, and platforms"
```

- [ ] **Step 6: Verify the content contract**

Run:

```bash
rg -n 'Software Engineer|zsh 5\.9|AI Agents Manager|Building at the intersection' src index.html
```

Expected: no matches.

Run:

```bash
rg -n 'CTO at Stealth|zsh 6\.7|AI Systems & Platforms|Building AI-native products' src index.html
```

Expected: the new profile appears in the startup terminal, interactive terminal,
and metadata.

### Task 2: Verify and Publish

**Files:**
- Modify: none

**Interfaces:**
- Consumes: the completed Task 1 working tree
- Produces: a verified commit and ready-for-review GitHub pull request

- [ ] **Step 1: Install the frozen dependency graph**

Run:

```bash
bun install --frozen-lockfile
```

Expected: exit code 0 and no lockfile changes.

- [ ] **Step 2: Run static checks**

Run:

```bash
bun run check
```

Expected: exit code 0 with no Biome errors.

- [ ] **Step 3: Build the production bundle**

Run:

```bash
bun run build
```

Expected: TypeScript and Vite exit 0.

- [ ] **Step 4: Verify rendered desktop and mobile output**

Run:

```bash
bun run dev --host 127.0.0.1
```

Open the local site and confirm the startup profile plus interactive `neofetch`,
`about`, and `skills` outputs at desktop and mobile widths. Stop the server
after verification.

- [ ] **Step 5: Commit the implementation**

Run:

```bash
git add src/App.tsx src/util/commandHandler.tsx src/const/projects.ts index.html
git commit -m "feat: reposition profile for CTO role"
```

- [ ] **Step 6: Push and open the pull request**

Push the feature branch, open a ready-for-review PR targeting `main`, include
the local verification results, and monitor every reported GitHub check until
all required checks pass.
