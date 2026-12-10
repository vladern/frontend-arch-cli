import type { ArchitectureBlueprint } from "../../engine/index.js";
import type { GeneratorContribution, VirtualFile } from "../types.js";

function buildBoundaryRules(blueprint: ArchitectureBlueprint): string {
  if (blueprint.architecture === "hexagonal") {
    const angularDiNote =
      blueprint.framework === "angular"
        ? "\n7. Angular DI: export `InjectionToken` and `provideX()` from `ui/composition-root.ts` and wire them in `Route.providers` or `@Component.providers`—components MUST inject tokens without importing `infrastructure/`."
        : "";

    return `# Architecture Boundaries — Vertical-Slice Hexagonal (Ports & Adapters)

1. Organize top-level folders by responsibility—never global \`src/domain/\`, \`src/infrastructure/\`, or \`src/ui/\`:
   - \`src/layout/\` for global shell layout (add local \`ui/domain/infrastructure\` only if it owns global state/streams).
   - Framework router (\`src/pages/\` in Astro, \`src/app/\` in Next.js, \`src/app/pages/\` in Angular) as thin route shells.
   - \`src/components/pages/<page>/<section>/\` for page sections, each encapsulating its own \`ui/\`, \`domain/\`, and \`infrastructure/\` when needed.
   - \`src/components/shared/<component>/\` for reusable UI components (flat or Atomic Design); default to pure UI without \`domain/\` or \`infrastructure/\` unless genuinely complex.
   - \`src/shared/utils/\` for cross-page helpers and shared contracts.
2. Inside any slice (\`<page>/<section>/\` or \`layout/\`), \`domain/\` MUST NOT import from \`infrastructure/\`, \`ui/\`, \`application/\`, or framework packages (${blueprint.framework}).
3. \`infrastructure/\` implements Port interfaces defined in its slice's \`domain/ports/\`.
4. \`ui/\` wires adapters in \`composition-root.ts\` and consumes \`domain/\` ports and entities—never import concrete adapters outside \`composition-root.ts\`.
5. \`application/\` is OPTIONAL per slice: introduce it on-demand only when a section orchestrates multiple ports or complex client state, restricting its imports to \`domain/\`.
6. UI dependency direction is strictly one-way: \`router -> components/pages/<page>/<section> -> components/shared -> shared/utils\`. Page sections MUST NOT import from other pages, and \`components/shared/\` MUST NEVER import from \`components/pages/\`.${angularDiNote}

These boundaries are enforced automatically by \`eslint.config.mjs\` (\`eslint-plugin-boundaries\` and \`no-restricted-imports\`).
`;
  }

  return `# Architecture Boundaries — Pragmatic Modular / Feature-Sliced

1. Each feature under \`src/features/<name>/\` exposes a public barrel (\`index.ts\`).
2. Features MUST NOT import internal files from other features; consume only public barrels or promote shared code to \`src/shared/\`.
3. \`src/shared/\` MUST NOT import from \`src/features/\`.
4. Keep business calculations pure so Vitest can verify them without booting ${blueprint.framework}.

These boundaries are enforced automatically by \`eslint.config.mjs\` (\`eslint-plugin-boundaries\`).
`;
}

function buildStarterTest(blueprint: ArchitectureBlueprint): VirtualFile {
  if (blueprint.architecture === "hexagonal") {
    return {
      path: "tests/pages/home/items-overview.test.ts",
      content: `import { describe, expect, it } from "vitest";
import { InMemoryItemRepository } from "../../../src/components/pages/home/items-overview/infrastructure/adapters/in-memory-item.repository.js";
import { createItemsOverviewContainer } from "../../../src/components/pages/home/items-overview/ui/composition-root.js";
import { presentItemsOverview } from "../../../src/components/pages/home/items-overview/ui/items-overview.presenter.js";

describe("Home items-overview section (vertical-slice hexagonal)", () => {
  it("presents only non-archived domain items from the wired repository port", async () => {
    const repository = new InMemoryItemRepository([
      { id: "1", title: " Visible ", archived: false },
      { id: "2", title: "Hidden", archived: true },
    ]);
    const { ports } = createItemsOverviewContainer(repository);

    const items = await ports.itemRepository.findAll();
    const cards = presentItemsOverview(items);

    expect(cards).toEqual([{ id: "1", label: "Visible" }]);
  });
});
`,
    };
  }

  return {
    path: "tests/features/catalog.service.test.ts",
    content: `import { describe, expect, it } from "vitest";
import { listActiveCatalogItems } from "../../src/features/catalog/index.js";

describe("listActiveCatalogItems", () => {
  it("filters out inactive catalog items", () => {
    const result = listActiveCatalogItems([
      { id: "1", name: "Active Item", active: true },
      { id: "2", name: "Inactive Item", active: false },
    ]);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toHaveLength(1);
      expect(result.value[0]?.id).toBe("1");
    }
  });
});
`,
  };
}

export function generateStrictTddFiles(blueprint: ArchitectureBlueprint): GeneratorContribution {
  const gentleAiConfig = {
    version: "1.0",
    project: blueprint.projectName,
    framework: blueprint.framework,
    architecture: blueprint.architecture,
    workflow: "strict-tdd",
    rules: [".gentleai/rules/architecture-boundaries.md", ".gentleai/rules/tdd-protocol.md"],
    verification: ["npm run lint", "npm run typecheck", "npm test"],
  };

  const mcpConfig = {
    mcpServers: {
      filesystem: {
        command: "npx",
        args: ["-y", "@modelcontextprotocol/server-filesystem", "."],
      },
      context7: {
        command: "npx",
        args: ["-y", "@upstash/context7-mcp"],
      },
      ...(blueprint.codeGraphEnabled
        ? {
            codegraph: {
              command: "codegraph",
              args: ["serve", "--mcp"],
            },
          }
        : {}),
    },
  };

  return {
    pkg: {
      scripts: {
        test: "vitest run",
        "test:watch": "vitest",
        prepare: "husky",
      },
      devDependencies: {
        "@testing-library/dom": "^10.4.0",
        "@testing-library/user-event": "^14.6.1",
        husky: "^9.1.7",
        jsdom: "^26.0.0",
        "lint-staged": "^15.5.0",
        vitest: "^3.1.4",
      },
    },
    files: [
      {
        path: "CLAUDE.md",
        content: `# ${blueprint.projectName} — Production Strict TDD & Agentic Guardrails

## Stack & Architecture
- **Framework:** ${blueprint.framework}
- **Architecture:** ${blueprint.architecture}
- **GentleAI Rules:** See \`.gentleai/config.json\` and \`.gentleai/rules/\`

## Mandatory TDD Workflow
1. **Red:** Write failing unit/integration tests in \`tests/\` before writing production code.
2. **Green:** Implement the minimal typed code required to pass the tests.
3. **Refactor:** Clean up duplication while keeping all tests, typechecks, and ESLint checks green.

## Verification Gate (Required Before Any Commit or PR)
\`\`\`bash
npm run lint && npm run typecheck && npm test
\`\`\`

## Guardrails
- Follow \`.gentleai/rules/architecture-boundaries.md\` strictly (enforced by \`eslint.config.mjs\`).
- Never use \`any\`, non-null assertions (\`!\`), or suppress lint rules without documented justification.
- Keep MCP integrations aligned with \`.mcp.json\`.${blueprint.codeGraphEnabled ? "\n- **CodeGraph MCP:** Run `codegraph init` once to index the repository and prefer `codegraph_explore` for cross-file discovery; always verify changes with `npm run lint && npm run typecheck && npm test`." : ""}
`,
      },
      {
        path: "AGENTS.md",
        content: `# AGENTS.md — ${blueprint.projectName}

## Operating Protocol
- **Mode:** Production / Strict TDD + Agentic Guardrails (GentleAI-compatible).
- **Source of Truth:** Read \`ARCHITECTURE.md\`, \`.gentleai/rules/architecture-boundaries.md\`, and \`.gentleai/rules/tdd-protocol.md\` before editing files.
- **TDD Rule:** Every behavior change MUST start with a failing test verified via \`npm test\`.
- **UI Testing:** Use Testing Library queries (\`getByRole\`, \`getByLabelText\`, \`getByText\`) over implementation details.
- **Pre-commit Gate:** \`.husky/pre-commit\` enforces \`npm run lint\`, \`npm run typecheck\`, and \`npm test\`.${blueprint.codeGraphEnabled ? "\n- **CodeGraph:** Use `codegraph_explore` after running `codegraph init` for fast symbol and call-path discovery (never treat the AST graph as a substitute for `typecheck`, `lint`, or `tests`)." : ""}
`,
      },
      {
        path: ".gentleai/config.json",
        content: `${JSON.stringify(gentleAiConfig, null, 2)}\n`,
      },
      {
        path: ".gentleai/rules/architecture-boundaries.md",
        content: buildBoundaryRules(blueprint),
      },
      {
        path: ".gentleai/rules/tdd-protocol.md",
        content: `# Strict TDD Protocol

1. Define expected behavior in a failing Vitest spec before modifying \`src/\`.
2. Run \`npm test\` and confirm the failure matches the missing behavior.
3. Implement the smallest clean change to make the suite pass.
4. For UI behavior, assert user-visible DOM outcomes with Testing Library.
5. Finish every cycle with \`npm run lint && npm run typecheck && npm test\`.
`,
      },
      {
        path: ".mcp.json",
        content: `${JSON.stringify(mcpConfig, null, 2)}\n`,
      },
      {
        path: "vitest.config.ts",
        content: `import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
  },
});
`,
      },
      {
        path: "tests/setup.ts",
        content: `import { afterEach } from "vitest";

afterEach(() => {
  if (typeof document !== "undefined") {
    document.body.innerHTML = "";
  }
});
`,
      },
      buildStarterTest(blueprint),
      {
        path: ".husky/pre-commit",
        executable: true,
        content: `#!/usr/bin/env sh
npm run lint && npm run typecheck && npm test
`,
      },
      {
        path: ".github/workflows/ci.yml",
        content: `name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm test
      - run: npm run build
`,
      },
    ],
  };
}
