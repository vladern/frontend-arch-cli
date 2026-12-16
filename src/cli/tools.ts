import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { ArchitectureBlueprint } from "../engine/index.js";
import type { PromptAdapter } from "./prompts.js";

const execFileAsync = promisify(execFile);

export const GENTLE_AI_REPO_URL = "https://github.com/Gentleman-Programming/gentle-ai";

export interface CommandResult {
  readonly ok: boolean;
  readonly stderr?: string | undefined;
}

export interface ToolRunner {
  readonly platform: NodeJS.Platform;
  isCommandAvailable(command: string): Promise<boolean>;
  runCommand(
    command: string,
    args: readonly string[],
    options?: { readonly cwd?: string | undefined },
  ): Promise<CommandResult>;
}

export interface ToolInstallSpec {
  readonly command: string;
  readonly args: readonly string[];
  readonly display: string;
}

export interface PostScaffoldToolingResult {
  readonly gentleAiInstalled: boolean;
  readonly codeGraphInstalled: boolean;
  readonly codeGraphInitialized: boolean;
}

export const CODEGRAPH_INSTALL_SPEC: ToolInstallSpec = {
  command: "npm",
  args: ["install", "-g", "@colbymchenry/codegraph"],
  display: "npm install -g @colbymchenry/codegraph",
};

export async function resolveGentleAiInstallSpec(
  runner: Pick<ToolRunner, "platform" | "isCommandAvailable">,
): Promise<ToolInstallSpec | null> {
  if (runner.platform !== "win32" && (await runner.isCommandAvailable("brew"))) {
    return {
      command: "brew",
      args: ["install", "gentleman-programming/tap/gentle-ai"],
      display: "brew install gentleman-programming/tap/gentle-ai",
    };
  }

  if (await runner.isCommandAvailable("go")) {
    return {
      command: "go",
      args: ["install", "github.com/gentleman-programming/gentle-ai/v5/cmd/gentle-ai@latest"],
      display: "go install github.com/gentleman-programming/gentle-ai/v5/cmd/gentle-ai@latest",
    };
  }

  return null;
}

const WINDOWS_NATIVE_EXEC_RE = /\.(exe|com)$/i;
const WINDOWS_SCRIPT_EXEC_RE = /\.(cmd|bat)$/i;
const WINDOWS_ANY_EXEC_RE = /\.(exe|com|cmd|bat)$/i;
const CMD_METACHARS_RE = /([()%!^"<>&|])/g;

export function pickWindowsExecutable(whereOutput: string): string | null {
  const candidates = whereOutput
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const nativeMatch = candidates.find((candidate) => WINDOWS_NATIVE_EXEC_RE.test(candidate));
  if (nativeMatch !== undefined) {
    return nativeMatch;
  }

  const scriptMatch = candidates.find((candidate) => WINDOWS_SCRIPT_EXEC_RE.test(candidate));
  return scriptMatch ?? null;
}

export function escapeWindowsCmdArg(arg: string): string {
  if (/[\r\n\0]/.test(arg)) {
    throw new Error("Null bytes and line breaks are not allowed in Windows command arguments");
  }

  const quotedForCrt = `"${arg.replace(/(\\*)"/g, '$1$1\\"').replace(/(\\*)$/, "$1$1")}"`;
  return quotedForCrt.replace(CMD_METACHARS_RE, "^$1");
}

export function escapeWindowsCmdCommand(commandPath: string): string {
  if (/[\r\n\0"]/.test(commandPath)) {
    throw new Error("Quotes, null bytes, and line breaks are not allowed in Windows command paths");
  }

  return `"${commandPath}"`;
}

export function buildWindowsCmdInvocation(
  commandPath: string,
  args: readonly string[],
  comSpec: string = process.env.ComSpec ?? "cmd.exe",
): { readonly command: string; readonly args: readonly string[] } {
  const inner = [escapeWindowsCmdCommand(commandPath), ...args.map(escapeWindowsCmdArg)].join(" ");
  return {
    command: comSpec,
    args: ["/d", "/s", "/c", `"${inner}"`],
  };
}

async function resolveWindowsCommand(command: string): Promise<string | null> {
  if (WINDOWS_ANY_EXEC_RE.test(command)) {
    return command;
  }

  try {
    const { stdout } = await execFileAsync("where", [command]);
    return pickWindowsExecutable(stdout);
  } catch {
    return null;
  }
}

export function createSystemToolRunner(): ToolRunner {
  return {
    platform: process.platform,
    async isCommandAvailable(command) {
      const lookupCmd = process.platform === "win32" ? "where" : "which";
      try {
        await execFileAsync(lookupCmd, [command]);
        return true;
      } catch {
        return false;
      }
    },
    async runCommand(command, args, options) {
      const cwdOption = options?.cwd !== undefined ? { cwd: options.cwd } : {};
      try {
        if (process.platform === "win32") {
          const resolved = (await resolveWindowsCommand(command)) ?? command;
          if (WINDOWS_SCRIPT_EXEC_RE.test(resolved)) {
            const invocation = buildWindowsCmdInvocation(resolved, args);
            await execFileAsync(invocation.command, [...invocation.args], {
              ...cwdOption,
              windowsVerbatimArguments: true,
            });
          } else {
            await execFileAsync(resolved, [...args], cwdOption);
          }
        } else {
          await execFileAsync(command, [...args], cwdOption);
        }
        return { ok: true };
      } catch (error) {
        const stderr = error instanceof Error ? error.message : String(error);
        return { ok: false, stderr };
      }
    },
  };
}

async function handleGentleAiSetup(adapter: PromptAdapter, runner: ToolRunner): Promise<boolean> {
  if (await runner.isCommandAvailable("gentle-ai")) {
    return true;
  }

  const installSpec = await resolveGentleAiInstallSpec(runner);
  if (installSpec === null) {
    adapter.note(
      [
        "Gentle-AI configures AI coding agents with Engram persistent memory, curated skills, personas, and MCP rules matching `.gentleai/`.",
        "",
        "Neither `brew` nor `go` was found on your PATH.",
        `Install manually when ready: ${GENTLE_AI_REPO_URL}`,
      ].join("\n"),
      "Gentle-AI CLI Not Found",
    );
    return false;
  }

  adapter.note(
    [
      "Gentle-AI is the agentic ecosystem configurator that wires Engram persistent memory, reusable skills, and MCP servers to match `.gentleai/`.",
      "",
      `• Command: \`${installSpec.display}\``,
      "• Scope: installs the global `gentle-ai` CLI on your machine",
    ].join("\n"),
    "Optional Global Tool: Gentle-AI CLI",
  );

  const shouldInstall = await adapter.confirm({
    message: `Install Gentle-AI globally now (${installSpec.display})?`,
    initialValue: false,
  });
  if (shouldInstall !== true) {
    return false;
  }

  const spinner = adapter.spinner();
  spinner.start(`Installing Gentle-AI (${installSpec.display})...`);
  const result = await runner.runCommand(installSpec.command, installSpec.args);
  if (result.ok) {
    spinner.stop("Gentle-AI installed.");
    return true;
  }

  spinner.stop("Gentle-AI installation failed.");
  adapter.logWarn(
    `Could not install Gentle-AI automatically (${result.stderr ?? "unknown error"}). Run manually: ${installSpec.display}`,
  );
  return false;
}

async function handleCodeGraphSetup(
  adapter: PromptAdapter,
  runner: ToolRunner,
  blueprint: ArchitectureBlueprint,
  targetDir: string,
): Promise<{ installed: boolean; initialized: boolean }> {
  let installed = await runner.isCommandAvailable("codegraph");

  if (!installed) {
    adapter.note(
      [
        "CodeGraph CLI builds the local `.codegraph/` SQLite AST graph that powers `codegraph_explore` in `.mcp.json`.",
        "",
        `• Command: \`${CODEGRAPH_INSTALL_SPEC.display}\``,
        "• Scope: installs the global `codegraph` CLI via npm",
      ].join("\n"),
      "Optional Global Tool: CodeGraph CLI",
    );

    const shouldInstall = await adapter.confirm({
      message: `Install CodeGraph globally now (${CODEGRAPH_INSTALL_SPEC.display})?`,
      initialValue: false,
    });
    if (shouldInstall === true) {
      const spinner = adapter.spinner();
      spinner.start(`Installing CodeGraph (${CODEGRAPH_INSTALL_SPEC.display})...`);
      const installResult = await runner.runCommand(
        CODEGRAPH_INSTALL_SPEC.command,
        CODEGRAPH_INSTALL_SPEC.args,
      );
      if (installResult.ok) {
        spinner.stop("CodeGraph CLI installed.");
        installed = true;
      } else {
        spinner.stop("CodeGraph CLI installation failed.");
        adapter.logWarn(
          `Could not install CodeGraph automatically (${installResult.stderr ?? "unknown error"}). Run manually: ${CODEGRAPH_INSTALL_SPEC.display}`,
        );
      }
    }
  }

  if (!installed) {
    return { installed: false, initialized: false };
  }

  const shouldInit = await adapter.confirm({
    message: `Run "codegraph init" inside ${blueprint.projectName}/ now to build the initial index?`,
    initialValue: true,
  });
  if (shouldInit !== true) {
    return { installed: true, initialized: false };
  }

  const spinner = adapter.spinner();
  spinner.start(`Indexing ${blueprint.projectName}/ with CodeGraph...`);
  const initResult = await runner.runCommand("codegraph", ["init"], { cwd: targetDir });
  if (initResult.ok) {
    spinner.stop("CodeGraph index initialized.");
    return { installed: true, initialized: true };
  }

  spinner.stop("CodeGraph initialization failed.");
  adapter.logWarn(
    `Could not run "codegraph init" automatically (${initResult.stderr ?? "unknown error"}). Run it manually inside ${blueprint.projectName}/.`,
  );
  return { installed: true, initialized: false };
}

export async function runGitInit(params: {
  readonly adapter: PromptAdapter;
  readonly projectName: string;
  readonly targetDir: string;
  readonly runner: ToolRunner;
}): Promise<boolean> {
  const { adapter, projectName, targetDir, runner } = params;

  if (!(await runner.isCommandAvailable("git"))) {
    return false;
  }

  const shouldInit = await adapter.confirm({
    message: "Initialize a git repository now (git init)?",
    initialValue: true,
  });
  if (shouldInit !== true) {
    return false;
  }

  const spinner = adapter.spinner();
  spinner.start("Initializing git repository...");
  const result = await runner.runCommand("git", ["init"], { cwd: targetDir });
  if (result.ok) {
    spinner.stop("Git repository initialized.");
    return true;
  }

  spinner.stop("Git initialization failed.");
  adapter.logWarn(
    `Could not run "git init" automatically (${result.stderr ?? "unknown error"}). Run "git init" manually inside ${projectName}/.`,
  );
  return false;
}

export async function runDependencyInstall(params: {
  readonly adapter: PromptAdapter;
  readonly projectName: string;
  readonly targetDir: string;
  readonly runner: ToolRunner;
}): Promise<boolean> {
  const { adapter, projectName, targetDir, runner } = params;

  const shouldInstall = await adapter.confirm({
    message: "Install project dependencies now (npm install)?",
    initialValue: true,
  });
  if (shouldInstall !== true) {
    return false;
  }

  const spinner = adapter.spinner();
  spinner.start("Installing dependencies (npm install)...");
  const result = await runner.runCommand("npm", ["install"], { cwd: targetDir });
  if (result.ok) {
    spinner.stop("Dependencies installed.");
    return true;
  }

  spinner.stop("Dependency installation failed.");
  adapter.logWarn(
    `Could not run "npm install" automatically (${result.stderr ?? "unknown error"}). Run "npm install" manually inside ${projectName}/.`,
  );
  return false;
}

export async function runPostScaffoldTooling(params: {
  readonly adapter: PromptAdapter;
  readonly blueprint: ArchitectureBlueprint;
  readonly targetDir: string;
  readonly runner: ToolRunner;
}): Promise<PostScaffoldToolingResult> {
  const { adapter, blueprint, targetDir, runner } = params;

  if (blueprint.agenticMode !== "strict-tdd") {
    return {
      gentleAiInstalled: false,
      codeGraphInstalled: false,
      codeGraphInitialized: false,
    };
  }

  const gentleAiInstalled = await handleGentleAiSetup(adapter, runner);

  if (!blueprint.codeGraphEnabled) {
    return {
      gentleAiInstalled,
      codeGraphInstalled: false,
      codeGraphInitialized: false,
    };
  }

  const codeGraphStatus = await handleCodeGraphSetup(adapter, runner, blueprint, targetDir);
  return {
    gentleAiInstalled,
    codeGraphInstalled: codeGraphStatus.installed,
    codeGraphInitialized: codeGraphStatus.initialized,
  };
}
