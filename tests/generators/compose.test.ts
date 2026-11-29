import { describe, expect, it } from "vitest";
import {
  AGENTIC_MODES,
  ARCHITECTURE_PATTERNS,
  FRAMEWORKS,
  createBlueprint,
} from "../../src/engine/index.js";
import { composeBlueprint } from "../../src/generators/index.js";

function filePaths(files: readonly { path: string }[]): string[] {
  return files.map((file) => file.path);
}

function getFile(files: readonly { path: string; content: string }[], targetPath: string): string {
  const found = files.find((file) => file.path === targetPath);
  if (!found) {
    throw new Error(`Expected file "${targetPath}" to be generated`);
  }
  return found.content;
}

describe("Generators — Pure Virtual File Composer", () => {
  it("generates unique, sorted, non-empty files for all 12 framework x architecture x mode combinations", () => {
    let combinations = 0;

    for (const framework of FRAMEWORKS) {
      for (const architecture of ARCHITECTURE_PATTERNS) {
        for (const agenticMode of AGENTIC_MODES) {
          const blueprint = createBlueprint({
            projectName: `demo-${framework}-${architecture}-${agenticMode}`,
            productNature: "saas",
            frameworkOverride: framework,
            domainComplexity: architecture === "hexagonal" ? "complex" : "pragmatic",
            agenticMode,
          });

          const plan = composeBlueprint(blueprint);
          const paths = filePaths(plan.files);

          expect(paths.length).toBeGreaterThan(8);
          expect(new Set(paths).size).toBe(paths.length);
          expect([...paths].sort()).toEqual(paths);

          for (const file of plan.files) {
            expect(file.path.startsWith("/")).toBe(false);
            expect(file.path.includes("..")).toBe(false);
            expect(file.content.trim().length).toBeGreaterThan(0);
          }

          combinations += 1;
        }
      }
    }

    expect(combinations).toBe(12);
  });

  it("generates framework-specific entrypoints for Astro, Next.js, and Angular", () => {
    const astroPlan = composeBlueprint(
      createBlueprint({
        projectName: "astro-site",
        productNature: "marketing",
        domainComplexity: "pragmatic",
        agenticMode: "low-token",
      }),
    );
    expect(filePaths(astroPlan.files)).toEqual(
      expect.arrayContaining([
        "astro.config.mjs",
        "src/pages/index.astro",
        "src/layouts/BaseLayout.astro",
      ]),
    );

    const nextPlan = composeBlueprint(
      createBlueprint({
        projectName: "next-saas",
        productNature: "saas",
        domainComplexity: "pragmatic",
        agenticMode: "low-token",
      }),
    );
    expect(filePaths(nextPlan.files)).toEqual(
      expect.arrayContaining(["next.config.ts", "src/app/layout.tsx", "src/app/page.tsx"]),
    );

    const angularPlan = composeBlueprint(
      createBlueprint({
        projectName: "angular-erp",
        productNature: "enterprise",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    expect(filePaths(angularPlan.files)).toEqual(
      expect.arrayContaining([
        "angular.json",
        "src/main.ts",
        "src/app/app.component.ts",
        "src/app/app.config.ts",
      ]),
    );
  });

  it("generates Pragmatic Modular folders without Hexagonal boilerplate", () => {
    const plan = composeBlueprint(
      createBlueprint({
        projectName: "modular-app",
        productNature: "saas",
        domainComplexity: "pragmatic",
        agenticMode: "low-token",
      }),
    );
    const paths = filePaths(plan.files);

    expect(paths).toEqual(
      expect.arrayContaining([
        "src/features/catalog/model.ts",
        "src/features/catalog/service.ts",
        "src/shared/lib/result.ts",
      ]),
    );
    expect(paths.some((p) => p.startsWith("src/domain/"))).toBe(false);
    expect(paths.some((p) => p.startsWith("src/infrastructure/"))).toBe(false);
  });

  it("generates explicit Hexagonal layers (domain, application, infrastructure, ui) with ports & adapters", () => {
    const plan = composeBlueprint(
      createBlueprint({
        projectName: "hex-app",
        productNature: "enterprise",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    const paths = filePaths(plan.files);

    expect(paths).toEqual(
      expect.arrayContaining([
        "src/domain/entities/item.ts",
        "src/domain/ports/item-repository.port.ts",
        "src/application/use-cases/list-items.use-case.ts",
        "src/infrastructure/adapters/in-memory-item.repository.ts",
        "src/ui/presenters/items.presenter.ts",
        "src/ui/composition-root.ts",
      ]),
    );
    expect(paths.some((p) => p.startsWith("src/features/"))).toBe(false);

    const useCase = getFile(plan.files, "src/application/use-cases/list-items.use-case.ts");
    expect(useCase).toContain("ItemRepositoryPort");
  });

  it("generates compact low-token docs and skips heavy guardrails in low-token mode", () => {
    const plan = composeBlueprint(
      createBlueprint({
        projectName: "fast-mvp",
        productNature: "marketing",
        domainComplexity: "pragmatic",
        agenticMode: "low-token",
      }),
    );
    const paths = filePaths(plan.files);

    expect(paths).toEqual(expect.arrayContaining(["CLAUDE.md", "AGENTS.md", "biome.json"]));
    expect(paths).not.toContain(".mcp.json");
    expect(paths).not.toContain(".gentleai/config.json");
    expect(paths).not.toContain(".husky/pre-commit");
    expect(paths).not.toContain("vitest.config.ts");

    const claudeMd = getFile(plan.files, "CLAUDE.md");
    const agentsMd = getFile(plan.files, "AGENTS.md");
    expect(claudeMd.length).toBeLessThan(1200);
    expect(agentsMd.length).toBeLessThan(1200);
  });

  it("generates full TDD + GentleAI + MCP + pre-commit + Testing Library guardrails in strict-tdd mode", () => {
    const plan = composeBlueprint(
      createBlueprint({
        projectName: "prod-saas",
        productNature: "saas",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    const paths = filePaths(plan.files);

    expect(paths).toEqual(
      expect.arrayContaining([
        "CLAUDE.md",
        "AGENTS.md",
        ".gentleai/config.json",
        ".gentleai/rules/architecture-boundaries.md",
        ".gentleai/rules/tdd-protocol.md",
        ".mcp.json",
        "biome.json",
        "vitest.config.ts",
        "tests/setup.ts",
        "tests/application/list-items.use-case.test.ts",
        ".husky/pre-commit",
      ]),
    );

    const claudeMd = getFile(plan.files, "CLAUDE.md");
    expect(claudeMd.toLowerCase()).toContain("tdd");
    expect(claudeMd).toContain("GentleAI");

    const pkg = JSON.parse(getFile(plan.files, "package.json")) as {
      devDependencies: Record<string, string>;
      scripts: Record<string, string>;
    };
    expect(pkg.devDependencies.vitest).toBeDefined();
    expect(pkg.devDependencies["@testing-library/dom"]).toBeDefined();
    expect(pkg.scripts.test).toBeDefined();
  });

  it("documents override trade-offs inside ARCHITECTURE.md when recommendations are overridden", () => {
    const plan = composeBlueprint(
      createBlueprint({
        projectName: "override-demo",
        productNature: "marketing",
        frameworkOverride: "angular",
        domainComplexity: "pragmatic",
        architectureOverride: "hexagonal",
        agenticMode: "strict-tdd",
      }),
    );

    const archDoc = getFile(plan.files, "ARCHITECTURE.md");
    expect(archDoc).toContain("Logged Override Trade-offs");
    expect(archDoc).toContain("astro");
    expect(archDoc).toContain("angular");
    expect(archDoc).toContain("hexagonal");
  });
});
