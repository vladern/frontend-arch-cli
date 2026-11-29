import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { PromptAdapter, SelectOption } from "../../src/cli/prompts.js";
import { runCli } from "../../src/cli/run.js";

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
      select: ["saas", "complex", "strict-tdd"],
      confirm: [true, true, true],
    });

    const code = await runCli([], {
      cwd,
      adapter,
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

    const hexStat = await stat(path.join(projectDir, "src/domain/ports/item-repository.port.ts"));
    expect(hexStat.isFile()).toBe(true);
    expect(logs.some((entry) => entry.kind === "warn")).toBe(false);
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
        "low-token", // Step 3 mode
      ],
      confirm: [
        false, // Reject astro recommendation
        false, // Reject modular recommendation
        true, // Confirm scaffold
      ],
    });

    const code = await runCli([], {
      cwd,
      adapter,
      stdout: () => {},
    });

    expect(code).toBe(0);
    expect(logs.filter((entry) => entry.kind === "warn").length).toBeGreaterThanOrEqual(2);

    const archDoc = await readFile(path.join(cwd, "brand-portal", "ARCHITECTURE.md"), "utf8");
    expect(archDoc).toContain("angular");
    expect(archDoc).toContain("hexagonal");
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
