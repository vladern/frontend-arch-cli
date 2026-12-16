import { describe, expect, it } from "vitest";
import type { PromptAdapter, SelectOption } from "../../src/cli/prompts.js";
import {
  CODEGRAPH_INSTALL_SPEC,
  GENTLE_AI_REPO_URL,
  type ToolRunner,
  buildWindowsCmdInvocation,
  createSystemToolRunner,
  escapeWindowsCmdArg,
  pickWindowsExecutable,
  resolveGentleAiInstallSpec,
  runDependencyInstall,
  runGitInit,
  runPostScaffoldTooling,
} from "../../src/cli/tools.js";
import { createBlueprint } from "../../src/engine/index.js";

function createFakeAdapter(confirmAnswers: Array<boolean | null> = []) {
  const queue = [...confirmAnswers];
  const logs: { kind: string; message: string }[] = [];
  const prompts: string[] = [];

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
      return null;
    },
    async select<T extends string>(_options: {
      message: string;
      options: readonly SelectOption<T>[];
    }): Promise<T | null> {
      return null;
    },
    async confirm(options) {
      prompts.push(options.message);
      return queue.shift() ?? null;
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

  return { adapter, logs, prompts };
}

interface RecordedCommand {
  readonly command: string;
  readonly args: readonly string[];
  readonly cwd?: string | undefined;
}

function createFakeRunner(options: {
  platform?: NodeJS.Platform;
  available: readonly string[];
  results?: Record<string, { ok: boolean; stderr?: string }>;
}): { runner: ToolRunner; executed: RecordedCommand[] } {
  const availableSet = new Set(options.available);
  const executed: RecordedCommand[] = [];

  const runner: ToolRunner = {
    platform: options.platform ?? "win32",
    async isCommandAvailable(command) {
      return availableSet.has(command);
    },
    async runCommand(command, args, runOptions) {
      executed.push({ command, args, cwd: runOptions?.cwd });
      const key = `${command} ${args.join(" ")}`;
      const configured = options.results?.[key];
      if (configured) {
        return configured;
      }
      if (command === "npm" && args[0] === "install") {
        availableSet.add("codegraph");
      }
      if (command === "go" || command === "brew") {
        availableSet.add("gentle-ai");
      }
      return { ok: true };
    },
  };

  return { runner, executed };
}

describe("CLI — Post-Scaffold Tooling Bootstrap", () => {
  it("resolves OS-appropriate Gentle-AI install commands", async () => {
    const macSpec = await resolveGentleAiInstallSpec({
      platform: "darwin",
      isCommandAvailable: async (cmd) => cmd === "brew" || cmd === "go",
    });
    expect(macSpec).toEqual({
      command: "brew",
      args: ["install", "gentleman-programming/tap/gentle-ai"],
      display: "brew install gentleman-programming/tap/gentle-ai",
    });

    const winSpec = await resolveGentleAiInstallSpec({
      platform: "win32",
      isCommandAvailable: async (cmd) => cmd === "brew" || cmd === "go",
    });
    expect(winSpec).toEqual({
      command: "go",
      args: ["install", "github.com/gentleman-programming/gentle-ai/v5/cmd/gentle-ai@latest"],
      display: "go install github.com/gentleman-programming/gentle-ai/v5/cmd/gentle-ai@latest",
    });

    const noneSpec = await resolveGentleAiInstallSpec({
      platform: "linux",
      isCommandAvailable: async () => false,
    });
    expect(noneSpec).toBeNull();
  });

  it("skips tooling prompts in low-token mode", async () => {
    const blueprint = createBlueprint({
      projectName: "lean-app",
      productNature: "marketing",
      domainComplexity: "pragmatic",
      agenticMode: "low-token",
    });
    const { adapter, prompts } = createFakeAdapter();
    const { runner, executed } = createFakeRunner({ available: [] });

    const result = await runPostScaffoldTooling({
      adapter,
      blueprint,
      targetDir: "/tmp/lean-app",
      runner,
    });

    expect(result).toEqual({
      gentleAiInstalled: false,
      codeGraphInstalled: false,
      codeGraphInitialized: false,
    });
    expect(prompts).toHaveLength(0);
    expect(executed).toHaveLength(0);
  });

  it("explains Gentle-AI when missing and respects user opt-out vs opt-in", async () => {
    const blueprint = createBlueprint({
      projectName: "prod-app",
      productNature: "saas",
      domainComplexity: "complex",
      agenticMode: "strict-tdd",
    });

    const declineCtx = createFakeAdapter([false]);
    const declineRunner = createFakeRunner({ platform: "win32", available: ["go"] });
    const declineRes = await runPostScaffoldTooling({
      adapter: declineCtx.adapter,
      blueprint,
      targetDir: "/tmp/prod-app",
      runner: declineRunner.runner,
    });
    expect(declineCtx.logs.some((l) => l.kind === "note" && l.message.includes("Gentle-AI"))).toBe(
      true,
    );
    expect(declineRunner.executed).toHaveLength(0);
    expect(declineRes.gentleAiInstalled).toBe(false);

    const acceptCtx = createFakeAdapter([true]);
    const acceptRunner = createFakeRunner({ platform: "win32", available: ["go"] });
    const acceptRes = await runPostScaffoldTooling({
      adapter: acceptCtx.adapter,
      blueprint,
      targetDir: "/tmp/prod-app",
      runner: acceptRunner.runner,
    });
    expect(acceptRunner.executed).toEqual([
      {
        command: "go",
        args: ["install", "github.com/gentleman-programming/gentle-ai/v5/cmd/gentle-ai@latest"],
        cwd: undefined,
      },
    ]);
    expect(acceptRes.gentleAiInstalled).toBe(true);
  });

  it("logs a non-fatal warning when Gentle-AI installation fails and falls back to URL when brew/go are absent", async () => {
    const blueprint = createBlueprint({
      projectName: "prod-app",
      productNature: "saas",
      domainComplexity: "complex",
      agenticMode: "strict-tdd",
    });

    const failCtx = createFakeAdapter([true]);
    const failRunner = createFakeRunner({
      platform: "win32",
      available: ["go"],
      results: {
        "go install github.com/gentleman-programming/gentle-ai/v5/cmd/gentle-ai@latest": {
          ok: false,
          stderr: "network error",
        },
      },
    });
    const failRes = await runPostScaffoldTooling({
      adapter: failCtx.adapter,
      blueprint,
      targetDir: "/tmp/prod-app",
      runner: failRunner.runner,
    });
    expect(failRes.gentleAiInstalled).toBe(false);
    expect(failCtx.logs.some((l) => l.kind === "warn" && l.message.includes("go install"))).toBe(
      true,
    );

    const missingPrereqCtx = createFakeAdapter();
    const missingPrereqRunner = createFakeRunner({ platform: "linux", available: [] });
    await runPostScaffoldTooling({
      adapter: missingPrereqCtx.adapter,
      blueprint,
      targetDir: "/tmp/prod-app",
      runner: missingPrereqRunner.runner,
    });
    expect(missingPrereqCtx.prompts).toHaveLength(0);
    expect(missingPrereqCtx.logs.some((l) => l.message.includes(GENTLE_AI_REPO_URL))).toBe(true);
  });

  it("offers global CodeGraph install when missing and runs codegraph init inside targetDir when accepted", async () => {
    const blueprint = createBlueprint({
      projectName: "cg-app",
      productNature: "saas",
      domainComplexity: "complex",
      agenticMode: "strict-tdd",
      enableCodeGraph: true,
    });

    const ctx = createFakeAdapter([true, true]);
    const { runner, executed } = createFakeRunner({
      platform: "win32",
      available: ["gentle-ai"],
    });

    const res = await runPostScaffoldTooling({
      adapter: ctx.adapter,
      blueprint,
      targetDir: "/tmp/cg-app",
      runner,
    });

    expect(ctx.logs.some((l) => l.kind === "note" && l.message.includes("CodeGraph CLI"))).toBe(
      true,
    );
    expect(executed).toEqual([
      {
        command: CODEGRAPH_INSTALL_SPEC.command,
        args: CODEGRAPH_INSTALL_SPEC.args,
        cwd: undefined,
      },
      {
        command: "codegraph",
        args: ["init"],
        cwd: "/tmp/cg-app",
      },
    ]);
    expect(res).toEqual({
      gentleAiInstalled: true,
      codeGraphInstalled: true,
      codeGraphInitialized: true,
    });
  });

  it("skips CodeGraph global install when already on PATH and prompts directly for codegraph init", async () => {
    const blueprint = createBlueprint({
      projectName: "cg-ready",
      productNature: "saas",
      domainComplexity: "complex",
      agenticMode: "strict-tdd",
      enableCodeGraph: true,
    });

    const ctx = createFakeAdapter([true]);
    const { runner, executed } = createFakeRunner({
      platform: "darwin",
      available: ["gentle-ai", "codegraph"],
    });

    const res = await runPostScaffoldTooling({
      adapter: ctx.adapter,
      blueprint,
      targetDir: "/tmp/cg-ready",
      runner,
    });

    expect(ctx.prompts).toHaveLength(1);
    expect(ctx.prompts[0]).toContain("codegraph init");
    expect(executed).toEqual([
      {
        command: "codegraph",
        args: ["init"],
        cwd: "/tmp/cg-ready",
      },
    ]);
    expect(res.codeGraphInitialized).toBe(true);
  });

  it("prompts to run npm install inside targetDir and handles decline/success/failure", async () => {
    const declineCtx = createFakeAdapter([false]);
    const declineRunner = createFakeRunner({ available: ["npm"] });
    const declined = await runDependencyInstall({
      adapter: declineCtx.adapter,
      projectName: "my-kebab",
      targetDir: "/tmp/my-kebab",
      runner: declineRunner.runner,
    });
    expect(declined).toBe(false);
    expect(declineCtx.prompts[0]).toContain("npm install");
    expect(declineRunner.executed).toHaveLength(0);

    const acceptCtx = createFakeAdapter([true]);
    const acceptRunner = createFakeRunner({ available: ["npm"] });
    const accepted = await runDependencyInstall({
      adapter: acceptCtx.adapter,
      projectName: "my-kebab",
      targetDir: "/tmp/my-kebab",
      runner: acceptRunner.runner,
    });
    expect(accepted).toBe(true);
    expect(acceptRunner.executed).toEqual([
      { command: "npm", args: ["install"], cwd: "/tmp/my-kebab" },
    ]);

    const failCtx = createFakeAdapter([true]);
    const failRunner = createFakeRunner({
      available: ["npm"],
      results: { "npm install": { ok: false, stderr: "registry timeout" } },
    });
    const failed = await runDependencyInstall({
      adapter: failCtx.adapter,
      projectName: "my-kebab",
      targetDir: "/tmp/my-kebab",
      runner: failRunner.runner,
    });
    expect(failed).toBe(false);
    expect(failCtx.logs.some((l) => l.kind === "warn" && l.message.includes("npm install"))).toBe(
      true,
    );
  });

  it("prompts for git init when git is available and handles decline/accept/failure", async () => {
    const missingCtx = createFakeAdapter([true]);
    const missingRunner = createFakeRunner({ available: [] });
    const missing = await runGitInit({
      adapter: missingCtx.adapter,
      projectName: "my-kebab",
      targetDir: "/tmp/my-kebab",
      runner: missingRunner.runner,
    });
    expect(missing).toBe(false);
    expect(missingCtx.prompts).toHaveLength(0);

    const declineCtx = createFakeAdapter([false]);
    const declineRunner = createFakeRunner({ available: ["git"] });
    const declined = await runGitInit({
      adapter: declineCtx.adapter,
      projectName: "my-kebab",
      targetDir: "/tmp/my-kebab",
      runner: declineRunner.runner,
    });
    expect(declined).toBe(false);
    expect(declineCtx.prompts[0]).toContain("git init");
    expect(declineRunner.executed).toHaveLength(0);

    const acceptCtx = createFakeAdapter([true]);
    const acceptRunner = createFakeRunner({ available: ["git"] });
    const accepted = await runGitInit({
      adapter: acceptCtx.adapter,
      projectName: "my-kebab",
      targetDir: "/tmp/my-kebab",
      runner: acceptRunner.runner,
    });
    expect(accepted).toBe(true);
    expect(acceptRunner.executed).toEqual([
      { command: "git", args: ["init"], cwd: "/tmp/my-kebab" },
    ]);

    const failCtx = createFakeAdapter([true]);
    const failRunner = createFakeRunner({
      available: ["git"],
      results: { "git init": { ok: false, stderr: "permission denied" } },
    });
    const failed = await runGitInit({
      adapter: failCtx.adapter,
      projectName: "my-kebab",
      targetDir: "/tmp/my-kebab",
      runner: failRunner.runner,
    });
    expect(failed).toBe(false);
    expect(failCtx.logs.some((l) => l.kind === "warn" && l.message.includes("git init"))).toBe(
      true,
    );
  });

  it("picks Windows executables preferring native binaries and ignoring extensionless shims", () => {
    expect(pickWindowsExecutable("C:\\nvm4w\\nodejs\\npm\r\nC:\\nvm4w\\nodejs\\npm.cmd\r\n")).toBe(
      "C:\\nvm4w\\nodejs\\npm.cmd",
    );
    expect(
      pickWindowsExecutable(
        "C:\\Program Files\\Tool\\tool.cmd\r\nC:\\Program Files\\Tool\\tool.exe\r\n",
      ),
    ).toBe("C:\\Program Files\\Tool\\tool.exe");
    expect(pickWindowsExecutable("C:\\nvm4w\\nodejs\\npm\r\n")).toBeNull();
  });

  it("builds cmd.exe /d /s /c invocations with safely escaped arguments and rejects newlines", () => {
    const invocation = buildWindowsCmdInvocation(
      "C:\\Program Files\\nodejs\\npm.cmd",
      ["install", "-g", "@colbymchenry/codegraph", 'a&b%c"d'],
      "C:\\Windows\\System32\\cmd.exe",
    );
    expect(invocation.command).toBe("C:\\Windows\\System32\\cmd.exe");
    expect(invocation.args.slice(0, 3)).toEqual(["/d", "/s", "/c"]);
    expect(invocation.args[3]).toBe(
      '""C:\\Program Files\\nodejs\\npm.cmd" ^"install^" ^"-g^" ^"@colbymchenry/codegraph^" ^"a^&b^%c\\^"d^""',
    );
    expect(() => escapeWindowsCmdArg("bad\narg")).toThrow();
  });

  if (process.platform === "win32") {
    it("runs native and batch Windows commands via createSystemToolRunner without DEP0190 warnings", async () => {
      const warnings: string[] = [];
      const onWarning = (warning: Error & { code?: string }) => {
        warnings.push(`${warning.code ?? ""}:${warning.message}`);
      };
      process.on("warning", onWarning);

      try {
        const runner = createSystemToolRunner();
        const gitRes = await runner.runCommand("git", ["--version"]);
        const npmRes = await runner.runCommand("npm", ["--version"]);
        expect(gitRes).toEqual({ ok: true });
        expect(npmRes).toEqual({ ok: true });
        expect(warnings.filter((entry) => entry.includes("DEP0190"))).toEqual([]);
      } finally {
        process.off("warning", onWarning);
      }
    });
  }
});
