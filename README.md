# create-fe-arch

[![CI](https://github.com/vladern/frontend-arch-cli/actions/workflows/ci.yml/badge.svg)](https://github.com/vladern/frontend-arch-cli/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict%20ESM-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Biome](https://img.shields.io/badge/Lint%20%26%20Format-Biome-60A5FA)](https://biomejs.dev/)
[![Vitest](https://img.shields.io/badge/Tested%20with-Vitest-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev/)

An interactive TypeScript CLI that guides developers and teams through scaffolding modern frontend projects—recommending the **framework**, **folder architecture**, and **AI-augmented engineering workflow** based on real product requirements rather than dogma.

---

## Preview

<!-- Replace with your terminal GIF or screenshot (e.g., recorded with Charmbracelet VHS or asciinema) -->
![create-fe-arch terminal walkthrough](docs/assets/demo-placeholder.gif)

```text
┌  create-fe-arch v0.1.0 — Architecture & Agentic Scaffolder
│
◇  Project name (kebab-case):
│  acme-saas
│
◇  Step 1/3 — What is the nature of your product?
│  Dynamic Web App / SaaS / SSR & ISR
│
├  Recommended Framework: Next.js ─────────────────────────────────────────╮
│  App Router, Server Components, Server Actions, and SSR/ISR fit dynamic  │
│  SaaS products that balance rich interactivity with server rendering.    │
╰──────────────────────────────────────────────────────────────────────────╯
◇  Accept recommended framework (Next.js)? › Yes
│
◇  Step 2/3 — What is your domain complexity?
│  Multiple data sources, critical business rules, or strict decoupling
│  → Recommends Hexagonal Architecture (Ports & Adapters)
│
◇  Step 3/3 — Choose AI Agentic Mode & Quality Rigor:
│  Production / Strict TDD + Agentic Guardrails
│
└  Ready to build!
```

---

## Quick Start

Run directly with `npx` or `pnpx` (Node.js `>=20`):

```bash
npx create-fe-arch
```

```bash
pnpx create-fe-arch my-app
```

### CLI Options

| Flag | Description |
| :--- | :--- |
| `[project-name]` | Optional initial project name / target directory |
| `-f, --overwrite` | Allow scaffolding into a non-empty target directory |
| `-h, --help` | Print CLI usage instructions |
| `-v, --version` | Print installed version |

---

## Interactive Decision Tree

1. **Product Nature → Framework Recommendation**
   - **Public / Marketing / SEO-critical site** → **Astro** (Zero-JS by default, Islands Architecture, optimal Core Web Vitals).
   - **Dynamic Web App / SaaS / SSR & ISR** → **Next.js** (App Router, Server Actions, React ecosystem).
   - **Enterprise Backoffice / Complex structured state** → **Angular** (Signals, native DI, scalable team conventions).
   - *Explicit Overrides:* You can accept the recommendation or override it explicitly. Every override logs concrete risks and mitigations both in the terminal and in the generated `ARCHITECTURE.md`.
2. **Domain Complexity → Architecture Pattern**
   - **Pragmatic Modular / Feature-Sliced** (`src/features/`, `src/shared/`) for MVPs, medium complexity, and small teams optimizing for delivery speed.
   - **Hexagonal Architecture (Ports & Adapters)** (`src/domain/`, `src/application/`, `src/infrastructure/`, `src/ui/`) with typed ports and dependency inversion for complex business logic or multiple data sources.
3. **Agentic Mode & Quality Rigor → AI & Guardrails Setup**
   - **Fast Prototype / Low-Token Mode** for compact agent docs and minimal ceremony.
   - **Production / Strict TDD + Agentic Guardrails** for full `CLAUDE.md` / `AGENTS.md` protocols, GentleAI-compatible rules (`.gentleai/`), `.mcp.json` templates, strict Biome + `tsconfig.json`, pre-commit hooks, and Vitest + Testing Library.

---

## Decision Matrix & Trade-offs

### 1. Framework Fit Matrix

| Product Nature | Recommended | Why It Fits | Override Risk If Ignored |
| :--- | :--- | :--- | :--- |
| **Marketing / SEO** | **Astro** | Zero-JS baseline, Islands Architecture, top Core Web Vitals | Choosing Next.js or Angular adds runtime hydration overhead to mostly static pages |
| **Dynamic SaaS** | **Next.js** | App Router, Server Components/Actions, hybrid SSR & ISR | Choosing Astro increases cross-island state friction; Angular trades React SaaS kit velocity |
| **Enterprise Backoffice** | **Angular** | Signals, native DI, cohesive conventions across large teams | Choosing Astro lacks built-in DI/forms; Next.js requires stricter team-enforced conventions |

### 2. Modular vs. Hexagonal Architecture

| Dimension | Pragmatic Modular / Feature-Sliced | Hexagonal Architecture (Ports & Adapters) |
| :--- | :--- | :--- |
| **Best For** | MVPs, fast-moving product teams, thin-to-medium domain logic | Multiple data sources, critical business invariants, long-lived apps needing framework decoupling |
| **Folder Layout** | `src/features/<name>/`, `src/shared/` | `src/domain/`, `src/application/`, `src/infrastructure/`, `src/ui/` |
| **Delivery Speed (Day 1)** | High — minimal files and indirection | Moderate — requires defining ports, adapters, and composition root |
| **Testability of Core Rules** | Good when feature services stay pure | Excellent — domain and use cases test in milliseconds with zero framework/network mocks |
| **Over-Engineering Risk** | Low (risk is gradual coupling if boundaries erode) | High on simple CRUD apps (pass-through adapters and DTO boilerplate without real payoff) |

> **Rule of thumb:** Start **Modular** unless you already have complex invariants, multiple backends/adapters, or strict compliance/decoupling requirements. If a single feature grows complex later, promote *that slice* to Hexagonal instead of forcing ceremony across every screen.

### 3. Low-Token Mode vs. Strict TDD + Agentic Guardrails

| Dimension | Fast Prototype / Low-Token Mode | Production / Strict TDD + Agentic Guardrails |
| :--- | :--- | :--- |
| **Context Window Budget** | Minimal — compact `CLAUDE.md` and `AGENTS.md` (<1.2 KB each) preserve prompt tokens for fast iteration | Structured — layered instructions (`CLAUDE.md`, `AGENTS.md`, `.gentleai/rules/`) give agents explicit architectural invariants |
| **AI Verification Loop** | Lightweight (`biome check` + `typecheck`) | Automated TDD gate (`Vitest` + `Testing Library` + strict Biome + strict `tsconfig.json` + `.husky/pre-commit`) |
| **MCP & Ecosystem Setup** | Omitted to keep repository lean | Generates `.mcp.json` and GentleAI-compatible `.gentleai/config.json` out of the box |
| **Failure Mode** | AI agents may drift across architectural boundaries or skip edge-case tests in large codebases | Slightly slower initial prototyping due to mandatory Red-Green-Refactor cycles |

---

## Repository Architecture

Built with strict TypeScript (ESM) following **Functional Core, Imperative Shell**:

```text
src/
├── engine/       # Pure, deterministic decision rules, override trade-offs, and blueprint planner (zero I/O)
├── generators/   # Pure virtual file composer (12 framework × architecture × mode combos) + safe fs writer
├── cli/          # Thin interactive terminal shell powered by @clack/prompts
└── index.ts      # Programmatic API exports
```

---

## Development

```bash
npm install
npm run lint        # Biome lint & format check
npm run typecheck   # Strict TypeScript check
npm test            # Vitest unit + os.tmpdir() integration tests
npm run build       # Compile ESM output to dist/
npm run dev         # Run interactive CLI directly via tsx
```

## License

MIT
