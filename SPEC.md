# Frontend Architecture CLI (`create-fe-arch`) — Specification

## 1. Goal

Build an interactive TypeScript CLI (runnable via `npx` / `pnpx`) that guides developers and teams through scaffolding a modern frontend project—recommending the **framework**, **folder architecture**, and **AI-augmented engineering workflow** based on actual product requirements rather than dogma.

## 2. Tech Stack & Quality Bar

- **Language:** Strict TypeScript (`strict: true`, ESM).
- **Terminal UI:** `@clack/prompts` (lightweight, modern, zero bloat).
- **Testing:** `Vitest` (unit tests for the decision engine + integration tests scaffolding real projects in temporary directories).
- **Linting / Formatting:** Biome or ESLint flat config.
- **CI/CD:** GitHub Actions workflow running lint, typecheck, and Vitest on every push/PR, with a passing badge in `README.md`.
- **Methodology:** Strict TDD (write failing tests for the decision engine and scaffolders before implementation).

## 3. Interactive Decision Tree

### Step 1 — Product Nature → Framework Recommendation
- **Public / Marketing / SEO-critical site** → Recommends **Astro** (Zero-JS by default, Islands Architecture, optimal Core Web Vitals).
- **Dynamic Web App / SaaS / SSR & ISR** → Recommends **Next.js** (App Router, Server Actions, React ecosystem).
- **Enterprise Backoffice / Complex structured state** → Recommends **Angular** (Signals, native DI, scalable team architecture).
*(Allow the user to accept the recommendation or override it explicitly, logging the trade-off.)*

### Step 2 — Domain Complexity → Architecture Pattern
- **Pragmatic Modular / Feature-Sliced:** Recommended for MVPs, medium complexity, or small teams prioritizing delivery speed without unnecessary boilerplate.
- **Hexagonal Architecture (Ports & Adapters):** Generates vertical-slice frontend folders (`layout/`, framework router, `components/pages/<page>/<section>/{ui,domain,infrastructure}` with optional `application/` on-demand, `components/shared/`, `shared/utils/`) with typed interfaces and dependency inversion. Recommended for multiple data sources, critical business rules, or strict framework decoupling.

### Step 3 — Agentic Mode & Quality Rigor → AI & Guardrails Setup
- **Mode 1: Fast Prototype / Low-Token Mode**
  - Compact, direct `CLAUDE.md` / `AGENTS.md` to minimize context token consumption.
  - Minimal linter config and structure optimized for rapid iteration and early visual validation.
- **Mode 2: Production / Strict TDD + Agentic Guardrails**
  - Detailed architecture rules and TDD protocols for AI agents (`CLAUDE.md`, `AGENTS.md`, **GentleAI**-compatible structure, and **MCP** config templates).
  - Strict linter (Biome or ESLint flat config), strict `tsconfig.json`, pre-commit hooks, and unit/integration test setup (**Vitest + Testing Library**) to validate AI-generated code automatically.

## 4. Deliverables

1. Working CLI runnable locally and via `npx` / `pnpx` (`bin` configured in `package.json`).
2. Pure, well-tested decision engine (`src/engine/`) separated from CLI I/O (`src/cli/`) and template generation (`src/generators/`).
3. Unit tests for all decision combinations + integration tests verifying generated file trees in `os.tmpdir()`.
4. `.github/workflows/ci.yml` running `lint`, `typecheck`, and `test`.
5. Polished English `README.md` including:
   - Terminal screenshot/GIF placeholder & quick start (`npx ...`).
   - **Decision Matrix & Trade-offs** (when Hexagonal adds value vs. over-engineering; how Low-Token vs. Strict TDD modes manage AI context).
   - GitHub Actions passing badge.
