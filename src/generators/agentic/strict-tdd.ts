import type { ArchitectureBlueprint } from "../../engine/index.js";
import type { GeneratorContribution, VirtualFile } from "../types.js";

function buildBoundaryRules(blueprint: ArchitectureBlueprint): string {
  if (blueprint.architecture === "hexagonal") {
    return `# Architecture Boundaries — Hexagonal (Ports & Adapters)

1. \`src/domain/\` MUST NOT import from \`application/\`, \`infrastructure/\`, \`ui/\`, or framework packages (${blueprint.framework}).
2. \`src/application/\` MAY import only from \`src/domain/\` (entities and Port interfaces).
3. \`src/infrastructure/\` implements Port interfaces defined in \`src/domain/ports/\`.
4. \`src/ui/\` wires adapters in \`composition-root.ts\` and invokes application use cases—never bypass use cases to call adapters directly.
`;
  }

  return `# Architecture Boundaries — Pragmatic Modular / Feature-Sliced

1. Each feature under \`src/features/<name>/\` exposes a public barrel (\`index.ts\`).
2. Features MUST NOT import internal files from other features; consume only public barrels or promote shared code to \`src/shared/\`.
3. \`src/shared/\` MUST NOT import from \`src/features/\`.
4. Keep business calculations pure so Vitest can verify them without booting ${blueprint.framework}.
`;
}

function buildStarterTest(blueprint: ArchitectureBlueprint): VirtualFile {
  if (blueprint.architecture === "hexagonal") {
    return {
      path: "tests/application/list-items.use-case.test.ts",
      content: `import { describe, expect, it } from "vitest";
import { ListItemsUseCase } from "../../src/application/use-cases/list-items.use-case.js";
import { InMemoryItemRepository } from "../../src/infrastructure/adapters/in-memory-item.repository.js";

describe("ListItemsUseCase", () => {
  it("returns only non-archived domain items", async () => {
    const repository = new InMemoryItemRepository([
      { id: "1", title: "Visible", archived: false },
      { id: "2", title: "Hidden", archived: true },
    ]);
    const useCase = new ListItemsUseCase(repository);

    const items = await useCase.execute();

    expect(items).toHaveLength(1);
    expect(items[0]?.id).toBe("1");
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
  const biomeJson = {
    $schema: "https://biomejs.dev/schemas/1.9.4/schema.json",
    organizeImports: {
      enabled: true,
    },
    formatter: {
      enabled: true,
      indentStyle: "space",
      indentWidth: 2,
      lineWidth: 100,
    },
    linter: {
      enabled: true,
      rules: {
        recommended: true,
        style: {
          useImportType: "error",
          noNonNullAssertion: "error",
        },
        suspicious: {
          noExplicitAny: "error",
        },
      },
    },
  };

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
    },
  };

  return {
    pkg: {
      scripts: {
        lint: "biome check .",
        "lint:fix": "biome check --write .",
        test: "vitest run",
        "test:watch": "vitest",
        prepare: "husky",
      },
      devDependencies: {
        "@biomejs/biome": "^1.9.4",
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
3. **Refactor:** Clean up duplication while keeping all tests, typechecks, and Biome lint green.

## Verification Gate (Required Before Any Commit or PR)
\`\`\`bash
npm run lint && npm run typecheck && npm test
\`\`\`

## Guardrails
- Follow \`.gentleai/rules/architecture-boundaries.md\` strictly.
- Never use \`any\`, non-null assertions (\`!\`), or suppress lint rules without documented justification.
- Keep MCP integrations aligned with \`.mcp.json\`.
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
- **Pre-commit Gate:** \`.husky/pre-commit\` enforces \`npm run lint\`, \`npm run typecheck\`, and \`npm test\`.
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
        path: "biome.json",
        content: `${JSON.stringify(biomeJson, null, 2)}\n`,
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
    ],
  };
}
