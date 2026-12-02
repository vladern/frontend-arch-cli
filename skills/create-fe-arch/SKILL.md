---
name: create-fe-arch
description: "Trigger: scaffold frontend, new frontend project, create-fe-arch, Astro, Next.js, Angular, hexagonal vs modular. Recommend and scaffold frontend architecture with AI guardrails."
license: MIT
metadata:
  author: "vladern"
  version: "1.0"
---

## Activation Contract

Activate when the user wants to:
- Start or scaffold a new frontend project (Astro, Next.js, or Angular).
- Decide between Pragmatic Modular / Feature-Sliced and Hexagonal (Ports & Adapters) architecture.
- Configure AI-augmented guardrails (Low-Token vs. Strict TDD + Biome + Vitest + GentleAI / MCP).

Do not activate for backend-only services or edits to an already-scaffolded codebase.

## Hard Rules

- Never pick a framework or architecture dogmatically; map directly from product nature and domain complexity using the Decision Gates below.
- If the user overrides a recommendation, state the concrete trade-off and mitigation explicitly.
- Prefer running the `create-fe-arch` CLI or its programmatic API (`src/engine/` + `src/generators/`) over hand-writing boilerplate.
- Never overwrite a non-empty target directory without explicit user confirmation (`--overwrite`).

## Decision Gates

| Input | Recommendation | Rationale |
|-------|----------------|-----------|
| Marketing / SEO / Content site | **Astro** | Zero-JS baseline, Islands Architecture, top Core Web Vitals |
| Dynamic SaaS / SSR & ISR | **Next.js** | App Router, Server Components/Actions, React ecosystem |
| Enterprise Backoffice / Complex state | **Angular** | Signals, native DI, cohesive team conventions |
| MVP / thin-to-medium domain | **Modular** | `src/features/`, `src/shared/` — fast day-1 delivery |
| Multiple data sources / critical invariants | **Hexagonal** | `src/domain/`, `src/application/`, `src/infrastructure/`, `src/ui/` |
| Rapid visual prototype | **Low-Token Mode** | Compact `CLAUDE.md` / `AGENTS.md`, minimal ceremony |
| Production / team codebase | **Strict TDD Mode** | Full `CLAUDE.md`, `.gentleai/`, `.mcp.json`, Biome, Vitest, pre-commit hooks |

## Execution Steps

1. Identify product nature, domain complexity, and agentic quality mode from the user's request (ask at most one focused question if missing).
2. State the recommended combination `(framework, architecture, mode)` and any override trade-offs.
3. Run the CLI in the target parent directory:
   - `npx create-fe-arch <project-name>` (or `create-fe-arch <project-name>` if globally linked).
   - Non-interactive programmatic generation: import `planBlueprint` and `composeFiles` from `create-fe-arch`.
4. Verify the generated project structure (`ARCHITECTURE.md`, `CLAUDE.md`, `AGENTS.md`, `package.json`) and report the next commands (`npm install`, `npm test`).

## Output Contract

Return:
- Selected `(framework, architecture, mode)` and why (plus override risks if any).
- Target path of the scaffolded project and key generated files.
- Exact next commands to install and verify.

## References

- `README.md` — full decision matrix, trade-offs, and CLI flags.
- `src/engine/rules.ts` — canonical recommendation rules.
