import type {
  ArchitectureBlueprint,
  FontPreset,
  Framework,
  StylingApproach,
  ThemePreset,
} from "../../engine/index.js";
import type { GeneratorContribution, PackageContribution, VirtualFile } from "../types.js";

const SYSTEM_SANS_STACK = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const SYSTEM_MONO_STACK = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

export interface StorefrontSeedItem {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly summary: string;
  readonly price: number;
  readonly visual: "lamp" | "keyboard" | "stand" | "dock" | "tray" | "rest";
}

export const STOREFRONT_SEED_ITEMS: readonly StorefrontSeedItem[] = [
  {
    id: "1",
    title: "Minimal Desk Lamp",
    category: "Workspace",
    summary: "Anodized aluminum task light with stepless dimming.",
    price: 79,
    visual: "lamp",
  },
  {
    id: "2",
    title: "Studio Mechanical Keyboard",
    category: "Hardware",
    summary: "Gasket-mounted 75% layout with tactile switches.",
    price: 149,
    visual: "keyboard",
  },
  {
    id: "3",
    title: "Acoustic Monitor Stand",
    category: "Audio",
    summary: "Vibration-isolated riser for studio monitors and displays.",
    price: 129,
    visual: "stand",
  },
  {
    id: "4",
    title: "Wireless Dock Pro",
    category: "Hardware",
    summary: "10-in-1 USB-C hub with 15W magnetic Qi2 charging.",
    price: 89,
    visual: "dock",
  },
  {
    id: "5",
    title: "Modular Cable Tray",
    category: "Workspace",
    summary: "Steel under-desk organizer with magnetic routing channels.",
    price: 39,
    visual: "tray",
  },
  {
    id: "6",
    title: "Ergonomic Wrist Rest",
    category: "Workspace",
    summary: "Low-profile memory foam support with non-slip base.",
    price: 29,
    visual: "rest",
  },
];

function svgShapeSet(visual: string | undefined): string {
  switch (visual) {
    case "lamp":
      return '<path d="M56 84h48M80 84V36l26-12" stroke="currentColor" stroke-width="2" stroke-linecap="round" /><path d="M98 18l24 10-8 10-22-10Z" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.75" /><path d="M94 36l-12 22m24-16l8 22" stroke="var(--accent)" stroke-opacity="0.45" stroke-width="1.5" stroke-dasharray="3 3" />';
    case "keyboard":
      return '<rect x="24" y="30" width="112" height="44" rx="6" fill="var(--surface)" stroke="currentColor" stroke-width="1.75" /><rect x="32" y="38" width="16" height="8" rx="2" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.25" /><rect x="52" y="38" width="76" height="8" rx="2" fill="var(--surface-subtle)" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.25" /><rect x="32" y="50" width="96" height="8" rx="2" fill="var(--surface-subtle)" stroke="currentColor" stroke-opacity="0.45" stroke-width="1.25" /><rect x="46" y="61" width="68" height="6" rx="2" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.25" />';
    case "stand":
      return '<rect x="26" y="36" width="108" height="10" rx="3" fill="var(--surface)" stroke="currentColor" stroke-width="1.75" /><path d="M36 46v26M124 46v26M28 72h16M116 72h16" stroke="currentColor" stroke-width="2" stroke-linecap="round" /><circle cx="52" cy="60" r="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5" /><circle cx="108" cy="60" r="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5" /><rect x="68" y="56" width="24" height="12" rx="2" fill="var(--surface-subtle)" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.25" />';
    case "dock":
      return '<rect x="34" y="42" width="92" height="32" rx="6" fill="var(--surface)" stroke="currentColor" stroke-width="1.75" /><circle cx="64" cy="36" r="14" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5" /><rect x="46" y="55" width="12" height="6" rx="1.5" fill="currentColor" stroke="none" opacity="0.65" /><rect x="64" y="55" width="12" height="6" rx="1.5" fill="currentColor" stroke="none" opacity="0.65" /><circle cx="110" cy="58" r="3" fill="var(--accent)" />';
    case "tray":
      return '<path d="M24 40h112v14a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8V40Z" fill="var(--surface)" stroke="currentColor" stroke-width="1.75" /><path d="M40 40V28M120 40V28" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" /><path d="M38 50h24M74 50h18M104 50h18" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" /><path d="M52 62c0 12 28 12 28 20" stroke="currentColor" stroke-opacity="0.5" stroke-width="1.75" stroke-linecap="round" fill="none" />';
    default:
      return '<rect x="26" y="44" width="108" height="22" rx="10" fill="var(--surface)" stroke="currentColor" stroke-width="1.75" /><rect x="34" y="49" width="92" height="12" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.25" /><path d="M42 74h76" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5" stroke-linecap="round" />';
  }
}

export function renderStorefrontSvgHtml(visual: string | undefined): string {
  return `<svg class="fe-product-art" width="160" height="100" viewBox="0 0 160 100" fill="none" aria-hidden="true">${svgShapeSet(visual)}</svg>`;
}

export function buildAstroStorefrontArtwork(visualExpr: string): string {
  return `{${visualExpr} === "lamp" ? (
    ${renderStorefrontSvgHtml("lamp")}
  ) : ${visualExpr} === "keyboard" ? (
    ${renderStorefrontSvgHtml("keyboard")}
  ) : ${visualExpr} === "stand" ? (
    ${renderStorefrontSvgHtml("stand")}
  ) : ${visualExpr} === "dock" ? (
    ${renderStorefrontSvgHtml("dock")}
  ) : ${visualExpr} === "tray" ? (
    ${renderStorefrontSvgHtml("tray")}
  ) : (
    ${renderStorefrontSvgHtml("rest")}
  )}`;
}

export function buildStorefrontArtworkJsx(): string {
  return `function StorefrontArtwork({ visual }: { visual?: string | undefined }) {
  switch (visual) {
    case "lamp":
      return (
        <svg className="fe-product-art" width="160" height="100" viewBox="0 0 160 100" fill="none" aria-hidden="true">
          <path d="M56 84h48M80 84V36l26-12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M98 18l24 10-8 10-22-10Z" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.75" />
          <path d="M94 36l-12 22m24-16l8 22" stroke="var(--accent)" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="3 3" />
        </svg>
      );
    case "keyboard":
      return (
        <svg className="fe-product-art" width="160" height="100" viewBox="0 0 160 100" fill="none" aria-hidden="true">
          <rect x="24" y="30" width="112" height="44" rx="6" fill="var(--surface)" stroke="currentColor" strokeWidth="1.75" />
          <rect x="32" y="38" width="16" height="8" rx="2" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.25" />
          <rect x="52" y="38" width="76" height="8" rx="2" fill="var(--surface-subtle)" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.25" />
          <rect x="32" y="50" width="96" height="8" rx="2" fill="var(--surface-subtle)" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.25" />
          <rect x="46" y="61" width="68" height="6" rx="2" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.25" />
        </svg>
      );
    case "stand":
      return (
        <svg className="fe-product-art" width="160" height="100" viewBox="0 0 160 100" fill="none" aria-hidden="true">
          <rect x="26" y="36" width="108" height="10" rx="3" fill="var(--surface)" stroke="currentColor" strokeWidth="1.75" />
          <path d="M36 46v26M124 46v26M28 72h16M116 72h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="52" cy="60" r="8" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" />
          <circle cx="108" cy="60" r="8" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" />
          <rect x="68" y="56" width="24" height="12" rx="2" fill="var(--surface-subtle)" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.25" />
        </svg>
      );
    case "dock":
      return (
        <svg className="fe-product-art" width="160" height="100" viewBox="0 0 160 100" fill="none" aria-hidden="true">
          <rect x="34" y="42" width="92" height="32" rx="6" fill="var(--surface)" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="64" cy="36" r="14" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" />
          <rect x="46" y="55" width="12" height="6" rx="1.5" fill="currentColor" opacity="0.65" />
          <rect x="64" y="55" width="12" height="6" rx="1.5" fill="currentColor" opacity="0.65" />
          <circle cx="110" cy="58" r="3" fill="var(--accent)" />
        </svg>
      );
    case "tray":
      return (
        <svg className="fe-product-art" width="160" height="100" viewBox="0 0 160 100" fill="none" aria-hidden="true">
          <path d="M24 40h112v14a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8V40Z" fill="var(--surface)" stroke="currentColor" strokeWidth="1.75" />
          <path d="M40 40V28M120 40V28" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M38 50h24M74 50h18M104 50h18" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
          <path d="M52 62c0 12 28 12 28 20" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg className="fe-product-art" width="160" height="100" viewBox="0 0 160 100" fill="none" aria-hidden="true">
          <rect x="26" y="44" width="108" height="22" rx="10" fill="var(--surface)" stroke="currentColor" strokeWidth="1.75" />
          <rect x="34" y="49" width="92" height="12" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.25" />
          <path d="M42 74h76" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
  }
}`;
}

export function buildAngularStorefrontArtworkTemplate(expr: string): string {
  return `@switch (${expr}) {
  @case ("lamp") { ${renderStorefrontSvgHtml("lamp")} }
  @case ("keyboard") { ${renderStorefrontSvgHtml("keyboard")} }
  @case ("stand") { ${renderStorefrontSvgHtml("stand")} }
  @case ("dock") { ${renderStorefrontSvgHtml("dock")} }
  @case ("tray") { ${renderStorefrontSvgHtml("tray")} }
  @default { ${renderStorefrontSvgHtml("rest")} }
}`;
}

interface FontStacks {
  readonly display: string;
  readonly sans: string;
  readonly mono: string;
}

export function fontsourcePackagesFor(
  framework: Framework,
  fontPreset: FontPreset,
): readonly string[] {
  if (framework === "nextjs" || fontPreset === "system") {
    return [];
  }
  if (fontPreset === "editorial") {
    return ["@fontsource-variable/space-grotesk", "@fontsource-variable/inter"];
  }
  return ["@fontsource-variable/inter", "@fontsource-variable/jetbrains-mono"];
}

function buildFontFallbackFaces(framework: Framework, fontPreset: FontPreset): string {
  if (framework === "nextjs" || fontPreset === "system") {
    return "";
  }

  if (fontPreset === "editorial") {
    return `@font-face {
  font-family: "Space Grotesk Fallback";
  src: local("Arial");
  size-adjust: 103.5%;
  ascent-override: 98.4%;
  descent-override: 29.2%;
  line-gap-override: 0%;
}

@font-face {
  font-family: "Inter Fallback";
  src: local("Arial");
  size-adjust: 107.06%;
  ascent-override: 90.49%;
  descent-override: 22.56%;
  line-gap-override: 0%;
}

`;
  }

  return `@font-face {
  font-family: "Inter Fallback";
  src: local("Arial");
  size-adjust: 107.06%;
  ascent-override: 90.49%;
  descent-override: 22.56%;
  line-gap-override: 0%;
}

@font-face {
  font-family: "JetBrains Mono Fallback";
  src: local("Courier New");
  size-adjust: 100%;
  ascent-override: 102%;
  descent-override: 30%;
  line-gap-override: 0%;
}

`;
}

function buildFontStacks(framework: Framework, fontPreset: FontPreset): FontStacks {
  if (fontPreset === "editorial") {
    if (framework === "nextjs") {
      return {
        display: `var(--next-font-display), ${SYSTEM_SANS_STACK}`,
        sans: `var(--next-font-sans), ${SYSTEM_SANS_STACK}`,
        mono: SYSTEM_MONO_STACK,
      };
    }
    return {
      display: `"Space Grotesk Variable", "Space Grotesk Fallback", ${SYSTEM_SANS_STACK}`,
      sans: `"Inter Variable", "Inter Fallback", ${SYSTEM_SANS_STACK}`,
      mono: SYSTEM_MONO_STACK,
    };
  }

  if (fontPreset === "modern-sans") {
    if (framework === "nextjs") {
      return {
        display: `var(--next-font-sans), ${SYSTEM_SANS_STACK}`,
        sans: `var(--next-font-sans), ${SYSTEM_SANS_STACK}`,
        mono: `var(--next-font-mono), ${SYSTEM_MONO_STACK}`,
      };
    }
    return {
      display: `"Inter Variable", "Inter Fallback", ${SYSTEM_SANS_STACK}`,
      sans: `"Inter Variable", "Inter Fallback", ${SYSTEM_SANS_STACK}`,
      mono: `"JetBrains Mono Variable", "JetBrains Mono Fallback", ${SYSTEM_MONO_STACK}`,
    };
  }

  return {
    display: SYSTEM_SANS_STACK,
    sans: SYSTEM_SANS_STACK,
    mono: SYSTEM_MONO_STACK,
  };
}

interface ThemePalette {
  readonly lightAccent: string;
  readonly darkAccent: string;
  readonly lightAccentInk: string;
  readonly darkAccentInk: string;
  readonly lightAccentSoft: string;
  readonly darkAccentSoft: string;
}

const THEME_PALETTES: Record<ThemePreset, ThemePalette> = {
  ocean: {
    lightAccent: "#2563eb",
    darkAccent: "#60a5fa",
    lightAccentInk: "#ffffff",
    darkAccentInk: "#0b1220",
    lightAccentSoft: "#dbeafe",
    darkAccentSoft: "#172554",
  },
  slate: {
    lightAccent: "#0f172a",
    darkAccent: "#e2e8f0",
    lightAccentInk: "#ffffff",
    darkAccentInk: "#0f172a",
    lightAccentSoft: "#e2e8f0",
    darkAccentSoft: "#1e293b",
  },
  emerald: {
    lightAccent: "#059669",
    darkAccent: "#34d399",
    lightAccentInk: "#ffffff",
    darkAccentInk: "#062016",
    lightAccentSoft: "#d1fae5",
    darkAccentSoft: "#064e3b",
  },
};

function stylesheetPathFor(framework: Framework): string {
  switch (framework) {
    case "nextjs":
      return "src/app/globals.css";
    case "astro":
      return "src/styles/global.css";
    case "angular":
      return "src/styles.css";
  }
}

function buildThemeTokenVariables(
  themePreset: ThemePreset,
  framework: Framework,
  fontPreset: FontPreset,
): string {
  const palette = THEME_PALETTES[themePreset];
  const fonts = buildFontStacks(framework, fontPreset);

  return `:root {
  color-scheme: light dark;

  --surface-light: #f8fafc;
  --surface-dark: #090b10;
  --surface-elevated-light: #ffffff;
  --surface-elevated-dark: #11141d;
  --surface-subtle-light: #f1f5f9;
  --surface-subtle-dark: #171b26;
  --ink-light: #0f172a;
  --ink-dark: #edf2fb;
  --ink-muted-light: #475569;
  --ink-muted-dark: #94a3b8;
  --border-light: #e2e8f0;
  --border-dark: #1f2433;
  --shadow-card: 0 1px 2px rgb(15 23 42 / 0.05), 0 8px 24px -8px rgb(15 23 42 / 0.14);

  --accent-light: ${palette.lightAccent};
  --accent-dark: ${palette.darkAccent};
  --accent-ink-light: ${palette.lightAccentInk};
  --accent-ink-dark: ${palette.darkAccentInk};
  --accent-soft-light: ${palette.lightAccentSoft};
  --accent-soft-dark: ${palette.darkAccentSoft};

  --surface: var(--surface-light);
  --surface-elevated: var(--surface-elevated-light);
  --surface-subtle: var(--surface-subtle-light);
  --ink: var(--ink-light);
  --ink-muted: var(--ink-muted-light);
  --border: var(--border-light);
  --accent: var(--accent-light);
  --accent-ink: var(--accent-ink-light);
  --accent-soft: var(--accent-soft-light);

  --font-display: ${fonts.display};
  --font-sans: ${fonts.sans};
  --font-mono: ${fonts.mono};

  --radius-sm: 0.375rem;
  --radius-md: 0.625rem;
  --radius-lg: 0.875rem;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --surface: var(--surface-dark);
    --surface-elevated: var(--surface-elevated-dark);
    --surface-subtle: var(--surface-subtle-dark);
    --ink: var(--ink-dark);
    --ink-muted: var(--ink-muted-dark);
    --border: var(--border-dark);
    --accent: var(--accent-dark);
    --accent-ink: var(--accent-ink-dark);
    --accent-soft: var(--accent-soft-dark);
  }
}

@supports (color: light-dark(white, black)) {
  :root {
    --surface: light-dark(var(--surface-light), var(--surface-dark));
    --surface-elevated: light-dark(var(--surface-elevated-light), var(--surface-elevated-dark));
    --surface-subtle: light-dark(var(--surface-subtle-light), var(--surface-subtle-dark));
    --ink: light-dark(var(--ink-light), var(--ink-dark));
    --ink-muted: light-dark(var(--ink-muted-light), var(--ink-muted-dark));
    --border: light-dark(var(--border-light), var(--border-dark));
    --accent: light-dark(var(--accent-light), var(--accent-dark));
    --accent-ink: light-dark(var(--accent-ink-light), var(--accent-ink-dark));
    --accent-soft: light-dark(var(--accent-soft-light), var(--accent-soft-dark));
  }
}

:root[data-theme="light"] {
  color-scheme: light;
}

:root[data-theme="dark"] {
  color-scheme: dark;
}`;
}

function buildSharedStarterStyles(): string {
  return `@layer base {
  :where(body) {
    margin: 0;
    background-color: var(--surface);
    color: var(--ink);
    font-family: var(--font-sans);
    line-height: 1.5;
    overflow-wrap: break-word;
  }

  :where(h1, h2, h3, h4) {
    font-family: var(--font-display);
    text-wrap: balance;
  }

  :where(p) {
    text-wrap: pretty;
  }

  :where(a) {
    color: inherit;
    text-decoration: none;
  }

  :where(ul) {
    margin: 0;
    padding-inline-start: 0;
    list-style: none;
  }

  :where(a, button, input, select, textarea, [tabindex]):focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    :where(*, *::before, *::after) {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
}

@layer components {
  .fe-sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }

  .fe-skip-link {
    position: absolute;
    inset-block-start: -100%;
    inset-inline-start: 1rem;
    z-index: 50;
    padding-block: 0.5rem;
    padding-inline: 0.875rem;
    border-radius: var(--radius-sm);
    background-color: var(--accent);
    color: var(--accent-ink);
    font-size: 0.875rem;
    font-weight: 600;
  }

  .fe-skip-link:focus-visible {
    inset-block-start: 1rem;
  }

  .fe-container {
    max-inline-size: 70rem;
    margin-inline: auto;
    padding-inline: 1.5rem;
  }

  .fe-navbar,
  .fe-store-header,
  .fe-topbar {
    position: sticky;
    inset-block-start: 0;
    z-index: 20;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding-block: 0.875rem;
    padding-inline: 1.5rem;
    border-block-end: 1px solid var(--border);
    background-color: color-mix(in srgb, var(--surface-elevated) 92%, transparent);
    backdrop-filter: blur(8px);
  }

  .fe-brand {
    display: inline-flex;
    align-items: center;
    gap: 0.625rem;
    font-weight: 700;
    letter-spacing: -0.015em;
  }

  .fe-brand-mark {
    display: inline-grid;
    place-items: center;
    inline-size: 1.875rem;
    block-size: 1.875rem;
    border-radius: var(--radius-sm);
    background-color: var(--accent);
    color: var(--accent-ink);
    font-size: 0.875rem;
    font-weight: 700;
  }

  .fe-nav-links {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1.375rem;
    color: var(--ink-muted);
    font-size: 0.875rem;
    font-weight: 500;
  }

  .fe-nav-links a:hover {
    color: var(--ink);
  }

  @media (max-width: 48rem) {
    .fe-navbar .fe-nav-links,
    .fe-store-header .fe-nav-links {
      flex-basis: 100%;
      order: 3;
    }
  }

  .fe-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.625rem;
  }

  .fe-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding-block: 0.25rem;
    padding-inline: 0.625rem;
    border: 1px solid var(--border);
    border-radius: 999px;
    background-color: var(--surface-subtle);
    color: var(--ink-muted);
    font-size: 0.75rem;
    font-weight: 500;
  }

  .fe-pill-accent {
    border-color: color-mix(in srgb, var(--accent) 28%, var(--border));
    background-color: var(--accent-soft);
    color: color-mix(in srgb, var(--accent) 85%, var(--ink));
  }

  .fe-dot {
    inline-size: 0.4375rem;
    block-size: 0.4375rem;
    border-radius: 999px;
    background-color: currentColor;
  }

  .fe-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding-block: 0.5rem;
    padding-inline: 0.9375rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background-color: var(--surface-elevated);
    color: var(--ink);
    font-size: 0.875rem;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 150ms ease, border-color 150ms ease;
  }

  .fe-btn:hover {
    background-color: var(--surface-subtle);
  }

  .fe-btn-primary {
    border-color: transparent;
    background-color: var(--accent);
    color: var(--accent-ink);
  }

  .fe-btn-primary:hover {
    background-color: color-mix(in srgb, var(--accent) 88%, var(--ink));
  }

  .fe-theme-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.375rem;
    min-inline-size: 4.75rem;
    padding-block: 0.4375rem;
    padding-inline: 0.75rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background-color: var(--surface-subtle);
    color: var(--ink);
    font-size: 0.8125rem;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 150ms ease, border-color 150ms ease;
  }

  .fe-hero-section {
    position: relative;
    overflow: hidden;
    background-image:
      radial-gradient(
        60% 45% at 50% 0%,
        color-mix(in srgb, var(--accent) 16%, transparent),
        transparent 70%
      ),
      linear-gradient(to right, color-mix(in srgb, var(--border) 42%, transparent) 1px, transparent 1px),
      linear-gradient(to bottom, color-mix(in srgb, var(--border) 42%, transparent) 1px, transparent 1px);
    background-size: 100% 100%, 3rem 3rem, 3rem 3rem;
    border-block-end: 1px solid var(--border);
  }

  .fe-hero {
    display: grid;
    gap: 1.5rem;
    padding-block: 4.5rem 3.5rem;
    text-align: center;
    justify-items: center;
  }

  .fe-hero h1 {
    margin: 0;
    max-inline-size: 16ch;
    font-size: clamp(2rem, 1rem + 3vw, 3.25rem);
    line-height: 1.08;
    letter-spacing: -0.03em;
  }

  .fe-accent-text {
    color: var(--accent);
  }

  .fe-hero p {
    margin: 0;
    max-inline-size: 56ch;
    color: var(--ink-muted);
    font-size: 1.0625rem;
  }

  .fe-window {
    inline-size: 100%;
    max-inline-size: 58rem;
    margin-block-start: 1rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    background-color: var(--surface-elevated);
    box-shadow: var(--shadow-card);
    overflow: hidden;
    text-align: start;
  }

  .fe-window-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding-block: 0.625rem;
    padding-inline: 1rem;
    border-block-end: 1px solid var(--border);
    background-color: var(--surface-subtle);
  }

  .fe-window-dots {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
  }

  .fe-window-dots span {
    inline-size: 0.625rem;
    block-size: 0.625rem;
    border-radius: 999px;
    background-color: var(--border);
  }

  .fe-window-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
    gap: 1rem;
    padding: 1.125rem;
  }

  @media (max-width: 48rem) {
    .fe-window-grid {
      grid-template-columns: 1fr;
    }
  }

  .fe-terminal {
    display: grid;
    gap: 0.5rem;
    padding: 1rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background-color: var(--surface);
    font-family: var(--font-mono);
    font-size: 0.8125rem;
    line-height: 1.6;
  }

  .fe-terminal-line {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    color: var(--ink-muted);
  }

  .fe-terminal-line strong {
    color: var(--ink);
  }

  .fe-window-metrics {
    display: grid;
    gap: 0.75rem;
    align-content: start;
  }

  .fe-metric-pair {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }

  .fe-metric-box {
    display: grid;
    gap: 0.25rem;
    padding: 0.875rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background-color: var(--surface);
  }

  .fe-metric-value {
    font-size: 1.375rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
  }

  .fe-logo-strip {
    padding-block: 1.75rem;
    border-block-end: 1px solid var(--border);
    background-color: var(--surface-elevated);
    text-align: center;
  }

  .fe-eyebrow {
    margin: 0 0 1rem;
    color: var(--ink-muted);
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  .fe-logo-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 2.25rem;
    color: var(--ink-muted);
    font-weight: 600;
    font-size: 0.9375rem;
  }

  .fe-logo-item {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }

  .fe-section {
    padding-block: 3.5rem 1.5rem;
  }

  .fe-section-header {
    display: grid;
    gap: 0.5rem;
    margin-block-end: 1.5rem;
  }

  .fe-section-header h2 {
    margin: 0;
    font-size: clamp(1.5rem, 1rem + 1.5vw, 2rem);
    letter-spacing: -0.02em;
  }

  .fe-section-header p {
    margin: 0;
    max-inline-size: 56ch;
    color: var(--ink-muted);
  }

  .fe-store-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(18.5rem, 1fr));
    gap: 1.375rem;
    padding-block: 1rem 2rem;
  }

  .fe-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(16.5rem, 1fr));
    gap: 1.125rem;
    padding-block: 0.75rem 1.5rem;
  }

  .fe-card,
  .item-card {
    display: grid;
    gap: 0.75rem;
    padding: 1.25rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background-color: var(--surface-elevated);
    box-shadow: var(--shadow-card);
    align-content: start;
  }

  .fe-product-card {
    container-type: inline-size;
    display: grid;
    grid-template-rows: auto 1fr;
    height: 100%;
    overflow: hidden;
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    background-color: var(--surface-elevated);
    box-shadow: var(--shadow-card);
    transition: border-color 180ms ease, transform 180ms ease, box-shadow 180ms ease;
  }

  .fe-product-card:hover {
    border-color: color-mix(in srgb, var(--accent) 42%, var(--border));
    transform: translateY(-2px);
  }

  @media (prefers-reduced-motion: reduce) {
    .fe-product-card,
    .fe-product-art {
      transition: none;
    }

    .fe-product-card:hover,
    .fe-product-card:hover .fe-product-art {
      transform: none;
    }
  }

  .fe-icon-box {
    display: inline-grid;
    place-items: center;
    inline-size: 2.25rem;
    block-size: 2.25rem;
    border: 1px solid color-mix(in srgb, var(--accent) 26%, var(--border));
    border-radius: var(--radius-sm);
    background-color: var(--accent-soft);
    color: color-mix(in srgb, var(--accent) 85%, var(--ink));
  }

  .fe-card-link {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    font-size: 0.875rem;
    font-weight: 500;
    color: color-mix(in srgb, var(--accent) 85%, var(--ink));
  }

  .fe-card-media {
    block-size: 6.5rem;
    border-radius: var(--radius-sm);
    background: linear-gradient(135deg, var(--accent-soft), var(--surface-subtle));
    border: 1px solid var(--border);
  }

  .fe-product-media {
    position: relative;
    display: grid;
    place-items: center;
    aspect-ratio: 16 / 10;
    border-block-end: 1px solid var(--border);
    background-color: var(--surface-subtle);
    background-image:
      radial-gradient(
        75% 75% at 50% 42%,
        color-mix(in srgb, var(--accent) 16%, transparent),
        transparent 72%
      ),
      linear-gradient(160deg, var(--surface-subtle), var(--surface));
    color: var(--ink);
    overflow: hidden;
  }

  .fe-product-art {
    inline-size: 56%;
    block-size: auto;
    transition: transform 220ms ease;
  }

  .fe-product-card:hover .fe-product-art {
    transform: scale(1.04);
  }

  .fe-card-badge {
    position: absolute;
    inset-block-start: 0.75rem;
    inset-inline-start: 0.75rem;
    padding-block: 0.2rem;
    padding-inline: 0.55rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background-color: color-mix(in srgb, var(--surface) 84%, transparent);
    backdrop-filter: blur(8px);
    color: var(--ink);
    font-size: 0.6875rem;
    font-weight: 600;
    letter-spacing: 0.01em;
  }

  .fe-product-body {
    display: grid;
    grid-template-rows: auto 1fr auto;
    gap: 0.5rem;
    padding: 1.125rem 1.25rem 1.25rem;
  }

  .fe-product-title {
    margin: 0;
    font-size: 1.0625rem;
    line-height: 1.3;
    letter-spacing: -0.01em;
  }

  .fe-product-summary {
    margin: 0;
    line-height: 1.5;
  }

  .fe-product-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    margin-block-start: 0.625rem;
    padding-block-start: 0.875rem;
    border-block-start: 1px solid color-mix(in srgb, var(--border) 72%, transparent);
  }

  .fe-price {
    font-size: 1.125rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.015em;
  }

  .fe-btn-cart {
    padding-block: 0.4375rem;
    padding-inline: 0.8125rem;
    border: 1px solid color-mix(in srgb, var(--border) 85%, var(--accent));
    border-radius: var(--radius-sm);
    background-color: var(--surface-subtle);
    color: var(--ink);
    font-size: 0.8125rem;
    font-weight: 600;
  }

  .fe-btn-cart:hover {
    border-color: var(--accent);
    background-color: var(--accent);
    color: var(--accent-ink);
  }

  .fe-icon-btn {
    display: inline-grid;
    place-items: center;
    inline-size: 2.125rem;
    block-size: 2.125rem;
    padding: 0;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background-color: var(--surface-subtle);
    color: var(--ink);
    cursor: pointer;
    transition: background-color 150ms ease, border-color 150ms ease;
  }

  .fe-icon-btn:hover {
    background-color: var(--surface);
    border-color: color-mix(in srgb, var(--accent) 45%, var(--border));
  }

  .fe-cart-btn {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding-block: 0.4375rem;
    padding-inline: 0.75rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background-color: var(--surface-subtle);
    color: var(--ink);
    font-size: 0.8125rem;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 150ms ease, border-color 150ms ease;
  }

  .fe-cart-btn:hover {
    border-color: var(--accent);
  }

  .fe-cart-count {
    display: inline-grid;
    place-items: center;
    min-inline-size: 1.375rem;
    block-size: 1.375rem;
    padding-inline: 0.3rem;
    border-radius: 999px;
    background-color: var(--accent);
    color: var(--accent-ink);
    font-size: 0.75rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .fe-cta-banner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1.5rem;
    margin-block: 2rem 1rem;
    padding: 2.25rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    background: linear-gradient(
      135deg,
      var(--surface-elevated),
      color-mix(in srgb, var(--accent) 10%, var(--surface-subtle))
    );
    box-shadow: var(--shadow-card);
  }

  .fe-cta-banner h2 {
    margin: 0 0 0.375rem;
    font-size: clamp(1.375rem, 1rem + 1.2vw, 1.75rem);
  }

  .fe-cta-banner p {
    margin: 0;
    color: var(--ink-muted);
  }

  .fe-search-wrap {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding-inline: 0.75rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background-color: var(--surface);
    color: var(--ink-muted);
    flex: 1 1 14rem;
    max-inline-size: 26rem;
    min-block-size: 2.25rem;
  }

  .fe-search-wrap input {
    border: 0;
    background: transparent;
    padding-block: 0.375rem;
    color: var(--ink);
    font-size: 0.875rem;
    inline-size: 100%;
    min-inline-size: 0;
  }

  .fe-search-wrap input:focus {
    outline: none;
  }

  .fe-search-wrap:focus-within {
    border-color: var(--accent);
    box-shadow: 0 0 0 2px var(--accent-soft);
  }

  .fe-kbd {
    padding-block: 0.125rem;
    padding-inline: 0.375rem;
    border: 1px solid var(--border);
    border-radius: 0.25rem;
    background-color: var(--surface-subtle);
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    flex-shrink: 0;
  }

  .fe-card-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .fe-muted {
    color: var(--ink-muted);
    font-size: 0.875rem;
  }

  .fe-mono {
    font-family: var(--font-mono);
    font-size: 0.8125rem;
  }

  .fe-input,
  .fe-select {
    min-block-size: 2.25rem;
    padding-block: 0.4375rem;
    padding-inline: 0.75rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background-color: var(--surface);
    color: var(--ink);
    font-size: 0.875rem;
    line-height: 1.4;
    color-scheme: inherit;
  }

  .fe-select {
    padding-inline-end: 1.75rem;
    cursor: pointer;
  }

  @supports (appearance: base-select) {
    .fe-select,
    .fe-select::picker(select) {
      appearance: base-select;
    }

    .fe-select {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      min-inline-size: 10.5rem;
      padding-inline: 0.75rem;
      background-color: var(--surface-elevated);
    }

    .fe-select::picker(select) {
      padding: 0.3125rem;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      background-color: var(--surface-elevated);
      color: var(--ink);
      box-shadow: var(--shadow-card);
    }

    .fe-select::picker-icon {
      color: var(--ink-muted);
    }

    .fe-select option {
      padding-block: 0.375rem;
      padding-inline: 0.625rem;
      border-radius: calc(var(--radius-sm) - 2px);
      color: var(--ink);
      cursor: pointer;
    }

    .fe-select option:hover,
    .fe-select option:checked {
      background-color: var(--accent-soft);
      color: color-mix(in srgb, var(--accent) 85%, var(--ink));
    }
  }

  .fe-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    padding-block: 0.375rem;
    padding-inline: 0.875rem;
    border: 1px solid var(--border);
    border-radius: 999px;
    background-color: var(--surface-elevated);
    color: var(--ink-muted);
    font-size: 0.8125rem;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
  }

  .fe-chip:hover {
    color: var(--ink);
    border-color: color-mix(in srgb, var(--accent) 45%, var(--border));
  }

  .fe-chip.is-active {
    border-color: color-mix(in srgb, var(--accent) 48%, var(--border));
    background-color: var(--accent-soft);
    color: color-mix(in srgb, var(--accent) 88%, var(--ink));
  }

  .fe-sort-label {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--ink-muted);
    font-size: 0.8125rem;
  }

  .fe-banner {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1.5rem;
    margin-block: 1.75rem 1.375rem;
    padding: clamp(1.75rem, 3vw, 2.5rem);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    background-color: var(--surface-elevated);
    background-image:
      radial-gradient(
        55% 80% at 88% 20%,
        color-mix(in srgb, var(--accent) 18%, transparent),
        transparent 70%
      ),
      linear-gradient(to right, color-mix(in srgb, var(--border) 28%, transparent) 1px, transparent 1px),
      linear-gradient(to bottom, color-mix(in srgb, var(--border) 28%, transparent) 1px, transparent 1px);
    background-size: 100% 100%, 2.5rem 2.5rem, 2.5rem 2.5rem;
    box-shadow: var(--shadow-card);
  }

  .fe-banner h1 {
    margin: 0.75rem 0 0.5rem;
    max-inline-size: 26ch;
    font-size: clamp(1.625rem, 1rem + 1.8vw, 2.25rem);
    line-height: 1.15;
    letter-spacing: -0.025em;
  }

  .fe-banner p {
    margin: 0;
    max-inline-size: 54ch;
  }

  .fe-filter-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding-block: 0.5rem 0.25rem;
  }

  .fe-empty-state {
    padding: 2.5rem 1.5rem;
    border: 1px dashed var(--border);
    border-radius: var(--radius-lg);
    text-align: center;
    color: var(--ink-muted);
  }

  .fe-shell {
    display: grid;
    grid-template-columns: 15.5rem minmax(0, 1fr);
    min-block-size: 100dvh;
  }

  @media (max-width: 52rem) {
    .fe-shell {
      grid-template-columns: 1fr;
    }
  }

  .fe-sidebar {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.5rem;
    padding: 1.25rem;
    border-inline-end: 1px solid var(--border);
    background-color: var(--surface-elevated);
  }

  .fe-sidebar-nav {
    display: grid;
    gap: 0.375rem;
  }

  .fe-sidebar-link {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    padding-block: 0.5rem;
    padding-inline: 0.75rem;
    border-radius: var(--radius-sm);
    color: var(--ink-muted);
    font-size: 0.875rem;
    font-weight: 500;
  }

  .fe-sidebar-link[aria-current="page"] {
    background-color: var(--accent-soft);
    color: color-mix(in srgb, var(--accent) 85%, var(--ink));
    font-weight: 600;
  }

  .fe-user-profile {
    display: inline-flex;
    align-items: center;
    gap: 0.625rem;
    padding-block: 0.25rem;
    padding-inline: 0.625rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background-color: var(--surface);
  }

  .fe-avatar {
    display: inline-grid;
    place-items: center;
    inline-size: 1.875rem;
    block-size: 1.875rem;
    border-radius: 999px;
    background-color: var(--accent);
    color: var(--accent-ink);
    font-size: 0.75rem;
    font-weight: 700;
  }

  .fe-kpi-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    gap: 1rem;
    padding-block: 1.5rem 1.25rem;
  }

  .fe-kpi-card {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    padding: 1.25rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background-color: var(--surface-elevated);
    box-shadow: var(--shadow-card);
  }

  .fe-kpi-value {
    display: block;
    margin-block-start: 0.375rem;
    font-size: 1.75rem;
    font-weight: 700;
    letter-spacing: -0.025em;
    font-variant-numeric: tabular-nums;
  }

  .fe-table-panel {
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background-color: var(--surface-elevated);
    box-shadow: var(--shadow-card);
    overflow: hidden;
  }

  .fe-table-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 1.25rem;
    border-block-end: 1px solid var(--border);
  }

  .fe-table-header h1 {
    margin: 0 0 0.25rem;
    font-size: 1.125rem;
  }

  .fe-table-wrap {
    overflow-x: auto;
  }

  .fe-table {
    inline-size: 100%;
    border-collapse: collapse;
    font-size: 0.875rem;
    text-align: start;
  }

  .fe-table th,
  .fe-table td {
    padding-block: 0.875rem;
    padding-inline: 1.25rem;
    border-block-end: 1px solid var(--border);
  }

  .fe-table tbody tr:last-child td {
    border-block-end: 0;
  }

  .fe-table tbody tr:hover {
    background-color: var(--surface-subtle);
  }

  .fe-table th {
    color: var(--ink-muted);
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    text-wrap: balance;
  }

  .fe-footer {
    margin-block-start: 3.5rem;
    padding-block: 3rem 1.75rem;
    border-block-start: 1px solid var(--border);
    background-color: var(--surface-elevated);
  }

  .fe-footer-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
    gap: 1.5rem;
  }

  .fe-footer-grid-5 {
    display: grid;
    grid-template-columns: minmax(14rem, 1.5fr) repeat(4, minmax(8rem, 1fr));
    gap: 2rem;
  }

  @media (max-width: 56rem) {
    .fe-footer-grid-5 {
      grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
    }
  }

  .fe-footer-list {
    display: grid;
    gap: 0.5rem;
    margin-block-start: 0.75rem;
    color: var(--ink-muted);
    font-size: 0.875rem;
  }

  .fe-newsletter-form {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-block-start: 1rem;
  }

  .fe-footer-bottom {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-block-start: 2.5rem;
    padding-block-start: 1.25rem;
    border-block-start: 1px solid var(--border);
    color: var(--ink-muted);
    font-size: 0.8125rem;
  }

  .fe-badge-row {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 0.375rem;
  }

  .fe-footer-badge {
    padding-block: 0.1875rem;
    padding-inline: 0.5rem;
    border: 1px solid var(--border);
    border-radius: 0.25rem;
    background-color: var(--surface);
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .fe-auth-shell {
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 2rem 1rem;
    background-image: radial-gradient(
      ellipse 70% 50% at 50% 0%,
      color-mix(in oklch, var(--accent) 12%, transparent),
      transparent 70%
    );
  }

  .fe-auth-card {
    width: min(100%, 26rem);
    display: grid;
    gap: 1.25rem;
    padding: 2rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    background-color: var(--surface-elevated);
    box-shadow: var(--shadow-card);
  }

  .fe-auth-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .fe-auth-header {
    display: grid;
    gap: 0.375rem;
  }

  .fe-auth-header h1 {
    font-size: 1.5rem;
  }

  .fe-auth-header p {
    margin: 0;
    color: var(--ink-muted);
    font-size: 0.9375rem;
  }

  .fe-auth-form {
    display: grid;
    gap: 1rem;
  }

  .fe-field {
    display: grid;
    gap: 0.375rem;
  }

  .fe-field label {
    font-size: 0.875rem;
    font-weight: 500;
  }

  .fe-field .fe-input {
    width: 100%;
    padding-block: 0.5625rem;
    padding-inline: 0.75rem;
  }

  .fe-checkbox-row {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
    color: var(--ink-muted);
  }

  .fe-field-error {
    margin: 0;
    padding: 0.625rem 0.75rem;
    border: 1px solid color-mix(in oklch, #ef4444 45%, var(--border));
    border-radius: var(--radius-sm);
    background-color: color-mix(in oklch, #ef4444 10%, var(--surface));
    color: var(--ink);
    font-size: 0.875rem;
  }

  .fe-btn-full {
    width: 100%;
    justify-content: center;
  }

  .fe-auth-footer {
    padding-block-start: 0.75rem;
    border-block-start: 1px solid var(--border);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    font-size: 0.8125rem;
    color: var(--ink-muted);
  }
}`;
}

function buildTailwindCss(
  themePreset: ThemePreset,
  framework: Framework,
  fontPreset: FontPreset,
): string {
  const fonts = buildFontStacks(framework, fontPreset);

  return `@import "tailwindcss";

@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));

@theme inline {
  --color-surface: var(--surface);
  --color-surface-elevated: var(--surface-elevated);
  --color-ink: var(--ink);
  --color-ink-muted: var(--ink-muted);
  --color-border: var(--border);
  --color-accent: var(--accent);
  --color-accent-ink: var(--accent-ink);
  --color-accent-soft: var(--accent-soft);
  --font-display: ${fonts.display};
  --font-sans: ${fonts.sans};
  --font-mono: ${fonts.mono};
}

${buildFontFallbackFaces(framework, fontPreset)}${buildThemeTokenVariables(themePreset, framework, fontPreset)}

${buildSharedStarterStyles()}
`;
}

function buildVanillaCss(
  themePreset: ThemePreset,
  framework: Framework,
  fontPreset: FontPreset,
): string {
  return `@layer reset, theme, base, components, utilities;

${buildFontFallbackFaces(framework, fontPreset)}@layer theme {
${buildThemeTokenVariables(themePreset, framework, fontPreset)}
}

${buildSharedStarterStyles()}
`;
}

function buildTailwindConfigFiles(framework: Framework): VirtualFile[] {
  if (framework === "nextjs") {
    return [
      {
        path: "postcss.config.mjs",
        content: `const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
`,
      },
    ];
  }

  if (framework === "angular") {
    return [
      {
        path: ".postcssrc.json",
        content: `${JSON.stringify({ plugins: { "@tailwindcss/postcss": {} } }, null, 2)}\n`,
      },
    ];
  }

  return [];
}

function buildTailwindPackage(framework: Framework): PackageContribution {
  if (framework === "astro") {
    return {
      devDependencies: {
        "@tailwindcss/vite": "^4.3.5",
        tailwindcss: "^4.3.5",
      },
    };
  }

  return {
    devDependencies: {
      "@tailwindcss/postcss": "^4.3.5",
      postcss: "^8.5.35",
      tailwindcss: "^4.3.5",
    },
  };
}

function buildFontDependencies(
  framework: Framework,
  fontPreset: FontPreset,
): Record<string, string> {
  const packages = fontsourcePackagesFor(framework, fontPreset);
  return Object.fromEntries(packages.map((pkg) => [pkg, "^5.3.0"]));
}

export function generateStylingFiles(blueprint: ArchitectureBlueprint): GeneratorContribution {
  const stylesheetPath = stylesheetPathFor(blueprint.framework);
  const styling: StylingApproach = blueprint.styling;
  const fontDependencies = buildFontDependencies(blueprint.framework, blueprint.fontPreset);

  if (styling === "tailwind") {
    const tailwindPkg = buildTailwindPackage(blueprint.framework);
    const pkg: PackageContribution =
      Object.keys(fontDependencies).length > 0
        ? { ...tailwindPkg, dependencies: fontDependencies }
        : tailwindPkg;

    return {
      pkg,
      files: [
        ...buildTailwindConfigFiles(blueprint.framework),
        {
          path: stylesheetPath,
          content: buildTailwindCss(
            blueprint.themePreset,
            blueprint.framework,
            blueprint.fontPreset,
          ),
        },
      ],
    };
  }

  const baseContribution: GeneratorContribution = {
    files: [
      {
        path: stylesheetPath,
        content: buildVanillaCss(blueprint.themePreset, blueprint.framework, blueprint.fontPreset),
      },
    ],
  };

  if (Object.keys(fontDependencies).length > 0) {
    return {
      ...baseContribution,
      pkg: { dependencies: fontDependencies },
    };
  }

  return baseContribution;
}
