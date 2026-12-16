import type { ArchitectureBlueprint } from "../../engine/index.js";
import type { GeneratorContribution } from "../types.js";

const THEME_BOOTSTRAP_SCRIPT =
  '(()=>{try{const t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t;}catch{}})();';

function buildNextjsFontSetup(fontPreset: ArchitectureBlueprint["fontPreset"]): {
  readonly imports: string;
  readonly declarations: string;
  readonly htmlClassAttr: string;
} {
  if (fontPreset === "editorial") {
    return {
      imports: 'import { Inter, Space_Grotesk } from "next/font/google";\n',
      declarations: `const fontDisplay = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--next-font-display",
});

const fontSans = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--next-font-sans",
});

`,
      htmlClassAttr: " className={`${fontDisplay.variable} ${fontSans.variable}`}",
    };
  }

  if (fontPreset === "modern-sans") {
    return {
      imports: 'import { Inter, JetBrains_Mono } from "next/font/google";\n',
      declarations: `const fontSans = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--next-font-sans",
});

const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--next-font-mono",
});

`,
      htmlClassAttr: " className={`${fontSans.variable} ${fontMono.variable}`}",
    };
  }

  return {
    imports: "",
    declarations: "",
    htmlClassAttr: "",
  };
}

function buildNextjsLayout(blueprint: ArchitectureBlueprint): string {
  const fonts = buildNextjsFontSetup(blueprint.fontPreset);

  return `import type { Metadata } from "next";
${fonts.imports}import type { ReactNode } from "react";
import "./globals.css";

${fonts.declarations}export const metadata: Metadata = {
  title: "${blueprint.projectName}",
  description: "Generated with create-fe-arch (${blueprint.architecture} / ${blueprint.agenticMode})",
  icons: { icon: "/favicon.svg" },
};

const THEME_BOOTSTRAP_SCRIPT = ${JSON.stringify(THEME_BOOTSTRAP_SCRIPT)};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en"${fonts.htmlClassAttr} suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: anti-FOUC theme bootstrap */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }} />
      </head>
      <body>
        <a href="#main-content" className="fe-skip-link">Skip to main content</a>
        {children}
      </body>
    </html>
  );
}
`;
}

function buildNextjsMarkup(
  blueprint: ArchitectureBlueprint,
  options: {
    readonly titleExpr: string;
    readonly itemsExpr: string;
    readonly isHexagonal: boolean;
    readonly sourceLabel: string;
  },
): string {
  const { titleExpr, itemsExpr, isHexagonal, sourceLabel } = options;
  const initialExpr = isHexagonal
    ? "{shell.appTitle.slice(0, 1).toUpperCase()}"
    : blueprint.projectName.slice(0, 1).toUpperCase();

  const modularCardList = `{${itemsExpr}.map((item) => (
              <li key={item.id} className="item-card">
                <div className="fe-card-meta">
                  <span className="fe-icon-box" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 2 2 7l10 5 10-5-10-5Z" />
                      <path d="m2 17 10 5 10-5" />
                      <path d="m2 12 10 5 10-5" />
                    </svg>
                  </span>
                  <span className="fe-pill fe-pill-accent">
                    <span className="fe-dot" aria-hidden="true" />
                    Active
                  </span>
                </div>
                <strong>{item.name}</strong>
                <span className="fe-muted">Starter item wired from ${sourceLabel}.</span>
                <a href="#docs" className="fe-card-link">Inspect {item.name} →</a>
              </li>
            ))}`;

  const hexCardList = `{${itemsExpr}.map((card) => (
              <ItemCard key={card.id} id={card.id} label={card.label} />
            ))}`;

  const cardList = isHexagonal ? hexCardList : modularCardList;

  if (blueprint.productNature === "marketing") {
    return `  return (
    <div>
      <header className="fe-navbar">
        <div className="fe-brand">
          <span className="fe-brand-mark" aria-hidden="true">${initialExpr}</span>
          <span>${titleExpr}</span>
        </div>
        <nav className="fe-nav-links" aria-label="Primary navigation">
          <a href="#features">Features</a>
          <a href="#catalog">Catalog</a>
          <a href="#docs">Architecture</a>
        </nav>
        <div className="fe-actions">
          <ThemeToggle />
          <a href="#docs" className="fe-btn">Read Docs</a>
          <a href="#catalog" className="fe-btn fe-btn-primary">Get Started</a>
        </div>
      </header>

      <main id="main-content">
        <section className="fe-hero-section">
          <div className="fe-container fe-hero">
            <span className="fe-pill fe-pill-accent">
              <span className="fe-dot" aria-hidden="true" />
              ${blueprint.architecture} · ${blueprint.styling} · ${blueprint.fontPreset}
            </span>
            <h1>Build faster with <span className="fe-accent-text">${titleExpr}</span></h1>
            <p>Starter landing template wired to your local domain slice, ready for your own product copy and routes.</p>
            <div className="fe-actions">
              <a href="#catalog" className="fe-btn fe-btn-primary">Explore Starter →</a>
              <a href="#docs" className="fe-btn">Read Architecture</a>
            </div>

            <div className="fe-window">
              <div className="fe-window-bar">
                <div className="fe-window-dots" aria-hidden="true">
                  <span /><span /><span />
                </div>
                <span className="fe-mono">${sourceLabel}</span>
                <span className="fe-pill fe-pill-accent">
                  <span className="fe-dot" aria-hidden="true" />
                  Ready
                </span>
              </div>
              <div className="fe-window-grid">
                <div className="fe-terminal">
                  <div className="fe-terminal-line">
                    <strong>$ npx create-fe-arch ${blueprint.projectName}</strong>
                    <span>${blueprint.themePreset}</span>
                  </div>
                  <div className="fe-terminal-line">
                    <span>✓ Framework</span>
                    <strong>${blueprint.framework}</strong>
                  </div>
                  <div className="fe-terminal-line">
                    <span>✓ Architecture</span>
                    <strong>${blueprint.architecture}</strong>
                  </div>
                  <div className="fe-terminal-line">
                    <span>✓ Styling &amp; Fonts</span>
                    <strong>${blueprint.styling} · ${blueprint.fontPreset}</strong>
                  </div>
                </div>
                <div className="fe-window-metrics">
                  <div className="fe-metric-pair">
                    <div className="fe-metric-box">
                      <span className="fe-muted">Starter Items</span>
                      <strong className="fe-metric-value">{${itemsExpr}.length}</strong>
                    </div>
                    <div className="fe-metric-box">
                      <span className="fe-muted">Boundaries</span>
                      <strong className="fe-metric-value">ESLint 10</strong>
                    </div>
                  </div>
                  <div className="fe-metric-box">
                    <div className="fe-card-meta">
                      <span className="fe-muted">Local Entrypoint</span>
                      <span className="fe-pill fe-pill-accent">
                        <span className="fe-dot" aria-hidden="true" />
                        Wired
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="fe-logo-strip" aria-label="Built-in capabilities">
          <div className="fe-container">
            <p className="fe-eyebrow">Built with modern web standards</p>
            <div className="fe-logo-row">
              <span className="fe-logo-item">TypeScript Strict</span>
              <span className="fe-logo-item">ESLint 10 Boundaries</span>
              <span className="fe-logo-item">Self-Hosted Fonts</span>
              <span className="fe-logo-item">Light &amp; Dark Tokens</span>
            </div>
          </div>
        </section>

        <section id="features" className="fe-container fe-section">
          <div className="fe-section-header">
            <h2>Engineered for clarity and speed</h2>
            <p>Every starter item below comes straight from your local domain slice with zero hardcoded stubs.</p>
          </div>
          <div id="catalog">
            <ul className="fe-grid">
              ${cardList}
            </ul>
          </div>
        </section>

        <section id="docs" className="fe-container">
          <div className="fe-cta-banner">
            <div>
              <h2>Ready to customize ${titleExpr}?</h2>
              <p>Edit your domain slice and design tokens directly—types, boundaries, and tests stay green.</p>
            </div>
            <a href="#catalog" className="fe-btn fe-btn-primary">Open Catalog Overview →</a>
          </div>
        </section>
      </main>

      <footer className="fe-footer">
        <div className="fe-container">
          <div className="fe-footer-grid-5">
            <div>
              <div className="fe-brand">
                <span className="fe-brand-mark" aria-hidden="true">${initialExpr}</span>
                <strong>${titleExpr}</strong>
              </div>
              <p className="fe-muted">Built with Next.js App Router and ${blueprint.architecture} boundaries.</p>
              <div className="fe-newsletter-form" role="group" aria-label="Updates signup">
                <label htmlFor="fe-newsletter" className="fe-sr-only">Email address</label>
                <input id="fe-newsletter" type="email" className="fe-input" placeholder="you@example.com" />
                <button type="button" className="fe-btn fe-btn-primary">Subscribe</button>
              </div>
            </div>
            <div>
              <strong>Starter</strong>
              <div className="fe-footer-list">
                <a href="#features">Features</a>
                <a href="#catalog">Catalog</a>
                <a href="#docs">Architecture</a>
              </div>
            </div>
            <div>
              <strong>Resources</strong>
              <div className="fe-footer-list">
                <a href="#docs">ARCHITECTURE.md</a>
                <a href="#docs">Guardrails</a>
                <a href="#docs">Vitest Suite</a>
              </div>
            </div>
            <div>
              <strong>Project</strong>
              <div className="fe-footer-list">
                <span>Theme: ${blueprint.themePreset}</span>
                <span>Fonts: ${blueprint.fontPreset}</span>
                <span>CSS: ${blueprint.styling}</span>
              </div>
            </div>
            <div>
              <strong>Standards</strong>
              <div className="fe-footer-list">
                <span>ESLint 10</span>
                <span>Prettier</span>
                <span>WCAG Base</span>
              </div>
            </div>
          </div>
          <div className="fe-footer-bottom">
            <span>${titleExpr} · Starter Template</span>
            <span>${sourceLabel}</span>
          </div>
        </div>
      </footer>
    </div>
  );`;
  }

  if (blueprint.productNature === "enterprise") {
    const rowVar = isHexagonal ? "card" : "item";
    const rowId = isHexagonal ? "card.id" : "item.id";
    const rowLabel = isHexagonal ? "card.label" : "item.name";

    return `  return (
    <div className="fe-shell">
      <aside className="fe-sidebar">
        <div>
          <div className="fe-brand">
            <span className="fe-brand-mark" aria-hidden="true">${initialExpr}</span>
            <span>${titleExpr}</span>
            <span className="fe-pill">Admin</span>
          </div>
          <nav className="fe-sidebar-nav" aria-label="Sidebar navigation" style={{ marginTop: "1.5rem" }}>
            <a href="#overview" className="fe-sidebar-link" aria-current="page">Overview</a>
            <a href="#items" className="fe-sidebar-link">Items</a>
            <a href="#audit" className="fe-sidebar-link">Audit Log</a>
            <a href="#settings" className="fe-sidebar-link">Settings</a>
          </nav>
        </div>
        <div className="fe-actions">
          <ThemeToggle />
          <span className="fe-pill fe-pill-accent">
            <span className="fe-dot" aria-hidden="true" />
            ${blueprint.themePreset}
          </span>
        </div>
      </aside>

      <div>
        <header className="fe-topbar">
          <span className="fe-mono">Home / Items Overview</span>
          <div className="fe-actions">
            <div className="fe-search-wrap">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
              <input type="search" placeholder="Search records..." aria-label="Search records" />
            </div>
            <button type="button" className="fe-btn" aria-label="Notifications">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
            </button>
            <div className="fe-user-profile">
              <span className="fe-avatar" aria-hidden="true">DU</span>
              <div>
                <div><strong>Demo User</strong></div>
                <div className="fe-muted">Workspace Admin</div>
              </div>
            </div>
          </div>
        </header>

        <main id="main-content" className="fe-container">
          <section id="overview" className="fe-kpi-grid">
            <div className="fe-kpi-card">
              <div>
                <span className="fe-muted">Active Items</span>
                <strong className="fe-kpi-value">{${itemsExpr}.length}</strong>
              </div>
              <span className="fe-icon-box" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="4" rx="1" /><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8" /></svg>
              </span>
            </div>
            <div className="fe-kpi-card">
              <div>
                <span className="fe-muted">Architecture</span>
                <strong className="fe-kpi-value">${blueprint.architecture}</strong>
              </div>
              <span className="fe-icon-box" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2 2 7l10 5 10-5-10-5Z" /><path d="m2 17 10 5 10-5" /></svg>
              </span>
            </div>
            <div className="fe-kpi-card">
              <div>
                <span className="fe-muted">Styling</span>
                <strong className="fe-kpi-value">${blueprint.styling}</strong>
              </div>
              <span className="fe-icon-box" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v18" /><path d="M3 12h18" /></svg>
              </span>
            </div>
          </section>

          <section id="items" className="fe-table-panel">
            <div className="fe-table-header">
              <div>
                <h1>Items Overview</h1>
                <span className="fe-muted">Starter inventory records from ${sourceLabel}.</span>
              </div>
              <div className="fe-actions">
                <input type="search" className="fe-input" placeholder="Filter items..." aria-label="Filter items" />
                <button type="button" className="fe-btn fe-btn-primary">+ New Item</button>
              </div>
            </div>
            <div className="fe-table-wrap">
              <table className="fe-table">
                <thead>
                  <tr>
                    <th scope="col">ID</th>
                    <th scope="col">Item Label</th>
                    <th scope="col">Source</th>
                    <th scope="col">Status</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {${itemsExpr}.map((${rowVar}) => (
                    <tr key={${rowId}}>
                      <td className="fe-mono">{${rowId}}</td>
                      <td><strong>{${rowLabel}}</strong></td>
                      <td className="fe-mono">${sourceLabel}</td>
                      <td>
                        <span className="fe-pill fe-pill-accent">
                          <span className="fe-dot" aria-hidden="true" />
                          Active
                        </span>
                      </td>
                      <td>
                        <button type="button" className="fe-btn" aria-label="Item actions">•••</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          ${isHexagonal ? `<ul className="fe-grid">${cardList}</ul>` : ""}
        </main>
      </div>
    </div>
  );`;
  }

  const storefrontCards = isHexagonal
    ? hexCardList
    : `{${itemsExpr}.map((item) => (
              <li key={item.id} className="item-card">
                <div className="fe-product-media" aria-hidden="true">
                  <span className="fe-card-badge">Starter</span>
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="3" y="3" width="18" height="18" rx="3" />
                    <path d="M3 9h18" />
                    <path d="M9 21V9" />
                  </svg>
                </div>
                <div className="fe-card-meta">
                  <strong>{item.name}</strong>
                  <span className="fe-pill fe-pill-accent">
                    <span className="fe-dot" aria-hidden="true" />
                    Active
                  </span>
                </div>
                <span className="fe-muted">Starter item wired from ${sourceLabel}.</span>
                <div className="fe-card-meta">
                  <strong className="fe-price">$0.00</strong>
                  <button type="button" className="fe-btn fe-btn-primary">Add to Cart</button>
                </div>
              </li>
            ))}`;

  return `  return (
    <div>
      <header className="fe-store-header">
        <div className="fe-brand">
          <span className="fe-brand-mark" aria-hidden="true">${initialExpr}</span>
          <span>${titleExpr}</span>
        </div>
        <nav className="fe-nav-links" aria-label="Storefront navigation">
          <a href="#catalog">Catalog</a>
          <a href="#categories">Categories</a>
          <a href="#featured">Featured</a>
        </nav>
        <div className="fe-actions">
          <div className="fe-search-wrap">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
            <input type="search" placeholder="Search items..." aria-label="Search items" />
            <kbd className="fe-kbd">/</kbd>
          </div>
          <ThemeToggle />
          <button type="button" className="fe-btn">Account</button>
          <button type="button" className="fe-btn fe-btn-primary">Cart (0)</button>
        </div>
      </header>

      <main id="main-content" className="fe-container">
        <section id="featured" className="fe-banner">
          <div>
            <span className="fe-pill fe-pill-accent">
              <span className="fe-dot" aria-hidden="true" />
              Storefront Starter
            </span>
            <h1>Featured Catalog</h1>
            <p className="fe-muted">Wired to ${sourceLabel} with ${blueprint.themePreset} Light/Dark tokens and ${blueprint.fontPreset} typography.</p>
          </div>
          <a href="#catalog" className="fe-btn fe-btn-primary">Browse Catalog →</a>
        </section>

        <div id="categories" className="fe-filter-bar">
          <div className="fe-actions">
            <span className="fe-pill fe-pill-accent">All</span>
            <span className="fe-pill">Active</span>
            <span className="fe-pill">Featured</span>
          </div>
          <div className="fe-actions">
            <span className="fe-muted">Showing {${itemsExpr}.length} items</span>
            <select className="fe-select" aria-label="Sort items">
              <option>Sort: Featured</option>
              <option>Name: A-Z</option>
            </select>
          </div>
        </div>

        <section id="catalog">
          <ul className="fe-grid">
            ${storefrontCards}
          </ul>
        </section>
      </main>

      <footer className="fe-footer">
        <div className="fe-container">
          <div className="fe-footer-grid">
            <div>
              <strong>${titleExpr}</strong>
              <div className="fe-footer-list">
                <a href="#catalog">All Items</a>
                <a href="#categories">Categories</a>
              </div>
            </div>
            <div>
              <strong>Architecture</strong>
              <div className="fe-footer-list">
                <span>${blueprint.architecture}</span>
                <span>${blueprint.styling}</span>
              </div>
            </div>
            <div>
              <strong>Support</strong>
              <div className="fe-footer-list">
                <a href="#featured">Documentation</a>
                <a href="#catalog">Starter Guide</a>
              </div>
            </div>
            <div>
              <strong>Policies</strong>
              <div className="fe-footer-list">
                <span>Privacy</span>
                <span>Terms</span>
              </div>
            </div>
          </div>
          <div className="fe-footer-bottom">
            <span>${titleExpr} · Storefront Starter</span>
            <span>${sourceLabel}</span>
          </div>
        </div>
      </footer>
    </div>
  );`;
}

function buildHomePageContent(blueprint: ArchitectureBlueprint): string {
  if (blueprint.architecture === "hexagonal") {
    return `import { createItemsOverviewContainer } from "../components/pages/home/items-overview/ui/composition-root";
import { presentItemsOverview } from "../components/pages/home/items-overview/ui/items-overview.presenter";
import { ItemCard } from "../components/shared/item-card/item-card";
import { createLayoutShell } from "../layout/shell";
import { ThemeToggle } from "./theme-toggle";

export default async function HomePage() {
  const shell = createLayoutShell("${blueprint.projectName}");
  const { ports } = createItemsOverviewContainer();
  const items = await ports.itemRepository.findAll();
  const cards = presentItemsOverview(items);

${buildNextjsMarkup(blueprint, {
  titleExpr: "{shell.appTitle}",
  itemsExpr: "cards",
  isHexagonal: true,
  sourceLabel: "src/components/pages/home/items-overview",
})}
}
`;
  }

  return `import { listActiveCatalogItems } from "../features/catalog";
import { ThemeToggle } from "./theme-toggle";

export default function HomePage() {
  const result = listActiveCatalogItems();
  const items = result.ok ? result.value : [];

${buildNextjsMarkup(blueprint, {
  titleExpr: blueprint.projectName,
  itemsExpr: "items",
  isHexagonal: false,
  sourceLabel: "src/features/catalog",
})}
}
`;
}

export function generateNextjsFiles(blueprint: ArchitectureBlueprint): GeneratorContribution {
  return {
    pkg: {
      scripts: {
        dev: "next dev",
        build: "next build",
        start: "next start",
        typecheck: "tsc --noEmit",
      },
      dependencies: {
        next: "^16.5.2",
        react: "^19.3.1",
        "react-dom": "^19.3.1",
      },
      devDependencies: {
        "@types/node": "^22.15.0",
        "@types/react": "^19.3.4",
        "@types/react-dom": "^19.3.0",
      },
    },
    files: [
      {
        path: "next.config.ts",
        content: `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
};

export default nextConfig;
`,
      },
      {
        path: "src/app/theme-toggle.tsx",
        content: `"use client";

import { useEffect, useState } from "react";

type ThemeMode = "light" | "dark";

function resolveTheme(): ThemeMode {
  if (typeof window === "undefined") {
    return "light";
  }
  const stored = localStorage.getItem("theme");
  if (stored === "light" || stored === "dark") {
    return stored;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeMode>("light");

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => setTheme(resolveTheme());
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  function handleToggle() {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
    setTheme(next);
  }

  return (
    <button
      type="button"
      className="fe-theme-toggle"
      onClick={handleToggle}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />
      </svg>
      <span className="fe-sr-only">Switch theme, current: </span>
      <span>{theme === "dark" ? "Dark" : "Light"}</span>
    </button>
  );
}
`,
      },
      {
        path: "src/app/layout.tsx",
        content: buildNextjsLayout(blueprint),
      },
      {
        path: "src/app/not-found.tsx",
        content: `import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main-content" className="fe-container">
      <section className="fe-hero">
        <span className="fe-pill fe-pill-accent">404</span>
        <h1>Page not found</h1>
        <p>The page you requested does not exist or may have been moved.</p>
        <div className="fe-actions">
          <Link href="/" className="fe-btn fe-btn-primary">
            Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
}
`,
      },
      {
        path: "src/app/error.tsx",
        content: `"use client";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string | undefined };
  reset: () => void;
}) {
  return (
    <main id="main-content" className="fe-container">
      <section className="fe-hero">
        <span className="fe-pill fe-pill-accent">Error</span>
        <h1>Something went wrong</h1>
        <p>{error.digest ? \`Reference: \${error.digest}\` : "An unexpected error occurred."}</p>
        <div className="fe-actions">
          <button type="button" className="fe-btn fe-btn-primary" onClick={() => reset()}>
            Try Again
          </button>
        </div>
      </section>
    </main>
  );
}
`,
      },
      {
        path: "src/app/page.tsx",
        content: buildHomePageContent(blueprint),
      },
    ],
  };
}
