import type { ArchitectureBlueprint } from "../../engine/index.js";
import {
  STOREFRONT_SEED_ITEMS,
  buildAngularStorefrontArtworkTemplate,
  buildAstroStorefrontArtwork,
  buildStorefrontArtworkJsx,
} from "../styling/styles.js";
import type { GeneratorContribution, VirtualFile } from "../types.js";

function buildCartButtonIcon(jsx: boolean): string {
  return jsx
    ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" /><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" /></svg>`
    : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="8" cy="21" r="1"></circle><circle cx="19" cy="21" r="1"></circle><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path></svg>`;
}

function buildSharedItemCardFile(
  framework: ArchitectureBlueprint["framework"],
  styling: ArchitectureBlueprint["styling"],
  productNature: ArchitectureBlueprint["productNature"],
): VirtualFile {
  const isTailwind = styling === "tailwind";

  if (productNature === "saas") {
    switch (framework) {
      case "nextjs":
        return {
          path: "src/components/shared/item-card/item-card.tsx",
          content: `import type { ItemCardProps } from "./item-card.model";

export interface ItemCardViewProps extends ItemCardProps {
  readonly onAddToCart?: (() => void) | undefined;
}

${buildStorefrontArtworkJsx()}

export function ItemCard({
  label,
  category = "Workspace",
  summary = "Modular hardware engineered for focused daily workflows.",
  price = 49,
  visual,
  onAddToCart,
}: ItemCardViewProps) {
  return (
    <li>
      <article className="${isTailwind ? "fe-product-card rounded-xl border" : "fe-product-card"}">
        <div className="fe-product-media" aria-hidden="true">
          <span className="fe-card-badge">{category}</span>
          <StorefrontArtwork visual={visual} />
        </div>
        <div className="fe-product-body">
          <h3 className="fe-product-title">{label}</h3>
          <p className="fe-muted fe-product-summary">{summary}</p>
          <footer className="fe-product-footer">
            <strong className="fe-price">\${price}</strong>
            <button
              type="button"
              className="fe-btn fe-btn-cart"
              onClick={onAddToCart}
            >
              ${buildCartButtonIcon(true)}
              <span>Add to Cart</span>
            </button>
          </footer>
        </div>
      </article>
    </li>
  );
}
`,
        };
      case "astro":
        return {
          path: "src/components/shared/item-card/ItemCard.astro",
          content: `---
import type { ItemCardProps } from "./item-card.model";

type Props = ItemCardProps;

const {
  id,
  label,
  category = "Workspace",
  summary = "Modular hardware engineered for focused daily workflows.",
  price = 49,
  visual = "rest",
} = Astro.props;
---
<li
  data-product-item
  data-index={id}
  data-category={category}
  data-label={label.toLowerCase()}
  data-summary={summary.toLowerCase()}
  data-price={String(price)}
>
  <article class="${isTailwind ? "fe-product-card rounded-xl border" : "fe-product-card"}">
    <div class="fe-product-media" aria-hidden="true">
      <span class="fe-card-badge">{category}</span>
      ${buildAstroStorefrontArtwork("visual")}
    </div>
    <div class="fe-product-body">
      <h3 class="fe-product-title">{label}</h3>
      <p class="fe-muted fe-product-summary">{summary}</p>
      <footer class="fe-product-footer">
        <strong class="fe-price">\${price}</strong>
        <button type="button" class="fe-btn fe-btn-cart" data-add-to-cart>
          ${buildCartButtonIcon(false)}
          <span>Add to Cart</span>
        </button>
      </footer>
    </div>
  </article>
</li>
`,
        };
      case "angular":
        return {
          path: "src/components/shared/item-card/item-card.component.ts",
          content: `import { Component, input, output } from "@angular/core";
import type { ItemCardProps } from "./item-card.model";

@Component({
  selector: "app-item-card",
  standalone: true,
  template: \`
    <li>
      <article class="${isTailwind ? "fe-product-card rounded-xl border" : "fe-product-card"}">
        <div class="fe-product-media" aria-hidden="true">
          <span class="fe-card-badge">{{ card().category ?? "Workspace" }}</span>
          ${buildAngularStorefrontArtworkTemplate("card().visual")}
        </div>
        <div class="fe-product-body">
          <h3 class="fe-product-title">{{ card().label }}</h3>
          <p class="fe-muted fe-product-summary">
            {{ card().summary ?? "Modular hardware engineered for focused daily workflows." }}
          </p>
          <footer class="fe-product-footer">
            <strong class="fe-price">&#36;{{ card().price ?? 49 }}</strong>
            <button type="button" class="fe-btn fe-btn-cart" (click)="addToCart.emit(card())">
              ${buildCartButtonIcon(false)}
              <span>Add to Cart</span>
            </button>
          </footer>
        </div>
      </article>
    </li>
  \`,
})
export class ItemCardComponent {
  readonly card = input.required<ItemCardProps>();
  readonly addToCart = output<ItemCardProps>();
}
`,
        };
    }
  }

  switch (framework) {
    case "nextjs":
      return {
        path: "src/components/shared/item-card/item-card.tsx",
        content: `import type { ItemCardProps } from "./item-card.model";

export function ItemCard({ label }: ItemCardProps) {
  return (
    <li className="${isTailwind ? "item-card rounded-lg border p-5" : "item-card"}">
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
      <strong>{label}</strong>
      <span className="fe-muted">Starter item wired from vertical-slice domain port.</span>
    </li>
  );
}
`,
      };
    case "astro":
      return {
        path: "src/components/shared/item-card/ItemCard.astro",
        content: `---
import type { ItemCardProps } from "./item-card.model";

type Props = ItemCardProps;

const { label } = Astro.props;
---
<li class="${isTailwind ? "item-card rounded-lg border p-5" : "item-card"}">
  <div class="fe-card-meta">
    <span class="fe-icon-box" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 2 2 7l10 5 10-5-10-5Z" />
        <path d="m2 17 10 5 10-5" />
        <path d="m2 12 10 5 10-5" />
      </svg>
    </span>
    <span class="fe-pill fe-pill-accent">
      <span class="fe-dot" aria-hidden="true"></span>
      Active
    </span>
  </div>
  <strong>{label}</strong>
  <span class="fe-muted">Starter item wired from vertical-slice domain port.</span>
</li>
`,
      };
    case "angular":
      return {
        path: "src/components/shared/item-card/item-card.component.ts",
        content: `import { Component, input } from "@angular/core";
import type { ItemCardProps } from "./item-card.model";

@Component({
  selector: "app-item-card",
  standalone: true,
  template: \`
    <li class="${isTailwind ? "item-card rounded-lg border p-5" : "item-card"}">
      <div class="fe-card-meta">
        <span class="fe-icon-box" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2 2 7l10 5 10-5-10-5Z" />
            <path d="m2 17 10 5 10-5" />
            <path d="m2 12 10 5 10-5" />
          </svg>
        </span>
        <span class="fe-pill fe-pill-accent">
          <span class="fe-dot" aria-hidden="true"></span>
          Active
        </span>
      </div>
      <strong>{{ card().label }}</strong>
      <span class="fe-muted">Starter item wired from vertical-slice domain port.</span>
    </li>
  \`,
})
export class ItemCardComponent {
  readonly card = input.required<ItemCardProps>();
}
`,
      };
  }
}

function buildCompositionRoot(framework: ArchitectureBlueprint["framework"]): string {
  if (framework === "angular") {
    return `import { InjectionToken, type Provider } from "@angular/core";
import type { ItemRepositoryPort } from "../domain/ports/item-repository.port";
import { InMemoryItemRepository } from "../infrastructure/adapters/in-memory-item.repository";

export const ITEM_REPOSITORY = new InjectionToken<ItemRepositoryPort>("ITEM_REPOSITORY");

function createDefaultItemRepository(): ItemRepositoryPort {
  return new InMemoryItemRepository();
}

/**
 * Section-scoped Angular DI composition root (\`ui/\`, \`domain/\`, \`infrastructure/\`).
 * Pass \`provideItemsOverview()\` to \`Route.providers\` or \`@Component({ providers: [...] })\`
 * so Angular components inject \`ITEM_REPOSITORY\` without ever importing \`infrastructure/\`.
 * Uses \`useFactory\` so domain/infrastructure adapters remain plain framework-agnostic TypeScript classes.
 * Introduce an optional \`application/\` folder only for multi-port orchestration.
 */
export function provideItemsOverview(
  factory: () => ItemRepositoryPort = createDefaultItemRepository,
): Provider[] {
  return [{ provide: ITEM_REPOSITORY, useFactory: factory }];
}

export interface ItemsOverviewContainer {
  readonly ports: {
    readonly itemRepository: ItemRepositoryPort;
  };
}

export function createItemsOverviewContainer(
  itemRepository: ItemRepositoryPort = new InMemoryItemRepository(),
): ItemsOverviewContainer {
  return {
    ports: {
      itemRepository,
    },
  };
}
`;
  }

  return `import type { ItemRepositoryPort } from "../domain/ports/item-repository.port";
import { InMemoryItemRepository } from "../infrastructure/adapters/in-memory-item.repository";

export interface ItemsOverviewContainer {
  readonly ports: {
    readonly itemRepository: ItemRepositoryPort;
  };
}

/**
 * Section-scoped composition root (\`ui/\`, \`domain/\`, \`infrastructure/\`).
 * Introduce an optional \`application/\` folder inside this section only when
 * it orchestrates multiple ports or complex client state transitions.
 */
export function createItemsOverviewContainer(
  itemRepository: ItemRepositoryPort = new InMemoryItemRepository(),
): ItemsOverviewContainer {
  return {
    ports: {
      itemRepository,
    },
  };
}
`;
}

export function generateHexagonalFiles(blueprint: ArchitectureBlueprint): GeneratorContribution {
  return {
    files: [
      {
        path: "src/layout/shell.ts",
        content: `export interface LayoutShellConfig {
  readonly appTitle: string;
}

/**
 * Global layout shell contract. Only introduce local \`ui/\`, \`domain/\`, and
 * \`infrastructure/\` folders inside \`src/layout/\` when the global shell owns
 * cross-page live state or streams (e.g., auth session, live ticker).
 */
export function createLayoutShell(appTitle: string): LayoutShellConfig {
  return { appTitle };
}
`,
      },
      {
        path: "src/shared/utils/format-label.ts",
        content: `export function formatLabel(raw: string): string {
  return raw.trim();
}
`,
      },
      {
        path: "src/components/shared/item-card/item-card.model.ts",
        content: `/**
 * Reusable UI component contract. Shared components stay presentational by
 * default (no \`domain/\` or \`infrastructure/\` unless genuinely complex) and
 * MUST NEVER import from \`components/pages/\`.
 */
export interface ItemCardProps {
  readonly id: string;
  readonly label: string;
  readonly category?: string | undefined;
  readonly summary?: string | undefined;
  readonly price?: number | undefined;
  readonly visual?: string | undefined;
}
`,
      },
      buildSharedItemCardFile(blueprint.framework, blueprint.styling, blueprint.productNature),
      {
        path: "src/components/pages/home/items-overview/domain/entities/item.ts",
        content: `export interface Item {
  readonly id: string;
  readonly title: string;
  readonly archived: boolean;
  readonly category?: string | undefined;
  readonly summary?: string | undefined;
  readonly price?: number | undefined;
  readonly visual?: string | undefined;
}

export function isVisibleItem(item: Item): boolean {
  return !item.archived;
}
`,
      },
      {
        path: "src/components/pages/home/items-overview/domain/ports/item-repository.port.ts",
        content: `import type { Item } from "../entities/item";

export interface ItemRepositoryPort {
  findAll(): Promise<readonly Item[]>;
}
`,
      },
      {
        path: "src/components/pages/home/items-overview/infrastructure/adapters/in-memory-item.repository.ts",
        content: `import type { Item } from "../../domain/entities/item";
import type { ItemRepositoryPort } from "../../domain/ports/item-repository.port";

const DEFAULT_SEED: readonly Item[] = ${
          blueprint.productNature === "saas"
            ? JSON.stringify(
                STOREFRONT_SEED_ITEMS.map((item) => ({
                  id: item.id,
                  title: item.title,
                  archived: false,
                  category: item.category,
                  summary: item.summary,
                  price: item.price,
                  visual: item.visual,
                })),
                null,
                2,
              )
            : `[
  { id: "1", title: "Core Domain Item", archived: false },
  { id: "2", title: "Port Adapter Item", archived: false },
  { id: "3", title: "Boundary Rule Item", archived: false },
]`
        };

export class InMemoryItemRepository implements ItemRepositoryPort {
  constructor(private readonly seed: readonly Item[] = DEFAULT_SEED) {}

  async findAll(): Promise<readonly Item[]> {
    return [...this.seed];
  }
}
`,
      },
      {
        path: "src/components/pages/home/items-overview/ui/items-overview.presenter.ts",
        content: `import { formatLabel } from "../../../../../shared/utils/format-label";
import type { ItemCardProps } from "../../../../shared/item-card/item-card.model";
import { isVisibleItem, type Item } from "../domain/entities/item";

export function presentItemsOverview(items: readonly Item[]): readonly ItemCardProps[] {
  return items.filter(isVisibleItem).map((item) => ({
    id: item.id,
    label: formatLabel(item.title),
    ...(item.category !== undefined ? { category: item.category } : {}),
    ...(item.summary !== undefined ? { summary: item.summary } : {}),
    ...(item.price !== undefined ? { price: item.price } : {}),
    ...(item.visual !== undefined ? { visual: item.visual } : {}),
  }));
}
`,
      },
      {
        path: "src/components/pages/home/items-overview/ui/composition-root.ts",
        content: buildCompositionRoot(blueprint.framework),
      },
    ],
  };
}
