# create-fe-arch

[![npm version](https://img.shields.io/npm/v/create-fe-arch)](https://www.npmjs.com/package/create-fe-arch)
[![CI](https://github.com/vladern/frontend-arch-cli/actions/workflows/ci.yml/badge.svg)](https://github.com/vladern/frontend-arch-cli/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict%20ESM-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Biome](https://img.shields.io/badge/Lint%20%26%20Format-Biome-60A5FA)](https://biomejs.dev/)
[![Vitest](https://img.shields.io/badge/Tested%20with-Vitest-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev/)

An interactive TypeScript CLI that guides developers and teams through scaffolding modern frontend projects—recommending the **framework**, **folder architecture**, and **AI-augmented engineering workflow** based on real product requirements rather than dogma.

---

## Preview

```text
┌  create-fe-arch v0.2.0 — Architecture & Agentic Scaffolder
│
◇  Project name (kebab-case):
│  acme-saas
│
◇  Step 1/5 — What is your product?
│  Dynamic Web App / SaaS
│
├  Recommended Framework: Next.js ─────────────────────────────────────────╮
│  Why: App Router, Server Components, Server Actions, and SSR/ISR fit     │
│  dynamic SaaS products that balance interactivity with server rendering. │
╰──────────────────────────────────────────────────────────────────────────╯
◇  Choose framework:
│  Next.js (Recommended)
│
◇  Step 2/5 — What is your domain complexity?
│  Complex domain or multiple sources
│
◇  Step 3/5 — Choose AI mode & quality rigor:
│  Production / Strict TDD
│
◇  Step 4/5 — Choose styling & theme:
│  Modern Vanilla CSS (Recommended) · Ocean (Recommended)
│
◇  Step 5/5 — Choose typography preset:
│  Modern Sans (Inter + JetBrains Mono) (Recommended)
│
└  Ready to build!
```

### Starter Previews by Page Type

Each product nature scaffolds a tailored UI shell, Light/Dark theme tokens, and interactive starter controls—never an empty white page:

#### 1. Public / Marketing Landing (`marketing`)

![Marketing landing starter built with Astro 7, Tailwind CSS v4, emerald theme, and editorial fonts](assets/preview-marketing.png)

#### 2. Dynamic SaaS Storefront (`saas`)

![SaaS storefront starter built with Next.js 16, Vanilla CSS tokens, emerald theme, category filtering, and cart state](assets/preview-storefront.png)

#### 3. Enterprise Backoffice (`enterprise` — Dashboard & Standalone `/login`)

![Enterprise backoffice workspace built with Angular 22, sidebar navigation, KPIs, and inventory table](assets/preview-backoffice.png)

![Enterprise backoffice standalone login route with accessible form validation](assets/preview-backoffice-login.png)

#### 4. Mobile Core Web Vitals Baseline

![Generated Astro marketing starter scoring 100/100/100/100 and 2/2 on Mobile Lighthouse](assets/lighthouse-mobile.jpg)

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
   - **Public / Marketing / SEO-critical site** → **Astro 7** (Zero-JS by default, Islands Architecture, optimal Core Web Vitals).
   - **Dynamic Web App / SaaS / SSR & ISR** → **Next.js 16** (App Router, Server Components, Server Actions, Turbopack).
   - **Enterprise Backoffice / Complex structured state** → **Angular 22** (Signals, native DI with `InjectionToken`/`useFactory`, folder-per-component routing via `app.routes.ts` and separated `.ts`/`.html`/`.css` files, plus a standalone `/login` page with `Sign out` flow in `enterprise` starters across all 3 frameworks).
   - *Explicit Overrides:* You can accept the recommendation or override it explicitly. Every override logs concrete risks and mitigations both in the terminal and in the generated `ARCHITECTURE.md`.
2. **Domain Complexity → Architecture Pattern**
   - **Pragmatic Modular / Feature-Sliced** (`src/features/`, `src/shared/`) for MVPs, medium complexity, and small teams optimizing for delivery speed.
   - **Hexagonal Architecture + DDD (Ports & Adapters)** (`src/layout/`, thin framework router, `src/components/pages/<page>/<section>/{domain,application,infrastructure,ui}`, `src/components/shared/`, `src/shared/{domain,utils}/`) inspired by CodelyTV DDD patterns: Entities (`fromPrimitives`/`toPrimitives`), Value Objects (`ItemTitle`, `ItemPrice`, shared `ValueObject`), `ItemCriteria`, typed Repository Ports, explicit `application/` use cases (`ItemsFinder`, `ItemsByCriteriaSearcher`), and `InMemoryItemRepository`.
3. **Agentic Mode & Quality Rigor → AI & Guardrails Setup**
   - **Fast Prototype / Low-Token Mode** for compact agent docs and minimal ceremony.
   - **Production / Strict TDD + Agentic Guardrails** for full `CLAUDE.md` / `AGENTS.md` protocols, GentleAI-compatible rules (`.gentleai/`), `.mcp.json` templates (with an optional **CodeGraph MCP** opt-in explaining its AST-graph token savings and trade-offs), strict ESLint 10 Flat Config + `eslint-plugin-boundaries` (`shared-domain`, `section-domain`, `section-application`, `section-infrastructure`, `section-ui`) + `eslint-config-prettier/flat`, Prettier + `.editorconfig`, strict TypeScript 6.0 (`exactOptionalPropertyTypes`), baseline `.github/workflows/ci.yml`, `.env.example`, Husky pre-commit hooks, and Vitest 5 + Testing Library (Object Mother `ItemMother`, `ItemRepositoryMock`, and use-case tests). Post-scaffold, the CLI can run `git init` (so Husky activates cleanly), `npm install`, and guided opt-in setup for `gentle-ai` / `codegraph`.
4. **Styling Approach → CSS Strategy**
   - **Tailwind CSS v4 (`@import "tailwindcss"` + `@theme inline`)** recommended for Modular MVPs and Low-Token AI workflows (styles co-located with markup, fast iteration).
   - **Modern Vanilla CSS (`@layer` + `:root` design tokens + logical properties)** recommended for Strict TDD + Hexagonal (zero external styling dependencies and standard web longevity). Explicit overrides log trade-offs in `ARCHITECTURE.md`.
   - **Theme Presets, Light/Dark & Base Hygiene:** Pick from `ocean`, `slate`, or `emerald` with shared semantic tokens, `<meta name="color-scheme" content="light dark">`, anti-FOUC bootstrap, domain-specific starter shells (`marketing`, `saas`, `enterprise`), base accessibility (`skip-link`, `:focus-visible`, `prefers-reduced-motion`), technical SEO (`favicon.svg`, `robots.txt`, meta description), and real 404/error pages.
5. **Typography & Web Font Loading → Self-Hosted Font Strategy**
   - **Editorial Display (`Space Grotesk` + `Inter`)** recommended for `marketing` sites to build brand hierarchy with zero external Google Fonts roundtrips.
   - **Modern UI Sans (`Inter` + `JetBrains Mono`)** recommended for `saas` apps to sharpen UI controls, badges, SKUs, and technical identifiers.
   - **System Font Stack (`system-ui`)** recommended for `enterprise` backoffices for zero download overhead and 0 CLS.
   - Next.js uses built-in `next/font/google`; Astro and Angular self-host variable fonts via `@fontsource-variable/*`. Explicit overrides log trade-offs in `ARCHITECTURE.md`.

---

## Decision Matrix & Trade-offs

### 1. Framework Fit Matrix

| Product Nature | Recommended | Why It Fits | Override Risk If Ignored |
| :--- | :--- | :--- | :--- |
| **Marketing / SEO** | **Astro** | Zero-JS baseline, Islands Architecture, top Core Web Vitals | Choosing Next.js or Angular adds runtime hydration overhead to mostly static pages |
| **Dynamic SaaS** | **Next.js** | App Router, Server Components/Actions, hybrid SSR & ISR | Choosing Astro increases cross-island state friction; Angular trades React SaaS kit velocity |
| **Enterprise Backoffice** | **Angular** | Signals, native DI, cohesive conventions across large teams | Choosing Astro lacks built-in DI/forms; Next.js requires stricter team-enforced conventions |

### 2. Modular vs. Hexagonal Architecture

| Dimension | Pragmatic Modular / Feature-Sliced | Hexagonal Architecture + DDD (Ports & Adapters) |
| :--- | :--- | :--- |
| **Best For** | MVPs, fast-moving product teams, thin-to-medium domain logic | Multiple data sources, critical business invariants, long-lived apps needing framework decoupling |
| **Folder Layout** | `src/features/<name>/`, `src/shared/` | `src/layout/`, router, `src/components/pages/<page>/<section>/{domain,application,infrastructure,ui}`, `src/components/shared/`, `src/shared/{domain,utils}/` |
| **Delivery Speed (Day 1)** | High — minimal files and indirection | Moderate — requires Entities, Value Objects, ports, use cases, adapters, and composition root |
| **Testability of Core Rules** | Good when feature services stay pure | Excellent — use cases, Entities/VOs, Criteria, and presenters test in milliseconds via Object Mothers & Port Mocks |
| **Over-Engineering Risk** | Low (risk is gradual coupling if boundaries erode) | High on simple CRUD apps (pass-through adapters and DTO boilerplate without real payoff) |

> **Rule of thumb:** Start **Modular** unless you already have complex invariants, multiple backends/adapters, or strict compliance/decoupling requirements. If a single feature grows complex later, promote *that slice* to Hexagonal instead of forcing ceremony across every screen.

### 3. Low-Token Mode vs. Strict TDD + Agentic Guardrails

| Dimension | Fast Prototype / Low-Token Mode | Production / Strict TDD + Agentic Guardrails |
| :--- | :--- | :--- |
| **Context Window Budget** | Minimal — compact `CLAUDE.md` and `AGENTS.md` (<1.2 KB each) preserve prompt tokens for fast iteration | Structured — layered instructions (`CLAUDE.md`, `AGENTS.md`, `.gentleai/rules/`) give agents explicit architectural invariants |
| **AI Verification Loop** | Lightweight (`eslint .` with framework plugin + `boundaries` + `typecheck`) | Automated TDD gate (`Vitest` + `Testing Library` + strict ESLint 10 + `boundaries` + strict `tsconfig.json` + `.husky/pre-commit`) |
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

## Releasing

`create-fe-arch` publishes to **npmjs.org** via [`.github/workflows/release.yml`](.github/workflows/release.yml) with npm provenance whenever a GitHub Release is published:

1. Bump the version with `npm version patch|minor|major` (keep `vX.Y.Z` matching `package.json`).
2. Push the commit and tag (`git push --follow-tags`).
3. Create and publish the matching GitHub Release `vX.Y.Z` (requires an `NPM_TOKEN` repository secret or npm Trusted Publishing configured on npmjs.org).

## License

MIT
