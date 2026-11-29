import type { ArchitectureBlueprint } from "../engine/index.js";
import { generateLowTokenFiles } from "./agentic/low-token.js";
import { generateStrictTddFiles } from "./agentic/strict-tdd.js";
import { generateHexagonalFiles } from "./architectures/hexagonal.js";
import { generateModularFiles } from "./architectures/modular.js";
import { generateAngularFiles } from "./frameworks/angular.js";
import { generateAstroFiles } from "./frameworks/astro.js";
import { generateNextjsFiles } from "./frameworks/nextjs.js";
import type {
  GeneratorContribution,
  PackageContribution,
  ScaffoldPlan,
  VirtualFile,
} from "./types.js";

function compareStrings(a: string, b: string): number {
  if (a < b) {
    return -1;
  }
  if (a > b) {
    return 1;
  }
  return 0;
}

function sortRecord(record: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(record).sort(([a], [b]) => compareStrings(a, b)));
}

function buildPackageJson(
  blueprint: ArchitectureBlueprint,
  contributions: readonly PackageContribution[],
): string {
  const scripts: Record<string, string> = {};
  const dependencies: Record<string, string> = {};
  const devDependencies: Record<string, string> = {
    typescript: "^5.8.3",
  };

  for (const contrib of contributions) {
    Object.assign(scripts, contrib.scripts);
    Object.assign(dependencies, contrib.dependencies);
    Object.assign(devDependencies, contrib.devDependencies);
  }

  const pkg = {
    name: blueprint.projectName,
    version: "0.1.0",
    private: true,
    type: "module",
    scripts: sortRecord(scripts),
    dependencies: sortRecord(dependencies),
    devDependencies: sortRecord(devDependencies),
  };

  return `${JSON.stringify(pkg, null, 2)}\n`;
}

function buildTsConfig(blueprint: ArchitectureBlueprint): string {
  const strictGuardrails = blueprint.guardrails.strictTypeScript;

  const compilerOptions: Record<string, unknown> = {
    target: "ES2022",
    module: "ESNext",
    moduleResolution: "Bundler",
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    esModuleInterop: true,
    resolveJsonModule: true,
    isolatedModules: true,
  };

  if (blueprint.framework === "nextjs") {
    compilerOptions.jsx = "preserve";
  }

  if (strictGuardrails) {
    compilerOptions.noUncheckedIndexedAccess = true;
    compilerOptions.exactOptionalPropertyTypes = true;
    compilerOptions.noImplicitReturns = true;
    compilerOptions.noFallthroughCasesInSwitch = true;
    compilerOptions.noUnusedLocals = true;
    compilerOptions.noUnusedParameters = true;
  }

  const tsconfig = {
    compilerOptions,
    include: strictGuardrails ? ["src/**/*", "tests/**/*"] : ["src/**/*"],
    exclude: ["node_modules", "dist"],
  };

  return `${JSON.stringify(tsconfig, null, 2)}\n`;
}

function buildArchitectureDoc(blueprint: ArchitectureBlueprint): string {
  const tradeoffSection =
    blueprint.tradeoffs.length === 0
      ? "All recommendations from the decision engine were accepted with zero overrides.\n"
      : blueprint.tradeoffs
          .map(
            (
              entry,
            ) => `### Override: ${entry.dimension} (\`${entry.recommended}\` -> \`${entry.chosen}\`)

${entry.summary}

**Risks:**
${entry.risks.map((risk) => `- ${risk}`).join("\n")}

**Recommended Mitigations:**
${entry.mitigations.map((mitigation) => `- ${mitigation}`).join("\n")}
`,
          )
          .join("\n");

  return `# Architecture Decision Record — ${blueprint.projectName}

## Selected Stack
- **Product Nature:** \`${blueprint.productNature}\`
- **Framework:** \`${blueprint.framework}\`${blueprint.frameworkOverridden ? ` *(override; recommended \`${blueprint.recommendedFramework}\`)*` : " *(recommended)*"}
- **Domain Complexity:** \`${blueprint.domainComplexity}\`
- **Architecture Pattern:** \`${blueprint.architecture}\`${blueprint.architectureOverridden ? ` *(override; recommended \`${blueprint.recommendedArchitecture}\`)*` : " *(recommended)*"}
- **Agentic Mode:** \`${blueprint.agenticMode}\`

## Decision Rationale
- **Framework:** ${blueprint.rationale.framework}
- **Architecture:** ${blueprint.rationale.architecture}
- **Agentic Guardrails:** ${blueprint.rationale.agenticMode}

## Logged Override Trade-offs
${tradeoffSection}`;
}

function buildProjectReadme(blueprint: ArchitectureBlueprint): string {
  return `# ${blueprint.projectName}

Scaffolded with \`create-fe-arch\`.

- **Framework:** \`${blueprint.framework}\`
- **Architecture:** \`${blueprint.architecture}\`
- **Agentic Mode:** \`${blueprint.agenticMode}\`

## Commands

\`\`\`bash
npm install
npm run dev
npm run lint
npm run typecheck${blueprint.guardrails.testingSetup ? "\nnpm test" : ""}
\`\`\`

See \`ARCHITECTURE.md\`, \`CLAUDE.md\`, and \`AGENTS.md\` for architectural decisions and AI workflow guardrails.
`;
}

function selectFrameworkContribution(blueprint: ArchitectureBlueprint): GeneratorContribution {
  switch (blueprint.framework) {
    case "astro":
      return generateAstroFiles(blueprint);
    case "nextjs":
      return generateNextjsFiles(blueprint);
    case "angular":
      return generateAngularFiles(blueprint);
  }
}

function selectArchitectureContribution(blueprint: ArchitectureBlueprint): GeneratorContribution {
  switch (blueprint.architecture) {
    case "modular":
      return generateModularFiles();
    case "hexagonal":
      return generateHexagonalFiles();
  }
}

function selectAgenticContribution(blueprint: ArchitectureBlueprint): GeneratorContribution {
  switch (blueprint.agenticMode) {
    case "low-token":
      return generateLowTokenFiles(blueprint);
    case "strict-tdd":
      return generateStrictTddFiles(blueprint);
  }
}

export function composeBlueprint(blueprint: ArchitectureBlueprint): ScaffoldPlan {
  const contributions = [
    selectFrameworkContribution(blueprint),
    selectArchitectureContribution(blueprint),
    selectAgenticContribution(blueprint),
  ];

  const pkgContributions = contributions
    .map((item) => item.pkg)
    .filter((pkg): pkg is PackageContribution => pkg !== undefined);

  const fileMap = new Map<string, VirtualFile>();

  const baseFiles: VirtualFile[] = [
    {
      path: ".gitignore",
      content: `node_modules/
dist/
.next/
.astro/
.angular/
coverage/
.env
.env.*
`,
    },
    {
      path: "package.json",
      content: buildPackageJson(blueprint, pkgContributions),
    },
    {
      path: "tsconfig.json",
      content: buildTsConfig(blueprint),
    },
    {
      path: "ARCHITECTURE.md",
      content: buildArchitectureDoc(blueprint),
    },
    {
      path: "README.md",
      content: buildProjectReadme(blueprint),
    },
  ];

  for (const file of baseFiles) {
    fileMap.set(file.path, file);
  }

  for (const contribution of contributions) {
    for (const file of contribution.files) {
      fileMap.set(file.path, file);
    }
  }

  const files = [...fileMap.values()].sort((a, b) => compareStrings(a.path, b.path));

  return {
    blueprint,
    files,
  };
}
