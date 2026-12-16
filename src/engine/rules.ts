import type {
  AgenticMode,
  ArchitecturePattern,
  DomainComplexity,
  FontPreset,
  Framework,
  GuardrailsProfile,
  ProductNature,
  Recommendation,
  StylingApproach,
  ThemePreset,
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
      "Encapsulates domain/, application/ use cases, infrastructure/, and ui/ behind typed Ports & Adapters inside vertical page-section slices, keeping layout/, router, reusable components/shared/, and shared/{domain,utils}/ cleanly separated.",
    highlights: [
      "Vertical slices: layout/, router, components/pages/<page>/<section>/{domain,application,infrastructure,ui}",
      "Pure reusable UI in components/shared/ and shared DDD primitives in shared/{domain,utils}/",
      "Typed Port interfaces and Entities with explicit application/ use cases (ItemsFinder, Criteria)",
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

const STYLING_RECOMMENDATIONS: Record<StylingApproach, Recommendation<StylingApproach>> = {
  tailwind: {
    value: "tailwind",
    label: "Tailwind CSS v4",
    rationale:
      "Utility-first CSS-first setup (@theme + @import 'tailwindcss') keeps styling co-located with markup—ideal for fast MVPs and low-token AI workflows with minimal context switching.",
    highlights: [
      "Zero CSS file-switching for rapid iteration and AI code generation",
      "CSS-first v4 setup with @theme design tokens and automatic dead-style purging",
      "Consistent spacing, typography, and color constraints out of the box",
    ],
  },
  "vanilla-css": {
    value: "vanilla-css",
    label: "Modern Vanilla CSS",
    rationale:
      "Standards-first CSS with zero external styling dependencies—using native @layer cascade control, :root design tokens, logical properties, and framework-native scoping to match Hexagonal longevity.",
    highlights: [
      "Zero external styling dependencies or CSS framework lock-in",
      "Predictable specificity via @layer, :where(), and :root semantic tokens",
      "Framework-native scoping (Astro <style>, Next.js CSS Modules, Angular ViewEncapsulation)",
    ],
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

export function recommendStyling(
  architecture: ArchitecturePattern,
  agenticMode: AgenticMode,
): Recommendation<StylingApproach> {
  if (architecture === "hexagonal" && agenticMode === "strict-tdd") {
    return STYLING_RECOMMENDATIONS["vanilla-css"];
  }
  return STYLING_RECOMMENDATIONS.tailwind;
}

const DEFAULT_THEME_BY_PRODUCT: Record<ProductNature, ThemePreset> = {
  marketing: "emerald",
  saas: "ocean",
  enterprise: "slate",
};

export function defaultThemePresetFor(productNature: ProductNature): ThemePreset {
  return DEFAULT_THEME_BY_PRODUCT[productNature];
}

const FONT_RECOMMENDATIONS: Record<ProductNature, Recommendation<FontPreset>> = {
  marketing: {
    value: "editorial",
    label: "Editorial Display (Space Grotesk + Inter)",
    rationale:
      "Marketing and landing pages rely on distinctive display typography to establish brand identity—self-hosted variable fonts (next/font or @fontsource-variable) deliver that without third-party Google Fonts roundtrips, privacy leaks, or CLS font jumps.",
    highlights: [
      "Pairs Space Grotesk display headings with Inter body copy for clear editorial hierarchy",
      "Self-hosted at build time for fast LCP and zero third-party font network requests",
      "Fallback font metrics and swap behavior protect Core Web Vitals (zero CLS)",
    ],
  },
  saas: {
    value: "modern-sans",
    label: "Modern UI Sans (Inter + JetBrains Mono)",
    rationale:
      "Dynamic SaaS apps and storefronts benefit from neutral, high-legibility UI typography paired with a crisp monospace font for IDs, SKUs, and technical metadata—self-hosted locally for consistent cross-OS rendering.",
    highlights: [
      "Inter variable font keeps dense SaaS UI controls, badges, and tables sharp across platforms",
      "JetBrains Mono cleanly distinguishes paths, SKUs, and technical codes",
      "Self-hosted locally via framework font loaders with zero external CDN requests",
    ],
  },
  enterprise: {
    value: "system",
    label: "System Font Stack (Zero Web Font Overhead)",
    rationale:
      "Internal enterprise backoffices prioritize instant load time and native OS legibility over custom brand display fonts—using system-ui eliminates web font downloads, extra packages, and FOUT/CLS entirely.",
    highlights: [
      "Uses system-ui and native OS monospace stacks with zero additional font packages",
      "Instant text paint with zero font swap delay or layout shift (0 CLS)",
      "Familiar platform rendering for high-density data tables and admin forms",
    ],
  },
};

export function recommendFontPreset(productNature: ProductNature): Recommendation<FontPreset> {
  return FONT_RECOMMENDATIONS[productNature];
}
