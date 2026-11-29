import { describe, expect, it } from "vitest";
import {
  FRAMEWORKS,
  PRODUCT_NATURES,
  evaluateArchitectureTradeoff,
  evaluateFrameworkTradeoff,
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
});
