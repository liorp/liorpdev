# CTO Profile Repositioning

## Goal

Reposition the existing terminal portfolio from an individual-contributor
software-engineer profile to a hands-on technology-leadership profile without
changing its visual identity or interaction model.

## Public Copy

- Role: `CTO at Stealth`
- Shell: `zsh 6.7`
- Specialty: `AI Systems & Platforms`
- About:
  - `Building AI-native products and the platforms behind them.`
  - `I lead technology from zero to production — setting direction, building teams, and staying close to the code.`
  - `Hands-on builder. Systems thinker. Operator.`
- Metadata description:
  - `CTO at Stealth building AI-native products, teams, and platforms`
- Skills:
  - `AI/ML`
  - `LLMs & Agents`
  - `Systems Architecture`
  - `Platform Engineering`
  - `Engineering Leadership`
  - `Product Strategy`
  - `Python`
  - `TypeScript`
  - `PostgreSQL`
  - `Kubernetes`
  - `Cloud Infrastructure`

## Implementation

Update the startup terminal in `src/App.tsx`, the interactive `neofetch` and
`about` command output in `src/util/commandHandler.tsx`, the shared skill list
in `src/const/projects.ts`, and the search/social description in `index.html`.

The interactive skills command will consume the existing shared `skills`
export instead of maintaining a second list. Role, shell, specialty, and about
copy remain inline because introducing a profile configuration layer for a few
static strings would add more structure than this site needs.

## Behavior and Failure Handling

No runtime behavior, data flow, external integration, or user input handling
changes. Both the animated startup output and later interactive commands must
show the same profile.

## Verification

- Search the repository to confirm the old `Software Engineer`, `zsh 5.9`, and
  `AI Agents Manager` profile values are gone from public surfaces.
- Run `bun run check`.
- Run `bun run build`.
- Visually inspect the startup terminal and the interactive `neofetch`,
  `about`, and `skills` commands at desktop and mobile widths.

## Out of Scope

- Terminal layout, animation, styling, projects, social links, and imagery.
- Naming the stealth company or adding confidential details.
- New components, dependencies, or a broader content-management abstraction.
