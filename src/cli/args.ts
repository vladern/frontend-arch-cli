import { readFileSync } from "node:fs";

export interface CliArgs {
  readonly help: boolean;
  readonly version: boolean;
  readonly overwrite: boolean;
  readonly targetDir?: string;
}

function readPackageVersion(): string {
  const pkg = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")) as {
    version?: string;
  };
  return pkg.version ?? "0.0.0";
}

export const CLI_VERSION: string = readPackageVersion();

export function parseCliArgs(argv: readonly string[]): CliArgs {
  let help = false;
  let version = false;
  let overwrite = false;
  let targetDir: string | undefined;

  for (const arg of argv) {
    if (arg === "-h" || arg === "--help") {
      help = true;
    } else if (arg === "-v" || arg === "--version") {
      version = true;
    } else if (arg === "--overwrite" || arg === "-f") {
      overwrite = true;
    } else if (!arg.startsWith("-") && targetDir === undefined) {
      targetDir = arg;
    }
  }

  if (targetDir !== undefined) {
    return { help, version, overwrite, targetDir };
  }

  return { help, version, overwrite };
}

export function formatHelpText(): string {
  return `create-fe-arch v${CLI_VERSION}

Interactive CLI that guides developers and teams through scaffolding a modern
frontend project—recommending framework, folder architecture, and AI guardrails.

Usage:
  npx create-fe-arch [project-name] [options]
  pnpx create-fe-arch [project-name] [options]

Options:
  -f, --overwrite   Allow writing into a non-empty target directory
  -h, --help        Show this help message
  -v, --version     Show CLI version
`;
}
