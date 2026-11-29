import type {
  AgenticMode,
  ArchitecturePattern,
  DomainComplexity,
  Framework,
  GuardrailsProfile,
  ProductNature,
  Recommendation,
} from "./types.js";

const FRAMEWORK_RECOMMENDATIONS: Record<ProductNature, Recommendation<Framework>> = {
  marketing: {
    value: "astro",
    label: "Astro",
    rationale:
      "Ships zero JavaScript by default with Islands Architecture, delivering optimal Core Web Vitals and SEO for public and marketing sites.",
    highlights: [
      "Zero-JS by default with selective client hydration",
      "Islands Architecture for interactive widgets without SPA overhead",
      "First-class SEO, static generation, and Core Web Vitals",
    ],
  },
  saas: {
    value: "nextjs",
    label: "Next.js",
    rationale:
      "App Router, Server Components, Server Actions, and SSR/ISR fit dynamic SaaS products that balance rich interactivity with server rendering.",
    highlights: [
      "App Router with React Server Components & Server Actions",
      "Hybrid SSR, ISR, and streaming for dynamic data",
      "Mature React ecosystem and deployment ergonomics",
    ],
  },
  enterprise: {
    value: "angular",
    label: "Angular",
    rationale:
      "Signals, native dependency injection, and opinionated conventions scale cleanly across enterprise backoffices and multi-team codebases.",
    highlights: [
      "Fine-grained reactivity via Signals and standalone components",
      "Native Dependency Injection ideal for inversion of control",
      "Consistent architecture conventions across large teams",
    ],
  },
};

const ARCHITECTURE_RECOMMENDATIONS: Record<
  DomainComplexity,
  Recommendation<ArchitecturePattern>
> = {
  pragmatic: {
    value: "modular",
    label: "Pragmatic Modular / Feature-Sliced",
    rationale:
      "Organizes code by vertical features and shared primitives, maximizing delivery speed for MVPs, medium complexity apps, and small teams without ceremony.",
    highlights: [
      "Feature-oriented folders (src/features/, src/shared/)",
      "Low cognitive overhead and fast iteration cycles",
      "Clean seam to promote complex modules into Hexagonal later",
    ],
  },
  complex: {
    value: "hexagonal",
    label: "Hexagonal Architecture (Ports & Adapters)",
    rationale:
      "Isolates critical business rules in domain/ and application/ behind typed Ports & Adapters, decoupling core logic from UI frameworks and external data sources.",
    highlights: [
      "Explicit layers: domain/, application/, infrastructure/, ui/",
      "Typed Port interfaces with strict dependency inversion",
      "Swappable data sources and high-confidence unit testing",
    ],
  },
};

const GUARDRAILS_PROFILES: Record<AgenticMode, GuardrailsProfile> = {
  "low-token": {
    mode: "low-token",
    label: "Fast Prototype / Low-Token Mode",
    summary:
      "Compact CLAUDE.md and AGENTS.md to minimize context token consumption, paired with minimal lint rules for rapid prototyping and early visual validation.",
    compactAgentDocs: true,
    gentleAiStructure: false,
    mcpTemplates: false,
    strictLinter: false,
    strictTypeScript: false,
    preCommitHooks: false,
    testingSetup: false,
  },
  "strict-tdd": {
    mode: "strict-tdd",
    label: "Production / Strict TDD + Agentic Guardrails",
    summary:
      "Detailed CLAUDE.md and AGENTS.md with architecture boundaries, TDD protocols, GentleAI-compatible layout, MCP templates, strict linting/tsconfig, pre-commit hooks, and Vitest + Testing Library.",
    compactAgentDocs: false,
    gentleAiStructure: true,
    mcpTemplates: true,
    strictLinter: true,
    strictTypeScript: true,
    preCommitHooks: true,
    testingSetup: true,
  },
};

export function recommendFramework(productNature: ProductNature): Recommendation<Framework> {
  return FRAMEWORK_RECOMMENDATIONS[productNature];
}

export function recommendArchitecture(
  domainComplexity: DomainComplexity,
): Recommendation<ArchitecturePattern> {
  return ARCHITECTURE_RECOMMENDATIONS[domainComplexity];
}

export function resolveGuardrails(agenticMode: AgenticMode): GuardrailsProfile {
  return GUARDRAILS_PROFILES[agenticMode];
}
