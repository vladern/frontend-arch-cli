import type { ArchitectureBlueprint } from "../../engine/index.js";
import { buildStorefrontArtworkJsx } from "../styling/styles.js";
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
            <Link href="/login" className="fe-sidebar-link">Sign out</Link>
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

function buildNextjsStorefrontShell(blueprint: ArchitectureBlueprint): string {
  const isHexagonal = blueprint.architecture === "hexagonal";
  const initial = blueprint.projectName.slice(0, 1).toUpperCase();
  const sourceLabel = isHexagonal
    ? "src/components/pages/home/items-overview"
    : "src/features/catalog";

  const itemImport = isHexagonal
    ? `import { ItemCard } from "../components/shared/item-card/item-card";
import type { ItemCardProps } from "../components/shared/item-card/item-card.model";`
    : `export interface StorefrontItem {
  readonly id: string;
  readonly label: string;
  readonly category?: string | undefined;
  readonly summary?: string | undefined;
  readonly price?: number | undefined;
  readonly visual?: string | undefined;
}

${buildStorefrontArtworkJsx()}`;

  const itemType = isHexagonal ? "ItemCardProps" : "StorefrontItem";
  const gridItemsJsx = isHexagonal
    ? `{filtered.map((item) => (
                <ItemCard
                  key={item.id}
                  {...item}
                  onAddToCart={() => setCartCount((count) => count + 1)}
                />
              ))}`
    : `{filtered.map((item) => (
                <li key={item.id}>
                  <article className="fe-product-card">
                    <div className="fe-product-media" aria-hidden="true">
                      <span className="fe-card-badge">{item.category ?? "Workspace"}</span>
                      <StorefrontArtwork visual={item.visual} />
                    </div>
                    <div className="fe-product-body">
                      <h3 className="fe-product-title">{item.label}</h3>
                      <p className="fe-muted fe-product-summary">
                        {item.summary ?? "Modular hardware engineered for focused daily workflows."}
                      </p>
                      <footer className="fe-product-footer">
                        <strong className="fe-price">\${item.price ?? 49}</strong>
                        <button
                          type="button"
                          className="fe-btn fe-btn-cart"
                          onClick={() => setCartCount((count) => count + 1)}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                            <circle cx="8" cy="21" r="1" />
                            <circle cx="19" cy="21" r="1" />
                            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
                          </svg>
                          <span>Add to Cart</span>
                        </button>
                      </footer>
                    </div>
                  </article>
                </li>
              ))}`;

  return `"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ThemeToggle } from "./theme-toggle";
${itemImport}

type SortOption = "featured" | "price-asc" | "price-desc" | "name-asc";
const CATEGORIES = ["All", "Workspace", "Hardware", "Audio"] as const;

export function StorefrontShell({
  title,
  items,
}: {
  readonly title: string;
  readonly items: readonly ${itemType}[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [cartCount, setCartCount] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        event.key === "/" &&
        !(event.target instanceof HTMLInputElement) &&
        !(event.target instanceof HTMLTextAreaElement) &&
        !(event.target instanceof HTMLSelectElement)
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const visible = items.filter((item) => {
      const matchesCategory = category === "All" || (item.category ?? "Workspace") === category;
      if (!matchesCategory) {
        return false;
      }
      if (!normalized) {
        return true;
      }
      return (
        item.label.toLowerCase().includes(normalized) ||
        (item.summary ?? "").toLowerCase().includes(normalized)
      );
    });

    const sorted = [...visible];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
        break;
      case "price-desc":
        sorted.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
        break;
      case "name-asc":
        sorted.sort((a, b) => a.label.localeCompare(b.label));
        break;
      case "featured":
        break;
    }
    return sorted;
  }, [category, items, query, sortBy]);

  return (
    <div>
      <header className="fe-store-header">
        <div className="fe-brand">
          <span className="fe-brand-mark" aria-hidden="true">${initial}</span>
          <span>{title}</span>
        </div>
        <nav className="fe-nav-links" aria-label="Storefront navigation">
          <a href="#catalog">Catalog</a>
          <a href="#categories">Categories</a>
          <a href="#featured">Deals</a>
        </nav>
        <div className="fe-search-wrap">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref={searchInputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products..."
            aria-label="Search products"
          />
          <kbd className="fe-kbd" aria-hidden="true">/</kbd>
        </div>
        <div className="fe-actions">
          <ThemeToggle />
          <button type="button" className="fe-icon-btn" aria-label="Account">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M20 21a8 8 0 0 0-16 0" />
            </svg>
          </button>
          <button type="button" className="fe-cart-btn" aria-label={\`Shopping cart with \${cartCount} items\`}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="8" cy="21" r="1" />
              <circle cx="19" cy="21" r="1" />
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>
            <span>Cart</span>
            <span className="fe-cart-count" aria-live="polite">{cartCount}</span>
          </button>
        </div>
      </header>

      <main id="main-content" className="fe-container">
        <section id="featured" className="fe-banner">
          <div>
            <span className="fe-pill fe-pill-accent">
              <span className="fe-dot" aria-hidden="true" />
              Seasonal Release
            </span>
            <h1>Curated workspace essentials ready to ship</h1>
            <p className="fe-muted">
              Wired to ${sourceLabel} with ${blueprint.themePreset} Light/Dark tokens and ${blueprint.fontPreset} typography.
            </p>
          </div>
          <a href="#catalog" className="fe-btn fe-btn-primary">Explore Deals →</a>
        </section>

        <div id="categories" className="fe-filter-bar">
          <div className="fe-actions" role="group" aria-label="Filter by category">
            {CATEGORIES.map((item) => (
              <button
                key={item}
                type="button"
                className={category === item ? "fe-chip is-active" : "fe-chip"}
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="fe-actions">
            <span className="fe-muted" aria-live="polite">
              Showing {filtered.length} {filtered.length === 1 ? "item" : "items"}
            </span>
            <label className="fe-sort-label" htmlFor="fe-sort">
              <span>Sort by:</span>
              <select
                id="fe-sort"
                className="fe-select"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as SortOption)}
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A-Z</option>
              </select>
            </label>
          </div>
        </div>

        <section id="catalog">
          {filtered.length === 0 ? (
            <div className="fe-empty-state">
              <p>No starter products matched your current filter.</p>
              <button
                type="button"
                className="fe-btn"
                onClick={() => {
                  setQuery("");
                  setCategory("All");
                }}
              >
                Reset filters
              </button>
            </div>
          ) : (
            <ul className="fe-store-grid">
              ${gridItemsJsx}
            </ul>
          )}
        </section>
      </main>

      <footer className="fe-footer">
        <div className="fe-container">
          <div className="fe-footer-grid">
            <div>
              <strong>Shop</strong>
              <div className="fe-footer-list">
                <a href="#catalog">All Products</a>
                <a href="#categories">Hardware</a>
                <a href="#categories">Workspace</a>
                <a href="#categories">Audio</a>
              </div>
            </div>
            <div>
              <strong>Customer Support</strong>
              <div className="fe-footer-list">
                <a href="#featured">Shipping &amp; Delivery</a>
                <a href="#featured">Returns &amp; Warranty</a>
                <a href="#catalog">Catalog Status</a>
              </div>
            </div>
            <div>
              <strong>Architecture</strong>
              <div className="fe-footer-list">
                <span>Pattern: ${blueprint.architecture}</span>
                <span>Styling: ${blueprint.styling}</span>
                <span>Theme: ${blueprint.themePreset}</span>
              </div>
            </div>
            <div>
              <strong>Policies</strong>
              <div className="fe-footer-list">
                <span>Privacy Policy</span>
                <span>Terms of Service</span>
                <span>Accessibility</span>
              </div>
            </div>
          </div>
          <div className="fe-footer-bottom">
            <span>{title} · Storefront Starter</span>
            <div className="fe-badge-row">
              <span className="fe-footer-badge">${blueprint.framework}</span>
              <span className="fe-footer-badge">${blueprint.architecture}</span>
              <span className="fe-footer-badge">${blueprint.styling}</span>
              <span className="fe-footer-badge">${blueprint.themePreset}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
`;
}

function buildNextjsHexagonalLayout(blueprint: ArchitectureBlueprint): string {
  const initial = blueprint.projectName.slice(0, 1).toUpperCase();

  if (blueprint.productNature === "saas") {
    return `"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  StorefrontStateProvider,
  useStorefrontState,
} from "../components/shared/storefront-state/storefront-state";
import { ThemeToggle } from "./theme-toggle";

function StorefrontChrome({
  appTitle,
  children,
}: {
  readonly appTitle: string;
  readonly children: ReactNode;
}) {
  const { query, setQuery, cartCount } = useStorefrontState();
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        event.key === "/" &&
        !(event.target instanceof HTMLInputElement) &&
        !(event.target instanceof HTMLTextAreaElement) &&
        !(event.target instanceof HTMLSelectElement)
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div>
      <header className="fe-store-header">
        <div className="fe-brand">
          <span className="fe-brand-mark" aria-hidden="true">${initial}</span>
          <span>{appTitle}</span>
        </div>
        <nav className="fe-nav-links" aria-label="Storefront navigation">
          <a href="#catalog">Catalog</a>
          <a href="#categories">Categories</a>
          <a href="#featured">Deals</a>
        </nav>
        <div className="fe-search-wrap">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref={searchInputRef}
            id="fe-store-search"
            name="q"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products..."
            aria-label="Search products"
          />
          <kbd className="fe-kbd" aria-hidden="true">/</kbd>
        </div>
        <div className="fe-actions">
          <ThemeToggle />
          <button type="button" className="fe-icon-btn" aria-label="Account">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M20 21a8 8 0 0 0-16 0" />
            </svg>
          </button>
          <button type="button" className="fe-cart-btn" aria-label={\`Shopping cart with \${cartCount} items\`}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="8" cy="21" r="1" />
              <circle cx="19" cy="21" r="1" />
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>
            <span>Cart</span>
            <span className="fe-cart-count" aria-live="polite">{cartCount}</span>
          </button>
        </div>
      </header>

      <main id="main-content" className="fe-container">
        {children}
      </main>

      <footer className="fe-footer">
        <div className="fe-container">
          <div className="fe-footer-grid">
            <div>
              <strong>Shop</strong>
              <div className="fe-footer-list">
                <a href="#catalog">All Products</a>
                <a href="#categories">Hardware</a>
                <a href="#categories">Workspace</a>
                <a href="#categories">Audio</a>
              </div>
            </div>
            <div>
              <strong>Customer Support</strong>
              <div className="fe-footer-list">
                <a href="#featured">Shipping &amp; Delivery</a>
                <a href="#featured">Returns &amp; Warranty</a>
                <a href="#catalog">Catalog Status</a>
              </div>
            </div>
            <div>
              <strong>Architecture</strong>
              <div className="fe-footer-list">
                <span>Pattern: hexagonal</span>
                <span>Styling: ${blueprint.styling}</span>
                <span>Theme: ${blueprint.themePreset}</span>
              </div>
            </div>
            <div>
              <strong>Policies</strong>
              <div className="fe-footer-list">
                <span>Privacy Policy</span>
                <span>Terms of Service</span>
                <span>Accessibility</span>
              </div>
            </div>
          </div>
          <div className="fe-footer-bottom">
            <span>{appTitle} · Storefront Starter</span>
            <div className="fe-badge-row">
              <span className="fe-footer-badge">nextjs</span>
              <span className="fe-footer-badge">hexagonal</span>
              <span className="fe-footer-badge">${blueprint.styling}</span>
              <span className="fe-footer-badge">${blueprint.themePreset}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function AppLayout({
  appTitle = "${blueprint.projectName}",
  children,
}: {
  readonly appTitle?: string | undefined;
  readonly children: ReactNode;
}) {
  return (
    <StorefrontStateProvider>
      <StorefrontChrome appTitle={appTitle}>{children}</StorefrontChrome>
    </StorefrontStateProvider>
  );
}
`;
  }

  if (blueprint.productNature === "enterprise") {
    return `import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "./theme-toggle";

export function AppLayout({
  appTitle = "${blueprint.projectName}",
  children,
}: {
  readonly appTitle?: string | undefined;
  readonly children: ReactNode;
}) {
  return (
    <div className="fe-shell">
      <aside className="fe-sidebar">
        <div>
          <div className="fe-brand">
            <span className="fe-brand-mark" aria-hidden="true">${initial}</span>
            <span>{appTitle}</span>
            <span className="fe-pill">Admin</span>
          </div>
          <nav className="fe-sidebar-nav" aria-label="Sidebar navigation" style={{ marginTop: "1.5rem" }}>
            <a href="#overview" className="fe-sidebar-link" aria-current="page">Overview</a>
            <a href="#items" className="fe-sidebar-link">Items</a>
            <a href="#audit" className="fe-sidebar-link">Audit Log</a>
            <a href="#settings" className="fe-sidebar-link">Settings</a>
            <Link href="/login" className="fe-sidebar-link">Sign out</Link>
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
              <input id="fe-record-search" name="q" type="search" placeholder="Search records..." aria-label="Search records" />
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
          {children}
        </main>
      </div>
    </div>
  );
}
`;
  }

  return `import type { ReactNode } from "react";
import { ThemeToggle } from "./theme-toggle";

export function AppLayout({
  appTitle = "${blueprint.projectName}",
  children,
}: {
  readonly appTitle?: string | undefined;
  readonly children: ReactNode;
}) {
  return (
    <div>
      <header className="fe-navbar">
        <div className="fe-brand">
          <span className="fe-brand-mark" aria-hidden="true">${initial}</span>
          <span>{appTitle}</span>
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

      <main id="main-content">{children}</main>

      <footer className="fe-footer">
        <div className="fe-container">
          <div className="fe-footer-grid-5">
            <div>
              <div className="fe-brand">
                <span className="fe-brand-mark" aria-hidden="true">${initial}</span>
                <strong>{appTitle}</strong>
              </div>
              <p className="fe-muted">Built with Next.js App Router and hexagonal boundaries.</p>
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
            <span>{appTitle} · Starter Template</span>
            <span>src/components/pages/home/items-overview</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
`;
}

function buildNextjsHexagonalSection(blueprint: ArchitectureBlueprint): string {
  const sourceLabel = "src/components/pages/home/items-overview";

  if (blueprint.productNature === "saas") {
    return `"use client";

import { useMemo, useState } from "react";
import { ItemCard } from "../../../../shared/item-card/item-card";
import { useStorefrontState } from "../../../../shared/storefront-state/storefront-state";
import { applyItemCriteria, type ItemSortOrder } from "../domain/criteria/item-criteria";
import { Item, type ItemPrimitives } from "../domain/entities/item";
import { presentItemsOverview } from "./items-overview.presenter";

const CATEGORIES = ["All", "Workspace", "Hardware", "Audio"] as const;

export function ItemsOverviewSection({
  initialItems,
}: {
  readonly initialItems: readonly ItemPrimitives[];
}) {
  const { query, setQuery, addToCart } = useStorefrontState();
  const [category, setCategory] = useState<string>("All");
  const [sortBy, setSortBy] = useState<ItemSortOrder>("featured");

  const domainItems = useMemo(
    () => initialItems.map((entry) => Item.fromPrimitives(entry)),
    [initialItems],
  );

  const visibleCards = useMemo(() => {
    const matched = applyItemCriteria(domainItems, { category, query, sortBy });
    return presentItemsOverview(matched);
  }, [category, domainItems, query, sortBy]);

  return (
    <>
      <section id="featured" className="fe-banner">
        <div>
          <span className="fe-pill fe-pill-accent">
            <span className="fe-dot" aria-hidden="true" />
            Seasonal Release
          </span>
          <h1>Curated workspace essentials ready to ship</h1>
          <p className="fe-muted">
            Wired to ${sourceLabel} with ${blueprint.themePreset} Light/Dark tokens and ${blueprint.fontPreset} typography.
          </p>
        </div>
        <a href="#catalog" className="fe-btn fe-btn-primary">Explore Deals →</a>
      </section>

      <div id="categories" className="fe-filter-bar">
        <div className="fe-actions" role="group" aria-label="Filter by category">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              className={category === item ? "fe-chip is-active" : "fe-chip"}
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="fe-actions">
          <span className="fe-muted" aria-live="polite">
            Showing {visibleCards.length} {visibleCards.length === 1 ? "item" : "items"}
          </span>
          <label className="fe-sort-label" htmlFor="fe-sort">
            <span>Sort by:</span>
            <select
              id="fe-sort"
              className="fe-select"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as ItemSortOrder)}
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A-Z</option>
            </select>
          </label>
        </div>
      </div>

      <section id="catalog">
        {visibleCards.length === 0 ? (
          <div className="fe-empty-state">
            <p>No starter products matched your current filter.</p>
            <button
              type="button"
              className="fe-btn"
              onClick={() => {
                setQuery("");
                setCategory("All");
              }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <ul className="fe-store-grid">
            {visibleCards.map((card) => (
              <ItemCard key={card.id} {...card} onAddToCart={addToCart} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
`;
  }

  if (blueprint.productNature === "enterprise") {
    return `import { ItemCard } from "../../../../shared/item-card/item-card";
import type { ItemCardProps } from "../../../../shared/item-card/item-card.model";

export function ItemsOverviewSection({ cards }: { readonly cards: readonly ItemCardProps[] }) {
  return (
    <>
      <section id="overview" className="fe-kpi-grid">
        <div className="fe-kpi-card">
          <div>
            <span className="fe-muted">Active Items</span>
            <strong className="fe-kpi-value">{cards.length}</strong>
          </div>
          <span className="fe-icon-box" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="4" rx="1" /><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8" /></svg>
          </span>
        </div>
        <div className="fe-kpi-card">
          <div>
            <span className="fe-muted">Architecture</span>
            <strong className="fe-kpi-value">hexagonal</strong>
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
              {cards.map((card) => (
                <tr key={card.id}>
                  <td className="fe-mono">{card.id}</td>
                  <td><strong>{card.label}</strong></td>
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

      <ul className="fe-grid">
        {cards.map((card) => (
          <ItemCard key={card.id} id={card.id} label={card.label} />
        ))}
      </ul>
    </>
  );
}
`;
  }

  return `import { ItemCard } from "../../../../shared/item-card/item-card";
import type { ItemCardProps } from "../../../../shared/item-card/item-card.model";

export function ItemsOverviewSection({
  title,
  cards,
}: {
  readonly title: string;
  readonly cards: readonly ItemCardProps[];
}) {
  return (
    <>
      <section className="fe-hero-section">
        <div className="fe-container fe-hero">
          <span className="fe-pill fe-pill-accent">
            <span className="fe-dot" aria-hidden="true" />
            hexagonal · ${blueprint.styling} · ${blueprint.fontPreset}
          </span>
          <h1>Build faster with <span className="fe-accent-text">{title}</span></h1>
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
                  <strong>nextjs</strong>
                </div>
                <div className="fe-terminal-line">
                  <span>✓ Architecture</span>
                  <strong>hexagonal</strong>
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
                    <strong className="fe-metric-value">{cards.length}</strong>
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
            {cards.map((card) => (
              <ItemCard key={card.id} id={card.id} label={card.label} />
            ))}
          </ul>
        </div>
      </section>

      <section id="docs" className="fe-container">
        <div className="fe-cta-banner">
          <div>
            <h2>Ready to customize {title}?</h2>
            <p>Edit your domain slice and design tokens directly—types, boundaries, and tests stay green.</p>
          </div>
          <a href="#catalog" className="fe-btn fe-btn-primary">Open Catalog Overview →</a>
        </div>
      </section>
    </>
  );
}
`;
}

function buildHomePageContent(blueprint: ArchitectureBlueprint): string {
  if (blueprint.architecture === "hexagonal") {
    if (blueprint.productNature === "saas") {
      return `import { createItemsOverviewContainer } from "../components/pages/home/items-overview/ui/composition-root";
import { ItemsOverviewSection } from "../components/pages/home/items-overview/ui/items-overview.section";
import { AppLayout } from "../layout/app-layout";

export default async function HomePage() {
  const { itemsFinder } = createItemsOverviewContainer();
  const items = await itemsFinder.run();
  const initialItems = items.map((item) => item.toPrimitives());

  return (
    <AppLayout>
      <ItemsOverviewSection initialItems={initialItems} />
    </AppLayout>
  );
}
`;
    }

    const titleProp =
      blueprint.productNature === "marketing" ? 'title="${blueprint.projectName}" ' : "";

    return `import { createItemsOverviewContainer } from "../components/pages/home/items-overview/ui/composition-root";
import { presentItemsOverview } from "../components/pages/home/items-overview/ui/items-overview.presenter";
import { ItemsOverviewSection } from "../components/pages/home/items-overview/ui/items-overview.section";
import { AppLayout } from "../layout/app-layout";

export default async function HomePage() {
  const { itemsFinder } = createItemsOverviewContainer();
  const items = await itemsFinder.run();
  const cards = presentItemsOverview(items);

  return (
    <AppLayout>
      <ItemsOverviewSection ${titleProp}cards={cards} />
    </AppLayout>
  );
}
`;
  }

  if (blueprint.productNature === "saas") {
    return `import { listActiveCatalogItems } from "../features/catalog";
import { StorefrontShell } from "./storefront-shell";

export default function HomePage() {
  const result = listActiveCatalogItems();
  const items = (result.ok ? result.value : []).map((item) => ({
    id: item.id,
    label: item.name,
    ...(item.category !== undefined ? { category: item.category } : {}),
    ...(item.summary !== undefined ? { summary: item.summary } : {}),
    ...(item.price !== undefined ? { price: item.price } : {}),
    ...(item.visual !== undefined ? { visual: item.visual } : {}),
  }));

  return <StorefrontShell title="${blueprint.projectName}" items={items} />;
}
`;
  }

  const linkImport =
    blueprint.productNature === "enterprise" ? 'import Link from "next/link";\n' : "";

  return `${linkImport}import { listActiveCatalogItems } from "../features/catalog";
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

function buildNextjsEnterpriseLoginPage(blueprint: ArchitectureBlueprint): string {
  const initial = blueprint.projectName.slice(0, 1).toUpperCase();
  const toggleImport =
    blueprint.architecture === "hexagonal"
      ? 'import { ThemeToggle } from "../../layout/theme-toggle";'
      : 'import { ThemeToggle } from "../theme-toggle";';

  return `"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
${toggleImport}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail.includes("@") || password.trim().length < 6) {
      setErrorMessage("Enter a valid work email and a password of at least 6 characters.");
      return;
    }
    setErrorMessage(null);
    router.push("/");
  }

  return (
    <main id="main-content" className="fe-auth-shell">
      <section className="fe-auth-card" aria-labelledby="login-heading">
        <div className="fe-auth-topbar">
          <div className="fe-brand">
            <span className="fe-brand-mark" aria-hidden="true">${initial}</span>
            <strong>${blueprint.projectName}</strong>
            <span className="fe-pill">Admin</span>
          </div>
          <ThemeToggle />
        </div>

        <div className="fe-auth-header">
          <h1 id="login-heading">Sign in to Workspace</h1>
          <p>Authenticate to manage catalog records and operations.</p>
        </div>

        <form className="fe-auth-form" onSubmit={handleSubmit} noValidate>
          <div className="fe-field">
            <label htmlFor="login-email">Work email</label>
            <input
              id="login-email"
              name="email"
              type="email"
              className="fe-input"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <div className="fe-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              name="password"
              type="password"
              className="fe-input"
              autoComplete="current-password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>

          <label className="fe-checkbox-row" htmlFor="login-remember">
            <input
              id="login-remember"
              name="rememberMe"
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
            />
            <span>Keep this device signed in</span>
          </label>

          {errorMessage ? (
            <p className="fe-field-error" role="alert">
              {errorMessage}
            </p>
          ) : null}

          <button type="submit" className="fe-btn fe-btn-primary fe-btn-full">
            Sign in
          </button>
        </form>

        <footer className="fe-auth-footer">
          <span className="fe-mono">${blueprint.architecture} · ${blueprint.themePreset}</span>
          <span>Backoffice Starter</span>
        </footer>
      </section>
    </main>
  );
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
        path:
          blueprint.architecture === "hexagonal"
            ? "src/layout/theme-toggle.tsx"
            : "src/app/theme-toggle.tsx",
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
      ...(blueprint.productNature === "enterprise"
        ? [
            {
              path: "src/app/login/page.tsx",
              content: buildNextjsEnterpriseLoginPage(blueprint),
            },
          ]
        : []),
      {
        path: "src/app/page.tsx",
        content: buildHomePageContent(blueprint),
      },
      ...(blueprint.architecture === "hexagonal"
        ? [
            {
              path: "src/layout/app-layout.tsx",
              content: buildNextjsHexagonalLayout(blueprint),
            },
            {
              path: "src/components/pages/home/items-overview/ui/items-overview.section.tsx",
              content: buildNextjsHexagonalSection(blueprint),
            },
          ]
        : []),
      ...(blueprint.architecture === "modular" && blueprint.productNature === "saas"
        ? [
            {
              path: "src/app/storefront-shell.tsx",
              content: buildNextjsStorefrontShell(blueprint),
            },
          ]
        : []),
    ],
  };
}
