import { recommendArchitecture, recommendFontPreset, recommendFramework } from "./rules.js";
import type {
  ArchitecturePattern,
  DomainComplexity,
  FontPreset,
  Framework,
  ProductNature,
  StylingApproach,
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

export function evaluateStylingTradeoff(
  recommended: StylingApproach,
  chosen: StylingApproach,
): TradeoffEntry | null {
  if (chosen === recommended) {
    return null;
  }

  if (recommended === "tailwind" && chosen === "vanilla-css") {
    return {
      dimension: "styling",
      recommended,
      chosen,
      summary:
        "Choosing Modern Vanilla CSS over Tailwind CSS v4 for a rapid or low-token workflow requires keeping separate stylesheets synchronized with markup.",
      risks: [
        "Slightly slower initial UI prototyping compared to inline utility classes",
        "AI agents must read and update both markup and CSS files per component",
      ],
      mitigations: [
        "Centralize shared design tokens in :root and keep component CSS co-located",
        "Use @layer and :where() to avoid specificity conflicts",
      ],
    };
  }

  return {
    dimension: "styling",
    recommended,
    chosen,
    summary:
      "Choosing Tailwind CSS v4 over Modern Vanilla CSS in a strict-TDD Hexagonal codebase trades zero-dependency web standards for utility-class velocity and Tailwind coupling.",
    risks: [
      "Adds Tailwind compiler/PostCSS/Vite dependency and version upgrade surface",
      "More verbose class lists in templates when composing complex variants",
    ],
    mitigations: [
      "Keep design tokens explicit in @theme inside the global stylesheet",
      "Extract repeated patterns into shared UI components rather than long utility chains",
    ],
  };
}

type TypographyOverrideKey = `${ProductNature}->${FontPreset}`;

const TYPOGRAPHY_TRADEOFFS: Partial<
  Record<TypographyOverrideKey, Omit<TradeoffEntry, "dimension" | "recommended" | "chosen">>
> = {
  "marketing->system": {
    summary:
      "Choosing System Font Stack over Editorial Display for a marketing site trades distinctive brand character across OSes for zero web font payload.",
    risks: [
      "Headings fall back to OS-specific system fonts (Segoe UI / SF Pro), making the landing page feel generic",
      "Line breaks and hero headline metrics vary slightly between Windows, macOS, and Linux",
    ],
    mitigations: [
      "Tune hero max-inline-size, letter-spacing, and visual accent contrast to maintain hierarchy",
      "Add self-hosted @fontsource-variable or next/font brand typography before public launch if needed",
    ],
  },
  "marketing->modern-sans": {
    summary:
      "Choosing Modern UI Sans over Editorial Display on a marketing site trades expressive hero typography for neutral application-style UI sans and monospace assets.",
    risks: [
      "Hero headlines have less brand differentiation than a dedicated display face",
      "Bundles a monospace font even if the landing page shows minimal code or identifiers",
    ],
    mitigations: [
      "Use tighter headline tracking and stronger weight contrast to distinguish hero titles",
      "Switch to an editorial display font later if brand storytelling grows beyond product UI",
    ],
  },
  "saas->system": {
    summary:
      "Choosing System Font Stack over Modern UI Sans for a SaaS app trades cross-platform metric consistency for zero font download overhead.",
    risks: [
      "Dense product cards, badges, and prices wrap slightly differently across Windows, macOS, and Linux",
      "SKUs and technical identifiers rely on varying OS monospace defaults",
    ],
    mitigations: [
      "Keep generous spacing and avoid brittle fixed-width containers on text labels",
      "Use tabular-nums where numeric columns and prices align vertically",
    ],
  },
  "saas->editorial": {
    summary:
      "Choosing Editorial Display over Modern UI Sans for a SaaS app emphasizes marketing-style headings while dropping self-hosted monospace for IDs and SKUs.",
    risks: [
      "Order IDs, SKUs, and diagnostic labels fall back to OS monospace fonts",
      "Display heading proportions may require tightening on dense interactive views",
    ],
    mitigations: [
      "Use explicit font-display only on primary page titles and keep controls in body sans",
      "Add a self-hosted monospace package if code or telemetry views expand",
    ],
  },
  "enterprise->editorial": {
    summary:
      "Choosing Editorial Display over System Font Stack for an enterprise backoffice adds web font assets and packages where zero-latency OS typography already excels.",
    risks: [
      "Adds extra font files to download or bundle without clear productivity gain for internal operators",
      "Display headings can reduce scannability in compact admin layouts",
    ],
    mitigations: [
      "Scope --font-display strictly to top-level view headings and keep tables in --font-sans",
      "Use self-hosted WOFF2 variable subsets so internal networks load fonts reliably offline/on VPN",
    ],
  },
  "enterprise->modern-sans": {
    summary:
      "Choosing Modern UI Sans over System Font Stack for an enterprise backoffice trades zero-dependency OS rendering for consistent cross-OS web font assets.",
    risks: [
      "Introduces font package dependencies and font asset bytes into internal admin bundles",
      "First-paint font swap may occur briefly on cold cache if not preloaded",
    ],
    mitigations: [
      "Keep self-hosted variable font packages (no third-party Google Fonts calls behind corporate firewalls)",
      "Rely on JetBrains Mono for audit logs, record IDs, and operational tables",
    ],
  },
};

export function evaluateTypographyTradeoff(
  productNature: ProductNature,
  chosenFont: FontPreset,
): TradeoffEntry | null {
  const recommended = recommendFontPreset(productNature).value;
  if (chosenFont === recommended) {
    return null;
  }

  const key: TypographyOverrideKey = `${productNature}->${chosenFont}`;
  const detail = TYPOGRAPHY_TRADEOFFS[key];

  return {
    dimension: "typography",
    recommended,
    chosen: chosenFont,
    summary:
      detail?.summary ??
      `Overrode recommended typography (${recommended}) with ${chosenFont} for ${productNature}.`,
    risks: detail?.risks ?? ["Deviates from the default typography fit for this product nature."],
    mitigations: detail?.mitigations ?? [
      "Verify LCP, CLS, and visual hierarchy across target operating systems.",
    ],
  };
}
