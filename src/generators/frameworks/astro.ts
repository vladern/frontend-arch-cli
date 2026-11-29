import type { ArchitectureBlueprint } from "../../engine/index.js";
import type { GeneratorContribution } from "../types.js";

export function generateAstroFiles(blueprint: ArchitectureBlueprint): GeneratorContribution {
  return {
    pkg: {
      scripts: {
        dev: "astro dev",
        build: "astro build",
        preview: "astro preview",
        typecheck: "astro check",
      },
      dependencies: {
        astro: "^5.5.0",
      },
      devDependencies: {
        "@astrojs/check": "^0.9.4",
      },
    },
    files: [
      {
        path: "astro.config.mjs",
        content: `import { defineConfig } from "astro/config";

export default defineConfig({
  output: "static",
});
`,
      },
      {
        path: "src/env.d.ts",
        content: `/// <reference types="astro/client" />
`,
      },
      {
        path: "src/layouts/BaseLayout.astro",
        content: `---
interface Props {
  title: string;
}

const { title } = Astro.props;
---
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{title}</title>
  </head>
  <body>
    <main>
      <slot />
    </main>
  </body>
</html>
`,
      },
      {
        path: "src/pages/index.astro",
        content: `---
import BaseLayout from "../layouts/BaseLayout.astro";
---
<BaseLayout title="${blueprint.projectName}">
  <h1>${blueprint.projectName}</h1>
  <p>Scaffolded with Astro (${blueprint.architecture} architecture, ${blueprint.agenticMode} mode).</p>
</BaseLayout>
`,
      },
    ],
  };
}
