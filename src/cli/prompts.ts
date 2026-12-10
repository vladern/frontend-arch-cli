import * as p from "@clack/prompts";
import {
  type AgenticMode,
  type ArchitecturePattern,
  type DecisionInput,
  type DomainComplexity,
  EngineValidationError,
  type FontPreset,
  type Framework,
  type ProductNature,
  type StylingApproach,
  type ThemePreset,
  defaultThemePresetFor,
  evaluateArchitectureTradeoff,
  evaluateFrameworkTradeoff,
  evaluateStylingTradeoff,
  evaluateTypographyTradeoff,
  recommendArchitecture,
  recommendFontPreset,
  recommendFramework,
  recommendStyling,
  validateProjectName,
} from "../engine/index.js";

export interface SelectOption<T extends string> {
  readonly value: T;
  readonly label: string;
  readonly hint?: string;
}

export interface SpinnerHandle {
  start(message: string): void;
  stop(message: string): void;
}

export interface PromptAdapter {
  intro(title: string): void;
  outro(message: string): void;
  note(message: string, title?: string): void;
  logInfo(message: string): void;
  logWarn(message: string): void;
  logError(message: string): void;
  cancel(message: string): void;
  text(options: {
    message: string;
    placeholder?: string;
    initialValue?: string;
    validate?: (value: string) => string | undefined;
  }): Promise<string | null>;
  select<T extends string>(options: {
    message: string;
    options: readonly SelectOption<T>[];
    initialValue?: T;
  }): Promise<T | null>;
  confirm(options: { message: string; initialValue?: boolean }): Promise<boolean | null>;
  spinner(): SpinnerHandle;
}

export function createClackAdapter(): PromptAdapter {
  return {
    intro(title) {
      p.intro(title);
    },
    outro(message) {
      p.outro(message);
    },
    note(message, title) {
      p.note(message, title);
    },
    logInfo(message) {
      p.log.info(message);
    },
    logWarn(message) {
      p.log.warn(message);
    },
    logError(message) {
      p.log.error(message);
    },
    cancel(message) {
      p.cancel(message);
    },
    async text(options) {
      const textParams: Parameters<typeof p.text>[0] = {
        message: options.message,
      };
      if (options.placeholder !== undefined) {
        textParams.placeholder = options.placeholder;
      }
      if (options.initialValue !== undefined) {
        textParams.initialValue = options.initialValue;
      }
      if (options.validate !== undefined) {
        textParams.validate = options.validate;
      }
      const result = await p.text(textParams);
      if (p.isCancel(result)) {
        return null;
      }
      return result;
    },
    async select<T extends string>(options: {
      message: string;
      options: readonly SelectOption<T>[];
      initialValue?: T;
    }) {
      const mappedOptions = options.options.map((item) =>
        item.hint !== undefined
          ? { value: item.value, label: item.label, hint: item.hint }
          : { value: item.value, label: item.label },
      );

      const selectParams: {
        message: string;
        options: Array<{ value: T; label: string; hint?: string }>;
        initialValue?: T;
      } = {
        message: options.message,
        options: mappedOptions,
      };
      if (options.initialValue !== undefined) {
        selectParams.initialValue = options.initialValue;
      }

      const result = await p.select(selectParams as Parameters<typeof p.select<T>>[0]);
      if (p.isCancel(result)) {
        return null;
      }
      return result;
    },
    async confirm(options) {
      const confirmParams: Parameters<typeof p.confirm>[0] = {
        message: options.message,
      };
      if (options.initialValue !== undefined) {
        confirmParams.initialValue = options.initialValue;
      }
      const result = await p.confirm(confirmParams);
      if (p.isCancel(result)) {
        return null;
      }
      return result;
    },
    spinner() {
      const s = p.spinner();
      return {
        start(message) {
          s.start(message);
        },
        stop(message) {
          s.stop(message);
        },
      };
    },
  };
}

function fontLoaderExplanationFor(framework: Framework): string {
  switch (framework) {
    case "nextjs":
      return "Next.js loads web fonts via built-in next/font/google (self-hosted at build time with automatic fallback metrics for 0 CLS).";
    case "astro":
      return "Astro self-hosts variable fonts locally via @fontsource-variable/* (zero third-party Google Fonts requests, fast LCP, GDPR-safe).";
    case "angular":
      return "Angular bundles self-hosted variable fonts via @fontsource-variable/* in angular.json styles (zero third-party runtime requests).";
  }
}

export async function collectWizardInput(
  adapter: PromptAdapter,
  initialProjectName?: string,
): Promise<DecisionInput | null> {
  const projectNamePromptOptions: Parameters<PromptAdapter["text"]>[0] = {
    message: "Project name (kebab-case):",
    placeholder: "my-frontend-app",
    validate(value) {
      try {
        validateProjectName(value);
        return undefined;
      } catch (error) {
        return error instanceof EngineValidationError ? error.message : "Invalid project name.";
      }
    },
  };
  if (initialProjectName !== undefined) {
    projectNamePromptOptions.initialValue = initialProjectName;
  }

  const projectName = await adapter.text(projectNamePromptOptions);
  if (projectName === null) {
    return null;
  }

  const productNature = await adapter.select<ProductNature>({
    message: "Step 1/5 — What is the nature of your product?",
    options: [
      {
        value: "marketing",
        label: "Public / Marketing / SEO-critical site",
        hint: "Content-heavy, Core Web Vitals priority",
      },
      {
        value: "saas",
        label: "Dynamic Web App / SaaS / SSR & ISR",
        hint: "Authenticated workflows, rich interactivity",
      },
      {
        value: "enterprise",
        label: "Enterprise Backoffice / Complex structured state",
        hint: "Large teams, dense forms, native DI",
      },
    ],
  });
  if (productNature === null) {
    return null;
  }

  const frameworkRec = recommendFramework(productNature);
  adapter.note(
    `${frameworkRec.rationale}\n\n${frameworkRec.highlights.map((h) => `• ${h}`).join("\n")}`,
    `Recommended Framework: ${frameworkRec.label}`,
  );

  const acceptFramework = await adapter.confirm({
    message: `Accept recommended framework (${frameworkRec.label})?`,
    initialValue: true,
  });
  if (acceptFramework === null) {
    return null;
  }

  let frameworkOverride: Framework | undefined;
  if (!acceptFramework) {
    const chosenFramework = await adapter.select<Framework>({
      message: "Choose framework override:",
      options: [
        { value: "astro", label: "Astro", hint: "Zero-JS by default, Islands Architecture" },
        { value: "nextjs", label: "Next.js", hint: "App Router, Server Actions, React ecosystem" },
        { value: "angular", label: "Angular", hint: "Signals, native DI, enterprise structure" },
      ],
      initialValue: frameworkRec.value,
    });
    if (chosenFramework === null) {
      return null;
    }
    frameworkOverride = chosenFramework;

    const tradeoff = evaluateFrameworkTradeoff(productNature, chosenFramework);
    if (tradeoff !== null) {
      adapter.logWarn(`Trade-off logged: ${tradeoff.summary}`);
    }
  }

  const domainComplexity = await adapter.select<DomainComplexity>({
    message: "Step 2/5 — What is your domain complexity?",
    options: [
      {
        value: "pragmatic",
        label: "MVP, medium complexity, or small team prioritizing delivery speed",
        hint: "Recommends Pragmatic Modular / Feature-Sliced",
      },
      {
        value: "complex",
        label: "Multiple data sources, critical business rules, or strict decoupling",
        hint: "Recommends Hexagonal Architecture (Ports & Adapters)",
      },
    ],
  });
  if (domainComplexity === null) {
    return null;
  }

  const archRec = recommendArchitecture(domainComplexity);
  adapter.note(
    `${archRec.rationale}\n\n${archRec.highlights.map((h) => `• ${h}`).join("\n")}`,
    `Recommended Architecture: ${archRec.label}`,
  );

  const acceptArchitecture = await adapter.confirm({
    message: `Accept recommended architecture (${archRec.label})?`,
    initialValue: true,
  });
  if (acceptArchitecture === null) {
    return null;
  }

  let architectureOverride: ArchitecturePattern | undefined;
  if (!acceptArchitecture) {
    const chosenArch = await adapter.select<ArchitecturePattern>({
      message: "Choose architecture override:",
      options: [
        {
          value: "modular",
          label: "Pragmatic Modular / Feature-Sliced",
          hint: "src/features/, src/shared/",
        },
        {
          value: "hexagonal",
          label: "Hexagonal Architecture (Ports & Adapters)",
          hint: "layout/, components/pages/<page>/<section>/{ui,domain,infrastructure}, components/shared/, shared/utils/",
        },
      ],
      initialValue: archRec.value,
    });
    if (chosenArch === null) {
      return null;
    }
    architectureOverride = chosenArch;

    const tradeoff = evaluateArchitectureTradeoff(domainComplexity, chosenArch);
    if (tradeoff !== null) {
      adapter.logWarn(`Trade-off logged: ${tradeoff.summary}`);
    }
  }

  const agenticMode = await adapter.select<AgenticMode>({
    message: "Step 3/5 — Choose AI Agentic Mode & Quality Rigor:",
    options: [
      {
        value: "low-token",
        label: "Fast Prototype / Low-Token Mode",
        hint: "Compact CLAUDE.md/AGENTS.md, minimal linter, rapid iteration",
      },
      {
        value: "strict-tdd",
        label: "Production / Strict TDD + Agentic Guardrails",
        hint: "Detailed rules, GentleAI layout, MCP template, ESLint 9 + boundaries, Vitest + Testing Library, pre-commit",
      },
    ],
  });
  if (agenticMode === null) {
    return null;
  }

  const chosenArchitecture = architectureOverride ?? archRec.value;
  const stylingRec = recommendStyling(chosenArchitecture, agenticMode);
  adapter.note(
    `${stylingRec.rationale}\n\n${stylingRec.highlights.map((h) => `• ${h}`).join("\n")}`,
    `Step 4/5 — Recommended Styling: ${stylingRec.label}`,
  );

  const acceptStyling = await adapter.confirm({
    message: `Accept recommended styling (${stylingRec.label})?`,
    initialValue: true,
  });
  if (acceptStyling === null) {
    return null;
  }

  let stylingOverride: StylingApproach | undefined;
  if (!acceptStyling) {
    const chosenStyling = await adapter.select<StylingApproach>({
      message: "Choose styling approach override:",
      options: [
        {
          value: "tailwind",
          label: "Tailwind CSS v4",
          hint: "Utility-first, @theme CSS-first, ideal for MVPs and low-token AI speed",
        },
        {
          value: "vanilla-css",
          label: "Modern Vanilla CSS",
          hint: "Zero styling deps, @layer + :root tokens + native framework scoping",
        },
      ],
      initialValue: stylingRec.value,
    });
    if (chosenStyling === null) {
      return null;
    }
    stylingOverride = chosenStyling;

    const tradeoff = evaluateStylingTradeoff(stylingRec.value, chosenStyling);
    if (tradeoff !== null) {
      adapter.logWarn(`Trade-off logged: ${tradeoff.summary}`);
    }
  }

  let enableCodeGraph = false;
  const themePreset = await adapter.select<ThemePreset>({
    message: "Choose starter color theme (Light & Dark ready):",
    options: [
      {
        value: "ocean",
        label: "Ocean",
        hint: "Crisp technical blue accent — great for SaaS & dashboards",
      },
      {
        value: "slate",
        label: "Slate",
        hint: "Minimal monochrome neutral — great for enterprise backoffices",
      },
      {
        value: "emerald",
        label: "Emerald",
        hint: "Fresh modern green accent — great for marketing & fintech",
      },
    ],
    initialValue: defaultThemePresetFor(productNature),
  });
  if (themePreset === null) {
    return null;
  }

  const chosenFramework = frameworkOverride ?? frameworkRec.value;
  const fontRec = recommendFontPreset(productNature);
  adapter.note(
    [
      "Why it matters: Web fonts shape brand hierarchy (especially on marketing sites), while naive external Google Fonts links hurt LCP, cause CLS layout shifts, and leak visitor requests.",
      "",
      `How ${chosenFramework} loads them: ${fontLoaderExplanationFor(chosenFramework)}`,
      "",
      fontRec.rationale,
      "",
      ...fontRec.highlights.map((h) => `• ${h}`),
    ].join("\n"),
    `Step 5/5 — Typography & Web Font Loading: ${fontRec.label}`,
  );

  const acceptTypography = await adapter.confirm({
    message: `Accept recommended typography (${fontRec.label})?`,
    initialValue: true,
  });
  if (acceptTypography === null) {
    return null;
  }

  let fontPresetOverride: FontPreset | undefined;
  if (!acceptTypography) {
    const chosenFont = await adapter.select<FontPreset>({
      message: "Choose typography preset override:",
      options: [
        {
          value: "editorial",
          label: "Editorial Display (Space Grotesk + Inter)",
          hint: "Expressive marketing headings + crisp body, self-hosted",
        },
        {
          value: "modern-sans",
          label: "Modern UI Sans (Inter + JetBrains Mono)",
          hint: "Clean SaaS UI + monospace for IDs/SKUs, self-hosted",
        },
        {
          value: "system",
          label: "System Font Stack (system-ui)",
          hint: "Zero font downloads, zero extra deps, 0 CLS",
        },
      ],
      initialValue: fontRec.value,
    });
    if (chosenFont === null) {
      return null;
    }
    fontPresetOverride = chosenFont;

    const tradeoff = evaluateTypographyTradeoff(productNature, chosenFont);
    if (tradeoff !== null) {
      adapter.logWarn(`Trade-off logged: ${tradeoff.summary}`);
    }
  }

  if (agenticMode === "strict-tdd") {
    adapter.note(
      [
        "CodeGraph builds a local SQLite knowledge graph (Tree-sitter AST) of your codebase so AI agents can query symbols, call paths, and blast radius in one `codegraph_explore` call instead of burning tokens on repeated grep loops.",
        "",
        "• Best for: mid-to-large repos where AI discovery consumes heavy context tokens",
        "• Trade-offs: AST-based (can miss dynamic DI/template edges); requires the `codegraph` CLI and running `codegraph init`",
        "• Rule: use it as a navigation accelerator—ESLint, TypeScript, and tests remain the source of truth",
      ].join("\n"),
      "Optional AI Tooling: CodeGraph MCP",
    );

    const includeCodeGraph = await adapter.confirm({
      message: "Include CodeGraph MCP in .mcp.json and .gitignore?",
      initialValue: false,
    });
    if (includeCodeGraph === null) {
      return null;
    }
    enableCodeGraph = includeCodeGraph;
  }

  const proceed = await adapter.confirm({
    message: "Scaffold project with these settings?",
    initialValue: true,
  });
  if (proceed !== true) {
    return null;
  }

  return {
    projectName,
    productNature,
    frameworkOverride,
    domainComplexity,
    architectureOverride,
    agenticMode,
    stylingOverride,
    themePreset,
    fontPresetOverride,
    enableCodeGraph,
  };
}
