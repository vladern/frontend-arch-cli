import type { ArchitectureBlueprint } from "../../engine/index.js";
import { fontsourcePackagesFor } from "../styling/styles.js";
import type { GeneratorContribution } from "../types.js";

const ANGULAR_THEME_BUTTON =
  '<button type="button" class="fe-theme-toggle" (click)="toggleTheme()" aria-label="Toggle color theme">{{ theme() === "dark" ? "Dark" : "Light" }}</button>';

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
            <div class="fe-card-media" aria-hidden="true"></div>
            <div class="fe-card-meta">
              <strong>{{ item.name }}</strong>
              <span class="fe-pill fe-pill-accent">Active</span>
            </div>
            <span class="fe-muted">Starter item from ${sourceLabel}.</span>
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
        <a href="#docs">Docs</a>
      </nav>
      <div class="fe-actions">
        ${ANGULAR_THEME_BUTTON}
        <a href="#catalog" class="fe-btn fe-btn-primary">Get Started</a>
      </div>
    </header>

    <main id="main-content" class="fe-container">
      <section class="fe-hero">
        <span class="fe-pill fe-pill-accent">${blueprint.architecture} · ${blueprint.styling} · ${blueprint.themePreset}</span>
        <h1>{{ title() }}</h1>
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
          ${cardLoop}
        </ul>
      </section>
    </main>

    <footer class="fe-footer">
      <div class="fe-container fe-footer-grid">
        <div>
          <strong>{{ title() }}</strong>
          <p class="fe-muted">Built with Angular Signals.</p>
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
            <a href="#settings" class="fe-sidebar-link">Settings</a>
          </nav>
        </div>
        <div class="fe-actions">
          ${ANGULAR_THEME_BUTTON}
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
              <strong>{{ ${listSignal}.length }}</strong>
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
                @for (${rowExpr}; track ${trackExpr}) {
                  <tr>
                    <td class="fe-mono">{{ ${rowId} }}</td>
                    <td><strong>{{ ${rowLabel} }}</strong></td>
                    <td class="fe-mono">${sourceLabel}</td>
                    <td><span class="fe-pill fe-pill-accent">Active</span></td>
                  </tr>
                }
              </tbody>
            </table>
          </section>

          ${isHexagonal ? `<ul class="fe-grid">${cardLoop}</ul>` : ""}
        </main>
      </div>
    </div>`;
  }

  return `<a href="#main-content" class="fe-skip-link">Skip to main content</a>
  <header class="fe-store-header">
      <div class="fe-brand">
        <span class="fe-brand-mark" aria-hidden="true">${initial}</span>
        <span>{{ title() }}</span>
      </div>
      <nav class="fe-nav-links" aria-label="Storefront navigation">
        <a href="#catalog">Catalog</a>
        <a href="#categories">Categories</a>
      </nav>
      <div class="fe-actions">
        <input type="search" class="fe-input" placeholder="Search items..." aria-label="Search items" />
        ${ANGULAR_THEME_BUTTON}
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
        <span class="fe-muted">Showing {{ ${listSignal}.length }} items</span>
      </div>

      <section id="catalog">
        <ul class="fe-grid">
          ${cardLoop}
        </ul>
      </section>
    </main>

    <footer class="fe-footer">
      <div class="fe-container fe-footer-grid">
        <div>
          <strong>{{ title() }}</strong>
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
