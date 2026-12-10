import { describe, expect, it } from "vitest";
import {
  AGENTIC_MODES,
  DOMAIN_COMPLEXITIES,
  EngineValidationError,
  PRODUCT_NATURES,
  createBlueprint,
} from "../../src/engine/index.js";

describe("Decision Engine — Blueprint Planner", () => {
  it("builds a blueprint accepting all recommendations with zero trade-offs", () => {
    const blueprint = createBlueprint({
      projectName: "acme-portal",
      productNature: "saas",
      domainComplexity: "complex",
      agenticMode: "strict-tdd",
    });

    expect(blueprint.projectName).toBe("acme-portal");
    expect(blueprint.recommendedFramework).toBe("nextjs");
    expect(blueprint.framework).toBe("nextjs");
    expect(blueprint.frameworkOverridden).toBe(false);

    expect(blueprint.recommendedArchitecture).toBe("hexagonal");
    expect(blueprint.architecture).toBe("hexagonal");
    expect(blueprint.architectureOverridden).toBe(false);

    expect(blueprint.agenticMode).toBe("strict-tdd");
    expect(blueprint.guardrails.strictLinter).toBe(true);
    expect(blueprint.guardrails.gentleAiStructure).toBe(true);
    expect(blueprint.tradeoffs).toEqual([]);
  });

  it("records explicit framework and architecture overrides in tradeoffs", () => {
    const blueprint = createBlueprint({
      projectName: "marketing-console",
      productNature: "marketing",
      frameworkOverride: "nextjs",
      domainComplexity: "pragmatic",
      architectureOverride: "hexagonal",
      agenticMode: "low-token",
    });

    expect(blueprint.recommendedFramework).toBe("astro");
    expect(blueprint.framework).toBe("nextjs");
    expect(blueprint.frameworkOverridden).toBe(true);

    expect(blueprint.recommendedArchitecture).toBe("modular");
    expect(blueprint.architecture).toBe("hexagonal");
    expect(blueprint.architectureOverridden).toBe(true);

    expect(blueprint.tradeoffs).toHaveLength(2);
    expect(blueprint.tradeoffs.map((t) => t.dimension)).toEqual(["framework", "architecture"]);
  });

  it("does not mark override when frameworkOverride equals recommended framework", () => {
    const blueprint = createBlueprint({
      projectName: "landing-fast",
      productNature: "marketing",
      frameworkOverride: "astro",
      domainComplexity: "pragmatic",
      architectureOverride: "modular",
      agenticMode: "low-token",
    });

    expect(blueprint.frameworkOverridden).toBe(false);
    expect(blueprint.architectureOverridden).toBe(false);
    expect(blueprint.tradeoffs).toEqual([]);
  });

  it("normalizes surrounding whitespace in projectName", () => {
    const blueprint = createBlueprint({
      projectName: "  my-app  ",
      productNature: "enterprise",
      domainComplexity: "complex",
      agenticMode: "strict-tdd",
    });

    expect(blueprint.projectName).toBe("my-app");
  });

  it("throws EngineValidationError for empty or unsafe project names", () => {
    const invalidNames = ["", "   ", "../escape", "has spaces", "UpperCase", "@bad/name/extra"];

    for (const invalidName of invalidNames) {
      expect(() =>
        createBlueprint({
          projectName: invalidName,
          productNature: "saas",
          domainComplexity: "pragmatic",
          agenticMode: "low-token",
        }),
      ).toThrowError(EngineValidationError);
    }
  });

  it("resolves all 12 canonical recommendation combinations cleanly", () => {
    let count = 0;
    for (const productNature of PRODUCT_NATURES) {
      for (const domainComplexity of DOMAIN_COMPLEXITIES) {
        for (const agenticMode of AGENTIC_MODES) {
          const blueprint = createBlueprint({
            projectName: `app-${productNature}-${domainComplexity}-${agenticMode}`,
            productNature,
            domainComplexity,
            agenticMode,
          });
          expect(blueprint.tradeoffs).toHaveLength(0);
          expect(blueprint.rationale.framework.length).toBeGreaterThan(10);
          expect(blueprint.rationale.architecture.length).toBeGreaterThan(10);
          expect(blueprint.rationale.agenticMode.length).toBeGreaterThan(10);
          count += 1;
        }
      }
    }
    expect(count).toBe(12);
  });

  it("enables CodeGraph only when explicitly opted in under strict-tdd mode", () => {
    const defaultPlan = createBlueprint({
      projectName: "default-plan",
      productNature: "saas",
      domainComplexity: "complex",
      agenticMode: "strict-tdd",
    });
    expect(defaultPlan.codeGraphEnabled).toBe(false);

    const enabledPlan = createBlueprint({
      projectName: "codegraph-plan",
      productNature: "saas",
      domainComplexity: "complex",
      agenticMode: "strict-tdd",
      enableCodeGraph: true,
    });
    expect(enabledPlan.codeGraphEnabled).toBe(true);

    const lowTokenPlan = createBlueprint({
      projectName: "lean-plan",
      productNature: "saas",
      domainComplexity: "pragmatic",
      agenticMode: "low-token",
      enableCodeGraph: true,
    });
    expect(lowTokenPlan.codeGraphEnabled).toBe(false);
  });

  it("resolves default styling and records explicit styling override trade-offs", () => {
    const hexStrict = createBlueprint({
      projectName: "hex-strict",
      productNature: "enterprise",
      domainComplexity: "complex",
      agenticMode: "strict-tdd",
    });
    expect(hexStrict.recommendedStyling).toBe("vanilla-css");
    expect(hexStrict.styling).toBe("vanilla-css");
    expect(hexStrict.stylingOverridden).toBe(false);
    expect(hexStrict.rationale.styling.length).toBeGreaterThan(10);

    const overridden = createBlueprint({
      projectName: "hex-tw",
      productNature: "enterprise",
      domainComplexity: "complex",
      agenticMode: "strict-tdd",
      stylingOverride: "tailwind",
    });
    expect(overridden.recommendedStyling).toBe("vanilla-css");
    expect(overridden.styling).toBe("tailwind");
    expect(overridden.stylingOverridden).toBe(true);
    expect(overridden.tradeoffs).toHaveLength(1);
    expect(overridden.tradeoffs[0]?.dimension).toBe("styling");
  });

  it("assigns default themePreset from productNature and respects explicit themePreset", () => {
    const marketingPlan = createBlueprint({
      projectName: "brand-site",
      productNature: "marketing",
      domainComplexity: "pragmatic",
      agenticMode: "low-token",
    });
    expect(marketingPlan.themePreset).toBe("emerald");

    const customThemePlan = createBlueprint({
      projectName: "custom-saas",
      productNature: "saas",
      domainComplexity: "complex",
      agenticMode: "strict-tdd",
      themePreset: "slate",
    });
    expect(customThemePlan.themePreset).toBe("slate");
  });

  it("resolves recommended fontPreset and logs explicit typography override trade-offs", () => {
    const defaultMarketing = createBlueprint({
      projectName: "brand-fonts",
      productNature: "marketing",
      domainComplexity: "pragmatic",
      agenticMode: "low-token",
    });
    expect(defaultMarketing.recommendedFontPreset).toBe("editorial");
    expect(defaultMarketing.fontPreset).toBe("editorial");
    expect(defaultMarketing.fontPresetOverridden).toBe(false);
    expect(defaultMarketing.rationale.typography.length).toBeGreaterThan(20);

    const overridden = createBlueprint({
      projectName: "brand-system-fonts",
      productNature: "marketing",
      domainComplexity: "pragmatic",
      agenticMode: "low-token",
      fontPresetOverride: "system",
    });
    expect(overridden.recommendedFontPreset).toBe("editorial");
    expect(overridden.fontPreset).toBe("system");
    expect(overridden.fontPresetOverridden).toBe(true);
    expect(overridden.tradeoffs).toHaveLength(1);
    expect(overridden.tradeoffs[0]?.dimension).toBe("typography");
  });
});
