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

function buildNextjsModularMarkup(blueprint: ArchitectureBlueprint, itemsBinding: string): string {
  if (blueprint.productNature === "marketing") {
    return `  return (
    <div>
      <header className="fe-navbar">
        <div className="fe-brand">
          <span className="fe-brand-mark" aria-hidden="true">${blueprint.projectName.slice(0, 1).toUpperCase()}</span>
          <span>${blueprint.projectName}</span>
        </div>
        <nav className="fe-nav-links" aria-label="Primary navigation">
          <a href="#features">Features</a>
          <a href="#catalog">Catalog</a>
          <a href="#docs">Docs</a>
        </nav>
        <div className="fe-actions">
          <ThemeToggle />
          <a href="#catalog" className="fe-btn fe-btn-primary">Get Started</a>
        </div>
      </header>

      <main id="main-content" className="fe-container">
        <section className="fe-hero">
          <span className="fe-pill fe-pill-accent">${blueprint.architecture} · ${blueprint.styling} · ${blueprint.themePreset}</span>
          <h1>${blueprint.projectName}</h1>
          <p>Starter landing template wired to your local catalog feature, ready for your own product copy and routes.</p>
          <div className="fe-actions">
            <a href="#catalog" className="fe-btn fe-btn-primary">Explore Starter</a>
            <a href="#docs" className="fe-btn">Read Architecture</a>
          </div>
          <div className="fe-showcase">
            <div className="fe-card-meta">
              <span className="fe-mono">src/features/catalog/index.ts</span>
              <span className="fe-pill">Ready</span>
            </div>
          </div>
        </section>

        <section id="catalog">
          <h2>Starter Items</h2>
          <ul className="fe-grid">
            {${itemsBinding}.map((item) => (
              <li key={item.id} className="item-card">
                <div className="fe-card-media" aria-hidden="true" />
                <div className="fe-card-meta">
                  <strong>{item.name}</strong>
                  <span className="fe-pill fe-pill-accent">Active</span>
                </div>
                <span className="fe-muted">Starter item from src/features/catalog.</span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="fe-footer">
        <div className="fe-container fe-footer-grid">
          <div>
            <strong>${blueprint.projectName}</strong>
            <p className="fe-muted">Built with Next.js App Router.</p>
          </div>
          <div>
            <strong>Product</strong>
            <p className="fe-muted">Features · Roadmap</p>
          </div>
          <div>
            <strong>Resources</strong>
            <p className="fe-muted">ARCHITECTURE.md · Docs</p>
          </div>
          <div>
            <strong>Project</strong>
            <p className="fe-muted">Terms · Privacy</p>
          </div>
        </div>
      </footer>
    </div>
  );`;
  }

  if (blueprint.productNature === "enterprise") {
    return `  return (
    <div className="fe-shell">
      <aside className="fe-sidebar">
        <div>
          <div className="fe-brand">
            <span className="fe-brand-mark" aria-hidden="true">${blueprint.projectName.slice(0, 1).toUpperCase()}</span>
            <span>${blueprint.projectName}</span>
            <span className="fe-pill">Admin</span>
          </div>
          <nav className="fe-sidebar-nav" aria-label="Sidebar navigation" style={{ marginTop: "1.5rem" }}>
            <a href="#overview" className="fe-sidebar-link" aria-current="page">Overview</a>
            <a href="#items" className="fe-sidebar-link">Items</a>
            <a href="#settings" className="fe-sidebar-link">Settings</a>
          </nav>
        </div>
        <div className="fe-actions">
          <ThemeToggle />
          <span className="fe-pill fe-pill-accent">${blueprint.themePreset}</span>
        </div>
      </aside>

      <div>
        <header className="fe-topbar">
          <span className="fe-mono">Home / Catalog Overview</span>
          <div className="fe-actions">
            <input type="search" className="fe-input" placeholder="Search records..." aria-label="Search records" />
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
          <section className="fe-grid">
            <div className="fe-card">
              <span className="fe-muted">Active Items</span>
              <strong>{${itemsBinding}.length}</strong>
            </div>
            <div className="fe-card">
              <span className="fe-muted">Architecture</span>
              <strong>${blueprint.architecture}</strong>
            </div>
            <div className="fe-card">
              <span className="fe-muted">Styling</span>
              <strong>${blueprint.styling}</strong>
            </div>
          </section>

          <section id="items" className="fe-table-wrap">
            <table className="fe-table">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Item Name</th>
                  <th scope="col">Source</th>
                  <th scope="col">State</th>
                </tr>
              </thead>
              <tbody>
                {${itemsBinding}.map((item) => (
                  <tr key={item.id}>
                    <td className="fe-mono">{item.id}</td>
                    <td><strong>{item.name}</strong></td>
                    <td className="fe-mono">src/features/catalog</td>
                    <td><span className="fe-pill fe-pill-accent">Active</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </main>
      </div>
    </div>
  );`;
  }

  return `  return (
    <div>
      <header className="fe-store-header">
        <div className="fe-brand">
          <span className="fe-brand-mark" aria-hidden="true">${blueprint.projectName.slice(0, 1).toUpperCase()}</span>
          <span>${blueprint.projectName}</span>
        </div>
        <nav className="fe-nav-links" aria-label="Storefront navigation">
          <a href="#catalog">Catalog</a>
          <a href="#categories">Categories</a>
        </nav>
        <div className="fe-actions">
          <input type="search" className="fe-input" placeholder="Search items..." aria-label="Search items" />
          <ThemeToggle />
          <button type="button" className="fe-btn">Account</button>
          <button type="button" className="fe-btn fe-btn-primary">Cart (0)</button>
        </div>
      </header>

      <main id="main-content" className="fe-container">
        <section className="fe-banner">
          <div>
            <span className="fe-pill fe-pill-accent">Storefront Starter</span>
            <h2>Featured Catalog</h2>
            <p className="fe-muted">Connected to src/features/catalog with ${blueprint.themePreset} Light/Dark theme.</p>
          </div>
          <a href="#catalog" className="fe-btn fe-btn-primary">Browse Catalog</a>
        </section>

        <div className="fe-filter-bar">
          <div className="fe-actions">
            <span className="fe-pill fe-pill-accent">All</span>
            <span className="fe-pill">Active</span>
          </div>
          <span className="fe-muted">Showing {${itemsBinding}.length} items</span>
        </div>

        <section id="catalog">
          <ul className="fe-grid">
            {${itemsBinding}.map((item) => (
              <li key={item.id} className="item-card">
                <div className="fe-card-media" aria-hidden="true" />
                <div className="fe-card-meta">
                  <strong>{item.name}</strong>
                  <span className="fe-pill fe-pill-accent">Active</span>
                </div>
                <span className="fe-muted">Starter item from src/features/catalog.</span>
                <div className="fe-card-meta">
                  <strong>$0.00</strong>
                  <button type="button" className="fe-btn">Add to Cart</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="fe-footer">
        <div className="fe-container fe-footer-grid">
          <div>
            <strong>${blueprint.projectName}</strong>
            <p className="fe-muted">Storefront starter shell.</p>
          </div>
          <div>
            <strong>Shop</strong>
            <p className="fe-muted">All Items · Categories</p>
          </div>
          <div>
            <strong>Support</strong>
            <p className="fe-muted">Help Center · Contact</p>
          </div>
          <div>
            <strong>Legal</strong>
            <p className="fe-muted">Privacy · Terms</p>
          </div>
        </div>
      </footer>
    </div>
  );`;
}

function buildNextjsHexagonalMarkup(blueprint: ArchitectureBlueprint): string {
  if (blueprint.productNature === "marketing") {
    return `  return (
    <div>
      <header className="fe-navbar">
        <div className="fe-brand">
          <span className="fe-brand-mark" aria-hidden="true">{shell.appTitle.slice(0, 1).toUpperCase()}</span>
          <span>{shell.appTitle}</span>
        </div>
        <nav className="fe-nav-links" aria-label="Primary navigation">
          <a href="#features">Features</a>
          <a href="#catalog">Overview</a>
          <a href="#docs">Docs</a>
        </nav>
        <div className="fe-actions">
          <ThemeToggle />
          <a href="#catalog" className="fe-btn fe-btn-primary">Get Started</a>
        </div>
      </header>

      <main id="main-content" className="fe-container">
        <section className="fe-hero">
          <span className="fe-pill fe-pill-accent">${blueprint.architecture} · ${blueprint.styling} · ${blueprint.themePreset}</span>
          <h1>{shell.appTitle}</h1>
          <p>Starter landing template wired to your vertical-slice domain ports, ready for your own product copy.</p>
          <div className="fe-actions">
            <a href="#catalog" className="fe-btn fe-btn-primary">Explore Starter</a>
            <a href="#docs" className="fe-btn">Read Architecture</a>
          </div>
          <div className="fe-showcase">
            <div className="fe-card-meta">
              <span className="fe-mono">src/components/pages/home/items-overview</span>
              <span className="fe-pill">Port Wired</span>
            </div>
          </div>
        </section>

        <section id="catalog">
          <h2>Items Overview</h2>
          <ul className="fe-grid">
            {cards.map((card) => (
              <ItemCard key={card.id} id={card.id} label={card.label} />
            ))}
          </ul>
        </section>
      </main>

      <footer className="fe-footer">
        <div className="fe-container fe-footer-grid">
          <div>
            <strong>{shell.appTitle}</strong>
            <p className="fe-muted">Built with Next.js App Router.</p>
          </div>
          <div>
            <strong>Product</strong>
            <p className="fe-muted">Features · Roadmap</p>
          </div>
          <div>
            <strong>Resources</strong>
            <p className="fe-muted">ARCHITECTURE.md · Docs</p>
          </div>
          <div>
            <strong>Project</strong>
            <p className="fe-muted">Terms · Privacy</p>
          </div>
        </div>
      </footer>
    </div>
  );`;
  }

  if (blueprint.productNature === "enterprise") {
    return `  return (
    <div className="fe-shell">
      <aside className="fe-sidebar">
        <div>
          <div className="fe-brand">
            <span className="fe-brand-mark" aria-hidden="true">{shell.appTitle.slice(0, 1).toUpperCase()}</span>
            <span>{shell.appTitle}</span>
            <span className="fe-pill">Admin</span>
          </div>
          <nav className="fe-sidebar-nav" aria-label="Sidebar navigation" style={{ marginTop: "1.5rem" }}>
            <a href="#overview" className="fe-sidebar-link" aria-current="page">Overview</a>
            <a href="#items" className="fe-sidebar-link">Items</a>
            <a href="#settings" className="fe-sidebar-link">Settings</a>
          </nav>
        </div>
        <div className="fe-actions">
          <ThemeToggle />
          <span className="fe-pill fe-pill-accent">${blueprint.themePreset}</span>
        </div>
      </aside>

      <div>
        <header className="fe-topbar">
          <span className="fe-mono">Home / Items Overview</span>
          <div className="fe-actions">
            <input type="search" className="fe-input" placeholder="Search records..." aria-label="Search records" />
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
          <section className="fe-grid">
            <div className="fe-card">
              <span className="fe-muted">Active Items</span>
              <strong>{cards.length}</strong>
            </div>
            <div className="fe-card">
              <span className="fe-muted">Architecture</span>
              <strong>${blueprint.architecture}</strong>
            </div>
            <div className="fe-card">
              <span className="fe-muted">Styling</span>
              <strong>${blueprint.styling}</strong>
            </div>
          </section>

          <section id="items" className="fe-table-wrap">
            <table className="fe-table">
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Item Label</th>
                  <th scope="col">Slice</th>
                  <th scope="col">State</th>
                </tr>
              </thead>
              <tbody>
                {cards.map((card) => (
                  <tr key={card.id}>
                    <td className="fe-mono">{card.id}</td>
                    <td><strong>{card.label}</strong></td>
                    <td className="fe-mono">items-overview</td>
                    <td><span className="fe-pill fe-pill-accent">Active</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <ul className="fe-grid">
            {cards.map((card) => (
              <ItemCard key={card.id} id={card.id} label={card.label} />
            ))}
          </ul>
        </main>
      </div>
    </div>
  );`;
  }

  return `  return (
    <div>
      <header className="fe-store-header">
        <div className="fe-brand">
          <span className="fe-brand-mark" aria-hidden="true">{shell.appTitle.slice(0, 1).toUpperCase()}</span>
          <span>{shell.appTitle}</span>
        </div>
        <nav className="fe-nav-links" aria-label="Storefront navigation">
          <a href="#catalog">Catalog</a>
          <a href="#categories">Categories</a>
        </nav>
        <div className="fe-actions">
          <input type="search" className="fe-input" placeholder="Search items..." aria-label="Search items" />
          <ThemeToggle />
          <button type="button" className="fe-btn">Account</button>
          <button type="button" className="fe-btn fe-btn-primary">Cart (0)</button>
        </div>
      </header>

      <main id="main-content" className="fe-container">
        <section className="fe-banner">
          <div>
            <span className="fe-pill fe-pill-accent">Storefront Starter</span>
            <h2>Items Overview</h2>
            <p className="fe-muted">Wired to src/components/pages/home/items-overview with ${blueprint.themePreset} Light/Dark theme.</p>
          </div>
          <a href="#catalog" className="fe-btn fe-btn-primary">Browse Catalog</a>
        </section>

        <div className="fe-filter-bar">
          <div className="fe-actions">
            <span className="fe-pill fe-pill-accent">All</span>
            <span className="fe-pill">Active</span>
          </div>
          <span className="fe-muted">Showing {cards.length} items</span>
        </div>

        <section id="catalog">
          <ul className="fe-grid">
            {cards.map((card) => (
              <ItemCard key={card.id} id={card.id} label={card.label} />
            ))}
          </ul>
        </section>
      </main>

      <footer className="fe-footer">
        <div className="fe-container fe-footer-grid">
          <div>
            <strong>{shell.appTitle}</strong>
            <p className="fe-muted">Storefront starter shell.</p>
          </div>
          <div>
            <strong>Shop</strong>
            <p className="fe-muted">All Items · Categories</p>
          </div>
          <div>
            <strong>Support</strong>
            <p className="fe-muted">Help Center · Contact</p>
          </div>
          <div>
            <strong>Legal</strong>
            <p className="fe-muted">Privacy · Terms</p>
          </div>
        </div>
      </footer>
    </div>
  );`;
}

function buildHomePageContent(blueprint: ArchitectureBlueprint): string {
  if (blueprint.architecture === "hexagonal") {
    return `import { createItemsOverviewContainer } from "../components/pages/home/items-overview/ui/composition-root.js";
import { presentItemsOverview } from "../components/pages/home/items-overview/ui/items-overview.presenter.js";
import { ItemCard } from "../components/shared/item-card/item-card.js";
import { createLayoutShell } from "../layout/shell.js";
import { ThemeToggle } from "./theme-toggle.js";

export default async function HomePage() {
  const shell = createLayoutShell("${blueprint.projectName}");
  const { ports } = createItemsOverviewContainer();
  const items = await ports.itemRepository.findAll();
  const cards = presentItemsOverview(items);

${buildNextjsHexagonalMarkup(blueprint)}
}
`;
  }

  return `import { listActiveCatalogItems } from "../features/catalog/index.js";
import { ThemeToggle } from "./theme-toggle.js";

export default function HomePage() {
  const result = listActiveCatalogItems();
  const items = result.ok ? result.value : [];

${buildNextjsModularMarkup(blueprint, "items")}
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
        next: "^15.2.0",
        react: "^19.0.0",
        "react-dom": "^19.0.0",
      },
      devDependencies: {
        "@types/react": "^19.0.0",
        "@types/react-dom": "^19.0.0",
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
      aria-label="Toggle color theme"
    >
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
