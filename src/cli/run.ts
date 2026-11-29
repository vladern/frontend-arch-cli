import path from "node:path";
import { EngineValidationError, createBlueprint } from "../engine/index.js";
import { ScaffoldWriteError, composeBlueprint, writeScaffold } from "../generators/index.js";
import { CLI_VERSION, formatHelpText, parseCliArgs } from "./args.js";
import { type PromptAdapter, collectWizardInput, createClackAdapter } from "./prompts.js";

export interface CliRuntimeDeps {
  readonly cwd?: string;
  readonly adapter?: PromptAdapter;
  readonly stdout?: (message: string) => void;
}

export async function runCli(argv: readonly string[], deps: CliRuntimeDeps = {}): Promise<number> {
  const args = parseCliArgs(argv);
  const stdout = deps.stdout ?? ((msg: string) => console.log(msg));

  if (args.help) {
    stdout(formatHelpText());
    return 0;
  }

  if (args.version) {
    stdout(CLI_VERSION);
    return 0;
  }

  const adapter = deps.adapter ?? createClackAdapter();
  const cwd = deps.cwd ?? process.cwd();

  adapter.intro(`create-fe-arch v${CLI_VERSION} — Architecture & Agentic Scaffolder`);

  try {
    const decisionInput = await collectWizardInput(adapter, args.targetDir);
    if (decisionInput === null) {
      adapter.cancel("Operation cancelled. No files were written.");
      return 0;
    }

    const blueprint = createBlueprint(decisionInput);
    const plan = composeBlueprint(blueprint);
    const targetDir = path.resolve(cwd, blueprint.projectName);

    const spinner = adapter.spinner();
    spinner.start(`Scaffolding ${blueprint.projectName} (${plan.files.length} files)...`);
    const result = await writeScaffold(targetDir, plan, { overwrite: args.overwrite });
    spinner.stop(`Generated ${result.filesWritten.length} files in ${blueprint.projectName}/`);

    const summaryLines = [
      `Framework:    ${blueprint.framework}${blueprint.frameworkOverridden ? ` (override; recommended ${blueprint.recommendedFramework})` : ""}`,
      `Architecture: ${blueprint.architecture}${blueprint.architectureOverridden ? ` (override; recommended ${blueprint.recommendedArchitecture})` : ""}`,
      `Agentic Mode: ${blueprint.agenticMode}`,
      `Trade-offs:   ${blueprint.tradeoffs.length === 0 ? "None (all recommendations accepted)" : `${blueprint.tradeoffs.length} logged in ARCHITECTURE.md`}`,
    ];
    adapter.note(summaryLines.join("\n"), "Project Blueprint Summary");

    const nextSteps = [
      `cd ${blueprint.projectName}`,
      "npm install",
      "npm run dev",
      blueprint.guardrails.testingSetup ? "npm test" : "npm run lint",
    ];
    adapter.logInfo(`Next steps:\n  ${nextSteps.join("\n  ")}`);
    adapter.outro("Ready to build!");
    return 0;
  } catch (error) {
    if (error instanceof EngineValidationError || error instanceof ScaffoldWriteError) {
      adapter.logError(error.message);
      return 1;
    }
    const message = error instanceof Error ? error.message : String(error);
    adapter.logError(`Unexpected error: ${message}`);
    return 1;
  }
}
