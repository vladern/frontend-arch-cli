import type { ArchitectureBlueprint } from "../../engine/index.js";
import { buildAstroStorefrontArtwork, fontsourcePackagesFor } from "../styling/styles.js";
import type { GeneratorContribution } from "../types.js";

const ASTRO_THEME_BUTTON =
  '<button type="button" class="fe-theme-toggle" data-theme-toggle><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"></path></svg><span class="fe-sr-only">Switch theme, current: </span><span data-theme-label>Dark</span></button>';

function buildAstroStorefrontScript(): string {
  return `  <script>
    (() => {
      const searchInput = document.querySelector("[data-store-search]");
      const sortSelect = document.querySelector("[data-store-sort]");
      const grid = document.querySelector("[data-store-grid]");
      const countEl = document.querySelector("[data-store-count]");
      const emptyEl = document.querySelector("[data-store-empty]");
      const resetBtn = document.querySelector("[data-store-reset]");
      const cartEl = document.querySelector("[data-cart-count]");
      const chips = Array.from(document.querySelectorAll("[data-category-chip]"));
      const items = grid ? Array.from(grid.querySelectorAll("[data-product-item]")) : [];

      let activeCategory = "All";
      let cartCount = 0;

      const applyStoreState = () => {
        const query = searchInput instanceof HTMLInputElement ? searchInput.value.trim().toLowerCase() : "";
        const sortBy = sortSelect instanceof HTMLSelectElement ? sortSelect.value : "featured";
        const sorted = [...items].sort((a, b) => {
          if (sortBy === "price-asc") {
            return Number(a.getAttribute("data-price") || 0) - Number(b.getAttribute("data-price") || 0);
          }
          if (sortBy === "price-desc") {
            return Number(b.getAttribute("data-price") || 0) - Number(a.getAttribute("data-price") || 0);
          }
          if (sortBy === "name-asc") {
            return (a.getAttribute("data-label") || "").localeCompare(b.getAttribute("data-label") || "");
          }
          return Number(a.getAttribute("data-index") || 0) - Number(b.getAttribute("data-index") || 0);
        });

        let visibleCount = 0;
        for (const el of sorted) {
          if (grid) {
            grid.appendChild(el);
          }
          const cat = el.getAttribute("data-category") || "Workspace";
          const label = el.getAttribute("data-label") || "";
          const summary = el.getAttribute("data-summary") || "";
          const matches =
            (activeCategory === "All" || cat === activeCategory) &&
            (!query || label.includes(query) || summary.includes(query));
          if (matches) {
            el.removeAttribute("hidden");
            visibleCount += 1;
          } else {
            el.setAttribute("hidden", "");
          }
        }

        if (countEl) {
          countEl.textContent = "Showing " + String(visibleCount) + (visibleCount === 1 ? " item" : " items");
        }
        if (emptyEl && grid) {
          if (visibleCount === 0) {
            emptyEl.removeAttribute("hidden");
            grid.setAttribute("hidden", "");
          } else {
            emptyEl.setAttribute("hidden", "");
            grid.removeAttribute("hidden");
          }
        }
      };

      for (const chip of chips) {
        chip.addEventListener("click", () => {
          activeCategory = chip.getAttribute("data-category-chip") || "All";
          for (const other of chips) {
            const isSelected = other === chip;
            other.classList.toggle("is-active", isSelected);
            other.setAttribute("aria-pressed", String(isSelected));
          }
          applyStoreState();
        });
      }

      searchInput?.addEventListener("input", applyStoreState);
      sortSelect?.addEventListener("change", applyStoreState);
      resetBtn?.addEventListener("click", () => {
        if (searchInput instanceof HTMLInputElement) {
          searchInput.value = "";
        }
        activeCategory = "All";
        for (const chip of chips) {
          const isAll = chip.getAttribute("data-category-chip") === "All";
          chip.classList.toggle("is-active", isAll);
          chip.setAttribute("aria-pressed", String(isAll));
        }
        applyStoreState();
      });

      document.addEventListener("keydown", (event) => {
        if (
          event.key === "/" &&
          searchInput instanceof HTMLInputElement &&
          document.activeElement?.tagName !== "INPUT" &&
          document.activeElement?.tagName !== "TEXTAREA" &&
          document.activeElement?.tagName !== "SELECT"
        ) {
          event.preventDefault();
          searchInput.focus();
        }
      });

      for (const button of document.querySelectorAll("[data-add-to-cart]")) {
        button.addEventListener("click", () => {
          cartCount += 1;
          if (cartEl) {
            cartEl.textContent = String(cartCount);
          }
        });
      }
    })();
  </script>`;
}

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
          <strong>{item.name}</strong>
          <span class="fe-muted">Starter item wired from ${sourceLabel}.</span>
          <a href="#docs" class="fe-card-link">Inspect {item.name} →</a>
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
      <a href="#docs">Architecture</a>
    </nav>
    <div class="fe-actions">
      ${ASTRO_THEME_BUTTON}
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
        <h1>Build faster with <span class="fe-accent-text">${titleExpr}</span></h1>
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
                  <strong class="fe-metric-value">{${itemsExpr}.length}</strong>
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
          ${cardList}
        </ul>
      </div>
    </section>

    <section id="docs" class="fe-container">
      <div class="fe-cta-banner">
        <div>
          <h2>Ready to customize ${titleExpr}?</h2>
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
            <strong>${titleExpr}</strong>
          </div>
          <p class="fe-muted">Built with Astro islands and ${blueprint.architecture} boundaries.</p>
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
        <span>${titleExpr} · Starter Template</span>
        <span>${sourceLabel}</span>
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
          <a href="#audit" class="fe-sidebar-link">Audit Log</a>
          <a href="#settings" class="fe-sidebar-link">Settings</a>
          <a href="/login" class="fe-sidebar-link">Sign out</a>
        </nav>
      </div>
      <div class="fe-actions">
        ${ASTRO_THEME_BUTTON}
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
              <strong class="fe-kpi-value">{${itemsExpr}.length}</strong>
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
                {${itemsExpr}.map((${rowVar}) => (
                  <tr>
                    <td class="fe-mono">{${rowId}}</td>
                    <td><strong>{${rowLabel}}</strong></td>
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
                ))}
              </tbody>
            </table>
          </div>
        </section>

        ${isHexagonal ? `<ul class="fe-grid">${cardList}</ul>` : ""}
      </main>
    </div>
  </div>`;
  }

  const storefrontCards = isHexagonal
    ? `{${itemsExpr}.map((card) => (
        <ItemCard
          id={card.id}
          label={card.label}
          category={card.category}
          summary={card.summary}
          price={card.price}
          visual={card.visual}
        />
      ))}`
    : `{${itemsExpr}.map((item) => (
        <li
          data-product-item
          data-index={item.id}
          data-category={item.category ?? "Workspace"}
          data-label={item.name.toLowerCase()}
          data-summary={(item.summary ?? "").toLowerCase()}
          data-price={String(item.price ?? 49)}
        >
          <article class="fe-product-card">
            <div class="fe-product-media" aria-hidden="true">
              <span class="fe-card-badge">{item.category ?? "Workspace"}</span>
              ${buildAstroStorefrontArtwork("item.visual")}
            </div>
            <div class="fe-product-body">
              <h3 class="fe-product-title">{item.name}</h3>
              <p class="fe-muted fe-product-summary">
                {item.summary ?? "Modular hardware engineered for focused daily workflows."}
              </p>
              <footer class="fe-product-footer">
                <strong class="fe-price">\${item.price ?? 49}</strong>
                <button type="button" class="fe-btn fe-btn-cart" data-add-to-cart>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="8" cy="21" r="1"></circle><circle cx="19" cy="21" r="1"></circle><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path></svg>
                  <span>Add to Cart</span>
                </button>
              </footer>
            </div>
          </article>
        </li>
      ))}`;

  return `<header class="fe-store-header">
    <div class="fe-brand">
      <span class="fe-brand-mark" aria-hidden="true">${initial}</span>
      <span>${titleExpr}</span>
    </div>
    <nav class="fe-nav-links" aria-label="Storefront navigation">
      <a href="#catalog">Catalog</a>
      <a href="#categories">Categories</a>
      <a href="#featured">Deals</a>
    </nav>
    <div class="fe-search-wrap">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>
      <input type="search" placeholder="Search products..." aria-label="Search products" data-store-search />
      <kbd class="fe-kbd" aria-hidden="true">/</kbd>
    </div>
    <div class="fe-actions">
      ${ASTRO_THEME_BUTTON}
      <button type="button" class="fe-icon-btn" aria-label="Account">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M20 21a8 8 0 0 0-16 0"></path></svg>
      </button>
      <button type="button" class="fe-cart-btn" aria-label="Shopping cart">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="8" cy="21" r="1"></circle><circle cx="19" cy="21" r="1"></circle><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path></svg>
        <span>Cart</span>
        <span class="fe-cart-count" data-cart-count aria-live="polite">0</span>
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
        <button type="button" class="fe-chip is-active" data-category-chip="All" aria-pressed="true">All</button>
        <button type="button" class="fe-chip" data-category-chip="Workspace" aria-pressed="false">Workspace</button>
        <button type="button" class="fe-chip" data-category-chip="Hardware" aria-pressed="false">Hardware</button>
        <button type="button" class="fe-chip" data-category-chip="Audio" aria-pressed="false">Audio</button>
      </div>
      <div class="fe-actions">
        <span class="fe-muted" data-store-count aria-live="polite">Showing {${itemsExpr}.length} items</span>
        <label class="fe-sort-label" for="fe-sort">
          <span>Sort by:</span>
          <select id="fe-sort" class="fe-select" data-store-sort>
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A-Z</option>
          </select>
        </label>
      </div>
    </div>

    <section id="catalog">
      <div class="fe-empty-state" data-store-empty hidden>
        <p>No starter products matched your current filter.</p>
        <button type="button" class="fe-btn" data-store-reset>Reset filters</button>
      </div>
      <ul class="fe-store-grid" data-store-grid>
        ${storefrontCards}
      </ul>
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
        <span>${titleExpr} · Storefront Starter</span>
        <div class="fe-badge-row">
          <span class="fe-footer-badge">${blueprint.framework}</span>
          <span class="fe-footer-badge">${blueprint.architecture}</span>
          <span class="fe-footer-badge">${blueprint.styling}</span>
          <span class="fe-footer-badge">${blueprint.themePreset}</span>
        </div>
      </div>
    </div>
  </footer>

${buildAstroStorefrontScript()}`;
}

function buildAstroAppLayout(blueprint: ArchitectureBlueprint): string {
  const initial = blueprint.projectName.slice(0, 1).toUpperCase();
  const sourceLabel = "src/components/pages/home/items-overview";

  if (blueprint.productNature === "marketing") {
    return `---
import BaseLayout from "../layouts/BaseLayout.astro";
import ThemeToggle from "./ThemeToggle.astro";

interface Props {
  readonly title?: string | undefined;
}

const { title = "${blueprint.projectName}" } = Astro.props;
---
<BaseLayout title={title}>
  <header class="fe-navbar">
    <div class="fe-brand">
      <span class="fe-brand-mark" aria-hidden="true">${initial}</span>
      <span>{title}</span>
    </div>
    <nav class="fe-nav-links" aria-label="Primary navigation">
      <a href="#features">Features</a>
      <a href="#catalog">Catalog</a>
      <a href="#docs">Architecture</a>
    </nav>
    <div class="fe-actions">
      <ThemeToggle />
      <a href="#docs" class="fe-btn">Read Docs</a>
      <a href="#catalog" class="fe-btn fe-btn-primary">Get Started</a>
    </div>
  </header>

  <main id="main-content">
    <slot />
  </main>

  <footer class="fe-footer">
    <div class="fe-container">
      <div class="fe-footer-grid-5">
        <div>
          <div class="fe-brand">
            <span class="fe-brand-mark" aria-hidden="true">${initial}</span>
            <strong>{title}</strong>
          </div>
          <p class="fe-muted">Built with Astro islands and ${blueprint.architecture} boundaries.</p>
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
        <span>{title} · Starter Template</span>
        <span>${sourceLabel}</span>
      </div>
    </div>
  </footer>
</BaseLayout>
`;
  }

  if (blueprint.productNature === "enterprise") {
    return `---
import BaseLayout from "../layouts/BaseLayout.astro";
import ThemeToggle from "./ThemeToggle.astro";

interface Props {
  readonly title?: string | undefined;
}

const { title = "${blueprint.projectName}" } = Astro.props;
---
<BaseLayout title={title}>
  <div class="fe-shell">
    <aside class="fe-sidebar">
      <div>
        <div class="fe-brand">
          <span class="fe-brand-mark" aria-hidden="true">${initial}</span>
          <span>{title}</span>
          <span class="fe-pill">Admin</span>
        </div>
        <nav class="fe-sidebar-nav" aria-label="Sidebar navigation" style="margin-top: 1.5rem">
          <a href="#overview" class="fe-sidebar-link" aria-current="page">Overview</a>
          <a href="#items" class="fe-sidebar-link">Items</a>
          <a href="#audit" class="fe-sidebar-link">Audit Log</a>
          <a href="#settings" class="fe-sidebar-link">Settings</a>
          <a href="/login" class="fe-sidebar-link">Sign out</a>
        </nav>
      </div>
      <div class="fe-actions">
        <ThemeToggle />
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
        <slot />
      </main>
    </div>
  </div>
</BaseLayout>
`;
  }

  return `---
import BaseLayout from "../layouts/BaseLayout.astro";
import ThemeToggle from "./ThemeToggle.astro";

interface Props {
  readonly title?: string | undefined;
}

const { title = "${blueprint.projectName}" } = Astro.props;
---
<BaseLayout title={title}>
  <header class="fe-store-header">
    <div class="fe-brand">
      <span class="fe-brand-mark" aria-hidden="true">${initial}</span>
      <span>{title}</span>
    </div>
    <nav class="fe-nav-links" aria-label="Storefront navigation">
      <a href="#catalog">Catalog</a>
      <a href="#categories">Categories</a>
      <a href="#featured">Deals</a>
    </nav>
    <div class="fe-search-wrap">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>
      <input type="search" placeholder="Search products..." aria-label="Search products" data-store-search />
      <kbd class="fe-kbd" aria-hidden="true">/</kbd>
    </div>
    <div class="fe-actions">
      <ThemeToggle />
      <button type="button" class="fe-icon-btn" aria-label="Account">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M20 21a8 8 0 0 0-16 0"></path></svg>
      </button>
      <button type="button" class="fe-cart-btn" aria-label="Shopping cart">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="8" cy="21" r="1"></circle><circle cx="19" cy="21" r="1"></circle><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path></svg>
        <span>Cart</span>
        <span class="fe-cart-count" data-cart-count aria-live="polite">0</span>
      </button>
    </div>
  </header>

  <main id="main-content" class="fe-container">
    <slot />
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
        <span>{title} · Storefront Starter</span>
        <div class="fe-badge-row">
          <span class="fe-footer-badge">${blueprint.framework}</span>
          <span class="fe-footer-badge">${blueprint.architecture}</span>
          <span class="fe-footer-badge">${blueprint.styling}</span>
          <span class="fe-footer-badge">${blueprint.themePreset}</span>
        </div>
      </div>
    </div>
  </footer>
</BaseLayout>
`;
}

function buildAstroHexSectionComponent(blueprint: ArchitectureBlueprint): string {
  const sourceLabel = "src/components/pages/home/items-overview";
  const header = `---
import ItemCard from "../../../../shared/item-card/ItemCard.astro";
import type { ItemCardProps } from "../../../../shared/item-card/item-card.model";

interface Props {
  readonly cards: readonly ItemCardProps[];
}

const { cards } = Astro.props;
---`;

  if (blueprint.productNature === "marketing") {
    return `${header}
<section class="fe-hero-section">
  <div class="fe-container fe-hero">
    <span class="fe-pill fe-pill-accent">
      <span class="fe-dot" aria-hidden="true"></span>
      ${blueprint.architecture} · ${blueprint.styling} · ${blueprint.fontPreset}
    </span>
    <h1>Build faster with <span class="fe-accent-text">${blueprint.projectName}</span></h1>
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
              <strong class="fe-metric-value">{cards.length}</strong>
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
      {cards.map((card) => <ItemCard id={card.id} label={card.label} />)}
    </ul>
  </div>
</section>

<section id="docs" class="fe-container">
  <div class="fe-cta-banner">
    <div>
      <h2>Ready to customize ${blueprint.projectName}?</h2>
      <p>Edit your domain slice and design tokens directly—types, boundaries, and tests stay green.</p>
    </div>
    <a href="#catalog" class="fe-btn fe-btn-primary">Open Catalog Overview →</a>
  </div>
</section>
`;
  }

  if (blueprint.productNature === "enterprise") {
    return `${header}
<section id="overview" class="fe-kpi-grid">
  <div class="fe-kpi-card">
    <div>
      <span class="fe-muted">Active Items</span>
      <strong class="fe-kpi-value">{cards.length}</strong>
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
        {cards.map((card) => (
          <tr>
            <td class="fe-mono">{card.id}</td>
            <td><strong>{card.label}</strong></td>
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
        ))}
      </tbody>
    </table>
  </div>
</section>

<ul class="fe-grid">
  {cards.map((card) => <ItemCard id={card.id} label={card.label} />)}
</ul>
`;
  }

  return `${header}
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
    <button type="button" class="fe-chip is-active" data-category-chip="All" aria-pressed="true">All</button>
    <button type="button" class="fe-chip" data-category-chip="Workspace" aria-pressed="false">Workspace</button>
    <button type="button" class="fe-chip" data-category-chip="Hardware" aria-pressed="false">Hardware</button>
    <button type="button" class="fe-chip" data-category-chip="Audio" aria-pressed="false">Audio</button>
  </div>
  <div class="fe-actions">
    <span class="fe-muted" data-store-count aria-live="polite">Showing {cards.length} items</span>
    <label class="fe-sort-label" for="fe-sort">
      <span>Sort by:</span>
      <select id="fe-sort" class="fe-select" data-store-sort>
        <option value="featured">Featured</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
        <option value="name-asc">Name: A-Z</option>
      </select>
    </label>
  </div>
</div>

<section id="catalog">
  <div class="fe-empty-state" data-store-empty hidden>
    <p>No starter products matched your current filter.</p>
    <button type="button" class="fe-btn" data-store-reset>Reset filters</button>
  </div>
  <ul class="fe-store-grid" data-store-grid>
    {cards.map((card) => (
      <ItemCard
        id={card.id}
        label={card.label}
        category={card.category}
        summary={card.summary}
        price={card.price}
        visual={card.visual}
      />
    ))}
  </ul>
</section>

${buildAstroStorefrontScript()}
`;
}

function buildAstroIndexPage(blueprint: ArchitectureBlueprint): string {
  if (blueprint.architecture === "hexagonal") {
    return `---
import { createItemsOverviewContainer } from "../components/pages/home/items-overview/ui/composition-root";
import { presentItemsOverview } from "../components/pages/home/items-overview/ui/items-overview.presenter";
import ItemsOverviewSection from "../components/pages/home/items-overview/ui/ItemsOverviewSection.astro";
import AppLayout from "../layout/AppLayout.astro";

const { itemsFinder } = createItemsOverviewContainer();
const items = await itemsFinder.run();
const cards = presentItemsOverview(items);
---
<AppLayout title="${blueprint.projectName}">
  <ItemsOverviewSection cards={cards} />
</AppLayout>
`;
  }

  return `---
import { listActiveCatalogItems } from "../features/catalog";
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

function buildAstroEnterpriseLoginPage(blueprint: ArchitectureBlueprint): string {
  const initial = blueprint.projectName.slice(0, 1).toUpperCase();
  const isHexagonal = blueprint.architecture === "hexagonal";
  const toggleImport = isHexagonal
    ? 'import ThemeToggle from "../layout/ThemeToggle.astro";\n'
    : "";
  const toggleControl = isHexagonal ? "<ThemeToggle />" : ASTRO_THEME_BUTTON;

  return `---
import BaseLayout from "../layouts/BaseLayout.astro";
${toggleImport}---
<BaseLayout title="Sign in — ${blueprint.projectName}" description="Sign in to the backoffice workspace.">
  <main id="main-content" class="fe-auth-shell">
    <section class="fe-auth-card" aria-labelledby="login-heading">
      <div class="fe-auth-topbar">
        <div class="fe-brand">
          <span class="fe-brand-mark" aria-hidden="true">${initial}</span>
          <strong>${blueprint.projectName}</strong>
          <span class="fe-pill">Admin</span>
        </div>
        ${toggleControl}
      </div>

      <div class="fe-auth-header">
        <h1 id="login-heading">Sign in to Workspace</h1>
        <p>Authenticate to manage catalog records and operations.</p>
      </div>

      <form class="fe-auth-form" data-login-form novalidate>
        <div class="fe-field">
          <label for="login-email">Work email</label>
          <input
            id="login-email"
            name="email"
            type="email"
            class="fe-input"
            autocomplete="email"
            value="admin@example.com"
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
            required
          />
        </div>

        <label class="fe-checkbox-row" for="login-remember">
          <input id="login-remember" name="rememberMe" type="checkbox" checked />
          <span>Keep this device signed in</span>
        </label>

        <p class="fe-field-error" role="alert" data-login-error hidden>
          Enter a valid work email and a password of at least 6 characters.
        </p>

        <button type="submit" class="fe-btn fe-btn-primary fe-btn-full">Sign in</button>
      </form>

      <footer class="fe-auth-footer">
        <span class="fe-mono">${blueprint.architecture} · ${blueprint.themePreset}</span>
        <span>Backoffice Starter</span>
      </footer>
    </section>
  </main>

  <script>
    (() => {
      const form = document.querySelector("[data-login-form]");
      const emailInput = document.querySelector("#login-email");
      const passwordInput = document.querySelector("#login-password");
      const errorEl = document.querySelector("[data-login-error]");

      form?.addEventListener("submit", (event) => {
        event.preventDefault();
        const email = emailInput instanceof HTMLInputElement ? emailInput.value.trim() : "";
        const password = passwordInput instanceof HTMLInputElement ? passwordInput.value.trim() : "";
        if (!email.includes("@") || password.length < 6) {
          errorEl?.removeAttribute("hidden");
          return;
        }
        errorEl?.setAttribute("hidden", "");
        window.location.href = "/";
      });
    })();
  </script>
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
        astro: "^7.5.2",
      },
      devDependencies: {
        "@astrojs/check": "^0.9.12",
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
      ...(blueprint.architecture === "hexagonal"
        ? [
            {
              path: "src/layout/ThemeToggle.astro",
              content: `${ASTRO_THEME_BUTTON}\n`,
            },
            {
              path: "src/layout/AppLayout.astro",
              content: buildAstroAppLayout(blueprint),
            },
            {
              path: "src/components/pages/home/items-overview/ui/ItemsOverviewSection.astro",
              content: buildAstroHexSectionComponent(blueprint),
            },
          ]
        : []),
      ...(blueprint.productNature === "enterprise"
        ? [
            {
              path: "src/pages/login.astro",
              content: buildAstroEnterpriseLoginPage(blueprint),
            },
          ]
        : []),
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
