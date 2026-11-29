export const PRODUCT_NATURES = ["marketing", "saas", "enterprise"] as const;
export type ProductNature = (typeof PRODUCT_NATURES)[number];

export const FRAMEWORKS = ["astro", "nextjs", "angular"] as const;
export type Framework = (typeof FRAMEWORKS)[number];

export const DOMAIN_COMPLEXITIES = ["pragmatic", "complex"] as const;
export type DomainComplexity = (typeof DOMAIN_COMPLEXITIES)[number];

export const ARCHITECTURE_PATTERNS = ["modular", "hexagonal"] as const;
export type ArchitecturePattern = (typeof ARCHITECTURE_PATTERNS)[number];

export const AGENTIC_MODES = ["low-token", "strict-tdd"] as const;
export type AgenticMode = (typeof AGENTIC_MODES)[number];

export interface Recommendation<T extends string> {
  readonly value: T;
  readonly label: string;
  readonly rationale: string;
  readonly highlights: readonly string[];
}

export interface GuardrailsProfile {
  readonly mode: AgenticMode;
  readonly label: string;
  readonly summary: string;
  readonly compactAgentDocs: boolean;
  readonly gentleAiStructure: boolean;
  readonly mcpTemplates: boolean;
  readonly strictLinter: boolean;
  readonly strictTypeScript: boolean;
  readonly preCommitHooks: boolean;
  readonly testingSetup: boolean;
}

export interface TradeoffEntry {
  readonly dimension: "framework" | "architecture";
  readonly recommended: string;
  readonly chosen: string;
  readonly summary: string;
  readonly risks: readonly string[];
  readonly mitigations: readonly string[];
}

export interface DecisionInput {
  readonly projectName: string;
  readonly productNature: ProductNature;
  readonly frameworkOverride?: Framework | undefined;
  readonly domainComplexity: DomainComplexity;
  readonly architectureOverride?: ArchitecturePattern | undefined;
  readonly agenticMode: AgenticMode;
}

export interface ArchitectureBlueprint {
  readonly projectName: string;
  readonly productNature: ProductNature;
  readonly domainComplexity: DomainComplexity;
  readonly recommendedFramework: Framework;
  readonly framework: Framework;
  readonly frameworkOverridden: boolean;
  readonly recommendedArchitecture: ArchitecturePattern;
  readonly architecture: ArchitecturePattern;
  readonly architectureOverridden: boolean;
  readonly agenticMode: AgenticMode;
  readonly guardrails: GuardrailsProfile;
  readonly rationale: {
    readonly framework: string;
    readonly architecture: string;
    readonly agenticMode: string;
  };
  readonly tradeoffs: readonly TradeoffEntry[];
}

export class EngineValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EngineValidationError";
  }
}
