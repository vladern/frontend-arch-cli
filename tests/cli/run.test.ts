import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { PromptAdapter, SelectOption } from "../../src/cli/prompts.js";
import { runCli } from "../../src/cli/run.js";
import type { ToolRunner } from "../../src/cli/tools.js";

const tempDirs: string[] = [];

async function createTempDir(): Promise<string> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "create-fe-arch-cli-test-"));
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

interface ScriptedAnswers {
  text?: Array<string | null>;
  select?: Array<string | null>;
  confirm?: Array<boolean | null>;
}

function createScriptedAdapter(answers: ScriptedAnswers) {
  const textQueue = [...(answers.text ?? [])];
  const selectQueue = [...(answers.select ?? [])];
  const confirmQueue = [...(answers.confirm ?? [])];
  const logs: { kind: string; message: string }[] = [];

  const adapter: PromptAdapter = {
    intro(title) {
      logs.push({ kind: "intro", message: title });
    },
    outro(message) {
      logs.push({ kind: "outro", message });
    },
    note(message, title) {
      logs.push({ kind: "note", message: `${title ?? ""}:${message}` });
    },
    logInfo(message) {
      logs.push({ kind: "info", message });
    },
    logWarn(message) {
      logs.push({ kind: "warn", message });
    },
    logError(message) {
      logs.push({ kind: "error", message });
    },
    cancel(message) {
      logs.push({ kind: "cancel", message });
    },
    async text() {
      return textQueue.shift() ?? null;
    },
    async select<T extends string>(_options: {
      message: string;
      options: readonly SelectOption<T>[];
    }): Promise<T | null> {
      const next = selectQueue.shift();
      return (next ?? null) as T | null;
    },
    async confirm() {
      return confirmQueue.shift() ?? null;
    },
    spinner() {
      return {
        start(message) {
          logs.push({ kind: "spinner:start", message });
        },
        stop(message) {
          logs.push({ kind: "spinner:stop", message });
        },
      };
    },
  };

  return { adapter, logs };
}

function createFakeToolRunner(
  available: readonly string[],
  platform: NodeJS.Platform = "win32",
): {
  toolRunner: ToolRunner;
  executed: Array<{ command: string; args: readonly string[]; cwd?: string | undefined }>;
} {
  const availableSet = new Set(available);
  const executed: Array<{ command: string; args: readonly string[]; cwd?: string | undefined }> =
    [];

  const toolRunner: ToolRunner = {
    platform,
    async isCommandAvailable(command) {
      return availableSet.has(command);
    },
    async runCommand(command, args, options) {
      executed.push({ command, args, cwd: options?.cwd });
      return { ok: true };
    },
  };

  return { toolRunner, executed };
}

describe("CLI — Interactive Orchestrator", () => {
  it("prints help and exits with code 0 on --help", async () => {
    const stdout: string[] = [];
    const { adapter } = createScriptedAdapter({});

    const code = await runCli(["--help"], {
      cwd: process.cwd(),
      adapter,
      stdout: (msg) => stdout.push(msg),
    });

    expect(code).toBe(0);
    expect(stdout.join("\n")).toContain("create-fe-arch");
  });

  it("scaffolds a recommended project when the user accepts recommendations", async () => {
    const cwd = await createTempDir();
    const { adapter, logs } = createScriptedAdapter({
      text: ["saas-hub"],
      select: [
        "saas",
        "nextjs",
        "complex",
        "hexagonal",
        "strict-tdd",
        "vanilla-css",
        "ocean",
        "modern-sans",
      ],
      confirm: [true, true, true, true, true],
    });
    const { toolRunner, executed } = createFakeToolRunner(["git", "gentle-ai", "codegraph"]);

    const code = await runCli([], {
      cwd,
      adapter,
      toolRunner,
      stdout: () => {},
    });

    expect(code).toBe(0);
    const projectDir = path.join(cwd, "saas-hub");
    const pkg = JSON.parse(await readFile(path.join(projectDir, "package.json"), "utf8")) as {
      name: string;
      dependencies: Record<string, string>;
    };
    expect(pkg.name).toBe("saas-hub");
    expect(pkg.dependencies.next).toBeDefined();

    const hexStat = await stat(
      path.join(
        projectDir,
        "src/components/pages/home/items-overview/domain/ports/item-repository.port.ts",
      ),
    );
    expect(hexStat.isFile()).toBe(true);
    expect(logs.some((entry) => entry.kind === "warn")).toBe(false);
    expect(
      logs.some(
        (entry) =>
          entry.kind === "note" && entry.message.includes("Optional AI Tooling: CodeGraph MCP"),
      ),
    ).toBe(true);
    expect(
      logs.some((entry) => entry.kind === "note" && entry.message.includes("Recommended Styling")),
    ).toBe(true);
    expect(
      logs.some(
        (entry) => entry.kind === "note" && entry.message.includes("Typography & Web Font Loading"),
      ),
    ).toBe(true);
    const wizardNotes = logs.filter(
      (entry) => entry.kind === "note" && !entry.message.startsWith("Project Blueprint Summary:"),
    );
    expect(wizardNotes.length).toBeGreaterThanOrEqual(4);
    for (const noteEntry of wizardNotes) {
      expect(noteEntry.message.split("\n").length).toBeLessThanOrEqual(3);
    }
    expect(await readFile(path.join(projectDir, "src/app/globals.css"), "utf8")).toContain(
      "@layer",
    );
    expect(await readFile(path.join(projectDir, "src/app/globals.css"), "utf8")).toContain(
      "data-theme",
    );
    expect(await readFile(path.join(projectDir, "src/app/globals.css"), "utf8")).toContain(
      "#2563eb",
    );

    const mcpJson = JSON.parse(await readFile(path.join(projectDir, ".mcp.json"), "utf8")) as {
      mcpServers: Record<string, unknown>;
    };
    expect(mcpJson.mcpServers.codegraph).toBeDefined();
    expect(await readFile(path.join(projectDir, ".gitignore"), "utf8")).toContain(".codegraph/");
    expect(executed).toEqual([
      { command: "git", args: ["init"], cwd: projectDir },
      { command: "npm", args: ["install"], cwd: projectDir },
      { command: "codegraph", args: ["init"], cwd: projectDir },
    ]);
    expect((await stat(path.join(projectDir, ".editorconfig"))).isFile()).toBe(true);
    expect((await stat(path.join(projectDir, ".prettierrc.json"))).isFile()).toBe(true);
    expect((await stat(path.join(projectDir, ".env.example"))).isFile()).toBe(true);
    expect((await stat(path.join(projectDir, ".github/workflows/ci.yml"))).isFile()).toBe(true);
    expect((await stat(path.join(projectDir, "public/favicon.svg"))).isFile()).toBe(true);
    expect((await stat(path.join(projectDir, "public/robots.txt"))).isFile()).toBe(true);
    expect((await stat(path.join(projectDir, "src/app/not-found.tsx"))).isFile()).toBe(true);
    const nextStepsLog = logs.find(
      (entry) => entry.kind === "info" && entry.message.startsWith("Next steps:"),
    );
    expect(nextStepsLog?.message).not.toContain("npm install");
    expect(nextStepsLog?.message).not.toContain("codegraph init");
  });

  it("omits CodeGraph MCP when user declines it in strict-tdd mode", async () => {
    const cwd = await createTempDir();
    const { adapter } = createScriptedAdapter({
      text: ["saas-no-cg"],
      select: [
        "saas",
        "nextjs",
        "complex",
        "hexagonal",
        "strict-tdd",
        "vanilla-css",
        "ocean",
        "modern-sans",
      ],
      confirm: [false, true, false],
    });
    const { toolRunner, executed } = createFakeToolRunner(["gentle-ai"]);

    const code = await runCli([], {
      cwd,
      adapter,
      toolRunner,
      stdout: () => {},
    });

    expect(code).toBe(0);
    expect(executed).toHaveLength(0);
    const projectDir = path.join(cwd, "saas-no-cg");
    const mcpJson = JSON.parse(await readFile(path.join(projectDir, ".mcp.json"), "utf8")) as {
      mcpServers: Record<string, unknown>;
    };
    expect(mcpJson.mcpServers.codegraph).toBeUndefined();
    expect(await readFile(path.join(projectDir, ".gitignore"), "utf8")).not.toContain(
      ".codegraph/",
    );
  });

  it("logs trade-offs and scaffolds overridden framework & architecture when user overrides", async () => {
    const cwd = await createTempDir();
    const { adapter, logs } = createScriptedAdapter({
      text: ["brand-portal"],
      select: [
        "marketing", // Step 1 product nature (recommends astro)
        "angular", // Override framework -> angular
        "pragmatic", // Step 2 complexity (recommends modular)
        "hexagonal", // Override architecture -> hexagonal
        "low-token", // Step 3 mode (recommends tailwind)
        "vanilla-css", // Override styling -> vanilla-css
        "emerald", // Starter theme preset
        "system", // Step 5 override typography -> system
      ],
      confirm: [
        true, // Confirm scaffold
        false, // Decline npm install
      ],
    });
    const { toolRunner } = createFakeToolRunner([]);

    const code = await runCli([], {
      cwd,
      adapter,
      toolRunner,
      stdout: () => {},
    });

    expect(code).toBe(0);
    expect(logs.filter((entry) => entry.kind === "warn").length).toBeGreaterThanOrEqual(4);

    const archDoc = await readFile(path.join(cwd, "brand-portal", "ARCHITECTURE.md"), "utf8");
    expect(archDoc).toContain("angular");
    expect(archDoc).toContain("hexagonal");
    expect(archDoc).toContain("vanilla-css");
    expect(archDoc).toContain("system");
    expect(archDoc).toContain("Logged Override Trade-offs");
  });

  it("exits gracefully without writing files when user cancels", async () => {
    const cwd = await createTempDir();
    const { adapter, logs } = createScriptedAdapter({
      text: [null],
    });

    const code = await runCli([], {
      cwd,
      adapter,
      stdout: () => {},
    });

    expect(code).toBe(0);
    expect(logs.some((entry) => entry.kind === "cancel")).toBe(true);
  });
});
