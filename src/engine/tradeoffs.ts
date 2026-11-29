import { recommendArchitecture, recommendFramework } from "./rules.js";
import type {
  ArchitecturePattern,
  DomainComplexity,
  Framework,
  ProductNature,
  TradeoffEntry,
} from "./types.js";

type FrameworkOverrideKey = `${ProductNature}->${Framework}`;

const FRAMEWORK_TRADEOFFS: Partial<
  Record<FrameworkOverrideKey, Omit<TradeoffEntry, "dimension" | "recommended" | "chosen">>
> = {
  "marketing->nextjs": {
    summary:
      "Choosing Next.js over Astro for a marketing site adds React runtime hydration overhead where static HTML + islands would achieve better baseline Core Web Vitals.",
    risks: [
      "Larger default client JS bundle compared to Astro's zero-JS baseline",
      "Higher hosting/runtime complexity if SSR features go unused",
    ],
    mitigations: [
      "Keep marketing pages as React Server Components and minimize 'use client' boundaries",
      "Prefer static generation (SSG) and monitor LCP/INP continuously",
    ],
  },
  "marketing->angular": {
    summary:
      "Choosing Angular over Astro for an SEO-critical marketing site introduces heavier framework JS bundle and hydration costs that work against Core Web Vitals.",
    risks: [
      "Heavier initial JavaScript payload and hydration time than static islands",
      "Slower content authoring ergonomics compared to content-first tooling",
    ],
    mitigations: [
      "Enable Angular SSR/prerendering with incremental hydration (@defer)",
      "Enforce strict bundle size budgets in CI",
    ],
  },
  "saas->astro": {
    summary:
      "Choosing Astro over Next.js for a dynamic SaaS app trades unified full-stack React routing and stateful client navigation for multi-page islands.",
    risks: [
      "Cross-island client state coordination requires extra discipline",
      "No built-in unified Server Actions / React Server Components model",
    ],
    mitigations: [
      "Use lightweight shared stores (e.g., nanostores) across interactive islands",
      "Keep heavy app workflows grouped into cohesive island shells",
    ],
  },
  "saas->angular": {
    summary:
      "Choosing Angular over Next.js for a dynamic SaaS product trades Next.js ISR/React ecosystem velocity for Angular's opinionated structure.",
    risks: [
      "Smaller third-party SaaS UI/kit ecosystem compared to React/Next.js",
      "ISR and edge caching patterns require additional platform setup",
    ],
    mitigations: [
      "Leverage Angular Signals and standalone components to keep boilerplate lean",
      "Configure SSR and HTTP caching headers explicitly at the CDN/edge layer",
    ],
  },
  "enterprise->astro": {
    summary:
      "Choosing Astro over Angular for an enterprise backoffice sacrifices built-in DI, typed reactive forms, and structured client-side state conventions.",
    risks: [
      "Multi-page islands architecture adds friction for dense, highly stateful tables and forms",
      "Teams must assemble their own DI, routing, and form validation standards",
    ],
    mitigations: [
      "Isolate complex backoffice modules inside dedicated interactive islands",
      "Enforce clear domain boundaries and shared state contracts",
    ],
  },
  "enterprise->nextjs": {
    summary:
      "Choosing Next.js over Angular for an enterprise backoffice trades Angular's built-in DI and conventions for React's flexibility, requiring stricter team guardrails.",
    risks: [
      "Unopinionated state management and DI can drift across large teams",
      "Server/client boundary mismatches in App Router require explicit conventions",
    ],
    mitigations: [
      "Document strict module boundaries and state ownership in ARCHITECTURE.md",
      "Use typed dependency factories or Hexagonal ports for testable services",
    ],
  },
};

export function evaluateFrameworkTradeoff(
  productNature: ProductNature,
  chosenFramework: Framework,
): TradeoffEntry | null {
  const recommended = recommendFramework(productNature).value;
  if (chosenFramework === recommended) {
    return null;
  }

  const key: FrameworkOverrideKey = `${productNature}->${chosenFramework}`;
  const detail = FRAMEWORK_TRADEOFFS[key];

  return {
    dimension: "framework",
    recommended,
    chosen: chosenFramework,
    summary:
      detail?.summary ??
      `Overrode recommended framework (${recommended}) with ${chosenFramework} for ${productNature}.`,
    risks: detail?.risks ?? ["Deviates from the default framework fit for this product nature."],
    mitigations: detail?.mitigations ?? [
      "Document why this framework was selected and revisit performance/DX assumptions.",
    ],
  };
}

export function evaluateArchitectureTradeoff(
  domainComplexity: DomainComplexity,
  chosenArchitecture: ArchitecturePattern,
): TradeoffEntry | null {
  const recommended = recommendArchitecture(domainComplexity).value;
  if (chosenArchitecture === recommended) {
    return null;
  }

  if (domainComplexity === "pragmatic" && chosenArchitecture === "hexagonal") {
    return {
      dimension: "architecture",
      recommended,
      chosen: chosenArchitecture,
      summary:
        "Choosing Hexagonal over Pragmatic Modular for an MVP or medium-complexity app introduces extra boilerplate and indirection (risk of over-engineering).",
      risks: [
        "More files, DTO mappers, and port interfaces to maintain for simple CRUD screens",
        "Slower early iteration speed if domain rules are still volatile",
      ],
      mitigations: [
        "Apply Hexagonal strictly to high-value domains while keeping pure UI features lightweight",
        "Avoid creating pass-through adapters until a second data source or real invariant exists",
      ],
    };
  }

  return {
    dimension: "architecture",
    recommended,
    chosen: chosenArchitecture,
    summary:
      "Choosing Pragmatic Modular over Hexagonal for a complex domain increases coupling risk between business rules, UI framework APIs, and external data sources.",
    risks: [
      "Business logic may leak into framework components or data-fetching hooks",
      "Harder to swap data sources or unit-test core invariants without mocking framework internals",
    ],
    mitigations: [
      "Keep pure domain functions isolated in dedicated feature services/models",
      "Enforce strict unidirectional dependency boundaries via lint rules and code reviews",
    ],
  };
}
