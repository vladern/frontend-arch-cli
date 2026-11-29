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
});
