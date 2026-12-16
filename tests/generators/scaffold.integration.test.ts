import { mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createBlueprint } from "../../src/engine/index.js";
import { ScaffoldWriteError, composeBlueprint, writeScaffold } from "../../src/generators/index.js";

const tempDirs: string[] = [];

async function createTempDir(): Promise<string> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "create-fe-arch-test-"));
  tempDirs.push(dir);
  return dir;
}

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      await rm(dir, { recursive: true, force: true });
    }
  }
});

describe("Generators — Filesystem Integration (os.tmpdir)", () => {
  it("scaffolds a complete Hexagonal + Strict TDD Next.js project on disk with valid JSON configs", async () => {
    const root = await createTempDir();
    const targetDir = path.join(root, "acme-saas");

    const blueprint = createBlueprint({
      projectName: "acme-saas",
      productNature: "saas",
      domainComplexity: "complex",
      agenticMode: "strict-tdd",
    });
    const plan = composeBlueprint(blueprint);
    const result = await writeScaffold(targetDir, plan);

    expect(result.targetDir).toBe(targetDir);
    expect(result.filesWritten.length).toBe(plan.files.length);

    const jsonFiles = ["package.json", "tsconfig.json", ".mcp.json", ".gentleai/config.json"];
    for (const relPath of jsonFiles) {
      const content = await readFile(path.join(targetDir, relPath), "utf8");
      expect(() => JSON.parse(content)).not.toThrow();
    }

    const eslintConfig = await readFile(path.join(targetDir, "eslint.config.mjs"), "utf8");
    expect(eslintConfig).toContain("eslint-plugin-boundaries");
    expect(eslintConfig).toContain("@next/eslint-plugin-next");

    const pkg = JSON.parse(await readFile(path.join(targetDir, "package.json"), "utf8")) as {
      name: string;
    };
    expect(pkg.name).toBe("acme-saas");

    const layoutStat = await stat(path.join(targetDir, "src/layout/app-layout.tsx"));
    expect(layoutStat.isFile()).toBe(true);

    const sharedDomainStat = await stat(path.join(targetDir, "src/shared/domain/value-object.ts"));
    expect(sharedDomainStat.isFile()).toBe(true);

    const hexPortStat = await stat(
      path.join(
        targetDir,
        "src/components/pages/home/items-overview/domain/ports/item-repository.port.ts",
      ),
    );
    expect(hexPortStat.isFile()).toBe(true);

    const hexAppStat = await stat(
      path.join(
        targetDir,
        "src/components/pages/home/items-overview/application/search-all/items-finder.ts",
      ),
    );
    expect(hexAppStat.isFile()).toBe(true);

    const compositionRootStat = await stat(
      path.join(targetDir, "src/components/pages/home/items-overview/ui/composition-root.ts"),
    );
    expect(compositionRootStat.isFile()).toBe(true);

    const sharedCardStat = await stat(
      path.join(targetDir, "src/components/shared/item-card/item-card.model.ts"),
    );
    expect(sharedCardStat.isFile()).toBe(true);

    const sharedUtilStat = await stat(path.join(targetDir, "src/shared/utils/format-label.ts"));
    expect(sharedUtilStat.isFile()).toBe(true);

    const sectionTestStat = await stat(
      path.join(targetDir, "tests/pages/home/items-finder.test.ts"),
    );
    expect(sectionTestStat.isFile()).toBe(true);

    await expect(stat(path.join(targetDir, "src/layout/shell.ts"))).rejects.toThrow();
    await expect(stat(path.join(targetDir, "src/domain"))).rejects.toThrow();
    await expect(stat(path.join(targetDir, "src/application"))).rejects.toThrow();
    await expect(stat(path.join(targetDir, "src/infrastructure"))).rejects.toThrow();
    await expect(stat(path.join(targetDir, "src/ui"))).rejects.toThrow();
    const sliceAppDirStat = await stat(
      path.join(targetDir, "src/components/pages/home/items-overview/application"),
    );
    expect(sliceAppDirStat.isDirectory()).toBe(true);

    const preCommit = await readFile(path.join(targetDir, ".husky/pre-commit"), "utf8");
    expect(preCommit).toContain("npm run lint");
  });

  it("scaffolds a Pragmatic Modular + Low-Token Astro project without strict-tdd artifacts", async () => {
    const root = await createTempDir();
    const targetDir = path.join(root, "fast-landing");

    const blueprint = createBlueprint({
      projectName: "fast-landing",
      productNature: "marketing",
      domainComplexity: "pragmatic",
      agenticMode: "low-token",
    });
    const plan = composeBlueprint(blueprint);
    await writeScaffold(targetDir, plan);

    const astroPage = await readFile(path.join(targetDir, "src/pages/index.astro"), "utf8");
    expect(astroPage).toContain("fast-landing");

    const featureService = await readFile(
      path.join(targetDir, "src/features/catalog/service.ts"),
      "utf8",
    );
    expect(featureService.length).toBeGreaterThan(20);

    await expect(stat(path.join(targetDir, ".mcp.json"))).rejects.toThrow();
    await expect(stat(path.join(targetDir, ".gentleai/config.json"))).rejects.toThrow();
  });

  it("refuses to overwrite a non-empty target directory unless overwrite is enabled", async () => {
    const root = await createTempDir();
    await writeFile(path.join(root, "existing.txt"), "keep me", "utf8");

    const plan = composeBlueprint(
      createBlueprint({
        projectName: "safe-write",
        productNature: "enterprise",
        domainComplexity: "pragmatic",
        agenticMode: "low-token",
      }),
    );

    await expect(writeScaffold(root, plan)).rejects.toThrowError(ScaffoldWriteError);

    const result = await writeScaffold(root, plan, { overwrite: true });
    expect(result.filesWritten.length).toBe(plan.files.length);
  });

  it("rejects virtual files attempting path traversal outside targetDir", async () => {
    const root = await createTempDir();
    const targetDir = path.join(root, "sandbox");

    const blueprint = createBlueprint({
      projectName: "sandbox",
      productNature: "saas",
      domainComplexity: "pragmatic",
      agenticMode: "low-token",
    });

    await expect(
      writeScaffold(targetDir, {
        blueprint,
        files: [{ path: "../escaped.txt", content: "nope" }],
      }),
    ).rejects.toThrowError(ScaffoldWriteError);
  });
});
