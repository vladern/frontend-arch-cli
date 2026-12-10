import { describe, expect, it } from "vitest";
import {
  AGENTIC_MODES,
  DOMAIN_COMPLEXITIES,
  FONT_PRESETS,
  PRODUCT_NATURES,
  defaultThemePresetFor,
  recommendArchitecture,
  recommendFontPreset,
  recommendFramework,
  recommendStyling,
  resolveGuardrails,
} from "../../src/engine/index.js";

describe("Decision Engine — Rules", () => {
  describe("Step 1: Product Nature -> Framework Recommendation", () => {
    it("recommends Astro for public / marketing / SEO-critical sites", () => {
      const rec = recommendFramework("marketing");

      expect(rec.value).toBe("astro");
      expect(rec.label).toContain("Astro");
      expect(rec.rationale.toLowerCase()).toContain("islands");
      expect(rec.highlights.length).toBeGreaterThanOrEqual(2);
    });

    it("recommends Next.js for dynamic web apps / SaaS / SSR & ISR", () => {
      const rec = recommendFramework("saas");

      expect(rec.value).toBe("nextjs");
      expect(rec.label).toContain("Next.js");
      expect(rec.rationale.toLowerCase()).toContain("app router");
      expect(rec.highlights.length).toBeGreaterThanOrEqual(2);
    });

    it("recommends Angular for enterprise backoffices / complex structured state", () => {
      const rec = recommendFramework("enterprise");

      expect(rec.value).toBe("angular");
      expect(rec.label).toContain("Angular");
      expect(rec.rationale.toLowerCase()).toContain("signals");
      expect(rec.highlights.length).toBeGreaterThanOrEqual(2);
    });

    it("covers every declared product nature", () => {
      for (const productNature of PRODUCT_NATURES) {
        const rec = recommendFramework(productNature);
        expect(rec.value).toBeTruthy();
        expect(rec.rationale.length).toBeGreaterThan(10);
      }
    });
  });

  describe("Step 2: Domain Complexity -> Architecture Pattern", () => {
    it("recommends Pragmatic Modular / Feature-Sliced for pragmatic / MVP complexity", () => {
      const rec = recommendArchitecture("pragmatic");

      expect(rec.value).toBe("modular");
      expect(rec.label).toContain("Modular");
      expect(rec.rationale.toLowerCase()).toContain("delivery speed");
    });

    it("recommends Hexagonal Architecture for complex domain requirements", () => {
      const rec = recommendArchitecture("complex");

      expect(rec.value).toBe("hexagonal");
      expect(rec.label).toContain("Hexagonal");
      expect(rec.rationale.toLowerCase()).toContain("ports");
    });

    it("covers every declared domain complexity", () => {
      for (const complexity of DOMAIN_COMPLEXITIES) {
        const rec = recommendArchitecture(complexity);
        expect(rec.value).toBeTruthy();
        expect(rec.rationale.length).toBeGreaterThan(10);
      }
    });
  });

  describe("Step 3: Agentic Mode -> Guardrails Profile", () => {
    it("enables lean, compact setup for low-token mode", () => {
      const guardrails = resolveGuardrails("low-token");

      expect(guardrails.mode).toBe("low-token");
      expect(guardrails.compactAgentDocs).toBe(true);
      expect(guardrails.gentleAiStructure).toBe(false);
      expect(guardrails.mcpTemplates).toBe(false);
      expect(guardrails.strictLinter).toBe(false);
      expect(guardrails.strictTypeScript).toBe(false);
      expect(guardrails.preCommitHooks).toBe(false);
      expect(guardrails.testingSetup).toBe(false);
    });

    it("enables full TDD + agentic guardrails for strict-tdd mode", () => {
      const guardrails = resolveGuardrails("strict-tdd");

      expect(guardrails.mode).toBe("strict-tdd");
      expect(guardrails.compactAgentDocs).toBe(false);
      expect(guardrails.gentleAiStructure).toBe(true);
      expect(guardrails.mcpTemplates).toBe(true);
      expect(guardrails.strictLinter).toBe(true);
      expect(guardrails.strictTypeScript).toBe(true);
      expect(guardrails.preCommitHooks).toBe(true);
      expect(guardrails.testingSetup).toBe(true);
    });

    it("covers every declared agentic mode", () => {
      for (const mode of AGENTIC_MODES) {
        const guardrails = resolveGuardrails(mode);
        expect(guardrails.mode).toBe(mode);
        expect(guardrails.summary.length).toBeGreaterThan(10);
      }
    });
  });

  describe("Step 4: Architecture + Agentic Mode -> Styling Approach", () => {
    it("recommends Modern Vanilla CSS for Hexagonal + Strict TDD", () => {
      const rec = recommendStyling("hexagonal", "strict-tdd");
      expect(rec.value).toBe("vanilla-css");
      expect(rec.label).toContain("Vanilla CSS");
      expect(rec.rationale.toLowerCase()).toContain("zero");
    });

    it("recommends Tailwind CSS v4 for Modular or Low-Token workflows", () => {
      expect(recommendStyling("modular", "low-token").value).toBe("tailwind");
      expect(recommendStyling("modular", "strict-tdd").value).toBe("tailwind");
      expect(recommendStyling("hexagonal", "low-token").value).toBe("tailwind");
    });
  });

  describe("Theme Preset Defaults", () => {
    it("maps each product nature to an appropriate default theme preset", () => {
      expect(defaultThemePresetFor("marketing")).toBe("emerald");
      expect(defaultThemePresetFor("saas")).toBe("ocean");
      expect(defaultThemePresetFor("enterprise")).toBe("slate");
    });
  });

  describe("Step 5: Product Nature -> Font Preset & Loading Strategy", () => {
    it("recommends Editorial Display self-hosted fonts for marketing", () => {
      const rec = recommendFontPreset("marketing");
      expect(rec.value).toBe("editorial");
      expect(rec.label).toContain("Space Grotesk");
      expect(rec.rationale.toLowerCase()).toContain("cls");
      expect(rec.highlights.length).toBeGreaterThanOrEqual(2);
    });

    it("recommends Modern UI Sans for dynamic SaaS apps", () => {
      const rec = recommendFontPreset("saas");
      expect(rec.value).toBe("modern-sans");
      expect(rec.label).toContain("Inter");
      expect(rec.label).toContain("JetBrains Mono");
    });

    it("recommends System Font Stack for enterprise backoffices", () => {
      const rec = recommendFontPreset("enterprise");
      expect(rec.value).toBe("system");
      expect(rec.label).toContain("System");
      expect(rec.rationale.toLowerCase()).toContain("system-ui");
    });

    it("covers every declared product nature and font preset", () => {
      expect(FONT_PRESETS).toEqual(["editorial", "modern-sans", "system"]);
      for (const productNature of PRODUCT_NATURES) {
        const rec = recommendFontPreset(productNature);
        expect(FONT_PRESETS).toContain(rec.value);
        expect(rec.rationale.length).toBeGreaterThan(20);
      }
    });
  });
});
