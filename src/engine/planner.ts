import { recommendArchitecture, recommendFramework, resolveGuardrails } from "./rules.js";
import { evaluateArchitectureTradeoff, evaluateFrameworkTradeoff } from "./tradeoffs.js";
import {
  type ArchitectureBlueprint,
  type DecisionInput,
  EngineValidationError,
  type TradeoffEntry,
} from "./types.js";

const VALID_PROJECT_NAME = /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;

export function validateProjectName(rawName: string): string {
  const trimmed = rawName.trim();
  if (trimmed.length === 0) {
    throw new EngineValidationError("Project name cannot be empty.");
  }
  if (trimmed.includes("..") || trimmed.startsWith("/") || trimmed.includes("\\")) {
    throw new EngineValidationError(
      `Invalid project name "${trimmed}": path traversal characters are not allowed.`,
    );
  }
  if (!VALID_PROJECT_NAME.test(trimmed)) {
    throw new EngineValidationError(
      `Invalid project name "${trimmed}": use lowercase letters, numbers, hyphens, dots, or a valid npm scope.`,
    );
  }
  return trimmed;
}

export function createBlueprint(input: DecisionInput): ArchitectureBlueprint {
  const projectName = validateProjectName(input.projectName);

  const frameworkRec = recommendFramework(input.productNature);
  const framework = input.frameworkOverride ?? frameworkRec.value;
  const frameworkOverridden = framework !== frameworkRec.value;

  const architectureRec = recommendArchitecture(input.domainComplexity);
  const architecture = input.architectureOverride ?? architectureRec.value;
  const architectureOverridden = architecture !== architectureRec.value;

  const guardrails = resolveGuardrails(input.agenticMode);

  const tradeoffs: TradeoffEntry[] = [];
  const frameworkTradeoff = evaluateFrameworkTradeoff(input.productNature, framework);
  if (frameworkTradeoff !== null) {
    tradeoffs.push(frameworkTradeoff);
  }

  const architectureTradeoff = evaluateArchitectureTradeoff(input.domainComplexity, architecture);
  if (architectureTradeoff !== null) {
    tradeoffs.push(architectureTradeoff);
  }

  return {
    projectName,
    productNature: input.productNature,
    domainComplexity: input.domainComplexity,
    recommendedFramework: frameworkRec.value,
    framework,
    frameworkOverridden,
    recommendedArchitecture: architectureRec.value,
    architecture,
    architectureOverridden,
    agenticMode: input.agenticMode,
    guardrails,
    rationale: {
      framework: frameworkRec.rationale,
      architecture: architectureRec.rationale,
      agenticMode: guardrails.summary,
    },
    tradeoffs,
  };
}
