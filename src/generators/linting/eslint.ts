import type { ArchitectureBlueprint, ArchitecturePattern, Framework } from "../../engine/index.js";
import type { GeneratorContribution } from "../types.js";

const FRAMEWORK_DEV_DEPS: Record<Framework, Record<string, string>> = {
  astro: {
    "eslint-plugin-astro": "^1.7.0",
    "prettier-plugin-astro": "^1.1.0",
  },
  nextjs: {
    "@next/eslint-plugin-next": "^15.2.0",
  },
  angular: {
    "angular-eslint": "^19.8.0",
  },
};

function buildPrettierConfig(framework: Framework): string {
  const baseConfig: Record<string, unknown> = {
    semi: true,
    singleQuote: false,
    tabWidth: 2,
    printWidth: 100,
    trailingComma: "all",
  };

  if (framework === "astro") {
    baseConfig.plugins = ["prettier-plugin-astro"];
    baseConfig.overrides = [
      {
        files: "*.astro",
        options: {
          parser: "astro",
        },
      },
    ];
  }

  return `${JSON.stringify(baseConfig, null, 2)}\n`;
}

const PRETTIER_IGNORE = `node_modules/
dist/
.next/
.astro/
.angular/
coverage/
package-lock.json
pnpm-lock.yaml
yarn.lock
`;

function buildFrameworkImports(framework: Framework): string {
  switch (framework) {
    case "astro":
      return 'import eslintPluginAstro from "eslint-plugin-astro";';
    case "nextjs":
      return 'import nextPlugin from "@next/eslint-plugin-next";';
    case "angular":
      return 'import angular from "angular-eslint";';
  }
}

function buildFrameworkIgnores(framework: Framework): string {
  switch (framework) {
    case "astro":
      return '"dist/**", "coverage/**", "node_modules/**", ".astro/**"';
    case "nextjs":
      return '"dist/**", "coverage/**", "node_modules/**", ".next/**", "out/**", "next-env.d.ts"';
    case "angular":
      return '"dist/**", "coverage/**", "node_modules/**", ".angular/**"';
  }
}

function buildFrameworkConfigBlocks(framework: Framework): string {
  switch (framework) {
    case "astro":
      return `  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  ...eslintPluginAstro.configs.recommended,`;
    case "nextjs":
      return `  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  nextPlugin.flatConfig.coreWebVitals,`;
    case "angular":
      return `  {
    files: ["**/*.ts"],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.recommended,
      ...angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      "@angular-eslint/directive-selector": [
        "error",
        { type: "attribute", prefix: "app", style: "camelCase" },
      ],
      "@angular-eslint/component-selector": [
        "error",
        { type: "element", prefix: "app", style: "kebab-case" },
      ],
    },
  },
  {
    files: ["**/*.html"],
    extends: [
      ...angular.configs.templateRecommended,
      ...angular.configs.templateAccessibility,
    ],
  },`;
  }
}

function buildStrictRulesBlock(strictLinter: boolean): string {
  if (!strictLinter) {
    return "";
  }

  return `
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
    },
  },`;
}

function routerPatternFor(framework: Framework): string {
  return framework === "astro" ? "src/pages/**" : "src/app/**";
}

function buildFrameworkRestrictedImports(framework: Framework): string {
  switch (framework) {
    case "astro":
      return `        paths: [
          { name: "astro", message: "Keep domain and application framework-agnostic." },
        ],
        patterns: [
          { group: ["astro:*"], message: "Keep domain and application framework-agnostic." },
        ],`;
    case "nextjs":
      return `        paths: [
          { name: "react", message: "Keep domain and application framework-agnostic." },
          { name: "react-dom", message: "Keep domain and application framework-agnostic." },
          { name: "next", message: "Keep domain and application framework-agnostic." },
        ],
        patterns: [
          { group: ["next/*"], message: "Keep domain and application framework-agnostic." },
        ],`;
    case "angular":
      return `        patterns: [
          {
            group: ["@angular/*"],
            message:
              "Keep domain and application framework-agnostic. Wire Angular DI tokens in ui/composition-root.ts.",
          },
        ],`;
  }
}

function buildHexagonalBoundariesBlocks(framework: Framework): string {
  const routerPattern = routerPatternFor(framework);
  const restrictedImports = buildFrameworkRestrictedImports(framework);

  return `
  {
    files: ["src/**/*.{ts,tsx,astro}"],
    plugins: {
      boundaries,
    },
    settings: {
      "boundaries/elements": [
        { type: "router", pattern: "${routerPattern}" },
        { type: "layout", pattern: ["src/layout/**", "src/layouts/**"] },
        { type: "styles", pattern: "src/styles/**" },
        {
          type: "section-domain",
          pattern: "src/components/pages/*/*/domain/**",
          capture: ["page", "section"],
        },
        {
          type: "section-application",
          pattern: "src/components/pages/*/*/application/**",
          capture: ["page", "section"],
        },
        {
          type: "section-infrastructure",
          pattern: "src/components/pages/*/*/infrastructure/**",
          capture: ["page", "section"],
        },
        {
          type: "section-composition-root",
          pattern: "src/components/pages/*/*/ui/composition-root.*",
          capture: ["page", "section"],
        },
        {
          type: "section-ui",
          pattern: "src/components/pages/*/*/ui/**",
          capture: ["page", "section"],
        },
        { type: "shared-component", pattern: "src/components/shared/**" },
        { type: "shared-utils", pattern: "src/shared/utils/**" },
      ],
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          checkAllOrigins: false,
          policies: [
            {
              from: { element: { type: "router" } },
              allow: {
                to: {
                  element: {
                    type: [
                      "router",
                      "layout",
                      "section-ui",
                      "section-composition-root",
                      "shared-component",
                      "shared-utils",
                      "styles",
                    ],
                  },
                },
              },
            },
            {
              from: { element: { type: "layout" } },
              allow: {
                to: { element: { type: ["layout", "shared-component", "shared-utils", "styles"] } },
              },
            },
            {
              from: { element: { type: "section-domain" } },
              allow: {
                to: [
                  {
                    element: {
                      type: "section-domain",
                      captured: {
                        page: "{{ from.element.captured.page }}",
                        section: "{{ from.element.captured.section }}",
                      },
                    },
                  },
                  { element: { type: "shared-utils" } },
                ],
              },
            },
            {
              from: { element: { type: "section-application" } },
              allow: {
                to: [
                  {
                    element: {
                      type: ["section-application", "section-domain"],
                      captured: {
                        page: "{{ from.element.captured.page }}",
                        section: "{{ from.element.captured.section }}",
                      },
                    },
                  },
                  { element: { type: "shared-utils" } },
                ],
              },
            },
            {
              from: { element: { type: "section-infrastructure" } },
              allow: {
                to: [
                  {
                    element: {
                      type: ["section-infrastructure", "section-domain"],
                      captured: {
                        page: "{{ from.element.captured.page }}",
                        section: "{{ from.element.captured.section }}",
                      },
                    },
                  },
                  { element: { type: "shared-utils" } },
                ],
              },
            },
            {
              from: { element: { type: "section-composition-root" } },
              allow: {
                to: [
                  {
                    element: {
                      type: [
                        "section-composition-root",
                        "section-domain",
                        "section-application",
                        "section-infrastructure",
                        "section-ui",
                      ],
                      captured: {
                        page: "{{ from.element.captured.page }}",
                        section: "{{ from.element.captured.section }}",
                      },
                    },
                  },
                  { element: { type: "shared-utils" } },
                ],
              },
            },
            {
              from: { element: { type: "section-ui" } },
              allow: {
                to: [
                  {
                    element: {
                      type: [
                        "section-ui",
                        "section-domain",
                        "section-application",
                        "section-composition-root",
                      ],
                      captured: {
                        page: "{{ from.element.captured.page }}",
                        section: "{{ from.element.captured.section }}",
                      },
                    },
                  },
                  { element: { type: ["shared-component", "shared-utils"] } },
                ],
              },
            },
            {
              from: { element: { type: "shared-component" } },
              allow: {
                to: { element: { type: ["shared-component", "shared-utils"] } },
              },
            },
            {
              from: { element: { type: "shared-utils" } },
              allow: {
                to: { element: { type: "shared-utils" } },
              },
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/**/domain/**/*.{ts,tsx}", "src/**/application/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
${restrictedImports}
        },
      ],
    },
  },`;
}

function buildModularBoundariesBlock(framework: Framework): string {
  const routerPattern = routerPatternFor(framework);
  const layoutElement =
    framework === "astro"
      ? '\n        { type: "layout", pattern: "src/layouts/**" },\n        { type: "styles", pattern: "src/styles/**" },'
      : "";
  const routerAllowed =
    framework === "astro"
      ? '["router", "layout", "feature-barrel", "shared", "styles"]'
      : '["router", "feature-barrel", "shared"]';
  const layoutPolicy =
    framework === "astro"
      ? `
            {
              from: { element: { type: "layout" } },
              allow: {
                to: { element: { type: ["layout", "shared", "styles"] } },
              },
            },`
      : "";

  return `
  {
    files: ["src/**/*.{ts,tsx,astro}"],
    plugins: {
      boundaries,
    },
    settings: {
      "boundaries/elements": [
        { type: "router", pattern: "${routerPattern}" },${layoutElement}
        { type: "feature-barrel", pattern: "src/features/*/index.*", capture: ["feature"] },
        { type: "feature-internal", pattern: "src/features/*/**", capture: ["feature"] },
        { type: "shared", pattern: "src/shared/**" },
      ],
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          checkAllOrigins: false,
          policies: [
            {
              from: { element: { type: "router" } },
              allow: {
                to: { element: { type: ${routerAllowed} } },
              },
            },${layoutPolicy}
            {
              from: { element: { type: "feature-barrel" } },
              allow: {
                to: [
                  {
                    element: {
                      type: ["feature-internal", "feature-barrel"],
                      captured: { feature: "{{ from.element.captured.feature }}" },
                    },
                  },
                  { element: { type: "shared" } },
                ],
              },
            },
            {
              from: { element: { type: "feature-internal" } },
              allow: {
                to: [
                  {
                    element: {
                      type: ["feature-internal", "feature-barrel"],
                      captured: { feature: "{{ from.element.captured.feature }}" },
                    },
                  },
                  { element: { type: ["feature-barrel", "shared"] } },
                ],
              },
            },
            {
              from: { element: { type: "shared" } },
              allow: {
                to: { element: { type: "shared" } },
              },
            },
          ],
        },
      ],
    },
  },`;
}

function buildBoundariesSection(architecture: ArchitecturePattern, framework: Framework): string {
  return architecture === "hexagonal"
    ? buildHexagonalBoundariesBlocks(framework)
    : buildModularBoundariesBlock(framework);
}

export function generateEslintFiles(blueprint: ArchitectureBlueprint): GeneratorContribution {
  const eslintConfig = `import eslint from "@eslint/js";
${buildFrameworkImports(blueprint.framework)}
import eslintConfigPrettier from "eslint-config-prettier/flat";
import boundaries from "eslint-plugin-boundaries";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [${buildFrameworkIgnores(blueprint.framework)}],
  },
${buildFrameworkConfigBlocks(blueprint.framework)}${buildStrictRulesBlock(blueprint.guardrails.strictLinter)}${buildBoundariesSection(blueprint.architecture, blueprint.framework)}
  eslintConfigPrettier,
);
`;

  return {
    pkg: {
      scripts: {
        format: "prettier --write .",
        "format:check": "prettier --check .",
        lint: "eslint .",
        "lint:fix": "eslint . --fix",
      },
      devDependencies: {
        "@eslint/js": "^9.39.0",
        eslint: "^9.39.0",
        "eslint-config-prettier": "^10.2.0",
        "eslint-plugin-boundaries": "^7.4.0",
        prettier: "^3.10.0",
        "typescript-eslint": "^8.30.0",
        ...FRAMEWORK_DEV_DEPS[blueprint.framework],
      },
    },
    files: [
      {
        path: ".prettierignore",
        content: PRETTIER_IGNORE,
      },
      {
        path: ".prettierrc.json",
        content: buildPrettierConfig(blueprint.framework),
      },
      {
        path: "eslint.config.mjs",
        content: eslintConfig,
      },
    ],
  };
}
