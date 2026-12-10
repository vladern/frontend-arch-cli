import type { ArchitectureBlueprint } from "../../engine/index.js";
import { fontsourcePackagesFor } from "../styling/styles.js";
import type { GeneratorContribution } from "../types.js";

const ANGULAR_THEME_BUTTON =
  '<button type="button" class="fe-theme-toggle" (click)="toggleTheme()"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"></path></svg><span class="fe-sr-only">Switch theme, current: </span><span>{{ theme() === "dark" ? "Dark" : "Light" }}</span></button>';

function buildAngularTemplate(blueprint: ArchitectureBlueprint, isHexagonal: boolean): string {
  const initial = blueprint.projectName.slice(0, 1).toUpperCase();
  const listSignal = isHexagonal ? "cards()" : "items()";
  const trackExpr = isHexagonal ? "card.id" : "item.id";
  const sourceLabel = isHexagonal
    ? "src/components/pages/home/items-overview"
    : "src/features/catalog";
  const cardLoop = isHexagonal
    ? `@for (card of cards(); track card.id) {
          <app-item-card [card]="card" />
        }`
    : `@for (item of items(); track item.id) {
          <li class="item-card">
            <div class="fe-card-meta">
              <span class="fe-icon-box" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 2 2 7l10 5 10-5-10-5Z"></path>
                  <path d="m2 17 10 5 10-5"></path>
                  <path d="m2 12 10 5 10-5"></path>
                </svg>
              </span>
              <span class="fe-pill fe-pill-accent">
                <span class="fe-dot" aria-hidden="true"></span>
                Active
              </span>
            </div>
            <strong>{{ item.name }}</strong>
            <span class="fe-muted">Starter item wired from ${sourceLabel}.</span>
            <a href="#docs" class="fe-card-link">Inspect {{ item.name }} →</a>
          </li>
        }`;

  if (blueprint.productNature === "marketing") {
    return `<a href="#main-content" class="fe-skip-link">Skip to main content</a>
    <header class="fe-navbar">
      <div class="fe-brand">
        <span class="fe-brand-mark" aria-hidden="true">${initial}</span>
        <span>{{ title() }}</span>
      </div>
      <nav class="fe-nav-links" aria-label="Primary navigation">
        <a href="#features">Features</a>
        <a href="#catalog">Catalog</a>
        <a href="#docs">Architecture</a>
      </nav>
      <div class="fe-actions">
        ${ANGULAR_THEME_BUTTON}
        <a href="#docs" class="fe-btn">Read Docs</a>
        <a href="#catalog" class="fe-btn fe-btn-primary">Get Started</a>
      </div>
    </header>

    <main id="main-content">
      <section class="fe-hero-section">
        <div class="fe-container fe-hero">
          <span class="fe-pill fe-pill-accent">
            <span class="fe-dot" aria-hidden="true"></span>
            ${blueprint.architecture} · ${blueprint.styling} · ${blueprint.fontPreset}
          </span>
          <h1>Build faster with <span class="fe-accent-text">{{ title() }}</span></h1>
          <p>Starter landing template wired to your local domain slice, ready for your own product copy and routes.</p>
          <div class="fe-actions">
            <a href="#catalog" class="fe-btn fe-btn-primary">Explore Starter →</a>
            <a href="#docs" class="fe-btn">Read Architecture</a>
          </div>

          <div class="fe-window">
            <div class="fe-window-bar">
              <div class="fe-window-dots" aria-hidden="true">
                <span></span><span></span><span></span>
              </div>
              <span class="fe-mono">${sourceLabel}</span>
              <span class="fe-pill fe-pill-accent">
                <span class="fe-dot" aria-hidden="true"></span>
                Ready
              </span>
            </div>
            <div class="fe-window-grid">
              <div class="fe-terminal">
                <div class="fe-terminal-line">
                  <strong>$ npx create-fe-arch ${blueprint.projectName}</strong>
                  <span>${blueprint.themePreset}</span>
                </div>
                <div class="fe-terminal-line">
                  <span>✓ Framework</span>
                  <strong>${blueprint.framework}</strong>
                </div>
                <div class="fe-terminal-line">
                  <span>✓ Architecture</span>
                  <strong>${blueprint.architecture}</strong>
                </div>
                <div class="fe-terminal-line">
                  <span>✓ Styling &amp; Fonts</span>
                  <strong>${blueprint.styling} · ${blueprint.fontPreset}</strong>
                </div>
              </div>
              <div class="fe-window-metrics">
                <div class="fe-metric-pair">
                  <div class="fe-metric-box">
                    <span class="fe-muted">Starter Items</span>
                    <strong class="fe-metric-value">{{ ${listSignal}.length }}</strong>
                  </div>
                  <div class="fe-metric-box">
                    <span class="fe-muted">Boundaries</span>
                    <strong class="fe-metric-value">ESLint 9</strong>
                  </div>
                </div>
                <div class="fe-metric-box">
                  <div class="fe-card-meta">
                    <span class="fe-muted">Local Entrypoint</span>
                    <span class="fe-pill fe-pill-accent">
                      <span class="fe-dot" aria-hidden="true"></span>
                      Wired
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="fe-logo-strip" aria-label="Built-in capabilities">
        <div class="fe-container">
          <p class="fe-eyebrow">Built with modern web standards</p>
          <div class="fe-logo-row">
            <span class="fe-logo-item">TypeScript Strict</span>
            <span class="fe-logo-item">ESLint 9 Boundaries</span>
            <span class="fe-logo-item">Self-Hosted Fonts</span>
            <span class="fe-logo-item">Light &amp; Dark Tokens</span>
          </div>
        </div>
      </section>

      <section id="features" class="fe-container fe-section">
        <div class="fe-section-header">
          <h2>Engineered for clarity and speed</h2>
          <p>Every starter item below comes straight from your local domain slice with zero hardcoded stubs.</p>
        </div>
        <div id="catalog">
          <ul class="fe-grid">
            ${cardLoop}
          </ul>
        </div>
      </section>

      <section id="docs" class="fe-container">
        <div class="fe-cta-banner">
          <div>
            <h2>Ready to customize {{ title() }}?</h2>
            <p>Edit your domain slice and design tokens directly—types, boundaries, and tests stay green.</p>
          </div>
          <a href="#catalog" class="fe-btn fe-btn-primary">Open Catalog Overview →</a>
        </div>
      </section>
    </main>

    <footer class="fe-footer">
      <div class="fe-container">
        <div class="fe-footer-grid-5">
          <div>
            <div class="fe-brand">
              <span class="fe-brand-mark" aria-hidden="true">${initial}</span>
              <strong>{{ title() }}</strong>
            </div>
            <p class="fe-muted">Built with Angular Signals and ${blueprint.architecture} boundaries.</p>
            <div class="fe-newsletter-form" role="group" aria-label="Updates signup">
              <label for="fe-newsletter" class="fe-sr-only">Email address</label>
              <input id="fe-newsletter" type="email" class="fe-input" placeholder="you@example.com" />
              <button type="button" class="fe-btn fe-btn-primary">Subscribe</button>
            </div>
          </div>
          <div>
            <strong>Starter</strong>
            <div class="fe-footer-list">
              <a href="#features">Features</a>
              <a href="#catalog">Catalog</a>
              <a href="#docs">Architecture</a>
            </div>
          </div>
          <div>
            <strong>Resources</strong>
            <div class="fe-footer-list">
              <a href="#docs">ARCHITECTURE.md</a>
              <a href="#docs">Guardrails</a>
              <a href="#docs">Vitest Suite</a>
            </div>
          </div>
          <div>
            <strong>Project</strong>
            <div class="fe-footer-list">
              <span>Theme: ${blueprint.themePreset}</span>
              <span>Fonts: ${blueprint.fontPreset}</span>
              <span>CSS: ${blueprint.styling}</span>
            </div>
          </div>
          <div>
            <strong>Standards</strong>
            <div class="fe-footer-list">
              <span>ESLint 9</span>
              <span>Prettier</span>
              <span>WCAG Base</span>
            </div>
          </div>
        </div>
        <div class="fe-footer-bottom">
          <span>{{ title() }} · Starter Template</span>
          <span>${sourceLabel}</span>
        </div>
      </div>
    </footer>`;
  }

  if (blueprint.productNature === "enterprise") {
    const rowExpr = isHexagonal ? "card of cards()" : "item of items()";
    const rowId = isHexagonal ? "card.id" : "item.id";
    const rowLabel = isHexagonal ? "card.label" : "item.name";

    return `<a href="#main-content" class="fe-skip-link">Skip to main content</a>
    <div class="fe-shell">
      <aside class="fe-sidebar">
        <div>
          <div class="fe-brand">
            <span class="fe-brand-mark" aria-hidden="true">${initial}</span>
            <span>{{ title() }}</span>
            <span class="fe-pill">Admin</span>
          </div>
          <nav class="fe-sidebar-nav" aria-label="Sidebar navigation" style="margin-top: 1.5rem">
            <a href="#overview" class="fe-sidebar-link" aria-current="page">Overview</a>
            <a href="#items" class="fe-sidebar-link">Items</a>
            <a href="#audit" class="fe-sidebar-link">Audit Log</a>
            <a href="#settings" class="fe-sidebar-link">Settings</a>
          </nav>
        </div>
        <div class="fe-actions">
          ${ANGULAR_THEME_BUTTON}
          <span class="fe-pill fe-pill-accent">
            <span class="fe-dot" aria-hidden="true"></span>
            ${blueprint.themePreset}
          </span>
        </div>
      </aside>

      <div>
        <header class="fe-topbar">
          <span class="fe-mono">Home / Items Overview</span>
          <div class="fe-actions">
            <div class="fe-search-wrap">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>
              <input type="search" placeholder="Search records..." aria-label="Search records" />
            </div>
            <button type="button" class="fe-btn" aria-label="Notifications">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path></svg>
            </button>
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
          <section id="overview" class="fe-kpi-grid">
            <div class="fe-kpi-card">
              <div>
                <span class="fe-muted">Active Items</span>
                <strong class="fe-kpi-value">{{ ${listSignal}.length }}</strong>
              </div>
              <span class="fe-icon-box" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="4" rx="1"></rect><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"></path></svg>
              </span>
            </div>
            <div class="fe-kpi-card">
              <div>
                <span class="fe-muted">Architecture</span>
                <strong class="fe-kpi-value">${blueprint.architecture}</strong>
              </div>
              <span class="fe-icon-box" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2 2 7l10 5 10-5-10-5Z"></path><path d="m2 17 10 5 10-5"></path></svg>
              </span>
            </div>
            <div class="fe-kpi-card">
              <div>
                <span class="fe-muted">Styling</span>
                <strong class="fe-kpi-value">${blueprint.styling}</strong>
              </div>
              <span class="fe-icon-box" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v18"></path><path d="M3 12h18"></path></svg>
              </span>
            </div>
          </section>

          <section id="items" class="fe-table-panel">
            <div class="fe-table-header">
              <div>
                <h1>Items Overview</h1>
                <span class="fe-muted">Starter inventory records from ${sourceLabel}.</span>
              </div>
              <div class="fe-actions">
                <input type="search" class="fe-input" placeholder="Filter items..." aria-label="Filter items" />
                <button type="button" class="fe-btn fe-btn-primary">+ New Item</button>
              </div>
            </div>
            <div class="fe-table-wrap">
              <table class="fe-table">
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
                  @for (${rowExpr}; track ${trackExpr}) {
                    <tr>
                      <td class="fe-mono">{{ ${rowId} }}</td>
                      <td><strong>{{ ${rowLabel} }}</strong></td>
                      <td class="fe-mono">${sourceLabel}</td>
                      <td>
                        <span class="fe-pill fe-pill-accent">
                          <span class="fe-dot" aria-hidden="true"></span>
                          Active
                        </span>
                      </td>
                      <td>
                        <button type="button" class="fe-btn" aria-label="Item actions">•••</button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>

          ${isHexagonal ? `<ul class="fe-grid">${cardLoop}</ul>` : ""}
        </main>
      </div>
    </div>`;
  }

  const storefrontCards = isHexagonal
    ? cardLoop
    : `@for (item of items(); track item.id) {
          <li class="item-card">
            <div class="fe-product-media" aria-hidden="true">
              <span class="fe-card-badge">Starter</span>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <rect x="3" y="3" width="18" height="18" rx="3"></rect>
                <path d="M3 9h18"></path>
                <path d="M9 21V9"></path>
              </svg>
            </div>
            <div class="fe-card-meta">
              <strong>{{ item.name }}</strong>
              <span class="fe-pill fe-pill-accent">
                <span class="fe-dot" aria-hidden="true"></span>
                Active
              </span>
            </div>
            <span class="fe-muted">Starter item wired from ${sourceLabel}.</span>
            <div class="fe-card-meta">
              <strong class="fe-price">$0.00</strong>
              <button type="button" class="fe-btn fe-btn-primary">Add to Cart</button>
            </div>
          </li>
        }`;

  return `<a href="#main-content" class="fe-skip-link">Skip to main content</a>
  <header class="fe-store-header">
      <div class="fe-brand">
        <span class="fe-brand-mark" aria-hidden="true">${initial}</span>
        <span>{{ title() }}</span>
      </div>
      <nav class="fe-nav-links" aria-label="Storefront navigation">
        <a href="#catalog">Catalog</a>
        <a href="#categories">Categories</a>
        <a href="#featured">Featured</a>
      </nav>
      <div class="fe-actions">
        <div class="fe-search-wrap">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>
          <input type="search" placeholder="Search items..." aria-label="Search items" />
          <kbd class="fe-kbd">/</kbd>
        </div>
        ${ANGULAR_THEME_BUTTON}
        <button type="button" class="fe-btn">Account</button>
        <button type="button" class="fe-btn fe-btn-primary">Cart (0)</button>
      </div>
    </header>

    <main id="main-content" class="fe-container">
      <section id="featured" class="fe-banner">
        <div>
          <span class="fe-pill fe-pill-accent">
            <span class="fe-dot" aria-hidden="true"></span>
            Storefront Starter
          </span>
          <h1>Featured Catalog</h1>
          <p class="fe-muted">Wired to ${sourceLabel} with ${blueprint.themePreset} Light/Dark tokens and ${blueprint.fontPreset} typography.</p>
        </div>
        <a href="#catalog" class="fe-btn fe-btn-primary">Browse Catalog →</a>
      </section>

      <div id="categories" class="fe-filter-bar">
        <div class="fe-actions">
          <span class="fe-pill fe-pill-accent">All</span>
          <span class="fe-pill">Active</span>
          <span class="fe-pill">Featured</span>
        </div>
        <div class="fe-actions">
          <span class="fe-muted">Showing {{ ${listSignal}.length }} items</span>
          <select class="fe-select" aria-label="Sort items">
            <option>Sort: Featured</option>
            <option>Name: A-Z</option>
          </select>
        </div>
      </div>

      <section id="catalog">
        <ul class="fe-grid">
          ${storefrontCards}
        </ul>
      </section>
    </main>

    <footer class="fe-footer">
      <div class="fe-container">
        <div class="fe-footer-grid">
          <div>
            <strong>{{ title() }}</strong>
            <div class="fe-footer-list">
              <a href="#catalog">All Items</a>
              <a href="#categories">Categories</a>
            </div>
          </div>
          <div>
            <strong>Architecture</strong>
            <div class="fe-footer-list">
              <span>${blueprint.architecture}</span>
              <span>${blueprint.styling}</span>
            </div>
          </div>
          <div>
            <strong>Support</strong>
            <div class="fe-footer-list">
              <a href="#featured">Documentation</a>
              <a href="#catalog">Starter Guide</a>
            </div>
          </div>
          <div>
            <strong>Policies</strong>
            <div class="fe-footer-list">
              <span>Privacy</span>
              <span>Terms</span>
            </div>
          </div>
        </div>
        <div class="fe-footer-bottom">
          <span>{{ title() }} · Storefront Starter</span>
          <span>${sourceLabel}</span>
        </div>
      </div>
    </footer>`;
}

function buildAngularAppComponent(blueprint: ArchitectureBlueprint): string {
  const themeHelper = `function resolveInitialTheme(): "light" | "dark" {
  if (typeof window === "undefined") {
    return "light";
  }
  const stored = localStorage.getItem("theme");
  if (stored === "light" || stored === "dark") {
    return stored;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}`;

  const themeMethods = `  readonly theme = signal<"light" | "dark">(resolveInitialTheme());

  toggleTheme(): void {
    const next = this.theme() === "dark" ? "light" : "dark";
    this.theme.set(next);
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = next;
    }
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("theme", next);
    }
  }`;

  if (blueprint.architecture === "hexagonal") {
    return `import { Component, type OnInit, inject, signal } from "@angular/core";
import {
  ITEM_REPOSITORY,
  provideItemsOverview,
} from "../components/pages/home/items-overview/ui/composition-root.js";
import { presentItemsOverview } from "../components/pages/home/items-overview/ui/items-overview.presenter.js";
import { ItemCardComponent } from "../components/shared/item-card/item-card.component.js";
import type { ItemCardProps } from "../components/shared/item-card/item-card.model.js";
import { createLayoutShell } from "../layout/shell.js";

${themeHelper}

@Component({
  selector: "app-root",
  standalone: true,
  imports: [ItemCardComponent],
  providers: [provideItemsOverview()],
  template: \`
    ${buildAngularTemplate(blueprint, true)}
  \`,
})
export class AppComponent implements OnInit {
  private readonly itemRepository = inject(ITEM_REPOSITORY);
  private readonly shell = createLayoutShell("${blueprint.projectName}");

  readonly title = signal(this.shell.appTitle);
  readonly cards = signal<readonly ItemCardProps[]>([]);
${themeMethods}

  async ngOnInit(): Promise<void> {
    const items = await this.itemRepository.findAll();
    this.cards.set(presentItemsOverview(items));
  }
}
`;
  }

  return `import { Component, signal } from "@angular/core";
import { type CatalogItem, listActiveCatalogItems } from "../features/catalog/index.js";

${themeHelper}

@Component({
  selector: "app-root",
  standalone: true,
  template: \`
    ${buildAngularTemplate(blueprint, false)}
  \`,
})
export class AppComponent {
  readonly title = signal("${blueprint.projectName}");
  readonly items = signal<readonly CatalogItem[]>(
    (() => {
      const result = listActiveCatalogItems();
      return result.ok ? result.value : [];
    })(),
  );
${themeMethods}
}
`;
}

export function generateAngularFiles(blueprint: ArchitectureBlueprint): GeneratorContribution {
  const fontStylePaths = fontsourcePackagesFor("angular", blueprint.fontPreset).map(
    (pkg) => `node_modules/${pkg}/index.css`,
  );

  const angularJson = {
    $schema: "./node_modules/@angular/cli/lib/config/schema.json",
    version: 1,
    newProjectRoot: "projects",
    projects: {
      [blueprint.projectName]: {
        projectType: "application",
        root: "",
        sourceRoot: "src",
        architect: {
          build: {
            builder: "@angular-devkit/build-angular:application",
            options: {
              outputPath: "dist",
              index: "src/index.html",
              browser: "src/main.ts",
              tsConfig: "tsconfig.json",
              assets: [{ glob: "**/*", input: "public" }],
              styles: [...fontStylePaths, "src/styles.css"],
            },
          },
        },
      },
    },
  };

  return {
    pkg: {
      scripts: {
        dev: "ng serve",
        build: "ng build",
        typecheck: "tsc --noEmit",
      },
      dependencies: {
        "@angular/common": "^19.2.0",
        "@angular/compiler": "^19.2.0",
        "@angular/core": "^19.2.0",
        "@angular/platform-browser": "^19.2.0",
        "@angular/router": "^19.2.0",
        rxjs: "^7.8.2",
      },
      devDependencies: {
        "@angular-devkit/build-angular": "^19.2.0",
        "@angular/cli": "^19.2.0",
        "@angular/compiler-cli": "^19.2.0",
      },
    },
    files: [
      {
        path: "angular.json",
        content: `${JSON.stringify(angularJson, null, 2)}\n`,
      },
      {
        path: "src/index.html",
        content: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <meta name="description" content="Generated with create-fe-arch (${blueprint.architecture} / ${blueprint.agenticMode})" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <title>${blueprint.projectName}</title>
    <script>
      (() => {
        try {
          const t = localStorage.getItem("theme");
          if (t === "light" || t === "dark") document.documentElement.dataset.theme = t;
        } catch {}
      })();
    </script>
  </head>
  <body>
    <app-root></app-root>
  </body>
</html>
`,
      },
      {
        path: "src/app/app.config.ts",
        content: `import type { ApplicationConfig } from "@angular/core";
import { provideRouter } from "@angular/router";
import { NotFoundComponent } from "./not-found.component.js";

export const appConfig: ApplicationConfig = {
  providers: [provideRouter([{ path: "**", component: NotFoundComponent }])],
};
`,
      },
      {
        path: "src/app/not-found.component.ts",
        content: `import { Component } from "@angular/core";

@Component({
  selector: "app-not-found",
  standalone: true,
  template: \`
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
  \`,
})
export class NotFoundComponent {}
`,
      },
      {
        path: "src/app/app.component.ts",
        content: buildAngularAppComponent(blueprint),
      },
      {
        path: "src/main.ts",
        content: `import { bootstrapApplication } from "@angular/platform-browser";
import { AppComponent } from "./app/app.component.js";
import { appConfig } from "./app/app.config.js";

bootstrapApplication(AppComponent, appConfig).catch((error: unknown) => {
  console.error(error);
});
`,
      },
    ],
  };
}
