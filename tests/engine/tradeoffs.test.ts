import { describe, expect, it } from "vitest";
import {
  FRAMEWORKS,
  PRODUCT_NATURES,
  evaluateArchitectureTradeoff,
  evaluateFrameworkTradeoff,
  evaluateStylingTradeoff,
  evaluateTypographyTradeoff,
  recommendFontPreset,
  recommendFramework,
} from "../../src/engine/index.js";

describe("Decision Engine — Trade-offs & Overrides", () => {
  describe("Framework overrides", () => {
    it("returns null when the chosen framework matches the recommendation", () => {
      for (const productNature of PRODUCT_NATURES) {
        const recommended = recommendFramework(productNature).value;
        expect(evaluateFrameworkTradeoff(productNature, recommended)).toBeNull();
      }
    });

    it("logs an explicit trade-off for every non-recommended framework combination", () => {
      for (const productNature of PRODUCT_NATURES) {
        const recommended = recommendFramework(productNature).value;
        const overrides = FRAMEWORKS.filter((fw) => fw !== recommended);

        expect(overrides).toHaveLength(2);

        for (const chosen of overrides) {
          const tradeoff = evaluateFrameworkTradeoff(productNature, chosen);
          expect(tradeoff).not.toBeNull();
          expect(tradeoff?.dimension).toBe("framework");
          expect(tradeoff?.recommended).toBe(recommended);
          expect(tradeoff?.chosen).toBe(chosen);
          expect(tradeoff?.summary.length).toBeGreaterThan(15);
          expect(tradeoff?.risks.length).toBeGreaterThanOrEqual(1);
          expect(tradeoff?.mitigations.length).toBeGreaterThanOrEqual(1);
        }
      }
    });

    it("flags bundle / hydration trade-offs when choosing Angular for a marketing site", () => {
      const tradeoff = evaluateFrameworkTradeoff("marketing", "angular");
      expect(tradeoff).not.toBeNull();
      expect(tradeoff?.summary.toLowerCase()).toMatch(/js|hydration|bundle|core web vitals|seo/);
    });
  });

  describe("Architecture overrides", () => {
    it("returns null when chosen architecture matches complexity recommendation", () => {
      expect(evaluateArchitectureTradeoff("pragmatic", "modular")).toBeNull();
      expect(evaluateArchitectureTradeoff("complex", "hexagonal")).toBeNull();
    });

    it("logs over-engineering trade-off when forcing Hexagonal on pragmatic complexity", () => {
      const tradeoff = evaluateArchitectureTradeoff("pragmatic", "hexagonal");
      expect(tradeoff).not.toBeNull();
      expect(tradeoff?.dimension).toBe("architecture");
      expect(tradeoff?.recommended).toBe("modular");
      expect(tradeoff?.chosen).toBe("hexagonal");
      expect(tradeoff?.summary.toLowerCase()).toMatch(/boilerplate|indirection|over-engineering/);
      expect(tradeoff?.risks.length).toBeGreaterThanOrEqual(1);
      expect(tradeoff?.mitigations.length).toBeGreaterThanOrEqual(1);
    });

    it("logs coupling trade-off when choosing Modular for complex domain", () => {
      const tradeoff = evaluateArchitectureTradeoff("complex", "modular");
      expect(tradeoff).not.toBeNull();
      expect(tradeoff?.dimension).toBe("architecture");
      expect(tradeoff?.recommended).toBe("hexagonal");
      expect(tradeoff?.chosen).toBe("modular");
      expect(tradeoff?.summary.toLowerCase()).toMatch(/coupling|boundary|decoupl/);
      expect(tradeoff?.risks.length).toBeGreaterThanOrEqual(1);
      expect(tradeoff?.mitigations.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe("Styling overrides", () => {
    it("returns null when chosen styling matches recommendation", () => {
      expect(evaluateStylingTradeoff("tailwind", "tailwind")).toBeNull();
      expect(evaluateStylingTradeoff("vanilla-css", "vanilla-css")).toBeNull();
    });

    it("logs a styling trade-off when overriding Tailwind with Vanilla CSS or vice versa", () => {
      const toVanilla = evaluateStylingTradeoff("tailwind", "vanilla-css");
      expect(toVanilla).not.toBeNull();
      expect(toVanilla?.dimension).toBe("styling");
      expect(toVanilla?.recommended).toBe("tailwind");
      expect(toVanilla?.chosen).toBe("vanilla-css");
      expect(toVanilla?.risks.length).toBeGreaterThanOrEqual(1);

      const toTailwind = evaluateStylingTradeoff("vanilla-css", "tailwind");
      expect(toTailwind).not.toBeNull();
      expect(toTailwind?.dimension).toBe("styling");
      expect(toTailwind?.recommended).toBe("vanilla-css");
      expect(toTailwind?.chosen).toBe("tailwind");
      expect(toTailwind?.risks.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe("Typography overrides", () => {
    it("returns null when chosen font preset matches recommendation", () => {
      for (const productNature of PRODUCT_NATURES) {
        const recommended = recommendFontPreset(productNature).value;
        expect(evaluateTypographyTradeoff(productNature, recommended)).toBeNull();
      }
    });

    it("logs explicit typography trade-offs when overriding presets", () => {
      const marketingSystem = evaluateTypographyTradeoff("marketing", "system");
      expect(marketingSystem).not.toBeNull();
      expect(marketingSystem?.dimension).toBe("typography");
      expect(marketingSystem?.recommended).toBe("editorial");
      expect(marketingSystem?.chosen).toBe("system");
      expect(marketingSystem?.risks.length).toBeGreaterThanOrEqual(1);
      expect(marketingSystem?.mitigations.length).toBeGreaterThanOrEqual(1);

      const enterpriseEditorial = evaluateTypographyTradeoff("enterprise", "editorial");
      expect(enterpriseEditorial).not.toBeNull();
      expect(enterpriseEditorial?.dimension).toBe("typography");
      expect(enterpriseEditorial?.recommended).toBe("system");
      expect(enterpriseEditorial?.chosen).toBe("editorial");
    });
  });
});
