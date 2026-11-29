import type { ArchitectureBlueprint } from "../../engine/index.js";
import type { GeneratorContribution } from "../types.js";

export function generateLowTokenFiles(blueprint: ArchitectureBlueprint): GeneratorContribution {
  const layoutSummary =
    blueprint.architecture === "hexagonal"
      ? "Layers: src/domain/ -> src/application/ -> src/infrastructure/ -> src/ui/. Keep domain pure."
      : "Layout: src/features/<feature>/ + src/shared/. Avoid cross-feature internal imports.";

  const biomeJson = {
    $schema: "https://biomejs.dev/schemas/1.9.4/schema.json",
    formatter: {
      enabled: true,
      indentStyle: "space",
      indentWidth: 2,
    },
    linter: {
      enabled: true,
      rules: {
        recommended: true,
      },
    },
  };

  return {
    pkg: {
      scripts: {
        lint: "biome check .",
        "lint:fix": "biome check --write .",
      },
      devDependencies: {
        "@biomejs/biome": "^1.9.4",
      },
    },
    files: [
      {
        path: "CLAUDE.md",
        content: `# ${blueprint.projectName} — Fast Prototype (Low-Token)

- Stack: ${blueprint.framework} | Architecture: ${blueprint.architecture}
- ${layoutSummary}
- Optimize for rapid iteration and early visual validation.
- Keep edits minimal, avoid premature abstractions, run \`npm run lint\` before finishing.
`,
      },
      {
        path: "AGENTS.md",
        content: `# Agent Instructions (${blueprint.projectName})

- Mode: Low-Token Prototype. Keep context concise and diffs focused.
- Framework: ${blueprint.framework}. Pattern: ${blueprint.architecture}.
- ${layoutSummary}
- Verify changes with \`npm run lint\` and \`npm run typecheck\`.
`,
      },
      {
        path: "biome.json",
        content: `${JSON.stringify(biomeJson, null, 2)}\n`,
      },
    ],
  };
}
