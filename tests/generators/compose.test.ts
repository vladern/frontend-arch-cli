import { describe, expect, it } from "vitest";
import {
  AGENTIC_MODES,
  ARCHITECTURE_PATTERNS,
  FRAMEWORKS,
  STYLING_APPROACHES,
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
  it("generates unique, sorted, non-empty files for all 24 framework x architecture x mode x styling combinations", () => {
    let combinations = 0;

    for (const framework of FRAMEWORKS) {
      for (const architecture of ARCHITECTURE_PATTERNS) {
        for (const agenticMode of AGENTIC_MODES) {
          for (const styling of STYLING_APPROACHES) {
            const blueprint = createBlueprint({
              projectName: `demo-${framework}-${architecture}-${agenticMode}-${styling}`,
              productNature: "saas",
              frameworkOverride: framework,
              domainComplexity: architecture === "hexagonal" ? "complex" : "pragmatic",
              agenticMode,
              stylingOverride: styling,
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
    }

    expect(combinations).toBe(24);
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
    const nextTsConfig = JSON.parse(getFile(nextPlan.files, "tsconfig.json")) as {
      compilerOptions: {
        allowJs?: boolean;
        jsx?: string;
        lib?: string[];
        plugins?: Array<{ name: string }>;
      };
      include?: string[];
    };
    expect(nextTsConfig.compilerOptions.allowJs).toBe(true);
    expect(nextTsConfig.compilerOptions.jsx).toBe("react-jsx");
    expect(nextTsConfig.compilerOptions.lib).toContain("DOM");
    expect(nextTsConfig.compilerOptions.plugins).toEqual([{ name: "next" }]);
    expect(nextTsConfig.include).toContain(".next/types/**/*.ts");
    expect(nextTsConfig.include).toContain(".next/dev/types/**/*.ts");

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
    const angularTsConfig = JSON.parse(getFile(angularPlan.files, "tsconfig.json")) as {
      compilerOptions: { experimentalDecorators?: boolean };
    };
    expect(angularTsConfig.compilerOptions.experimentalDecorators).toBe(true);

    const angularJson = JSON.parse(getFile(angularPlan.files, "angular.json")) as {
      projects: Record<
        string,
        {
          architect: {
            build: {
              defaultConfiguration?: string;
              configurations?: Record<string, unknown>;
            };
            serve?: {
              builder?: string;
              defaultConfiguration?: string;
              configurations?: {
                development?: { buildTarget?: string };
                production?: { buildTarget?: string };
              };
            };
          };
        }
      >;
    };
    const ngArchitect = angularJson.projects["angular-erp"]?.architect;
    expect(ngArchitect?.build.defaultConfiguration).toBe("production");
    expect(ngArchitect?.build.configurations?.development).toBeDefined();
    expect(ngArchitect?.serve?.builder).toBe("@angular/build:dev-server");
    expect(ngArchitect?.serve?.defaultConfiguration).toBe("development");
    expect(ngArchitect?.serve?.configurations?.development?.buildTarget).toBe(
      "angular-erp:build:development",
    );
    expect(ngArchitect?.serve?.configurations?.production?.buildTarget).toBe(
      "angular-erp:build:production",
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
    expect(paths.some((p) => p.includes("/domain/"))).toBe(false);
    expect(paths.some((p) => p.includes("/infrastructure/"))).toBe(false);
    expect(paths.some((p) => p.startsWith("src/components/pages/"))).toBe(false);
  });

  it("generates vertical-slice Hexagonal + DDD folders (layout, components/pages/<page>/<section>/{domain,application,infrastructure,ui}, components/shared, shared/{domain,utils})", () => {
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
        "src/shared/domain/invalid-argument.error.ts",
        "src/shared/domain/value-object.ts",
        "src/shared/utils/format-label.ts",
        "src/components/shared/item-card/item-card.model.ts",
        "src/layout/theme-toggle/theme-toggle.component.ts",
        "src/layout/backoffice-shell/backoffice-shell.component.ts",
        "src/app/app.routes.ts",
        "src/app/pages/home/home.page.ts",
        "src/app/pages/login/login.page.ts",
        "src/app/pages/not-found/not-found.component.ts",
        "src/components/pages/home/items-overview/domain/value-objects/item-title.ts",
        "src/components/pages/home/items-overview/domain/value-objects/item-price.ts",
        "src/components/pages/home/items-overview/domain/entities/item.ts",
        "src/components/pages/home/items-overview/domain/criteria/item-criteria.ts",
        "src/components/pages/home/items-overview/domain/ports/item-repository.port.ts",
        "src/components/pages/home/items-overview/application/search-all/items-finder.ts",
        "src/components/pages/home/items-overview/application/search-by-criteria/items-by-criteria-searcher.ts",
        "src/components/pages/home/items-overview/infrastructure/adapters/in-memory-item.repository.ts",
        "src/components/pages/home/items-overview/ui/items-overview.presenter.ts",
        "src/components/pages/home/items-overview/ui/items-overview.section.ts",
        "src/components/pages/home/items-overview/ui/composition-root.ts",
      ]),
    );
    expect(paths).not.toContain("src/layout/shell.ts");
    expect(paths.some((p) => p.startsWith("src/domain/"))).toBe(false);
    expect(paths.some((p) => p.startsWith("src/infrastructure/"))).toBe(false);
    expect(paths.some((p) => p.startsWith("src/ui/"))).toBe(false);
    expect(paths.some((p) => p.startsWith("src/application/"))).toBe(false);
    expect(paths.some((p) => p.startsWith("src/features/"))).toBe(false);

    const compositionRoot = getFile(
      plan.files,
      "src/components/pages/home/items-overview/ui/composition-root.ts",
    );
    expect(compositionRoot).toContain("ItemRepository");
    expect(compositionRoot).toContain("ItemsFinder");
    expect(compositionRoot).toContain("ItemsByCriteriaSearcher");
    expect(compositionRoot).toContain("../application/search-all/items-finder");

    const boundaryRules = getFile(plan.files, ".gentleai/rules/architecture-boundaries.md");
    expect(boundaryRules).toContain("components/pages/<page>/<section>/");
    expect(boundaryRules).toContain("components/shared/");
    expect(boundaryRules).toContain("shared/domain/");
    expect(boundaryRules).toContain("ItemsFinder");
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

    expect(paths).toEqual(expect.arrayContaining(["CLAUDE.md", "AGENTS.md", "eslint.config.mjs"]));
    expect(paths).not.toContain("biome.json");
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
        "eslint.config.mjs",
        "vitest.config.ts",
        "tests/setup.ts",
        "tests/pages/home/mothers/item.mother.ts",
        "tests/pages/home/__mocks__/item-repository.mock.ts",
        "tests/pages/home/items-finder.test.ts",
        ".husky/pre-commit",
      ]),
    );
    expect(paths).not.toContain("biome.json");
    expect(paths).not.toContain("tests/pages/home/items-overview.test.ts");

    const claudeMd = getFile(plan.files, "CLAUDE.md");
    expect(claudeMd.toLowerCase()).toContain("tdd");
    expect(claudeMd).toContain("GentleAI");

    const pkg = JSON.parse(getFile(plan.files, "package.json")) as {
      devDependencies: Record<string, string>;
      scripts: Record<string, string>;
    };
    expect(pkg.devDependencies.vitest).toBeDefined();
    expect(pkg.devDependencies["@testing-library/dom"]).toBeDefined();
    expect(pkg.devDependencies.eslint).toBeDefined();
    expect(pkg.devDependencies["eslint-plugin-boundaries"]).toBeDefined();
    expect(pkg.scripts.test).toBeDefined();
    expect(pkg.scripts.lint).toBe("eslint .");
  });

  it("configures framework-native ESLint 10 flat config for Astro, Next.js, and Angular", () => {
    const astroPlan = composeBlueprint(
      createBlueprint({
        projectName: "astro-lint",
        productNature: "marketing",
        domainComplexity: "pragmatic",
        agenticMode: "low-token",
      }),
    );
    const astroPkg = JSON.parse(getFile(astroPlan.files, "package.json")) as {
      devDependencies: Record<string, string>;
    };
    expect(astroPkg.devDependencies["eslint-plugin-astro"]).toBeDefined();
    const astroEslint = getFile(astroPlan.files, "eslint.config.mjs");
    expect(astroEslint).toContain("eslint-plugin-astro");

    const nextPlan = composeBlueprint(
      createBlueprint({
        projectName: "next-lint",
        productNature: "saas",
        domainComplexity: "pragmatic",
        agenticMode: "low-token",
      }),
    );
    const nextPkg = JSON.parse(getFile(nextPlan.files, "package.json")) as {
      devDependencies: Record<string, string>;
    };
    expect(nextPkg.devDependencies["@next/eslint-plugin-next"]).toBeDefined();
    const nextEslint = getFile(nextPlan.files, "eslint.config.mjs");
    expect(nextEslint).toContain('configs["core-web-vitals"]');

    const angularPlan = composeBlueprint(
      createBlueprint({
        projectName: "angular-lint",
        productNature: "enterprise",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    const angularPkg = JSON.parse(getFile(angularPlan.files, "package.json")) as {
      devDependencies: Record<string, string>;
    };
    expect(angularPkg.devDependencies["angular-eslint"]).toBeDefined();
    const angularEslint = getFile(angularPlan.files, "eslint.config.mjs");
    expect(angularEslint).toContain("angular.configs.tsRecommended");
    expect(angularEslint).toContain("angular.processInlineTemplates");
    expect(angularEslint).toContain("angular.configs.templateRecommended");
  });

  it("enforces architecture-specific eslint-plugin-boundaries and strict linter rules", () => {
    const hexStrictPlan = composeBlueprint(
      createBlueprint({
        projectName: "hex-strict",
        productNature: "saas",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    const hexEslint = getFile(hexStrictPlan.files, "eslint.config.mjs");
    expect(hexEslint).toContain("section-domain");
    expect(hexEslint).toContain("section-application");
    expect(hexEslint).toContain("section-infrastructure");
    expect(hexEslint).toContain('"boundaries/files"');
    expect(hexEslint).toContain('category: "composition-root"');
    expect(hexEslint).toContain("section-ui");
    expect(hexEslint).toContain("shared-component");
    expect(hexEslint).toContain("shared-domain");
    expect(hexEslint).toContain("shared-utils");
    expect(hexEslint).toContain('default: "disallow"');
    expect(hexEslint).toContain("{{ from.element.captured.page }}");
    expect(hexEslint).toContain("{{ from.element.captured.section }}");
    expect(hexEslint).toContain("no-restricted-imports");
    expect(hexEslint).toContain("@typescript-eslint/no-explicit-any");
    expect(hexEslint).toContain("@typescript-eslint/consistent-type-imports");
    expect(hexEslint).toContain("@typescript-eslint/no-non-null-assertion");

    const modularLowTokenPlan = composeBlueprint(
      createBlueprint({
        projectName: "mod-lean",
        productNature: "saas",
        domainComplexity: "pragmatic",
        agenticMode: "low-token",
      }),
    );
    const modularEslint = getFile(modularLowTokenPlan.files, "eslint.config.mjs");
    expect(modularEslint).toContain("feature-barrel");
    expect(modularEslint).toContain('"boundaries/files"');
    expect(modularEslint).toContain('type: "feature"');
    expect(modularEslint).toContain("shared");
    expect(modularEslint).toContain('default: "disallow"');
    expect(modularEslint).not.toContain("section-domain");
    expect(modularEslint).not.toContain("@typescript-eslint/no-explicit-any");
  });

  it("wires Angular InjectionToken and Provider factory in composition-root.ts without leaking framework into domain ports", () => {
    const angularPlan = composeBlueprint(
      createBlueprint({
        projectName: "angular-hex",
        productNature: "enterprise",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    const angularRoot = getFile(
      angularPlan.files,
      "src/components/pages/home/items-overview/ui/composition-root.ts",
    );
    expect(angularRoot).toContain("InjectionToken<ItemRepository>");
    expect(angularRoot).toContain("ITEM_REPOSITORY");
    expect(angularRoot).toContain("ITEMS_FINDER");
    expect(angularRoot).toContain("ITEMS_SEARCHER");
    expect(angularRoot).toContain("provideItemsOverview");
    expect(angularRoot).toContain("Provider[]");
    expect(angularRoot).toContain("useFactory");
    expect(angularRoot).not.toContain("useClass");
    expect(angularRoot).toContain("createItemsOverviewContainer");

    const angularPort = getFile(
      angularPlan.files,
      "src/components/pages/home/items-overview/domain/ports/item-repository.port.ts",
    );
    expect(angularPort).not.toContain("@angular/core");

    const nextPlan = composeBlueprint(
      createBlueprint({
        projectName: "next-hex",
        productNature: "saas",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    const nextRoot = getFile(
      nextPlan.files,
      "src/components/pages/home/items-overview/ui/composition-root.ts",
    );
    expect(nextRoot).not.toContain("@angular/core");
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

  it("adds CodeGraph MCP config, .codegraph/ gitignore, and docs only when enableCodeGraph is true in strict-tdd mode", () => {
    const withCodeGraph = composeBlueprint(
      createBlueprint({
        projectName: "with-codegraph",
        productNature: "saas",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
        enableCodeGraph: true,
      }),
    );

    const mcpWithCg = JSON.parse(getFile(withCodeGraph.files, ".mcp.json")) as {
      mcpServers: Record<string, { command: string; args: string[] }>;
    };
    expect(mcpWithCg.mcpServers.codegraph).toEqual({
      command: "codegraph",
      args: ["serve", "--mcp"],
    });
    expect(getFile(withCodeGraph.files, ".gitignore")).toContain(".codegraph/");
    expect(getFile(withCodeGraph.files, "CLAUDE.md")).toContain("codegraph init");
    expect(getFile(withCodeGraph.files, "CLAUDE.md")).toContain("codegraph_explore");
    expect(getFile(withCodeGraph.files, "AGENTS.md")).toContain("codegraph init");
    expect(getFile(withCodeGraph.files, "AGENTS.md")).toContain("codegraph_explore");
    expect(getFile(withCodeGraph.files, "ARCHITECTURE.md")).toContain("CodeGraph");

    const withoutCodeGraph = composeBlueprint(
      createBlueprint({
        projectName: "without-codegraph",
        productNature: "saas",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    const mcpWithoutCg = JSON.parse(getFile(withoutCodeGraph.files, ".mcp.json")) as {
      mcpServers: Record<string, unknown>;
    };
    expect(mcpWithoutCg.mcpServers.codegraph).toBeUndefined();
    expect(getFile(withoutCodeGraph.files, ".gitignore")).not.toContain(".codegraph/");
  });

  it("wires every scaffolded slice end-to-end in Astro, Next.js, and Angular for both Modular and Hexagonal", () => {
    const astroMod = composeBlueprint(
      createBlueprint({
        projectName: "astro-mod",
        productNature: "marketing",
        domainComplexity: "pragmatic",
        agenticMode: "strict-tdd",
      }),
    );
    expect(getFile(astroMod.files, "src/pages/index.astro")).toContain(
      'from "../features/catalog"',
    );
    expect(getFile(astroMod.files, "src/pages/index.astro")).toContain("listActiveCatalogItems");
    expect(getFile(astroMod.files, "eslint.config.mjs")).toContain("src/layouts/**");

    const nextMod = composeBlueprint(
      createBlueprint({
        projectName: "next-mod",
        productNature: "saas",
        domainComplexity: "pragmatic",
        agenticMode: "strict-tdd",
      }),
    );
    expect(getFile(nextMod.files, "src/app/page.tsx")).toContain('from "../features/catalog"');
    expect(getFile(nextMod.files, "src/app/page.tsx")).toContain("listActiveCatalogItems");

    const angularMod = composeBlueprint(
      createBlueprint({
        projectName: "ng-mod",
        productNature: "enterprise",
        domainComplexity: "pragmatic",
        agenticMode: "strict-tdd",
      }),
    );
    expect(getFile(angularMod.files, "src/app/pages/home/home.page.ts")).toContain(
      'from "../../../features/catalog"',
    );
    expect(getFile(angularMod.files, "src/app/pages/home/home.page.ts")).toContain(
      "listActiveCatalogItems",
    );

    const astroHex = composeBlueprint(
      createBlueprint({
        projectName: "astro-hex",
        productNature: "marketing",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    const astroHexPage = getFile(astroHex.files, "src/pages/index.astro");
    expect(astroHexPage).toContain("createItemsOverviewContainer");
    expect(astroHexPage).toContain("itemsFinder.run()");
    expect(astroHexPage).toContain("presentItemsOverview");
    expect(astroHexPage).toContain("AppLayout");
    expect(astroHexPage).toContain("ItemsOverviewSection");
    expect(
      getFile(
        astroHex.files,
        "src/components/pages/home/items-overview/ui/ItemsOverviewSection.astro",
      ),
    ).toContain("ItemCard");
    expect(filePaths(astroHex.files)).toContain("src/components/shared/item-card/ItemCard.astro");
    expect(getFile(astroHex.files, "eslint.config.mjs")).toContain("src/layouts/**");

    const nextHex = composeBlueprint(
      createBlueprint({
        projectName: "next-hex",
        productNature: "saas",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    const nextHexPage = getFile(nextHex.files, "src/app/page.tsx");
    expect(nextHexPage).toContain("createItemsOverviewContainer");
    expect(nextHexPage).toContain("itemsFinder.run()");
    expect(nextHexPage).toContain("AppLayout");
    expect(nextHexPage).toContain("ItemsOverviewSection");
    expect(
      getFile(
        nextHex.files,
        "src/components/pages/home/items-overview/ui/items-overview.section.tsx",
      ),
    ).toContain("ItemCard");
    expect(filePaths(nextHex.files)).toContain("src/components/shared/item-card/item-card.tsx");

    const angularHex = composeBlueprint(
      createBlueprint({
        projectName: "ng-hex",
        productNature: "enterprise",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    const angularHexRoutes = getFile(angularHex.files, "src/app/app.routes.ts");
    expect(angularHexRoutes).toContain("provideItemsOverview");
    expect(angularHexRoutes).toContain("BackofficeShellComponent");
    expect(angularHexRoutes).toContain("HomePageComponent");
    expect(angularHexRoutes).toContain("LoginPageComponent");
    expect(getFile(angularHex.files, "src/app/pages/home/home.page.ts")).toContain(
      "ItemsOverviewSectionComponent",
    );
    expect(getFile(angularHex.files, "src/app/pages/home/home.page.ts")).not.toContain(
      "infrastructure/",
    );
    const angularHexSection = getFile(
      angularHex.files,
      "src/components/pages/home/items-overview/ui/items-overview.section.ts",
    );
    expect(angularHexSection).toContain("inject(ITEMS_FINDER)");
    expect(angularHexSection).toContain("presentItemsOverview");
    expect(angularHexSection).toContain("ItemCardComponent");
    expect(angularHexSection).not.toContain("infrastructure/");
    expect(filePaths(angularHex.files)).toContain(
      "src/components/shared/item-card/item-card.component.ts",
    );
  });

  it("generates connected Tailwind CSS v4 or Modern Vanilla CSS setups per framework", () => {
    const nextTailwind = composeBlueprint(
      createBlueprint({
        projectName: "next-tw",
        productNature: "saas",
        domainComplexity: "pragmatic",
        agenticMode: "low-token",
      }),
    );
    const nextTwPkg = JSON.parse(getFile(nextTailwind.files, "package.json")) as {
      devDependencies: Record<string, string>;
    };
    expect(nextTwPkg.devDependencies.tailwindcss).toBeDefined();
    expect(nextTwPkg.devDependencies["@tailwindcss/postcss"]).toBeDefined();
    expect(getFile(nextTailwind.files, "postcss.config.mjs")).toContain("@tailwindcss/postcss");
    expect(getFile(nextTailwind.files, "src/app/globals.css")).toContain('@import "tailwindcss"');
    expect(getFile(nextTailwind.files, "src/app/layout.tsx")).toContain("./globals.css");

    const astroTailwind = composeBlueprint(
      createBlueprint({
        projectName: "astro-tw",
        productNature: "marketing",
        domainComplexity: "pragmatic",
        agenticMode: "low-token",
      }),
    );
    const astroTwPkg = JSON.parse(getFile(astroTailwind.files, "package.json")) as {
      devDependencies: Record<string, string>;
    };
    expect(astroTwPkg.devDependencies["@tailwindcss/vite"]).toBeDefined();
    expect(getFile(astroTailwind.files, "astro.config.mjs")).toContain("@tailwindcss/vite");
    expect(getFile(astroTailwind.files, "src/styles/global.css")).toContain(
      '@import "tailwindcss"',
    );
    expect(getFile(astroTailwind.files, "src/layouts/BaseLayout.astro")).toContain(
      "../styles/global.css",
    );

    const angularTailwind = composeBlueprint(
      createBlueprint({
        projectName: "ng-tw",
        productNature: "enterprise",
        domainComplexity: "pragmatic",
        agenticMode: "low-token",
      }),
    );
    const angularTwPkg = JSON.parse(getFile(angularTailwind.files, "package.json")) as {
      devDependencies: Record<string, string>;
    };
    expect(angularTwPkg.devDependencies["@tailwindcss/postcss"]).toBeDefined();
    expect(getFile(angularTailwind.files, ".postcssrc.json")).toContain("@tailwindcss/postcss");
    expect(getFile(angularTailwind.files, "src/styles.css")).toContain('@import "tailwindcss"');
    expect(getFile(angularTailwind.files, "angular.json")).toContain("src/styles.css");

    const nextVanilla = composeBlueprint(
      createBlueprint({
        projectName: "next-css",
        productNature: "saas",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    const nextVanillaPkg = JSON.parse(getFile(nextVanilla.files, "package.json")) as {
      devDependencies: Record<string, string>;
    };
    expect(nextVanillaPkg.devDependencies.tailwindcss).toBeUndefined();
    expect(filePaths(nextVanilla.files)).not.toContain("postcss.config.mjs");
    const vanillaCss = getFile(nextVanilla.files, "src/app/globals.css");
    expect(vanillaCss).toContain("@layer reset, theme, base, components, utilities;");
    expect(vanillaCss).toContain(":root");
    expect(vanillaCss).toContain("max-inline-size");
    expect(vanillaCss).not.toMatch(/^\*\s*\{/m);
    expect(getFile(nextVanilla.files, "src/app/layout.tsx")).toContain("./globals.css");
  });

  it("generates domain-authentic starter shells (marketing, storefront saas, enterprise backoffice) with honest placeholder copy", () => {
    const marketing = composeBlueprint(
      createBlueprint({
        projectName: "brand-starter",
        productNature: "marketing",
        domainComplexity: "pragmatic",
        agenticMode: "strict-tdd",
      }),
    );
    const marketingAstro = getFile(marketing.files, "src/pages/index.astro");
    expect(marketingAstro).toContain("fe-navbar");
    expect(marketingAstro).toContain("fe-hero");
    expect(marketingAstro).toContain("fe-footer");
    expect(marketingAstro).not.toContain("SOC2");

    const saas = composeBlueprint(
      createBlueprint({
        projectName: "store-starter",
        productNature: "saas",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    const saasPage = getFile(saas.files, "src/app/page.tsx");
    expect(saasPage).toContain("AppLayout");
    expect(saasPage).toContain("ItemsOverviewSection");
    const saasLayout = getFile(saas.files, "src/layout/app-layout.tsx");
    expect(saasLayout).toContain("fe-store-header");
    expect(saasLayout).toContain("Cart");
    expect(saasLayout).toContain("fe-footer");
    const saasSection = getFile(
      saas.files,
      "src/components/pages/home/items-overview/ui/items-overview.section.tsx",
    );
    expect(saasSection).toContain("fe-filter-bar");
    expect(saasSection).toContain("fe-chip");
    expect(getFile(saas.files, "src/components/shared/item-card/item-card.tsx")).toContain(
      "fe-product-card",
    );

    const enterprise = composeBlueprint(
      createBlueprint({
        projectName: "erp-starter",
        productNature: "enterprise",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    const erpAngularHtml = getFile(
      enterprise.files,
      "src/layout/backoffice-shell/backoffice-shell.component.html",
    );
    expect(erpAngularHtml).toContain("fe-sidebar");
    expect(erpAngularHtml).toContain("fe-user-profile");
    expect(erpAngularHtml).toContain("Workspace Admin");
    expect(erpAngularHtml).toContain("/login");
    expect(
      getFile(
        enterprise.files,
        "src/components/pages/home/items-overview/ui/items-overview.section.html",
      ),
    ).toContain("fe-table");
  });

  it("ships Light/Dark mode support, anti-FOUC bootstrap, theme toggle, and curated preset tokens", () => {
    const nextTailwind = composeBlueprint(
      createBlueprint({
        projectName: "next-ocean",
        productNature: "saas",
        domainComplexity: "pragmatic",
        agenticMode: "strict-tdd",
        stylingOverride: "tailwind",
        themePreset: "ocean",
      }),
    );
    expect(getFile(nextTailwind.files, "src/app/layout.tsx")).toContain(
      '<meta name="color-scheme" content="light dark"',
    );
    expect(getFile(nextTailwind.files, "src/app/layout.tsx")).toContain("localStorage.getItem");
    expect(getFile(nextTailwind.files, "src/app/theme-toggle.tsx")).toContain('"use client"');
    const nextCss = getFile(nextTailwind.files, "src/app/globals.css");
    expect(nextCss).toContain("@custom-variant dark");
    expect(nextCss).toContain("@theme");
    expect(nextCss).toContain("color-scheme: light dark");
    expect(nextCss).toContain('[data-theme="dark"]');
    expect(nextCss).toContain("light-dark(");
    expect(nextCss).toContain("#2563eb");

    const astroEmerald = composeBlueprint(
      createBlueprint({
        projectName: "astro-emerald",
        productNature: "marketing",
        domainComplexity: "pragmatic",
        agenticMode: "low-token",
        stylingOverride: "vanilla-css",
        themePreset: "emerald",
      }),
    );
    const astroLayout = getFile(astroEmerald.files, "src/layouts/BaseLayout.astro");
    expect(astroLayout).toContain('<meta name="color-scheme" content="light dark"');
    expect(astroLayout).toContain("localStorage.getItem");
    expect(astroLayout).toContain("data-theme-toggle");
    expect(getFile(astroEmerald.files, "src/styles/global.css")).toContain("#059669");

    const angularSlate = composeBlueprint(
      createBlueprint({
        projectName: "ng-slate",
        productNature: "enterprise",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
        stylingOverride: "vanilla-css",
        themePreset: "slate",
      }),
    );
    expect(getFile(angularSlate.files, "src/index.html")).toContain(
      '<meta name="color-scheme" content="light dark"',
    );
    expect(getFile(angularSlate.files, "src/index.html")).toContain("localStorage.getItem");
    expect(
      getFile(angularSlate.files, "src/layout/theme-toggle/theme-toggle.component.ts"),
    ).toContain("toggleTheme()");
    expect(getFile(angularSlate.files, "src/styles.css")).toContain("#0f172a");
  });

  it("wires framework-native self-hosted fonts and accessible typography tokens", () => {
    const nextEditorial = composeBlueprint(
      createBlueprint({
        projectName: "next-editorial",
        productNature: "marketing",
        frameworkOverride: "nextjs",
        domainComplexity: "pragmatic",
        agenticMode: "strict-tdd",
        stylingOverride: "tailwind",
        fontPresetOverride: "editorial",
      }),
    );
    const nextEditorialLayout = getFile(nextEditorial.files, "src/app/layout.tsx");
    expect(nextEditorialLayout).toContain("Space_Grotesk");
    expect(nextEditorialLayout).toContain("Inter");
    expect(nextEditorialLayout).toContain("--next-font-display");
    expect(nextEditorialLayout).toContain("--next-font-sans");
    const nextEditorialPkg = JSON.parse(getFile(nextEditorial.files, "package.json")) as {
      dependencies: Record<string, string>;
    };
    expect(nextEditorialPkg.dependencies["@fontsource-variable/space-grotesk"]).toBeUndefined();
    const nextEditorialCss = getFile(nextEditorial.files, "src/app/globals.css");
    expect(nextEditorialCss).toContain("@theme inline");
    expect(nextEditorialCss).toContain("--font-display");
    expect(nextEditorialCss).toContain("text-wrap: balance");
    expect(nextEditorialCss).toContain("text-wrap: pretty");
    expect(nextEditorialCss).toContain("clamp(2rem, 1rem + 3vw, 3.25rem)");
    expect(nextEditorialCss).not.toContain('"Space Grotesk Fallback"');

    const nextModern = composeBlueprint(
      createBlueprint({
        projectName: "next-modern",
        productNature: "saas",
        domainComplexity: "pragmatic",
        agenticMode: "low-token",
      }),
    );
    expect(getFile(nextModern.files, "src/app/layout.tsx")).toContain("JetBrains_Mono");
    expect(getFile(nextModern.files, "src/app/layout.tsx")).toContain("--next-font-mono");

    const nextSystem = composeBlueprint(
      createBlueprint({
        projectName: "next-system",
        productNature: "enterprise",
        frameworkOverride: "nextjs",
        domainComplexity: "pragmatic",
        agenticMode: "low-token",
      }),
    );
    expect(getFile(nextSystem.files, "src/app/layout.tsx")).not.toContain("next/font/google");

    const astroEditorial = composeBlueprint(
      createBlueprint({
        projectName: "astro-editorial",
        productNature: "marketing",
        domainComplexity: "pragmatic",
        agenticMode: "strict-tdd",
        stylingOverride: "vanilla-css",
      }),
    );
    const astroPkg = JSON.parse(getFile(astroEditorial.files, "package.json")) as {
      dependencies: Record<string, string>;
    };
    expect(astroPkg.dependencies["@fontsource-variable/space-grotesk"]).toBeDefined();
    expect(astroPkg.dependencies["@fontsource-variable/inter"]).toBeDefined();
    const astroLayoutSrc = getFile(astroEditorial.files, "src/layouts/BaseLayout.astro");
    expect(astroLayoutSrc).toContain('import "@fontsource-variable/space-grotesk";');
    expect(astroLayoutSrc).toContain('import "@fontsource-variable/inter";');
    const astroCss = getFile(astroEditorial.files, "src/styles/global.css");
    expect(astroCss).toContain('"Space Grotesk Variable"');
    expect(astroCss).toContain('"Space Grotesk Fallback"');
    expect(astroCss).toContain('"Inter Variable"');
    expect(astroCss).toContain('"Inter Fallback"');
    expect(astroCss).toContain("size-adjust:");
    expect(astroCss).toContain("ascent-override:");

    const angularModern = composeBlueprint(
      createBlueprint({
        projectName: "ng-modern",
        productNature: "saas",
        frameworkOverride: "angular",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
        fontPresetOverride: "modern-sans",
      }),
    );
    const angularModernPkg = JSON.parse(getFile(angularModern.files, "package.json")) as {
      dependencies: Record<string, string>;
    };
    expect(angularModernPkg.dependencies["@fontsource-variable/inter"]).toBeDefined();
    expect(angularModernPkg.dependencies["@fontsource-variable/jetbrains-mono"]).toBeDefined();
    const angularJson = JSON.parse(getFile(angularModern.files, "angular.json")) as {
      projects: Record<string, { architect: { build: { options: { styles: string[] } } } }>;
    };
    expect(angularJson.projects["ng-modern"]?.architect.build.options.styles).toEqual([
      "node_modules/@fontsource-variable/inter/index.css",
      "node_modules/@fontsource-variable/jetbrains-mono/index.css",
      "src/styles.css",
    ]);
    const angularModernCss = getFile(angularModern.files, "src/styles.css");
    expect(angularModernCss).toContain('"Inter Fallback"');
    expect(angularModernCss).toContain('"JetBrains Mono Fallback"');

    const angularSystem = composeBlueprint(
      createBlueprint({
        projectName: "ng-system",
        productNature: "enterprise",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    const angularSystemPkg = JSON.parse(getFile(angularSystem.files, "package.json")) as {
      dependencies: Record<string, string>;
    };
    expect(angularSystemPkg.dependencies["@fontsource-variable/inter"]).toBeUndefined();
    const angularSystemJson = JSON.parse(getFile(angularSystem.files, "angular.json")) as {
      projects: Record<string, { architect: { build: { options: { styles: string[] } } } }>;
    };
    expect(angularSystemJson.projects["ng-system"]?.architect.build.options.styles).toEqual([
      "src/styles.css",
    ]);
    expect(getFile(angularSystem.files, "src/styles.css")).not.toContain('"Inter Fallback"');
  });

  it("includes Prettier + eslint-config-prettier, .editorconfig, .env.example, and strict-tdd CI workflow", () => {
    const astroStrict = composeBlueprint(
      createBlueprint({
        projectName: "astro-pro",
        productNature: "marketing",
        domainComplexity: "pragmatic",
        agenticMode: "strict-tdd",
      }),
    );

    expect(filePaths(astroStrict.files)).toEqual(
      expect.arrayContaining([
        ".editorconfig",
        ".prettierrc.json",
        ".prettierignore",
        ".env.example",
        ".github/workflows/ci.yml",
      ]),
    );
    expect(getFile(astroStrict.files, ".gitignore")).toContain("!.env.example");
    expect(getFile(astroStrict.files, ".env.example")).toContain("PUBLIC_APP_URL=");
    expect(getFile(astroStrict.files, ".github/workflows/ci.yml")).toContain("actions/checkout@v6");
    expect(getFile(astroStrict.files, ".github/workflows/ci.yml")).toContain(
      "actions/setup-node@v6",
    );
    expect(getFile(astroStrict.files, ".github/workflows/ci.yml")).toContain("npm run typecheck");
    expect(getFile(astroStrict.files, ".github/workflows/ci.yml")).toContain("npm test");

    const astroPkg = JSON.parse(getFile(astroStrict.files, "package.json")) as {
      scripts: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    expect(astroPkg.scripts.format).toBe("prettier --write .");
    expect(astroPkg.scripts["format:check"]).toBe("prettier --check .");
    expect(astroPkg.devDependencies.prettier).toBeDefined();
    expect(astroPkg.devDependencies["eslint-config-prettier"]).toBeDefined();
    expect(astroPkg.devDependencies["prettier-plugin-astro"]).toBeDefined();
    expect(getFile(astroStrict.files, ".prettierrc.json")).toContain("prettier-plugin-astro");
    const astroEslint = getFile(astroStrict.files, "eslint.config.mjs");
    expect(astroEslint).toContain('import eslintConfigPrettier from "eslint-config-prettier/flat"');
    expect(astroEslint.trimEnd().endsWith("eslintConfigPrettier,\n);")).toBe(true);

    const nextLowToken = composeBlueprint(
      createBlueprint({
        projectName: "next-lean",
        productNature: "saas",
        domainComplexity: "pragmatic",
        agenticMode: "low-token",
      }),
    );
    expect(filePaths(nextLowToken.files)).not.toContain(".github/workflows/ci.yml");
    expect(getFile(nextLowToken.files, ".env.example")).toContain("NEXT_PUBLIC_APP_URL=");

    const angularStrict = composeBlueprint(
      createBlueprint({
        projectName: "ng-pro",
        productNature: "enterprise",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    expect(getFile(angularStrict.files, ".env.example")).toContain("APP_ENV=");
  });

  it("includes technical SEO hygiene, 404/error routes, and base accessibility CSS across all frameworks", () => {
    const astroMarketing = composeBlueprint(
      createBlueprint({
        projectName: "astro-seo",
        productNature: "marketing",
        domainComplexity: "pragmatic",
        agenticMode: "strict-tdd",
      }),
    );
    expect(getFile(astroMarketing.files, "public/favicon.svg")).toContain("<svg");
    expect(getFile(astroMarketing.files, "public/robots.txt")).toContain("Allow: /");
    expect(getFile(astroMarketing.files, "src/layouts/BaseLayout.astro")).toContain(
      '<meta name="description"',
    );
    expect(getFile(astroMarketing.files, "src/layouts/BaseLayout.astro")).toContain(
      'href="/favicon.svg"',
    );
    expect(getFile(astroMarketing.files, "src/layouts/BaseLayout.astro")).toContain(
      'href="#main-content"',
    );
    expect(getFile(astroMarketing.files, "src/pages/index.astro")).toContain('id="main-content"');
    expect(getFile(astroMarketing.files, "src/pages/404.astro")).toContain('id="main-content"');

    const nextSaas = composeBlueprint(
      createBlueprint({
        projectName: "next-seo",
        productNature: "saas",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    expect(getFile(nextSaas.files, "public/robots.txt")).toContain("Allow: /");
    expect(getFile(nextSaas.files, "src/app/layout.tsx")).toContain('icon: "/favicon.svg"');
    expect(getFile(nextSaas.files, "src/app/layout.tsx")).toContain('href="#main-content"');
    expect(getFile(nextSaas.files, "src/layout/app-layout.tsx")).toContain('id="main-content"');
    expect(getFile(nextSaas.files, "src/app/not-found.tsx")).toContain('id="main-content"');
    expect(getFile(nextSaas.files, "src/app/error.tsx")).toContain('"use client"');
    const nextCss = getFile(nextSaas.files, "src/app/globals.css");
    expect(nextCss).toContain(":focus-visible");
    expect(nextCss).toContain("prefers-reduced-motion: reduce");
    expect(nextCss).toContain(".fe-skip-link");

    const angularEnterprise = composeBlueprint(
      createBlueprint({
        projectName: "ng-enterprise",
        productNature: "enterprise",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    expect(getFile(angularEnterprise.files, "public/robots.txt")).toContain("Disallow: /");
    expect(getFile(angularEnterprise.files, "src/index.html")).toContain(
      '<meta name="description"',
    );
    expect(getFile(angularEnterprise.files, "src/index.html")).toContain('href="/favicon.svg"');
    expect(getFile(angularEnterprise.files, "src/app/app.component.html")).toContain(
      'href="#main-content"',
    );
    expect(
      getFile(
        angularEnterprise.files,
        "src/layout/backoffice-shell/backoffice-shell.component.html",
      ),
    ).toContain('id="main-content"');
    expect(
      getFile(angularEnterprise.files, "src/app/pages/not-found/not-found.component.ts"),
    ).toContain("app-not-found");
    expect(getFile(angularEnterprise.files, "src/app/app.config.ts")).toContain(
      "provideRouter(routes)",
    );
    expect(getFile(angularEnterprise.files, "src/app/app.routes.ts")).toContain(
      "NotFoundComponent",
    );
    expect(getFile(angularEnterprise.files, "angular.json")).toContain('"input": "public"');
  });

  it("matches Stitch v2 domain layouts without conflicting theme-toggle aria-labels or generic link text", () => {
    const astroMarketing = composeBlueprint(
      createBlueprint({
        projectName: "stitch-brand",
        productNature: "marketing",
        domainComplexity: "pragmatic",
        agenticMode: "strict-tdd",
        stylingOverride: "tailwind",
        themePreset: "ocean",
      }),
    );
    const astroIndex = getFile(astroMarketing.files, "src/pages/index.astro");
    expect(astroIndex).not.toContain('aria-label="Toggle color theme"');
    expect(astroIndex).toContain("fe-sr-only");
    expect(astroIndex).toContain("fe-hero-section");
    expect(astroIndex).toContain("fe-window");
    expect(astroIndex).toContain("fe-terminal");
    expect(astroIndex).toContain("fe-window-metrics");
    expect(astroIndex).toContain("fe-logo-strip");
    expect(astroIndex).toContain("fe-icon-box");
    expect(astroIndex).toContain("fe-cta-banner");
    expect(astroIndex).toContain("fe-footer-bottom");
    expect(astroIndex).not.toContain("SOC2");
    expect(astroIndex).not.toMatch(/>\s*Learn more/i);

    const astroCss = getFile(astroMarketing.files, "src/styles/global.css");
    expect(astroCss).toContain(".fe-sr-only");
    expect(astroCss).toContain(".fe-window");
    expect(astroCss).toContain(".fe-icon-box");
    expect(astroCss).toContain(".fe-cta-banner");
    expect(astroCss).toContain(".fe-hero-section");
    expect(astroCss).toContain(".fe-product-media");
    expect(astroCss).toContain(".fe-product-card");
    expect(astroCss).toContain(".fe-product-body");
    expect(astroCss).toContain(".fe-product-footer");
    expect(astroCss).toContain(".fe-chip");
    expect(astroCss).toContain("appearance: base-select");
    expect(astroCss).toContain(".fe-kpi-grid");

    const nextSaas = composeBlueprint(
      createBlueprint({
        projectName: "stitch-store",
        productNature: "saas",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
        stylingOverride: "tailwind",
        themePreset: "ocean",
      }),
    );
    expect(getFile(nextSaas.files, "src/layout/theme-toggle.tsx")).not.toContain(
      'aria-label="Toggle color theme"',
    );
    expect(getFile(nextSaas.files, "src/layout/theme-toggle.tsx")).toContain("fe-sr-only");
    const nextLayout = getFile(nextSaas.files, "src/layout/app-layout.tsx");
    expect(nextLayout).toContain("fe-store-header");
    expect(nextLayout).toContain("Cart");
    expect(nextLayout).toContain("fe-footer-bottom");
    const nextSection = getFile(
      nextSaas.files,
      "src/components/pages/home/items-overview/ui/items-overview.section.tsx",
    );
    expect(nextSection).toContain("fe-banner");
    expect(nextSection).toContain("fe-filter-bar");
    expect(nextSection).toContain("fe-chip");
    const nextRepo = getFile(
      nextSaas.files,
      "src/components/pages/home/items-overview/infrastructure/adapters/in-memory-item.repository.ts",
    );
    expect(nextRepo).toContain("Minimal Desk Lamp");
    expect(nextRepo).toContain("Studio Mechanical Keyboard");
    expect(nextRepo).toContain("Ergonomic Wrist Rest");
    const nextItemCard = getFile(nextSaas.files, "src/components/shared/item-card/item-card.tsx");
    expect(nextItemCard).toContain("fe-product-card");
    expect(nextItemCard).toContain("fe-product-media");
    expect(nextItemCard).toContain("Add to Cart");

    const nextModularSaas = composeBlueprint(
      createBlueprint({
        projectName: "stitch-store-mod",
        productNature: "saas",
        domainComplexity: "pragmatic",
        agenticMode: "low-token",
      }),
    );
    expect(getFile(nextModularSaas.files, "src/app/storefront-shell.tsx")).toContain(
      "fe-product-media",
    );
    expect(getFile(nextModularSaas.files, "src/features/catalog/service.ts")).toContain(
      "Minimal Desk Lamp",
    );

    const astroSaasHex = composeBlueprint(
      createBlueprint({
        projectName: "astro-store-hex",
        productNature: "saas",
        frameworkOverride: "astro",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    expect(getFile(astroSaasHex.files, "src/components/shared/item-card/ItemCard.astro")).toContain(
      "fe-product-card",
    );
    expect(
      getFile(
        astroSaasHex.files,
        "src/components/pages/home/items-overview/ui/ItemsOverviewSection.astro",
      ),
    ).toContain("data-store-grid");
    expect(getFile(astroSaasHex.files, "src/layout/AppLayout.astro")).toContain("fe-store-header");

    const angularSaasHex = composeBlueprint(
      createBlueprint({
        projectName: "ng-store-hex",
        productNature: "saas",
        frameworkOverride: "angular",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    expect(
      getFile(angularSaasHex.files, "src/components/shared/item-card/item-card.component.html"),
    ).toContain("fe-product-card");
    expect(
      getFile(
        angularSaasHex.files,
        "src/components/pages/home/items-overview/ui/items-overview.section.ts",
      ),
    ).toContain("filteredCards");

    const angularEnterprise = composeBlueprint(
      createBlueprint({
        projectName: "stitch-erp",
        productNature: "enterprise",
        domainComplexity: "complex",
        agenticMode: "strict-tdd",
      }),
    );
    const ngShellHtml = getFile(
      angularEnterprise.files,
      "src/layout/backoffice-shell/backoffice-shell.component.html",
    );
    expect(
      getFile(angularEnterprise.files, "src/layout/theme-toggle/theme-toggle.component.html"),
    ).not.toContain('aria-label="Toggle color theme"');
    expect(
      getFile(angularEnterprise.files, "src/layout/theme-toggle/theme-toggle.component.html"),
    ).toContain("fe-sr-only");
    expect(ngShellHtml).toContain("fe-sidebar");
    expect(ngShellHtml).toContain("fe-topbar");
    expect(ngShellHtml).toContain("fe-user-profile");
    expect(ngShellHtml).toContain("Workspace Admin");
    const ngSectionHtml = getFile(
      angularEnterprise.files,
      "src/components/pages/home/items-overview/ui/items-overview.section.html",
    );
    expect(ngSectionHtml).toContain("fe-kpi-grid");
    expect(ngSectionHtml).toContain("fe-table-panel");
    expect(ngSectionHtml).toContain("fe-table");
  });

  it("separates Angular component TypeScript, HTML templates (templateUrl), and CSS styles (styleUrl)", () => {
    const posixDir = (filePath: string) => filePath.slice(0, filePath.lastIndexOf("/"));

    for (const productNature of ["marketing", "saas", "enterprise"] as const) {
      for (const architecture of ARCHITECTURE_PATTERNS) {
        const plan = composeBlueprint(
          createBlueprint({
            projectName: `ng-split-${architecture}-${productNature}`,
            productNature,
            frameworkOverride: "angular",
            domainComplexity: architecture === "hexagonal" ? "complex" : "pragmatic",
            agenticMode: "strict-tdd",
          }),
        );
        const paths = new Set(filePaths(plan.files));
        const componentTsFiles = plan.files.filter(
          (f) => f.path.endsWith(".ts") && f.content.includes("@Component("),
        );
        expect(componentTsFiles.length).toBeGreaterThan(0);

        for (const componentFile of componentTsFiles) {
          expect(componentFile.content).not.toMatch(/\btemplate\s*:/);
          expect(componentFile.content).not.toMatch(/\bstyles\s*:/);
          const templateMatch = componentFile.content.match(/templateUrl:\s*"\.\/([^"]+)"/);
          const styleMatch = componentFile.content.match(/styleUrl:\s*"\.\/([^"]+)"/);
          expect(templateMatch).not.toBeNull();
          expect(styleMatch).not.toBeNull();
          if (templateMatch && styleMatch) {
            const dir = posixDir(componentFile.path);
            const htmlPath = `${dir}/${templateMatch[1]}`;
            const cssPath = `${dir}/${styleMatch[1]}`;
            expect(paths.has(htmlPath)).toBe(true);
            expect(paths.has(cssPath)).toBe(true);
            expect(getFile(plan.files, htmlPath)).not.toContain('style="');
          }
        }
      }
    }
  });

  it("uses folder-per-component routing in Angular and adds a standalone /login route only for enterprise backoffices", () => {
    for (const framework of FRAMEWORKS) {
      for (const architecture of ARCHITECTURE_PATTERNS) {
        const enterprisePlan = composeBlueprint(
          createBlueprint({
            projectName: `bo-${framework}-${architecture}`,
            productNature: "enterprise",
            frameworkOverride: framework,
            domainComplexity: architecture === "hexagonal" ? "complex" : "pragmatic",
            agenticMode: "strict-tdd",
          }),
        );
        const paths = filePaths(enterprisePlan.files);

        if (framework === "nextjs") {
          expect(paths).toContain("src/app/login/page.tsx");
          expect(getFile(enterprisePlan.files, "src/app/login/page.tsx")).toContain(
            "Sign in to Workspace",
          );
        } else if (framework === "astro") {
          expect(paths).toContain("src/pages/login.astro");
          expect(getFile(enterprisePlan.files, "src/pages/login.astro")).toContain(
            "Sign in to Workspace",
          );
        } else {
          expect(paths).toContain("src/app/pages/login/login.page.ts");
          expect(paths).toContain("src/app/pages/home/home.page.ts");
          expect(paths).toContain("src/app/pages/not-found/not-found.component.ts");
          expect(paths).not.toContain("src/app/not-found.component.ts");
          expect(getFile(enterprisePlan.files, "src/app/pages/login/login.page.html")).toContain(
            "Sign in to Workspace",
          );
        }

        const saasPlan = composeBlueprint(
          createBlueprint({
            projectName: `saas-${framework}-${architecture}`,
            productNature: "saas",
            frameworkOverride: framework,
            domainComplexity: architecture === "hexagonal" ? "complex" : "pragmatic",
            agenticMode: "low-token",
          }),
        );
        const saasPaths = filePaths(saasPlan.files);
        expect(saasPaths.some((p) => p.includes("login"))).toBe(false);
      }
    }
  });

  it("emits extensionless relative imports and configures the TypeScript resolver for eslint-plugin-boundaries", () => {
    for (const framework of FRAMEWORKS) {
      for (const architecture of ARCHITECTURE_PATTERNS) {
        const plan = composeBlueprint(
          createBlueprint({
            projectName: `bundler-${framework}-${architecture}`,
            productNature: "saas",
            frameworkOverride: framework,
            domainComplexity: architecture === "hexagonal" ? "complex" : "pragmatic",
            agenticMode: "strict-tdd",
          }),
        );

        for (const file of plan.files) {
          if (
            file.path.endsWith(".ts") ||
            file.path.endsWith(".tsx") ||
            file.path.endsWith(".astro")
          ) {
            expect(file.content).not.toMatch(/from\s+["']\.{1,2}\/[^"']+\.js["']/);
          }
        }

        const eslintConfig = getFile(plan.files, "eslint.config.mjs");
        expect(eslintConfig).toContain('"import/resolver"');
        expect(eslintConfig).toContain("typescript:");

        const pkg = JSON.parse(getFile(plan.files, "package.json")) as {
          dependencies: Record<string, string>;
          devDependencies: Record<string, string>;
        };
        expect(pkg.devDependencies["eslint-import-resolver-typescript"]).toBeDefined();
        expect(pkg.devDependencies.eslint?.startsWith("^10.")).toBe(true);
        expect(pkg.devDependencies.vitest?.startsWith("^5.")).toBe(true);
        expect(pkg.devDependencies.typescript?.startsWith("~6.0.")).toBe(true);
        if (framework === "nextjs") {
          expect(pkg.dependencies.next?.startsWith("^16.")).toBe(true);
          expect(pkg.devDependencies["@types/node"]).toBeDefined();
        }
        if (framework === "astro") {
          expect(pkg.dependencies.astro?.startsWith("^7.")).toBe(true);
        }
        if (framework === "angular") {
          expect(pkg.dependencies["@angular/core"]?.startsWith("^22.")).toBe(true);
          expect(pkg.devDependencies["@angular/build"]?.startsWith("^22.")).toBe(true);
          expect(pkg.devDependencies["@angular-devkit/build-angular"]).toBeUndefined();
        }
      }
    }
  });
});
