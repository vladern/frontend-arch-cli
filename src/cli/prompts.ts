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
      return "self-hosted at build time via next/font/google (0 CLS).";
    case "astro":
      return "self-hosted locally via @fontsource-variable/* (fast LCP, no Google Fonts requests).";
    case "angular":
      return "bundled locally via @fontsource-variable/* in angular.json (no external requests).";
  }
}

function fontWhyFor(productNature: ProductNature): string {
  switch (productNature) {
    case "marketing":
      return "Display typography builds brand identity while local fonts protect LCP and CLS.";
    case "saas":
      return "Consistent UI sans + mono keep dense controls, IDs, and SKUs sharp across OSes.";
    case "enterprise":
      return "Native system-ui avoids font downloads and gives instant paint for internal tables.";
  }
}

function prioritizeRecommended<T extends string>(
  options: readonly SelectOption<T>[],
  recommended: T,
): SelectOption<T>[] {
  const preferred = options
    .filter((option) => option.value === recommended)
    .map((option) => ({
      ...option,
      label: `${option.label} (Recommended)`,
    }));
  const alternatives = options.filter((option) => option.value !== recommended);
  return [...preferred, ...alternatives];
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
    message: "Step 1/5 — What is your product?",
    options: [
      {
        value: "marketing",
        label: "Marketing / SEO site",
        hint: "Content-first, Core Web Vitals priority",
      },
      {
        value: "saas",
        label: "Dynamic Web App / SaaS",
        hint: "SSR/ISR, auth workflows, rich interactivity",
      },
      {
        value: "enterprise",
        label: "Enterprise Backoffice",
        hint: "Large teams, dense forms, native DI",
      },
    ],
  });
  if (productNature === null) {
    return null;
  }

  const frameworkRec = recommendFramework(productNature);
  adapter.note(`Why: ${frameworkRec.rationale}`, `Recommended Framework: ${frameworkRec.label}`);

  const chosenFramework = await adapter.select<Framework>({
    message: "Choose framework:",
    options: prioritizeRecommended(
      [
        { value: "astro", label: "Astro", hint: "Zero-JS by default, Islands" },
        { value: "nextjs", label: "Next.js", hint: "App Router, React, SSR & ISR" },
        { value: "angular", label: "Angular", hint: "Signals, native DI, enterprise conventions" },
      ],
      frameworkRec.value,
    ),
    initialValue: frameworkRec.value,
  });
  if (chosenFramework === null) {
    return null;
  }

  const frameworkOverride = chosenFramework !== frameworkRec.value ? chosenFramework : undefined;
  if (frameworkOverride !== undefined) {
    const tradeoff = evaluateFrameworkTradeoff(productNature, frameworkOverride);
    if (tradeoff !== null) {
      adapter.logWarn(`Trade-off logged: ${tradeoff.summary}`);
    }
  }

  const domainComplexity = await adapter.select<DomainComplexity>({
    message: "Step 2/5 — What is your domain complexity?",
    options: [
      {
        value: "pragmatic",
        label: "MVP or medium complexity",
        hint: "Fast delivery, thin-to-medium business logic",
      },
      {
        value: "complex",
        label: "Complex domain or multiple sources",
        hint: "Strict decoupling, typed Ports & Adapters",
      },
    ],
  });
  if (domainComplexity === null) {
    return null;
  }

  const archRec = recommendArchitecture(domainComplexity);
  adapter.note(
    `Why: ${domainComplexity === "complex" ? "Isolates business rules behind typed ports for testable decoupling." : "Ships vertical feature slices fast without extra boilerplate."}`,
    `Recommended Architecture: ${archRec.label}`,
  );

  const chosenArch = await adapter.select<ArchitecturePattern>({
    message: "Choose architecture:",
    options: prioritizeRecommended(
      [
        { value: "modular", label: "Pragmatic Modular", hint: "src/features/, src/shared/" },
        {
          value: "hexagonal",
          label: "Hexagonal (Ports & Adapters)",
          hint: "Vertical slices with domain/infra/ui",
        },
      ],
      archRec.value,
    ),
    initialValue: archRec.value,
  });
  if (chosenArch === null) {
    return null;
  }

  const architectureOverride = chosenArch !== archRec.value ? chosenArch : undefined;
  if (architectureOverride !== undefined) {
    const tradeoff = evaluateArchitectureTradeoff(domainComplexity, architectureOverride);
    if (tradeoff !== null) {
      adapter.logWarn(`Trade-off logged: ${tradeoff.summary}`);
    }
  }

  const agenticMode = await adapter.select<AgenticMode>({
    message: "Step 3/5 — Choose AI mode & quality rigor:",
    options: [
      {
        value: "low-token",
        label: "Fast Prototype / Low-Token",
        hint: "Compact AI docs, light lint, rapid iteration",
      },
      {
        value: "strict-tdd",
        label: "Production / Strict TDD",
        hint: "Full AI guardrails, ESLint 10, Vitest, CI, Husky",
      },
    ],
  });
  if (agenticMode === null) {
    return null;
  }

  const stylingRec = recommendStyling(chosenArch, agenticMode);
  adapter.note(
    `Why: ${stylingRec.value === "vanilla-css" ? "Zero CSS dependencies and native scoping fit Hexagonal longevity." : "Utility-first tokens speed up MVP and low-token AI iterations."}`,
    `Step 4/5 — Recommended Styling: ${stylingRec.label}`,
  );

  const chosenStyling = await adapter.select<StylingApproach>({
    message: "Choose styling approach:",
    options: prioritizeRecommended(
      [
        {
          value: "tailwind",
          label: "Tailwind CSS v4",
          hint: "Utility-first, @theme inline tokens",
        },
        {
          value: "vanilla-css",
          label: "Modern Vanilla CSS",
          hint: "Zero styling deps, @layer + native scoping",
        },
      ],
      stylingRec.value,
    ),
    initialValue: stylingRec.value,
  });
  if (chosenStyling === null) {
    return null;
  }

  const stylingOverride = chosenStyling !== stylingRec.value ? chosenStyling : undefined;
  if (stylingOverride !== undefined) {
    const tradeoff = evaluateStylingTradeoff(stylingRec.value, stylingOverride);
    if (tradeoff !== null) {
      adapter.logWarn(`Trade-off logged: ${tradeoff.summary}`);
    }
  }

  const recommendedTheme = defaultThemePresetFor(productNature);
  const themePreset = await adapter.select<ThemePreset>({
    message: "Choose starter color theme (Light & Dark):",
    options: prioritizeRecommended(
      [
        { value: "ocean", label: "Ocean", hint: "Technical blue (SaaS & dashboards)" },
        { value: "slate", label: "Slate", hint: "Neutral monochrome (enterprise)" },
        { value: "emerald", label: "Emerald", hint: "Fresh green (marketing & fintech)" },
      ],
      recommendedTheme,
    ),
    initialValue: recommendedTheme,
  });
  if (themePreset === null) {
    return null;
  }

  const fontRec = recommendFontPreset(productNature);
  adapter.note(
    `Why: ${fontWhyFor(productNature)}\nLoader (${chosenFramework}): ${fontLoaderExplanationFor(chosenFramework)}`,
    `Step 5/5 — Typography & Web Font Loading: ${fontRec.label}`,
  );

  const chosenFont = await adapter.select<FontPreset>({
    message: "Choose typography preset:",
    options: prioritizeRecommended(
      [
        {
          value: "editorial",
          label: "Editorial (Space Grotesk + Inter)",
          hint: "Self-hosted display + body, 0 CLS",
        },
        {
          value: "modern-sans",
          label: "Modern Sans (Inter + JetBrains Mono)",
          hint: "Self-hosted UI + mono, 0 CLS",
        },
        {
          value: "system",
          label: "System Stack (system-ui)",
          hint: "Zero font download, native OS",
        },
      ],
      fontRec.value,
    ),
    initialValue: fontRec.value,
  });
  if (chosenFont === null) {
    return null;
  }

  const fontPresetOverride = chosenFont !== fontRec.value ? chosenFont : undefined;
  if (fontPresetOverride !== undefined) {
    const tradeoff = evaluateTypographyTradeoff(productNature, fontPresetOverride);
    if (tradeoff !== null) {
      adapter.logWarn(`Trade-off logged: ${tradeoff.summary}`);
    }
  }

  let enableCodeGraph = false;
  if (agenticMode === "strict-tdd") {
    adapter.note(
      "Builds a local AST knowledge graph so AI agents find symbols in fewer grep tokens.\nTrade-off: Requires `codegraph` CLI; ESLint, TypeScript, and tests remain the source of truth.",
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
