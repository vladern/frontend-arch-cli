import type { ArchitectureBlueprint } from "../../engine/index.js";
import type { GeneratorContribution } from "../types.js";

export function generateNextjsFiles(blueprint: ArchitectureBlueprint): GeneratorContribution {
  return {
    pkg: {
      scripts: {
        dev: "next dev",
        build: "next build",
        start: "next start",
        typecheck: "tsc --noEmit",
      },
      dependencies: {
        next: "^15.2.0",
        react: "^19.0.0",
        "react-dom": "^19.0.0",
      },
      devDependencies: {
        "@types/react": "^19.0.0",
        "@types/react-dom": "^19.0.0",
      },
    },
    files: [
      {
        path: "next.config.ts",
        content: `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
};

export default nextConfig;
`,
      },
      {
        path: "src/app/layout.tsx",
        content: `import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "${blueprint.projectName}",
  description: "Generated with create-fe-arch (${blueprint.architecture} / ${blueprint.agenticMode})",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
`,
      },
      {
        path: "src/app/page.tsx",
        content: `export default function HomePage() {
  return (
    <main>
      <h1>${blueprint.projectName}</h1>
      <p>Scaffolded with Next.js App Router (${blueprint.architecture} architecture, ${blueprint.agenticMode} mode).</p>
    </main>
  );
}
`,
      },
    ],
  };
}
