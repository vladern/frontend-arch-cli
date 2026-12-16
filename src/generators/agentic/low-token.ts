import type { ArchitectureBlueprint } from "../../engine/index.js";
import type { GeneratorContribution } from "../types.js";

export function generateLowTokenFiles(blueprint: ArchitectureBlueprint): GeneratorContribution {
  const layoutSummary =
    blueprint.architecture === "hexagonal"
      ? "Layout: src/layout/, router, src/components/pages/<page>/<section>/{domain,application,infrastructure,ui}, src/components/shared/, src/shared/{domain,utils}/. Keep domain & application pure."
      : "Layout: src/features/<feature>/ + src/shared/. Avoid cross-feature internal imports.";

  return {
    files: [
      {
        path: "CLAUDE.md",
        content: `# ${blueprint.projectName} — Fast Prototype (Low-Token)

- Stack: ${blueprint.framework} | Architecture: ${blueprint.architecture}
- ${layoutSummary}
- Boundary & framework rules are enforced in \`eslint.config.mjs\` via \`npm run lint\`.
- Optimize for rapid iteration, keep edits minimal, and run \`npm run lint\` before finishing.
`,
      },
      {
        path: "AGENTS.md",
        content: `# Agent Instructions (${blueprint.projectName})

- Mode: Low-Token Prototype. Keep context concise and diffs focused.
- Framework: ${blueprint.framework}. Pattern: ${blueprint.architecture}.
- ${layoutSummary}
- Verify changes with \`npm run lint\` (\`eslint.config.mjs\`) and \`npm run typecheck\`.
`,
      },
    ],
  };
}
