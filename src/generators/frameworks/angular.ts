import type { ArchitectureBlueprint } from "../../engine/index.js";
import { buildAngularStorefrontArtworkTemplate, fontsourcePackagesFor } from "../styling/styles.js";
import type { GeneratorContribution, VirtualFile } from "../types.js";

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
    return `<header class="fe-navbar">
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
                    <strong class="fe-metric-value">ESLint 10</strong>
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
            <span class="fe-logo-item">ESLint 10 Boundaries</span>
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
              <span>ESLint 10</span>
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
          <nav class="fe-sidebar-nav" aria-label="Sidebar navigation">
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

  const visibleSignal =
    blueprint.productNature === "saas"
      ? isHexagonal
        ? "filteredCards()"
        : "filteredItems()"
      : listSignal;

  const storefrontCards = isHexagonal
    ? `@for (card of filteredCards(); track card.id) {
            <app-item-card [card]="card" (addToCart)="addToCart()" />
          }`
    : `@for (item of filteredItems(); track item.id) {
            <li>
              <article class="fe-product-card">
                <div class="fe-product-media" aria-hidden="true">
                  <span class="fe-card-badge">{{ item.category ?? "Workspace" }}</span>
                  ${buildAngularStorefrontArtworkTemplate("item.visual")}
                </div>
                <div class="fe-product-body">
                  <h3 class="fe-product-title">{{ item.name }}</h3>
                  <p class="fe-muted fe-product-summary">
                    {{ item.summary ?? "Modular hardware engineered for focused daily workflows." }}
                  </p>
                  <footer class="fe-product-footer">
                    <strong class="fe-price">&#36;{{ item.price ?? 49 }}</strong>
                    <button type="button" class="fe-btn fe-btn-cart" (click)="addToCart()">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="8" cy="21" r="1"></circle><circle cx="19" cy="21" r="1"></circle><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path></svg>
                      <span>Add to Cart</span>
                    </button>
                  </footer>
                </div>
              </article>
            </li>
          }`;

  return `<header class="fe-store-header">
      <div class="fe-brand">
        <span class="fe-brand-mark" aria-hidden="true">${initial}</span>
        <span>{{ title() }}</span>
      </div>
      <nav class="fe-nav-links" aria-label="Storefront navigation">
        <a href="#catalog">Catalog</a>
        <a href="#categories">Categories</a>
        <a href="#featured">Deals</a>
      </nav>
      <div class="fe-search-wrap">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>
        <input
          type="search"
          [value]="query()"
          (input)="onSearch($event)"
          placeholder="Search products..."
          aria-label="Search products"
        />
        <kbd class="fe-kbd" aria-hidden="true">/</kbd>
      </div>
      <div class="fe-actions">
        ${ANGULAR_THEME_BUTTON}
        <button type="button" class="fe-icon-btn" aria-label="Account">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M20 21a8 8 0 0 0-16 0"></path></svg>
        </button>
        <button type="button" class="fe-cart-btn" [attr.aria-label]="'Shopping cart with ' + cartCount() + ' items'">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="8" cy="21" r="1"></circle><circle cx="19" cy="21" r="1"></circle><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path></svg>
          <span>Cart</span>
          <span class="fe-cart-count" aria-live="polite">{{ cartCount() }}</span>
        </button>
      </div>
    </header>

    <main id="main-content" class="fe-container">
      <section id="featured" class="fe-banner">
        <div>
          <span class="fe-pill fe-pill-accent">
            <span class="fe-dot" aria-hidden="true"></span>
            Seasonal Release
          </span>
          <h1>Curated workspace essentials ready to ship</h1>
          <p class="fe-muted">Wired to ${sourceLabel} with ${blueprint.themePreset} Light/Dark tokens and ${blueprint.fontPreset} typography.</p>
        </div>
        <a href="#catalog" class="fe-btn fe-btn-primary">Explore Deals →</a>
      </section>

      <div id="categories" class="fe-filter-bar">
        <div class="fe-actions" role="group" aria-label="Filter by category">
          @for (cat of categories; track cat) {
            <button
              type="button"
              class="fe-chip"
              [class.is-active]="selectedCategory() === cat"
              [attr.aria-pressed]="selectedCategory() === cat"
              (click)="setCategory(cat)"
            >
              {{ cat }}
            </button>
          }
        </div>
        <div class="fe-actions">
          <span class="fe-muted" aria-live="polite">
            Showing {{ ${visibleSignal}.length }} {{ ${visibleSignal}.length === 1 ? "item" : "items" }}
          </span>
          <label class="fe-sort-label" for="fe-sort">
            <span>Sort by:</span>
            <select id="fe-sort" class="fe-select" [value]="sortBy()" (change)="onSortChange($event)">
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A-Z</option>
            </select>
          </label>
        </div>
      </div>

      <section id="catalog">
        @if (${visibleSignal}.length === 0) {
          <div class="fe-empty-state">
            <p>No starter products matched your current filter.</p>
            <button type="button" class="fe-btn" (click)="resetFilters()">Reset filters</button>
          </div>
        } @else {
          <ul class="fe-store-grid">
            ${storefrontCards}
          </ul>
        }
      </section>
    </main>

    <footer class="fe-footer">
      <div class="fe-container">
        <div class="fe-footer-grid">
          <div>
            <strong>Shop</strong>
            <div class="fe-footer-list">
              <a href="#catalog">All Products</a>
              <a href="#categories">Hardware</a>
              <a href="#categories">Workspace</a>
              <a href="#categories">Audio</a>
            </div>
          </div>
          <div>
            <strong>Customer Support</strong>
            <div class="fe-footer-list">
              <a href="#featured">Shipping &amp; Delivery</a>
              <a href="#featured">Returns &amp; Warranty</a>
              <a href="#catalog">Catalog Status</a>
            </div>
          </div>
          <div>
            <strong>Architecture</strong>
            <div class="fe-footer-list">
              <span>Pattern: ${blueprint.architecture}</span>
              <span>Styling: ${blueprint.styling}</span>
              <span>Theme: ${blueprint.themePreset}</span>
            </div>
          </div>
          <div>
            <strong>Policies</strong>
            <div class="fe-footer-list">
              <span>Privacy Policy</span>
              <span>Terms of Service</span>
              <span>Accessibility</span>
            </div>
          </div>
        </div>
        <div class="fe-footer-bottom">
          <span>{{ title() }} · Storefront Starter</span>
          <div class="fe-badge-row">
            <span class="fe-footer-badge">${blueprint.framework}</span>
            <span class="fe-footer-badge">${blueprint.architecture}</span>
            <span class="fe-footer-badge">${blueprint.styling}</span>
            <span class="fe-footer-badge">${blueprint.themePreset}</span>
          </div>
        </div>
      </div>
    </footer>`;
}

function buildAngularThemeToggleFiles(): readonly VirtualFile[] {
  return [
    {
      path: "src/layout/theme-toggle/theme-toggle.component.ts",
      content: `import { Component, signal } from "@angular/core";

function resolveInitialTheme(): "light" | "dark" {
  if (typeof window === "undefined") {
    return "light";
  }
  const stored = localStorage.getItem("theme");
  if (stored === "light" || stored === "dark") {
    return stored;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

@Component({
  selector: "app-theme-toggle",
  standalone: true,
  templateUrl: "./theme-toggle.component.html",
  styleUrl: "./theme-toggle.component.css",
})
export class ThemeToggleComponent {
  readonly theme = signal<"light" | "dark">(resolveInitialTheme());

  toggleTheme(): void {
    const next = this.theme() === "dark" ? "light" : "dark";
    this.theme.set(next);
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = next;
    }
    if (typeof localStorage !== "undefined") {
      localStorage.setItem("theme", next);
    }
  }
}
`,
    },
    {
      path: "src/layout/theme-toggle/theme-toggle.component.html",
      content: `<button type="button" class="fe-theme-toggle" (click)="toggleTheme()">
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="4"></circle>
    <path
      d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"
    ></path>
  </svg>
  <span class="fe-sr-only">Switch theme, current: </span>
  <span>{{ theme() === "dark" ? "Dark" : "Light" }}</span>
</button>
`,
    },
    {
      path: "src/layout/theme-toggle/theme-toggle.component.css",
      content: `:host {
  display: inline-flex;
}
`,
    },
  ];
}

function buildAngularHexSectionFiles(blueprint: ArchitectureBlueprint): readonly VirtualFile[] {
  const sourceLabel = "src/components/pages/home/items-overview";
  const basePath = "src/components/pages/home/items-overview/ui/items-overview.section";
  const cssFile: VirtualFile = {
    path: `${basePath}.css`,
    content: `:host {
  display: block;
}
`,
  };

  if (blueprint.productNature === "saas") {
    return [
      {
        path: `${basePath}.ts`,
        content: `import { Component, computed, inject, signal, type OnInit } from "@angular/core";
import { ItemCardComponent } from "../../../../shared/item-card/item-card.component";
import { StorefrontStateService } from "../../../../shared/storefront-state/storefront-state.service";
import { applyItemCriteria, type ItemSortOrder } from "../domain/criteria/item-criteria";
import type { Item } from "../domain/entities/item";
import { ITEMS_FINDER } from "./composition-root";
import { presentItemsOverview } from "./items-overview.presenter";

@Component({
  selector: "app-items-overview-section",
  standalone: true,
  imports: [ItemCardComponent],
  templateUrl: "./items-overview.section.html",
  styleUrl: "./items-overview.section.css",
})
export class ItemsOverviewSectionComponent implements OnInit {
  private readonly itemsFinder = inject(ITEMS_FINDER);
  private readonly storefrontState = inject(StorefrontStateService);

  readonly categories = ["All", "Workspace", "Hardware", "Audio"] as const;
  readonly domainItems = signal<readonly Item[]>([]);
  readonly selectedCategory = signal("All");
  readonly sortBy = signal<ItemSortOrder>("featured");

  readonly filteredCards = computed(() => {
    const matched = applyItemCriteria(this.domainItems(), {
      category: this.selectedCategory(),
      query: this.storefrontState.query(),
      sortBy: this.sortBy(),
    });
    return presentItemsOverview(matched);
  });

  async ngOnInit(): Promise<void> {
    this.domainItems.set(await this.itemsFinder.run());
  }

  setCategory(category: string): void {
    this.selectedCategory.set(category);
  }

  onSortChange(event: Event): void {
    const target = event.target as HTMLSelectElement | null;
    this.sortBy.set((target?.value as ItemSortOrder) ?? "featured");
  }

  resetFilters(): void {
    this.storefrontState.setQuery("");
    this.selectedCategory.set("All");
  }

  addToCart(): void {
    this.storefrontState.addToCart();
  }
}
`,
      },
      {
        path: `${basePath}.html`,
        content: `<section id="featured" class="fe-banner">
  <div>
    <span class="fe-pill fe-pill-accent">
      <span class="fe-dot" aria-hidden="true"></span>
      Seasonal Release
    </span>
    <h1>Curated workspace essentials ready to ship</h1>
    <p class="fe-muted">
      Wired to ${sourceLabel} with ${blueprint.themePreset} Light/Dark tokens and ${blueprint.fontPreset} typography.
    </p>
  </div>
  <a href="#catalog" class="fe-btn fe-btn-primary">Explore Deals →</a>
</section>

<div id="categories" class="fe-filter-bar">
  <div class="fe-actions" role="group" aria-label="Filter by category">
    @for (cat of categories; track cat) {
      <button
        type="button"
        class="fe-chip"
        [class.is-active]="selectedCategory() === cat"
        [attr.aria-pressed]="selectedCategory() === cat"
        (click)="setCategory(cat)"
      >
        {{ cat }}
      </button>
    }
  </div>
  <div class="fe-actions">
    <span class="fe-muted" aria-live="polite">
      Showing {{ filteredCards().length }} {{ filteredCards().length === 1 ? "item" : "items" }}
    </span>
    <label class="fe-sort-label" for="fe-sort">
      <span>Sort by:</span>
      <select id="fe-sort" class="fe-select" [value]="sortBy()" (change)="onSortChange($event)">
        <option value="featured">Featured</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
        <option value="name-asc">Name: A-Z</option>
      </select>
    </label>
  </div>
</div>

<section id="catalog">
  @if (filteredCards().length === 0) {
    <div class="fe-empty-state">
      <p>No starter products matched your current filter.</p>
      <button type="button" class="fe-btn" (click)="resetFilters()">Reset filters</button>
    </div>
  } @else {
    <ul class="fe-store-grid">
      @for (card of filteredCards(); track card.id) {
        <app-item-card [card]="card" (addToCart)="addToCart()" />
      }
    </ul>
  }
</section>
`,
      },
      cssFile,
    ];
  }

  if (blueprint.productNature === "enterprise") {
    return [
      {
        path: `${basePath}.ts`,
        content: `import { Component, inject, signal, type OnInit } from "@angular/core";
import { ItemCardComponent } from "../../../../shared/item-card/item-card.component";
import type { ItemCardProps } from "../../../../shared/item-card/item-card.model";
import { ITEMS_FINDER } from "./composition-root";
import { presentItemsOverview } from "./items-overview.presenter";

@Component({
  selector: "app-items-overview-section",
  standalone: true,
  imports: [ItemCardComponent],
  templateUrl: "./items-overview.section.html",
  styleUrl: "./items-overview.section.css",
})
export class ItemsOverviewSectionComponent implements OnInit {
  private readonly itemsFinder = inject(ITEMS_FINDER);
  readonly cards = signal<readonly ItemCardProps[]>([]);

  async ngOnInit(): Promise<void> {
    const items = await this.itemsFinder.run();
    this.cards.set(presentItemsOverview(items));
  }
}
`,
      },
      {
        path: `${basePath}.html`,
        content: `<section id="overview" class="fe-kpi-grid">
  <div class="fe-kpi-card">
    <div>
      <span class="fe-muted">Active Items</span>
      <strong class="fe-kpi-value">{{ cards().length }}</strong>
    </div>
    <span class="fe-icon-box" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="4" rx="1"></rect><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"></path></svg>
    </span>
  </div>
  <div class="fe-kpi-card">
    <div>
      <span class="fe-muted">Architecture</span>
      <strong class="fe-kpi-value">hexagonal</strong>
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
        @for (card of cards(); track card.id) {
          <tr>
            <td class="fe-mono">{{ card.id }}</td>
            <td><strong>{{ card.label }}</strong></td>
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

<ul class="fe-grid">
  @for (card of cards(); track card.id) {
    <app-item-card [card]="card" />
  }
</ul>
`,
      },
      cssFile,
    ];
  }

  return [
    {
      path: `${basePath}.ts`,
      content: `import { Component, inject, input, signal, type OnInit } from "@angular/core";
import { ItemCardComponent } from "../../../../shared/item-card/item-card.component";
import type { ItemCardProps } from "../../../../shared/item-card/item-card.model";
import { ITEMS_FINDER } from "./composition-root";
import { presentItemsOverview } from "./items-overview.presenter";

@Component({
  selector: "app-items-overview-section",
  standalone: true,
  imports: [ItemCardComponent],
  templateUrl: "./items-overview.section.html",
  styleUrl: "./items-overview.section.css",
})
export class ItemsOverviewSectionComponent implements OnInit {
  private readonly itemsFinder = inject(ITEMS_FINDER);
  readonly title = input("${blueprint.projectName}");
  readonly cards = signal<readonly ItemCardProps[]>([]);

  async ngOnInit(): Promise<void> {
    const items = await this.itemsFinder.run();
    this.cards.set(presentItemsOverview(items));
  }
}
`,
    },
    {
      path: `${basePath}.html`,
      content: `<section class="fe-hero-section">
  <div class="fe-container fe-hero">
    <span class="fe-pill fe-pill-accent">
      <span class="fe-dot" aria-hidden="true"></span>
      hexagonal · ${blueprint.styling} · ${blueprint.fontPreset}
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
            <strong>angular</strong>
          </div>
          <div class="fe-terminal-line">
            <span>✓ Architecture</span>
            <strong>hexagonal</strong>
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
              <strong class="fe-metric-value">{{ cards().length }}</strong>
            </div>
            <div class="fe-metric-box">
              <span class="fe-muted">Boundaries</span>
              <strong class="fe-metric-value">ESLint 10</strong>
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
      <span class="fe-logo-item">ESLint 10 Boundaries</span>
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
      @for (card of cards(); track card.id) {
        <app-item-card [card]="card" />
      }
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
`,
    },
    cssFile,
  ];
}

function buildAngularHexRootTemplate(blueprint: ArchitectureBlueprint): string {
  const initial = blueprint.projectName.slice(0, 1).toUpperCase();
  const sourceLabel = "src/components/pages/home/items-overview";

  if (blueprint.productNature === "marketing") {
    return `<header class="fe-navbar">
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
        <app-theme-toggle />
        <a href="#docs" class="fe-btn">Read Docs</a>
        <a href="#catalog" class="fe-btn fe-btn-primary">Get Started</a>
      </div>
    </header>

    <main id="main-content">
      <router-outlet />
    </main>

    <footer class="fe-footer">
      <div class="fe-container">
        <div class="fe-footer-grid-5">
          <div>
            <div class="fe-brand">
              <span class="fe-brand-mark" aria-hidden="true">${initial}</span>
              <strong>{{ title() }}</strong>
            </div>
            <p class="fe-muted">Built with Angular Signals and hexagonal boundaries.</p>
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
              <span>ESLint 10</span>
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
    return `<div class="fe-shell">
      <aside class="fe-sidebar">
        <div>
          <div class="fe-brand">
            <span class="fe-brand-mark" aria-hidden="true">${initial}</span>
            <span>{{ title() }}</span>
            <span class="fe-pill">Admin</span>
          </div>
          <nav class="fe-sidebar-nav" aria-label="Sidebar navigation">
            <a href="#overview" class="fe-sidebar-link" aria-current="page">Overview</a>
            <a href="#items" class="fe-sidebar-link">Items</a>
            <a href="#audit" class="fe-sidebar-link">Audit Log</a>
            <a href="#settings" class="fe-sidebar-link">Settings</a>
            <a routerLink="/login" class="fe-sidebar-link">Sign out</a>
          </nav>
        </div>
        <div class="fe-actions">
          <app-theme-toggle />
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
              <input id="fe-record-search" name="q" type="search" placeholder="Search records..." aria-label="Search records" />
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
          <router-outlet />
        </main>
      </div>
    </div>`;
  }

  return `<header class="fe-store-header">
      <div class="fe-brand">
        <span class="fe-brand-mark" aria-hidden="true">${initial}</span>
        <span>{{ title() }}</span>
      </div>
      <nav class="fe-nav-links" aria-label="Storefront navigation">
        <a href="#catalog">Catalog</a>
        <a href="#categories">Categories</a>
        <a href="#featured">Deals</a>
      </nav>
      <div class="fe-search-wrap">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>
        <input
          id="fe-store-search"
          name="q"
          type="search"
          [value]="query()"
          (input)="onSearch($event)"
          placeholder="Search products..."
          aria-label="Search products"
        />
        <kbd class="fe-kbd" aria-hidden="true">/</kbd>
      </div>
      <div class="fe-actions">
        <app-theme-toggle />
        <button type="button" class="fe-icon-btn" aria-label="Account">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M20 21a8 8 0 0 0-16 0"></path></svg>
        </button>
        <button type="button" class="fe-cart-btn" [attr.aria-label]="'Shopping cart with ' + cartCount() + ' items'">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="8" cy="21" r="1"></circle><circle cx="19" cy="21" r="1"></circle><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path></svg>
          <span>Cart</span>
          <span class="fe-cart-count" aria-live="polite">{{ cartCount() }}</span>
        </button>
      </div>
    </header>

    <main id="main-content" class="fe-container">
      <router-outlet />
    </main>

    <footer class="fe-footer">
      <div class="fe-container">
        <div class="fe-footer-grid">
          <div>
            <strong>Shop</strong>
            <div class="fe-footer-list">
              <a href="#catalog">All Products</a>
              <a href="#categories">Hardware</a>
              <a href="#categories">Workspace</a>
              <a href="#categories">Audio</a>
            </div>
          </div>
          <div>
            <strong>Customer Support</strong>
            <div class="fe-footer-list">
              <a href="#featured">Shipping &amp; Delivery</a>
              <a href="#featured">Returns &amp; Warranty</a>
              <a href="#catalog">Catalog Status</a>
            </div>
          </div>
          <div>
            <strong>Architecture</strong>
            <div class="fe-footer-list">
              <span>Pattern: hexagonal</span>
              <span>Styling: ${blueprint.styling}</span>
              <span>Theme: ${blueprint.themePreset}</span>
            </div>
          </div>
          <div>
            <strong>Policies</strong>
            <div class="fe-footer-list">
              <span>Privacy Policy</span>
              <span>Terms of Service</span>
              <span>Accessibility</span>
            </div>
          </div>
        </div>
        <div class="fe-footer-bottom">
          <span>{{ title() }} · Storefront Starter</span>
          <div class="fe-badge-row">
            <span class="fe-footer-badge">angular</span>
            <span class="fe-footer-badge">hexagonal</span>
            <span class="fe-footer-badge">${blueprint.styling}</span>
            <span class="fe-footer-badge">${blueprint.themePreset}</span>
          </div>
        </div>
      </div>
    </footer>`;
}

const ANGULAR_THEME_HELPERS = `function resolveInitialTheme(): "light" | "dark" {
  if (typeof window === "undefined") {
    return "light";
  }
  const stored = localStorage.getItem("theme");
  if (stored === "light" || stored === "dark") {
    return stored;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}`;

const ANGULAR_THEME_METHODS = `  readonly theme = signal<"light" | "dark">(resolveInitialTheme());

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

function buildAngularHexShellFiles(blueprint: ArchitectureBlueprint): readonly VirtualFile[] {
  const isEnterprise = blueprint.productNature === "enterprise";
  const isSaas = blueprint.productNature === "saas";

  if (isEnterprise) {
    return [
      {
        path: "src/layout/backoffice-shell/backoffice-shell.component.ts",
        content: `import { Component, signal } from "@angular/core";
import { RouterLink, RouterOutlet } from "@angular/router";
import { ThemeToggleComponent } from "../theme-toggle/theme-toggle.component";

@Component({
  selector: "app-backoffice-shell",
  standalone: true,
  imports: [RouterLink, RouterOutlet, ThemeToggleComponent],
  templateUrl: "./backoffice-shell.component.html",
  styleUrl: "./backoffice-shell.component.css",
})
export class BackofficeShellComponent {
  readonly title = signal("${blueprint.projectName}");
}
`,
      },
      {
        path: "src/layout/backoffice-shell/backoffice-shell.component.html",
        content: `${buildAngularHexRootTemplate(blueprint)}\n`,
      },
      {
        path: "src/layout/backoffice-shell/backoffice-shell.component.css",
        content: `:host {
  display: block;
}

.fe-sidebar-nav {
  margin-top: 1.5rem;
}
`,
      },
    ];
  }

  const stateImport = isSaas
    ? `import { StorefrontStateService } from "../../components/shared/storefront-state/storefront-state.service";\n`
    : "";
  const saasStateWiring = isSaas
    ? `  private readonly storefrontState = inject(StorefrontStateService);
  readonly query = this.storefrontState.query;
  readonly cartCount = this.storefrontState.cartCount;

  onSearch(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.storefrontState.setQuery(target?.value ?? "");
  }
`
    : "";

  return [
    {
      path: "src/layout/app-shell/app-shell.component.ts",
      content: `import { Component, ${isSaas ? "inject, " : ""}signal } from "@angular/core";
import { RouterOutlet } from "@angular/router";
${stateImport}import { ThemeToggleComponent } from "../theme-toggle/theme-toggle.component";

@Component({
  selector: "app-shell",
  standalone: true,
  imports: [RouterOutlet, ThemeToggleComponent],
  templateUrl: "./app-shell.component.html",
  styleUrl: "./app-shell.component.css",
})
export class AppShellComponent {
  readonly title = signal("${blueprint.projectName}");
${saasStateWiring}}
`,
    },
    {
      path: "src/layout/app-shell/app-shell.component.html",
      content: `${buildAngularHexRootTemplate(blueprint)}\n`,
    },
    {
      path: "src/layout/app-shell/app-shell.component.css",
      content: `:host {
  display: block;
}
`,
    },
  ];
}

function buildAngularModularBackofficeShellFiles(
  blueprint: ArchitectureBlueprint,
): readonly VirtualFile[] {
  const initial = blueprint.projectName.slice(0, 1).toUpperCase();

  return [
    {
      path: "src/app/layout/backoffice-shell/backoffice-shell.component.ts",
      content: `import { Component, signal } from "@angular/core";
import { RouterLink, RouterOutlet } from "@angular/router";

${ANGULAR_THEME_HELPERS}

@Component({
  selector: "app-backoffice-shell",
  standalone: true,
  imports: [RouterLink, RouterOutlet],
  templateUrl: "./backoffice-shell.component.html",
  styleUrl: "./backoffice-shell.component.css",
})
export class BackofficeShellComponent {
  readonly title = signal("${blueprint.projectName}");
${ANGULAR_THEME_METHODS}
}
`,
    },
    {
      path: "src/app/layout/backoffice-shell/backoffice-shell.component.html",
      content: `<div class="fe-shell">
  <aside class="fe-sidebar">
    <div>
      <div class="fe-brand">
        <span class="fe-brand-mark" aria-hidden="true">${initial}</span>
        <span>{{ title() }}</span>
        <span class="fe-pill">Admin</span>
      </div>
      <nav class="fe-sidebar-nav" aria-label="Sidebar navigation">
        <a href="#overview" class="fe-sidebar-link" aria-current="page">Overview</a>
        <a href="#items" class="fe-sidebar-link">Items</a>
        <a href="#audit" class="fe-sidebar-link">Audit Log</a>
        <a href="#settings" class="fe-sidebar-link">Settings</a>
        <a routerLink="/login" class="fe-sidebar-link">Sign out</a>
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
      <router-outlet />
    </main>
  </div>
</div>
`,
    },
    {
      path: "src/app/layout/backoffice-shell/backoffice-shell.component.css",
      content: `:host {
  display: block;
}

.fe-sidebar-nav {
  margin-top: 1.5rem;
}
`,
    },
  ];
}

function buildAngularHomePageFiles(blueprint: ArchitectureBlueprint): readonly VirtualFile[] {
  const basePath = "src/app/pages/home/home.page";
  const hostCss: VirtualFile = {
    path: `${basePath}.css`,
    content: `:host {
  display: block;
}
`,
  };

  if (blueprint.architecture === "hexagonal") {
    const isMarketing = blueprint.productNature === "marketing";
    return [
      {
        path: `${basePath}.ts`,
        content: `import { Component${isMarketing ? ", signal" : ""} } from "@angular/core";
import { ItemsOverviewSectionComponent } from "../../../components/pages/home/items-overview/ui/items-overview.section";

@Component({
  selector: "app-home-page",
  standalone: true,
  imports: [ItemsOverviewSectionComponent],
  templateUrl: "./home.page.html",
  styleUrl: "./home.page.css",
})
export class HomePageComponent {${isMarketing ? `\n  readonly title = signal("${blueprint.projectName}");\n` : ""}}
`,
      },
      {
        path: `${basePath}.html`,
        content: isMarketing
          ? '<app-items-overview-section [title]="title()" />\n'
          : "<app-items-overview-section />\n",
      },
      hostCss,
    ];
  }

  if (blueprint.productNature === "enterprise") {
    const sourceLabel = "src/features/catalog";
    return [
      {
        path: `${basePath}.ts`,
        content: `import { Component, signal } from "@angular/core";
import { type CatalogItem, listActiveCatalogItems } from "../../../features/catalog";

@Component({
  selector: "app-home-page",
  standalone: true,
  templateUrl: "./home.page.html",
  styleUrl: "./home.page.css",
})
export class HomePageComponent {
  readonly items = signal<readonly CatalogItem[]>(
    (() => {
      const result = listActiveCatalogItems();
      return result.ok ? result.value : [];
    })(),
  );
}
`,
      },
      {
        path: `${basePath}.html`,
        content: `<section id="overview" class="fe-kpi-grid">
  <div class="fe-kpi-card">
    <div>
      <span class="fe-muted">Active Items</span>
      <strong class="fe-kpi-value">{{ items().length }}</strong>
    </div>
    <span class="fe-icon-box" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="4" rx="1"></rect><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"></path></svg>
    </span>
  </div>
  <div class="fe-kpi-card">
    <div>
      <span class="fe-muted">Architecture</span>
      <strong class="fe-kpi-value">modular</strong>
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
        @for (item of items(); track item.id) {
          <tr>
            <td class="fe-mono">{{ item.id }}</td>
            <td><strong>{{ item.name }}</strong></td>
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
`,
      },
      hostCss,
    ];
  }

  const isSaas = blueprint.productNature === "saas";
  const storefrontModState = isSaas
    ? `
  readonly categories = ["All", "Workspace", "Hardware", "Audio"] as const;
  readonly query = signal("");
  readonly selectedCategory = signal("All");
  readonly sortBy = signal<"featured" | "price-asc" | "price-desc" | "name-asc">("featured");
  readonly cartCount = signal(0);
  readonly filteredItems = computed(() => {
    const q = this.query().trim().toLowerCase();
    const cat = this.selectedCategory();
    const visible = this.items().filter((item) => {
      const matchCat = cat === "All" || (item.category ?? "Workspace") === cat;
      if (!matchCat) {
        return false;
      }
      if (!q) {
        return true;
      }
      return item.name.toLowerCase().includes(q) || (item.summary ?? "").toLowerCase().includes(q);
    });
    const sorted = [...visible];
    switch (this.sortBy()) {
      case "price-asc":
        sorted.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
        break;
      case "price-desc":
        sorted.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
        break;
      case "name-asc":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "featured":
        break;
    }
    return sorted;
  });

  setCategory(category: string): void {
    this.selectedCategory.set(category);
  }

  onSearch(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.query.set(target?.value ?? "");
  }

  onSortChange(event: Event): void {
    const target = event.target as HTMLSelectElement | null;
    this.sortBy.set(
      (target?.value as "featured" | "price-asc" | "price-desc" | "name-asc") ?? "featured",
    );
  }

  resetFilters(): void {
    this.query.set("");
    this.selectedCategory.set("All");
  }

  addToCart(): void {
    this.cartCount.update((c) => c + 1);
  }`
    : "";

  return [
    {
      path: `${basePath}.ts`,
      content: `import { Component, ${isSaas ? "computed, " : ""}signal } from "@angular/core";
import { type CatalogItem, listActiveCatalogItems } from "../../../features/catalog";

${ANGULAR_THEME_HELPERS}

@Component({
  selector: "app-home-page",
  standalone: true,
  templateUrl: "./home.page.html",
  styleUrl: "./home.page.css",
})
export class HomePageComponent {
  readonly title = signal("${blueprint.projectName}");
  readonly items = signal<readonly CatalogItem[]>(
    (() => {
      const result = listActiveCatalogItems();
      return result.ok ? result.value : [];
    })(),
  );
${ANGULAR_THEME_METHODS}${storefrontModState}
}
`,
    },
    {
      path: `${basePath}.html`,
      content: `${buildAngularTemplate(blueprint, false)}\n`,
    },
    hostCss,
  ];
}

function buildAngularEnterpriseLoginPageFiles(
  blueprint: ArchitectureBlueprint,
): readonly VirtualFile[] {
  const initial = blueprint.projectName.slice(0, 1).toUpperCase();
  const isHexagonal = blueprint.architecture === "hexagonal";
  const basePath = "src/app/pages/login/login.page";
  const toggleImport = isHexagonal
    ? 'import { ThemeToggleComponent } from "../../../layout/theme-toggle/theme-toggle.component";\n'
    : "";
  const toggleMarkup = isHexagonal ? "<app-theme-toggle />" : ANGULAR_THEME_BUTTON;

  return [
    {
      path: `${basePath}.ts`,
      content: `import { Component, inject, signal } from "@angular/core";
import { Router } from "@angular/router";
${toggleImport}
${isHexagonal ? "" : `${ANGULAR_THEME_HELPERS}\n`}@Component({
  selector: "app-login-page",
  standalone: true,${isHexagonal ? "\n  imports: [ThemeToggleComponent]," : ""}
  templateUrl: "./login.page.html",
  styleUrl: "./login.page.css",
})
export class LoginPageComponent {
  private readonly router = inject(Router);
  readonly email = signal("admin@example.com");
  readonly password = signal("");
  readonly rememberMe = signal(true);
  readonly errorMessage = signal<string | null>(null);
${isHexagonal ? "" : `\n${ANGULAR_THEME_METHODS}\n`}
  onEmailInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.email.set(target?.value ?? "");
  }

  onPasswordInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.password.set(target?.value ?? "");
  }

  onRememberChange(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.rememberMe.set(target?.checked ?? false);
  }

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    if (!this.email().trim().includes("@") || this.password().trim().length < 6) {
      this.errorMessage.set("Enter a valid work email and a password of at least 6 characters.");
      return;
    }
    this.errorMessage.set(null);
    await this.router.navigateByUrl("/");
  }
}
`,
    },
    {
      path: `${basePath}.html`,
      content: `<main id="main-content" class="fe-auth-shell">
  <section class="fe-auth-card" aria-labelledby="login-heading">
    <div class="fe-auth-topbar">
      <div class="fe-brand">
        <span class="fe-brand-mark" aria-hidden="true">${initial}</span>
        <strong>${blueprint.projectName}</strong>
        <span class="fe-pill">Admin</span>
      </div>
      ${toggleMarkup}
    </div>

    <div class="fe-auth-header">
      <h1 id="login-heading">Sign in to Workspace</h1>
      <p>Authenticate to manage catalog records and operations.</p>
    </div>

    <form class="fe-auth-form" (submit)="onSubmit($event)" novalidate>
      <div class="fe-field">
        <label for="login-email">Work email</label>
        <input
          id="login-email"
          name="email"
          type="email"
          class="fe-input"
          autocomplete="email"
          [value]="email()"
          (input)="onEmailInput($event)"
          required
        />
      </div>

      <div class="fe-field">
        <label for="login-password">Password</label>
        <input
          id="login-password"
          name="password"
          type="password"
          class="fe-input"
          autocomplete="current-password"
          placeholder="Minimum 6 characters"
          [value]="password()"
          (input)="onPasswordInput($event)"
          required
        />
      </div>

      <label class="fe-checkbox-row" for="login-remember">
        <input
          id="login-remember"
          name="rememberMe"
          type="checkbox"
          [checked]="rememberMe()"
          (change)="onRememberChange($event)"
        />
        <span>Keep this device signed in</span>
      </label>

      @if (errorMessage()) {
        <p class="fe-field-error" role="alert">{{ errorMessage() }}</p>
      }

      <button type="submit" class="fe-btn fe-btn-primary fe-btn-full">Sign in</button>
    </form>

    <footer class="fe-auth-footer">
      <span class="fe-mono">${blueprint.architecture} · ${blueprint.themePreset}</span>
      <span>Backoffice Starter</span>
    </footer>
  </section>
</main>
`,
    },
    {
      path: `${basePath}.css`,
      content: `:host {
  display: block;
}
`,
    },
  ];
}

function buildAngularRoutesFile(blueprint: ArchitectureBlueprint): string {
  const isHexagonal = blueprint.architecture === "hexagonal";
  const isEnterprise = blueprint.productNature === "enterprise";

  if (isHexagonal) {
    const shellImport = isEnterprise
      ? 'import { BackofficeShellComponent } from "../layout/backoffice-shell/backoffice-shell.component";'
      : 'import { AppShellComponent } from "../layout/app-shell/app-shell.component";';
    const shellComponent = isEnterprise ? "BackofficeShellComponent" : "AppShellComponent";
    const loginImport = isEnterprise
      ? 'import { LoginPageComponent } from "./pages/login/login.page";\n'
      : "";
    const loginRoute = isEnterprise ? '  { path: "login", component: LoginPageComponent },\n' : "";

    return `import type { Routes } from "@angular/router";
import { provideItemsOverview } from "../components/pages/home/items-overview/ui/composition-root";
${shellImport}
import { HomePageComponent } from "./pages/home/home.page";
${loginImport}import { NotFoundComponent } from "./pages/not-found/not-found.component";

export const routes: Routes = [
${loginRoute}  {
    path: "",
    component: ${shellComponent},
    children: [
      {
        path: "",
        component: HomePageComponent,
        providers: [provideItemsOverview()],
      },
    ],
  },
  { path: "**", component: NotFoundComponent },
];
`;
  }

  if (isEnterprise) {
    return `import type { Routes } from "@angular/router";
import { BackofficeShellComponent } from "./layout/backoffice-shell/backoffice-shell.component";
import { HomePageComponent } from "./pages/home/home.page";
import { LoginPageComponent } from "./pages/login/login.page";
import { NotFoundComponent } from "./pages/not-found/not-found.component";

export const routes: Routes = [
  { path: "login", component: LoginPageComponent },
  {
    path: "",
    component: BackofficeShellComponent,
    children: [{ path: "", component: HomePageComponent }],
  },
  { path: "**", component: NotFoundComponent },
];
`;
  }

  return `import type { Routes } from "@angular/router";
import { HomePageComponent } from "./pages/home/home.page";
import { NotFoundComponent } from "./pages/not-found/not-found.component";

export const routes: Routes = [
  { path: "", component: HomePageComponent },
  { path: "**", component: NotFoundComponent },
];
`;
}

function buildAngularAppComponentFiles(): readonly VirtualFile[] {
  return [
    {
      path: "src/app/app.component.ts",
      content: `import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: "./app.component.html",
  styleUrl: "./app.component.css",
})
export class AppComponent {}
`,
    },
    {
      path: "src/app/app.component.html",
      content: `<a href="#main-content" class="fe-skip-link">Skip to main content</a>
<router-outlet />
`,
    },
    {
      path: "src/app/app.component.css",
      content: `:host {
  display: block;
}
`,
    },
  ];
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
            builder: "@angular/build:application",
            options: {
              outputPath: "dist",
              index: "src/index.html",
              browser: "src/main.ts",
              tsConfig: "tsconfig.json",
              assets: [{ glob: "**/*", input: "public" }],
              styles: [...fontStylePaths, "src/styles.css"],
            },
            configurations: {
              production: {
                outputHashing: "all",
              },
              development: {
                optimization: false,
                extractLicenses: false,
                sourceMap: true,
              },
            },
            defaultConfiguration: "production",
          },
          serve: {
            builder: "@angular/build:dev-server",
            configurations: {
              production: {
                buildTarget: `${blueprint.projectName}:build:production`,
              },
              development: {
                buildTarget: `${blueprint.projectName}:build:development`,
              },
            },
            defaultConfiguration: "development",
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
        "@angular/common": "^22.3.3",
        "@angular/compiler": "^22.3.3",
        "@angular/core": "^22.3.3",
        "@angular/platform-browser": "^22.3.3",
        "@angular/router": "^22.3.3",
        rxjs: "^7.8.2",
        tslib: "^2.8.1",
      },
      devDependencies: {
        "@angular/build": "^22.3.2",
        "@angular/cli": "^22.3.2",
        "@angular/compiler-cli": "^22.3.3",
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
        path: "src/app/app.routes.ts",
        content: buildAngularRoutesFile(blueprint),
      },
      {
        path: "src/app/app.config.ts",
        content: `import type { ApplicationConfig } from "@angular/core";
import { provideRouter } from "@angular/router";
import { routes } from "./app.routes";

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes)],
};
`,
      },
      {
        path: "src/app/pages/not-found/not-found.component.ts",
        content: `import { Component } from "@angular/core";

@Component({
  selector: "app-not-found",
  standalone: true,
  templateUrl: "./not-found.component.html",
  styleUrl: "./not-found.component.css",
})
export class NotFoundComponent {}
`,
      },
      {
        path: "src/app/pages/not-found/not-found.component.html",
        content: `<main id="main-content" class="fe-container">
  <section class="fe-hero">
    <span class="fe-pill fe-pill-accent">404</span>
    <h1>Page not found</h1>
    <p>The page you requested does not exist or may have been moved.</p>
    <div class="fe-actions">
      <a href="/" class="fe-btn fe-btn-primary">Back to Home</a>
    </div>
  </section>
</main>
`,
      },
      {
        path: "src/app/pages/not-found/not-found.component.css",
        content: `:host {
  display: block;
}
`,
      },
      ...buildAngularAppComponentFiles(),
      ...buildAngularHomePageFiles(blueprint),
      ...(blueprint.productNature === "enterprise"
        ? buildAngularEnterpriseLoginPageFiles(blueprint)
        : []),
      ...(blueprint.architecture === "hexagonal"
        ? [
            ...buildAngularThemeToggleFiles(),
            ...buildAngularHexShellFiles(blueprint),
            ...buildAngularHexSectionFiles(blueprint),
          ]
        : blueprint.productNature === "enterprise"
          ? buildAngularModularBackofficeShellFiles(blueprint)
          : []),
      {
        path: "src/main.ts",
        content: `import { bootstrapApplication } from "@angular/platform-browser";
import { AppComponent } from "./app/app.component";
import { appConfig } from "./app/app.config";

bootstrapApplication(AppComponent, appConfig).catch((error: unknown) => {
  console.error(error);
});
`,
      },
    ],
  };
}
