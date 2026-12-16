import type { ArchitectureBlueprint } from "../../engine/index.js";
import type { GeneratorContribution, VirtualFile } from "../types.js";

function buildBoundaryRules(blueprint: ArchitectureBlueprint): string {
  if (blueprint.architecture === "hexagonal") {
    const angularDiNote =
      blueprint.framework === "angular"
        ? "\n7. Angular DI: export `InjectionToken` and `provideX()` from `ui/composition-root.ts` and wire them in `Route.providers` or `@Component.providers`—components MUST inject tokens without importing `infrastructure/`."
        : "";

    return `# Architecture Boundaries — Vertical-Slice Hexagonal + DDD

1. Organize top-level folders by responsibility—never global \`src/domain/\`, \`src/infrastructure/\`, or \`src/ui/\`:
   - \`src/layout/\` for global shell layout (header, footer, sidebar, theme toggle).
   - Framework router (\`src/pages/\` in Astro, \`src/app/\` in Next.js, \`src/app/app.component.ts\` in Angular) as thin route entrypoints.
   - \`src/components/pages/<page>/<section>/\` for page sections encapsulating \`domain/\`, \`application/\`, \`infrastructure/\`, and \`ui/\`.
   - \`src/components/shared/<component>/\` for reusable UI components (presentational by default); MUST NEVER import from \`components/pages/\`.
   - \`src/shared/domain/\` for shared DDD primitives (\`ValueObject\`, \`InvalidArgumentError\`) and \`src/shared/utils/\` for framework-free helpers.
2. Inside \`domain/\`, use Entities (\`fromPrimitives\`/\`toPrimitives\`), Value Objects, Criteria, and Repository Ports; MUST NOT import from \`application/\`, \`infrastructure/\`, \`ui/\`, or framework packages (${blueprint.framework}).
3. \`application/\` contains single-purpose Use Cases (\`ItemsFinder\`, \`ItemsByCriteriaSearcher\`) injected with Domain Ports via constructor; imports ONLY \`domain/\` and \`shared/\`.
4. \`infrastructure/\` implements Domain Ports (\`InMemoryItemRepository\`) and hydrates Entities from primitives.
5. \`ui/\` wires adapters into Use Cases inside \`composition-root.ts\`; section components/pages MUST NEVER import \`infrastructure/\` outside \`composition-root.ts\`.
6. UI dependency direction is strictly one-way: \`router -> layout / components/pages/<page>/<section>/ui -> components/shared -> shared/\`.${angularDiNote}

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

function buildStarterTests(blueprint: ArchitectureBlueprint): readonly VirtualFile[] {
  if (blueprint.architecture === "hexagonal") {
    return [
      {
        path: "tests/pages/home/mothers/item.mother.ts",
        content: `import {
  Item,
  type ItemPrimitives,
} from "../../../../src/components/pages/home/items-overview/domain/entities/item";

export class ItemMother {
  static create(params?: Partial<ItemPrimitives>): Item {
    return Item.fromPrimitives({
      id: params?.id ?? "1",
      title: params?.title ?? "Visible Item",
      archived: params?.archived ?? false,
      category: params?.category ?? "Workspace",
      summary: params?.summary ?? "Starter item wired from vertical-slice domain port.",
      price: params?.price ?? 49,
      visual: params?.visual ?? "rest",
    });
  }

  static archived(params?: Partial<ItemPrimitives>): Item {
    return this.create({
      ...params,
      archived: true,
    });
  }
}
`,
      },
      {
        path: "tests/pages/home/__mocks__/item-repository.mock.ts",
        content: `import { expect, vi } from "vitest";
import {
  applyItemCriteria,
  type ItemCriteria,
} from "../../../../src/components/pages/home/items-overview/domain/criteria/item-criteria";
import type { Item } from "../../../../src/components/pages/home/items-overview/domain/entities/item";
import type { ItemRepository } from "../../../../src/components/pages/home/items-overview/domain/ports/item-repository.port";

export class ItemRepositoryMock implements ItemRepository {
  private readonly searchAllSpy = vi.fn();
  private items: readonly Item[] = [];

  returnOnSearchAll(items: readonly Item[]): void {
    this.items = items;
  }

  async searchAll(): Promise<readonly Item[]> {
    this.searchAllSpy();
    return [...this.items];
  }

  async matching(criteria: ItemCriteria): Promise<readonly Item[]> {
    return applyItemCriteria(this.items, criteria);
  }

  assertSearchAllCalled(): void {
    expect(this.searchAllSpy).toHaveBeenCalledTimes(1);
  }
}
`,
      },
      {
        path: "tests/pages/home/items-finder.test.ts",
        content: `import { describe, expect, it } from "vitest";
import { ItemsFinder } from "../../../src/components/pages/home/items-overview/application/search-all/items-finder";
import { ItemsByCriteriaSearcher } from "../../../src/components/pages/home/items-overview/application/search-by-criteria/items-by-criteria-searcher";
import { ItemPriceInvalidError } from "../../../src/components/pages/home/items-overview/domain/value-objects/item-price";
import { ItemTitleInvalidError } from "../../../src/components/pages/home/items-overview/domain/value-objects/item-title";
import { InMemoryItemRepository } from "../../../src/components/pages/home/items-overview/infrastructure/adapters/in-memory-item.repository";
import { createItemsOverviewContainer } from "../../../src/components/pages/home/items-overview/ui/composition-root";
import { presentItemsOverview } from "../../../src/components/pages/home/items-overview/ui/items-overview.presenter";
import { ItemRepositoryMock } from "./__mocks__/item-repository.mock";
import { ItemMother } from "./mothers/item.mother";

describe("ItemsOverview slice (Hexagonal + DDD)", () => {
  it("finds and presents only visible domain items via ItemsFinder and repository mock", async () => {
    const repository = new ItemRepositoryMock();
    repository.returnOnSearchAll([
      ItemMother.create({ id: "1", title: " Visible ", price: 79 }),
      ItemMother.archived({ id: "2", title: "Hidden" }),
    ]);
    const finder = new ItemsFinder(repository);

    const items = await finder.run();
    const cards = presentItemsOverview(items);

    repository.assertSearchAllCalled();
    expect(cards).toHaveLength(1);
    expect(cards[0]?.id).toBe("1");
    expect(cards[0]?.label).toBe("Visible");
    expect(cards[0]?.price).toBe(79);
  });

  it("filters and sorts visible items via ItemsByCriteriaSearcher and composition root", async () => {
    const repository = new InMemoryItemRepository([
      { id: "1", title: "Monitor Arm", archived: false, category: "Hardware", price: 140 },
      { id: "2", title: "Desk Mat", archived: false, category: "Workspace", price: 45 },
      { id: "3", title: "USB Hub", archived: false, category: "Hardware", price: 65 },
    ]);
    const { itemsSearcher } = createItemsOverviewContainer(repository);

    const hardwareByPrice = await new ItemsByCriteriaSearcher(repository).run({
      category: "Hardware",
      sortBy: "price-asc",
    });
    const wiredResult = await itemsSearcher.run({ query: "usb" });

    expect(hardwareByPrice.map((item) => item.id)).toEqual(["3", "1"]);
    expect(wiredResult.map((item) => item.title.value)).toEqual(["USB Hub"]);
  });

  it("enforces Domain Value Object invariants", () => {
    expect(() => ItemMother.create({ title: "   " })).toThrow(ItemTitleInvalidError);
    expect(() => ItemMother.create({ price: -10 })).toThrow(ItemPriceInvalidError);
  });
});
`,
      },
    ];
  }

  return [
    {
      path: "tests/features/catalog.service.test.ts",
      content: `import { describe, expect, it } from "vitest";
import { listActiveCatalogItems } from "../../src/features/catalog";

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
    },
  ];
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
        "@testing-library/dom": "^10.4.2",
        "@testing-library/user-event": "^14.6.15",
        husky: "^9.1.7",
        jsdom: "^31.3.0",
        "lint-staged": "^17.7.0",
        vitest: "^5.1.2",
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
      ...buildStarterTests(blueprint),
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
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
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
