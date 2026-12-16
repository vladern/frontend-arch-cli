import type { ArchitectureBlueprint } from "../engine/index.js";
import { generateLowTokenFiles } from "./agentic/low-token.js";
import { generateStrictTddFiles } from "./agentic/strict-tdd.js";
import { generateHexagonalFiles } from "./architectures/hexagonal.js";
import { generateModularFiles } from "./architectures/modular.js";
import { generateAngularFiles } from "./frameworks/angular.js";
import { generateAstroFiles } from "./frameworks/astro.js";
import { generateNextjsFiles } from "./frameworks/nextjs.js";
import { generateEslintFiles } from "./linting/eslint.js";
import { generateStylingFiles } from "./styling/styles.js";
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
    typescript: "~6.0.3",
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
    lib: ["DOM", "DOM.Iterable", "ES2022"],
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
    compilerOptions.allowJs = true;
    compilerOptions.jsx = "react-jsx";
    compilerOptions.incremental = true;
    compilerOptions.plugins = [{ name: "next" }];
  }

  if (blueprint.framework === "angular") {
    compilerOptions.experimentalDecorators = true;
  }

  if (strictGuardrails) {
    compilerOptions.noUncheckedIndexedAccess = true;
    compilerOptions.exactOptionalPropertyTypes = true;
    compilerOptions.noImplicitReturns = true;
    compilerOptions.noFallthroughCasesInSwitch = true;
    compilerOptions.noUnusedLocals = true;
    compilerOptions.noUnusedParameters = true;
  }

  const include = strictGuardrails ? ["src/**/*", "tests/**/*"] : ["src/**/*"];
  if (blueprint.framework === "nextjs") {
    include.unshift("next-env.d.ts");
    include.push(".next/types/**/*.ts", ".next/dev/types/**/*.ts");
  }

  const tsconfig = {
    compilerOptions,
    include,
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
- **Styling Approach:** \`${blueprint.styling}\`${blueprint.stylingOverridden ? ` *(override; recommended \`${blueprint.recommendedStyling}\`)*` : " *(recommended)*"}
- **Theme Preset:** \`${blueprint.themePreset}\` *(Light & Dark mode)*
- **Typography:** \`${blueprint.fontPreset}\`${blueprint.fontPresetOverridden ? ` *(override; recommended \`${blueprint.recommendedFontPreset}\`)*` : " *(recommended)*"}
- **CodeGraph MCP:** \`${blueprint.codeGraphEnabled ? "enabled" : "disabled"}\`

## Decision Rationale
- **Framework:** ${blueprint.rationale.framework}
- **Architecture:** ${blueprint.rationale.architecture}
- **Agentic Guardrails:** ${blueprint.rationale.agenticMode}
- **Styling:** ${blueprint.rationale.styling}
- **Typography:** ${blueprint.rationale.typography}

## Logged Override Trade-offs
${tradeoffSection}`;
}

function buildProjectReadme(blueprint: ArchitectureBlueprint): string {
  return `# ${blueprint.projectName}

Scaffolded with \`create-fe-arch\`.

- **Framework:** \`${blueprint.framework}\`
- **Architecture:** \`${blueprint.architecture}\`
- **Agentic Mode:** \`${blueprint.agenticMode}\`
- **Styling:** \`${blueprint.styling}\`
- **Theme Preset:** \`${blueprint.themePreset}\` (Light & Dark)
- **Typography:** \`${blueprint.fontPreset}\`

## Commands

\`\`\`bash
npm install
${blueprint.codeGraphEnabled ? "codegraph init\n" : ""}npm run dev
npm run format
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
      return generateModularFiles(blueprint);
    case "hexagonal":
      return generateHexagonalFiles(blueprint);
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

const EDITOR_CONFIG = `root = true

[*]
charset = utf-8
end_of_line = lf
indent_style = space
indent_size = 2
insert_final_newline = true
trim_trailing_whitespace = true
`;

function buildEnvExample(blueprint: ArchitectureBlueprint): string {
  const header =
    "# Environment variables template. Copy to .env (or .env.local) and never commit real secrets.\n";

  switch (blueprint.framework) {
    case "astro":
      return `${header}PUBLIC_APP_URL=http://localhost:4321\n`;
    case "nextjs":
      return `${header}NEXT_PUBLIC_APP_URL=http://localhost:3000\n`;
    case "angular":
      return `${header}APP_ENV=development\n`;
  }
}

function buildFaviconSvg(blueprint: ArchitectureBlueprint): string {
  const accentMap = {
    ocean: "#2563eb",
    slate: "#0f172a",
    emerald: "#059669",
  } as const;
  const rawInitial = blueprint.projectName.slice(0, 1).toUpperCase();
  const safeInitial = /^[A-Z0-9]$/.test(rawInitial) ? rawInitial : "A";
  const accent = accentMap[blueprint.themePreset];

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" role="img" aria-label="${blueprint.projectName}">
  <rect width="32" height="32" rx="8" fill="${accent}" />
  <text x="16" y="21" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="700" fill="#ffffff">${safeInitial}</text>
</svg>
`;
}

function buildRobotsTxt(blueprint: ArchitectureBlueprint): string {
  if (blueprint.productNature === "enterprise") {
    return `User-agent: *
Disallow: /
`;
  }

  return `User-agent: *
Allow: /
`;
}

export function composeBlueprint(blueprint: ArchitectureBlueprint): ScaffoldPlan {
  const contributions = [
    selectFrameworkContribution(blueprint),
    selectArchitectureContribution(blueprint),
    selectAgenticContribution(blueprint),
    generateEslintFiles(blueprint),
    generateStylingFiles(blueprint),
  ];

  const pkgContributions = contributions
    .map((item) => item.pkg)
    .filter((pkg): pkg is PackageContribution => pkg !== undefined);

  const fileMap = new Map<string, VirtualFile>();

  const baseFiles: VirtualFile[] = [
    {
      path: ".editorconfig",
      content: EDITOR_CONFIG,
    },
    {
      path: ".env.example",
      content: buildEnvExample(blueprint),
    },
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
!.env.example${blueprint.codeGraphEnabled ? "\n.codegraph/" : ""}
`,
    },
    {
      path: "public/favicon.svg",
      content: buildFaviconSvg(blueprint),
    },
    {
      path: "public/robots.txt",
      content: buildRobotsTxt(blueprint),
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
