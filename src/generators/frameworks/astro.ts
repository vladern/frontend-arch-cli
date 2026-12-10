import type { ArchitectureBlueprint } from "../../engine/index.js";
import { fontsourcePackagesFor } from "../styling/styles.js";
import type { GeneratorContribution } from "../types.js";

const ASTRO_THEME_BUTTON =
  '<button type="button" class="fe-theme-toggle" data-theme-toggle aria-label="Toggle color theme"><span data-theme-label>Theme</span></button>';

function buildAstroBody(
  blueprint: ArchitectureBlueprint,
  options: {
    readonly titleExpr: string;
    readonly itemsExpr: string;
    readonly isHexagonal: boolean;
    readonly sourceLabel: string;
  },
): string {
  const { titleExpr, itemsExpr, isHexagonal, sourceLabel } = options;
  const initial = blueprint.projectName.slice(0, 1).toUpperCase();
  const cardList = isHexagonal
    ? `{${itemsExpr}.map((card) => <ItemCard id={card.id} label={card.label} />)}`
    : `{${itemsExpr}.map((item) => (
        <li class="item-card">
          <div class="fe-card-media" aria-hidden="true"></div>
          <div class="fe-card-meta">
            <strong>{item.name}</strong>
            <span class="fe-pill fe-pill-accent">Active</span>
          </div>
          <span class="fe-muted">Starter item from ${sourceLabel}.</span>
        </li>
      ))}`;

  if (blueprint.productNature === "marketing") {
    return `<header class="fe-navbar">
    <div class="fe-brand">
      <span class="fe-brand-mark" aria-hidden="true">${initial}</span>
      <span>${titleExpr}</span>
    </div>
    <nav class="fe-nav-links" aria-label="Primary navigation">
      <a href="#features">Features</a>
      <a href="#catalog">Catalog</a>
      <a href="#docs">Docs</a>
    </nav>
    <div class="fe-actions">
      ${ASTRO_THEME_BUTTON}
      <a href="#catalog" class="fe-btn fe-btn-primary">Get Started</a>
    </div>
  </header>

  <main id="main-content" class="fe-container">
    <section class="fe-hero">
      <span class="fe-pill fe-pill-accent">${blueprint.architecture} · ${blueprint.styling} · ${blueprint.themePreset}</span>
      <h1>${titleExpr}</h1>
      <p>Starter landing template wired to your local domain slice, ready for your own product copy and routes.</p>
      <div class="fe-actions">
        <a href="#catalog" class="fe-btn fe-btn-primary">Explore Starter</a>
        <a href="#docs" class="fe-btn">Read Architecture</a>
      </div>
      <div class="fe-showcase">
        <div class="fe-card-meta">
          <span class="fe-mono">${sourceLabel}</span>
          <span class="fe-pill">Ready</span>
        </div>
      </div>
    </section>

    <section id="catalog">
      <h2>Starter Items</h2>
      <ul class="fe-grid">
        ${cardList}
      </ul>
    </section>
  </main>

  <footer class="fe-footer">
    <div class="fe-container fe-footer-grid">
      <div>
        <strong>${titleExpr}</strong>
        <p class="fe-muted">Built with Astro.</p>
      </div>
      <div>
        <strong>Product</strong>
        <p class="fe-muted">Features · Roadmap</p>
      </div>
      <div>
        <strong>Resources</strong>
        <p class="fe-muted">ARCHITECTURE.md · Docs</p>
      </div>
      <div>
        <strong>Project</strong>
        <p class="fe-muted">Terms · Privacy</p>
      </div>
    </div>
  </footer>`;
  }

  if (blueprint.productNature === "enterprise") {
    const rowLabel = isHexagonal ? "card.label" : "item.name";
    const rowId = isHexagonal ? "card.id" : "item.id";
    const rowVar = isHexagonal ? "card" : "item";

    return `<div class="fe-shell">
    <aside class="fe-sidebar">
      <div>
        <div class="fe-brand">
          <span class="fe-brand-mark" aria-hidden="true">${initial}</span>
          <span>${titleExpr}</span>
          <span class="fe-pill">Admin</span>
        </div>
        <nav class="fe-sidebar-nav" aria-label="Sidebar navigation" style="margin-top: 1.5rem">
          <a href="#overview" class="fe-sidebar-link" aria-current="page">Overview</a>
          <a href="#items" class="fe-sidebar-link">Items</a>
          <a href="#settings" class="fe-sidebar-link">Settings</a>
        </nav>
      </div>
      <div class="fe-actions">
        ${ASTRO_THEME_BUTTON}
        <span class="fe-pill fe-pill-accent">${blueprint.themePreset}</span>
      </div>
    </aside>

    <div>
      <header class="fe-topbar">
        <span class="fe-mono">Home / Items Overview</span>
        <div class="fe-actions">
          <input type="search" class="fe-input" placeholder="Search records..." aria-label="Search records" />
          <div class="fe-user-profile">
            <span class="fe-avatar" aria-hidden="true">DU</span>
            <div>
              <div><strong>Demo User</strong></div>
              <div class="fe-muted">Workspace Admin</div>
            </div>
          </div>
        </div>
      </header>

      <main id="main-content" class="fe-container">
        <section class="fe-grid">
          <div class="fe-card">
            <span class="fe-muted">Active Items</span>
            <strong>{${itemsExpr}.length}</strong>
          </div>
          <div class="fe-card">
            <span class="fe-muted">Architecture</span>
            <strong>${blueprint.architecture}</strong>
          </div>
          <div class="fe-card">
            <span class="fe-muted">Styling</span>
            <strong>${blueprint.styling}</strong>
          </div>
        </section>

        <section id="items" class="fe-table-wrap">
          <table class="fe-table">
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Item Label</th>
                <th scope="col">Source</th>
                <th scope="col">State</th>
              </tr>
            </thead>
            <tbody>
              {${itemsExpr}.map((${rowVar}) => (
                <tr>
                  <td class="fe-mono">{${rowId}}</td>
                  <td><strong>{${rowLabel}}</strong></td>
                  <td class="fe-mono">${sourceLabel}</td>
                  <td><span class="fe-pill fe-pill-accent">Active</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        ${isHexagonal ? `<ul class="fe-grid">${cardList}</ul>` : ""}
      </main>
    </div>
  </div>`;
  }

  return `<header class="fe-store-header">
    <div class="fe-brand">
      <span class="fe-brand-mark" aria-hidden="true">${initial}</span>
      <span>${titleExpr}</span>
    </div>
    <nav class="fe-nav-links" aria-label="Storefront navigation">
      <a href="#catalog">Catalog</a>
      <a href="#categories">Categories</a>
    </nav>
    <div class="fe-actions">
      <input type="search" class="fe-input" placeholder="Search items..." aria-label="Search items" />
      ${ASTRO_THEME_BUTTON}
      <button type="button" class="fe-btn">Account</button>
      <button type="button" class="fe-btn fe-btn-primary">Cart (0)</button>
    </div>
  </header>

  <main id="main-content" class="fe-container">
    <section class="fe-banner">
      <div>
        <span class="fe-pill fe-pill-accent">Storefront Starter</span>
        <h2>Featured Catalog</h2>
        <p class="fe-muted">Wired to ${sourceLabel} with ${blueprint.themePreset} Light/Dark theme.</p>
      </div>
      <a href="#catalog" class="fe-btn fe-btn-primary">Browse Catalog</a>
    </section>

    <div class="fe-filter-bar">
      <div class="fe-actions">
        <span class="fe-pill fe-pill-accent">All</span>
        <span class="fe-pill">Active</span>
      </div>
      <span class="fe-muted">Showing {${itemsExpr}.length} items</span>
    </div>

    <section id="catalog">
      <ul class="fe-grid">
        ${cardList}
      </ul>
    </section>
  </main>

  <footer class="fe-footer">
    <div class="fe-container fe-footer-grid">
      <div>
        <strong>${titleExpr}</strong>
        <p class="fe-muted">Storefront starter shell.</p>
      </div>
      <div>
        <strong>Shop</strong>
        <p class="fe-muted">All Items · Categories</p>
      </div>
      <div>
        <strong>Support</strong>
        <p class="fe-muted">Help Center · Contact</p>
      </div>
      <div>
        <strong>Legal</strong>
        <p class="fe-muted">Privacy · Terms</p>
      </div>
    </div>
  </footer>`;
}

function buildAstroIndexPage(blueprint: ArchitectureBlueprint): string {
  if (blueprint.architecture === "hexagonal") {
    return `---
import { createItemsOverviewContainer } from "../components/pages/home/items-overview/ui/composition-root.js";
import { presentItemsOverview } from "../components/pages/home/items-overview/ui/items-overview.presenter.js";
import ItemCard from "../components/shared/item-card/ItemCard.astro";
import { createLayoutShell } from "../layout/shell.js";
import BaseLayout from "../layouts/BaseLayout.astro";

const shell = createLayoutShell("${blueprint.projectName}");
const { ports } = createItemsOverviewContainer();
const items = await ports.itemRepository.findAll();
const cards = presentItemsOverview(items);
---
<BaseLayout title={shell.appTitle}>
  ${buildAstroBody(blueprint, {
    titleExpr: "{shell.appTitle}",
    itemsExpr: "cards",
    isHexagonal: true,
    sourceLabel: "src/components/pages/home/items-overview",
  })}
</BaseLayout>
`;
  }

  return `---
import { listActiveCatalogItems } from "../features/catalog/index.js";
import BaseLayout from "../layouts/BaseLayout.astro";

const result = listActiveCatalogItems();
const items = result.ok ? result.value : [];
---
<BaseLayout title="${blueprint.projectName}">
  ${buildAstroBody(blueprint, {
    titleExpr: blueprint.projectName,
    itemsExpr: "items",
    isHexagonal: false,
    sourceLabel: "src/features/catalog",
  })}
</BaseLayout>
`;
}

function buildAstroConfig(blueprint: ArchitectureBlueprint): string {
  if (blueprint.styling === "tailwind") {
    return `import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  output: "static",
  vite: {
    plugins: [tailwindcss()],
  },
});
`;
  }

  return `import { defineConfig } from "astro/config";

export default defineConfig({
  output: "static",
});
`;
}

export function generateAstroFiles(blueprint: ArchitectureBlueprint): GeneratorContribution {
  const fontImports = fontsourcePackagesFor("astro", blueprint.fontPreset)
    .map((pkg) => `import "${pkg}";\n`)
    .join("");

  return {
    pkg: {
      scripts: {
        dev: "astro dev",
        build: "astro build",
        preview: "astro preview",
        typecheck: "astro check",
      },
      dependencies: {
        astro: "^5.5.0",
      },
      devDependencies: {
        "@astrojs/check": "^0.9.4",
      },
    },
    files: [
      {
        path: "astro.config.mjs",
        content: buildAstroConfig(blueprint),
      },
      {
        path: "src/env.d.ts",
        content: `/// <reference types="astro/client" />
`,
      },
      {
        path: "src/layouts/BaseLayout.astro",
        content: `---
${fontImports}import "../styles/global.css";

interface Props {
  title: string;
  description?: string;
}

const { title, description = "Generated with create-fe-arch (${blueprint.architecture} / ${blueprint.agenticMode})." } =
  Astro.props;
---
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light dark" />
    <meta name="description" content={description} />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>{title}</title>
    <script is:inline>
      (() => {
        try {
          const t = localStorage.getItem("theme");
          if (t === "light" || t === "dark") document.documentElement.dataset.theme = t;
        } catch {
          /* ignore restricted storage */
        }
      })();
    </script>
  </head>
  <body>
    <a href="#main-content" class="fe-skip-link">Skip to main content</a>
    <slot />
    <script>
      const resolveTheme = () => {
        const stored = localStorage.getItem("theme");
        if (stored === "light" || stored === "dark") return stored;
        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      };
      const syncLabels = () => {
        const current = resolveTheme();
        document.querySelectorAll("[data-theme-label]").forEach((el) => {
          el.textContent = current === "dark" ? "Dark" : "Light";
        });
      };
      syncLabels();
      document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const next = resolveTheme() === "dark" ? "light" : "dark";
          document.documentElement.dataset.theme = next;
          localStorage.setItem("theme", next);
          syncLabels();
        });
      });
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", syncLabels);
    </script>
  </body>
</html>
`,
      },
      {
        path: "src/pages/index.astro",
        content: buildAstroIndexPage(blueprint),
      },
      {
        path: "src/pages/404.astro",
        content: `---
import BaseLayout from "../layouts/BaseLayout.astro";
---
<BaseLayout title="404 — ${blueprint.projectName}" description="Page not found.">
  <main id="main-content" class="fe-container">
    <section class="fe-hero">
      <span class="fe-pill fe-pill-accent">404</span>
      <h1>Page not found</h1>
      <p>The page you requested does not exist or may have been moved.</p>
      <div class="fe-actions">
        <a href="/" class="fe-btn fe-btn-primary">Back to Home</a>
      </div>
    </section>
  </main>
</BaseLayout>
`,
      },
    ],
  };
}
