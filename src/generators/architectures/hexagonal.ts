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

function buildSharedItemCardFiles(
  framework: ArchitectureBlueprint["framework"],
  styling: ArchitectureBlueprint["styling"],
  productNature: ArchitectureBlueprint["productNature"],
): readonly VirtualFile[] {
  const isTailwind = styling === "tailwind";

  if (productNature === "saas") {
    switch (framework) {
      case "nextjs":
        return [
          {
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
          },
        ];
      case "astro":
        return [
          {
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
          },
        ];
      case "angular":
        return [
          {
            path: "src/components/shared/item-card/item-card.component.ts",
            content: `import { Component, input, output } from "@angular/core";
import type { ItemCardProps } from "./item-card.model";

@Component({
  selector: "app-item-card",
  standalone: true,
  templateUrl: "./item-card.component.html",
  styleUrl: "./item-card.component.css",
})
export class ItemCardComponent {
  readonly card = input.required<ItemCardProps>();
  readonly addToCart = output<ItemCardProps>();
}
`,
          },
          {
            path: "src/components/shared/item-card/item-card.component.html",
            content: `<li>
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
`,
          },
          {
            path: "src/components/shared/item-card/item-card.component.css",
            content: `:host {
  display: contents;
}
`,
          },
        ];
    }
  }

  switch (framework) {
    case "nextjs":
      return [
        {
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
        },
      ];
    case "astro":
      return [
        {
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
        },
      ];
    case "angular":
      return [
        {
          path: "src/components/shared/item-card/item-card.component.ts",
          content: `import { Component, input } from "@angular/core";
import type { ItemCardProps } from "./item-card.model";

@Component({
  selector: "app-item-card",
  standalone: true,
  templateUrl: "./item-card.component.html",
  styleUrl: "./item-card.component.css",
})
export class ItemCardComponent {
  readonly card = input.required<ItemCardProps>();
}
`,
        },
        {
          path: "src/components/shared/item-card/item-card.component.html",
          content: `<li class="${isTailwind ? "item-card rounded-lg border p-5" : "item-card"}">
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
`,
        },
        {
          path: "src/components/shared/item-card/item-card.component.css",
          content: `:host {
  display: contents;
}
`,
        },
      ];
  }
}

function buildSharedStorefrontStateFiles(
  framework: ArchitectureBlueprint["framework"],
  productNature: ArchitectureBlueprint["productNature"],
): readonly VirtualFile[] {
  if (productNature !== "saas") {
    return [];
  }

  if (framework === "nextjs") {
    return [
      {
        path: "src/components/shared/storefront-state/storefront-state.tsx",
        content: `"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export interface StorefrontStateValue {
  readonly query: string;
  readonly setQuery: (query: string) => void;
  readonly cartCount: number;
  readonly addToCart: () => void;
}

const StorefrontStateContext = createContext<StorefrontStateValue | null>(null);

export function StorefrontStateProvider({ children }: { readonly children: ReactNode }) {
  const [query, setQuery] = useState("");
  const [cartCount, setCartCount] = useState(0);

  return (
    <StorefrontStateContext.Provider
      value={{
        query,
        setQuery,
        cartCount,
        addToCart: () => setCartCount((count) => count + 1),
      }}
    >
      {children}
    </StorefrontStateContext.Provider>
  );
}

export function useStorefrontState(): StorefrontStateValue {
  const ctx = useContext(StorefrontStateContext);
  if (!ctx) {
    throw new Error("useStorefrontState must be used inside StorefrontStateProvider");
  }
  return ctx;
}
`,
      },
    ];
  }

  if (framework === "angular") {
    return [
      {
        path: "src/components/shared/storefront-state/storefront-state.service.ts",
        content: `import { Injectable, signal } from "@angular/core";

@Injectable({ providedIn: "root" })
export class StorefrontStateService {
  readonly query = signal("");
  readonly cartCount = signal(0);

  setQuery(value: string): void {
    this.query.set(value);
  }

  addToCart(): void {
    this.cartCount.update((count) => count + 1);
  }
}
`,
      },
    ];
  }

  return [];
}

function buildCompositionRoot(framework: ArchitectureBlueprint["framework"]): string {
  if (framework === "angular") {
    return `import { InjectionToken, type Provider } from "@angular/core";
import { ItemsFinder } from "../application/search-all/items-finder";
import { ItemsByCriteriaSearcher } from "../application/search-by-criteria/items-by-criteria-searcher";
import type { ItemRepository } from "../domain/ports/item-repository.port";
import { InMemoryItemRepository } from "../infrastructure/adapters/in-memory-item.repository";

export const ITEM_REPOSITORY = new InjectionToken<ItemRepository>("ITEM_REPOSITORY");
export const ITEMS_FINDER = new InjectionToken<ItemsFinder>("ITEMS_FINDER");
export const ITEMS_SEARCHER = new InjectionToken<ItemsByCriteriaSearcher>("ITEMS_SEARCHER");

function createDefaultItemRepository(): ItemRepository {
  return new InMemoryItemRepository();
}

/**
 * Section-scoped Angular DI composition root (\`ui/\`, \`application/\`, \`domain/\`, \`infrastructure/\`).
 * Wires ports and use cases via \`useFactory\` so \`domain/\`, \`application/\`, and \`infrastructure/\`
 * remain framework-agnostic TypeScript classes without Angular decorators.
 */
export function provideItemsOverview(
  factory: () => ItemRepository = createDefaultItemRepository,
): Provider[] {
  return [
    { provide: ITEM_REPOSITORY, useFactory: factory },
    {
      provide: ITEMS_FINDER,
      useFactory: (repository: ItemRepository) => new ItemsFinder(repository),
      deps: [ITEM_REPOSITORY],
    },
    {
      provide: ITEMS_SEARCHER,
      useFactory: (repository: ItemRepository) => new ItemsByCriteriaSearcher(repository),
      deps: [ITEM_REPOSITORY],
    },
  ];
}

export interface ItemsOverviewContainer {
  readonly itemsFinder: ItemsFinder;
  readonly itemsSearcher: ItemsByCriteriaSearcher;
}

export function createItemsOverviewContainer(
  itemRepository: ItemRepository = new InMemoryItemRepository(),
): ItemsOverviewContainer {
  return {
    itemsFinder: new ItemsFinder(itemRepository),
    itemsSearcher: new ItemsByCriteriaSearcher(itemRepository),
  };
}
`;
  }

  return `import { ItemsFinder } from "../application/search-all/items-finder";
import { ItemsByCriteriaSearcher } from "../application/search-by-criteria/items-by-criteria-searcher";
import type { ItemRepository } from "../domain/ports/item-repository.port";
import { InMemoryItemRepository } from "../infrastructure/adapters/in-memory-item.repository";

export interface ItemsOverviewContainer {
  readonly itemsFinder: ItemsFinder;
  readonly itemsSearcher: ItemsByCriteriaSearcher;
}

/**
 * Section-scoped composition root (\`ui/\`, \`application/\`, \`domain/\`, \`infrastructure/\`).
 * Injects concrete infrastructure adapters into application use cases.
 */
export function createItemsOverviewContainer(
  itemRepository: ItemRepository = new InMemoryItemRepository(),
): ItemsOverviewContainer {
  return {
    itemsFinder: new ItemsFinder(itemRepository),
    itemsSearcher: new ItemsByCriteriaSearcher(itemRepository),
  };
}
`;
}

export function generateHexagonalFiles(blueprint: ArchitectureBlueprint): GeneratorContribution {
  return {
    files: [
      {
        path: "src/shared/domain/invalid-argument.error.ts",
        content: `export class InvalidArgumentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}
`,
      },
      {
        path: "src/shared/domain/value-object.ts",
        content: `import { InvalidArgumentError } from "./invalid-argument.error";

export type Primitives = string | number | boolean | Date;

export abstract class ValueObject<T extends Primitives> {
  readonly value: T;

  protected constructor(value: T) {
    this.value = value;
    this.ensureValueIsDefined(value);
  }

  private ensureValueIsDefined(value: T): void {
    if (value === null || value === undefined) {
      throw new InvalidArgumentError("Value must be defined");
    }
  }

  equals(other: ValueObject<T>): boolean {
    return other.constructor.name === this.constructor.name && other.value === this.value;
  }

  toString(): string {
    return this.value.toString();
  }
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
      ...buildSharedItemCardFiles(blueprint.framework, blueprint.styling, blueprint.productNature),
      ...buildSharedStorefrontStateFiles(blueprint.framework, blueprint.productNature),
      {
        path: "src/components/pages/home/items-overview/domain/value-objects/item-title.ts",
        content: `import { InvalidArgumentError } from "../../../../../../shared/domain/invalid-argument.error";
import { ValueObject } from "../../../../../../shared/domain/value-object";
import { formatLabel } from "../../../../../../shared/utils/format-label";

export class ItemTitleInvalidError extends InvalidArgumentError {}

export class ItemTitle extends ValueObject<string> {
  constructor(value: string) {
    const normalized = formatLabel(value);
    super(normalized);
    this.ensureValidLength(normalized);
  }

  private ensureValidLength(value: string): void {
    if (value.length === 0 || value.length > 80) {
      throw new ItemTitleInvalidError(
        \`Item title "\${value}" must be between 1 and 80 characters\`,
      );
    }
  }
}
`,
      },
      {
        path: "src/components/pages/home/items-overview/domain/value-objects/item-price.ts",
        content: `import { InvalidArgumentError } from "../../../../../../shared/domain/invalid-argument.error";
import { ValueObject } from "../../../../../../shared/domain/value-object";

export class ItemPriceInvalidError extends InvalidArgumentError {}

export class ItemPrice extends ValueObject<number> {
  constructor(value: number) {
    super(value);
    this.ensureNonNegative(value);
  }

  private ensureNonNegative(value: number): void {
    if (!Number.isFinite(value) || value < 0) {
      throw new ItemPriceInvalidError(\`Item price \${String(value)} must be >= 0\`);
    }
  }
}
`,
      },
      {
        path: "src/components/pages/home/items-overview/domain/entities/item.ts",
        content: `import { ItemPrice } from "../value-objects/item-price";
import { ItemTitle } from "../value-objects/item-title";

export interface ItemPrimitives {
  readonly id: string;
  readonly title: string;
  readonly archived: boolean;
  readonly category?: string | undefined;
  readonly summary?: string | undefined;
  readonly price?: number | undefined;
  readonly visual?: string | undefined;
}

export class Item {
  readonly id: string;
  readonly title: ItemTitle;
  readonly archived: boolean;
  readonly category?: string | undefined;
  readonly summary?: string | undefined;
  readonly price?: ItemPrice | undefined;
  readonly visual?: string | undefined;

  private constructor(params: {
    readonly id: string;
    readonly title: ItemTitle;
    readonly archived: boolean;
    readonly category?: string | undefined;
    readonly summary?: string | undefined;
    readonly price?: ItemPrice | undefined;
    readonly visual?: string | undefined;
  }) {
    this.id = params.id;
    this.title = params.title;
    this.archived = params.archived;
    this.category = params.category;
    this.summary = params.summary;
    this.price = params.price;
    this.visual = params.visual;
  }

  static create(params: {
    readonly id: string;
    readonly title: ItemTitle;
    readonly archived: boolean;
    readonly category?: string | undefined;
    readonly summary?: string | undefined;
    readonly price?: ItemPrice | undefined;
    readonly visual?: string | undefined;
  }): Item {
    return new Item(params);
  }

  static fromPrimitives(plain: ItemPrimitives): Item {
    return new Item({
      id: plain.id,
      title: new ItemTitle(plain.title),
      archived: plain.archived,
      category: plain.category,
      summary: plain.summary,
      price: plain.price !== undefined ? new ItemPrice(plain.price) : undefined,
      visual: plain.visual,
    });
  }

  toPrimitives(): ItemPrimitives {
    return {
      id: this.id,
      title: this.title.value,
      archived: this.archived,
      ...(this.category !== undefined ? { category: this.category } : {}),
      ...(this.summary !== undefined ? { summary: this.summary } : {}),
      ...(this.price !== undefined ? { price: this.price.value } : {}),
      ...(this.visual !== undefined ? { visual: this.visual } : {}),
    };
  }

  isVisible(): boolean {
    return !this.archived;
  }
}
`,
      },
      {
        path: "src/components/pages/home/items-overview/domain/criteria/item-criteria.ts",
        content: `import type { Item } from "../entities/item";

export type ItemSortOrder = "featured" | "price-asc" | "price-desc" | "name-asc";

export interface ItemCriteria {
  readonly category?: string | undefined;
  readonly query?: string | undefined;
  readonly sortBy?: ItemSortOrder | undefined;
}

export function applyItemCriteria(
  items: readonly Item[],
  criteria: ItemCriteria,
): readonly Item[] {
  const normalizedQuery = criteria.query?.trim().toLowerCase() ?? "";
  const category = criteria.category ?? "All";

  const filtered = items.filter((item) => {
    if (!item.isVisible()) {
      return false;
    }
    if (category !== "All" && (item.category ?? "Workspace") !== category) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      item.title.value.toLowerCase().includes(normalizedQuery) ||
      (item.summary ?? "").toLowerCase().includes(normalizedQuery)
    );
  });

  const sorted = [...filtered];
  switch (criteria.sortBy ?? "featured") {
    case "price-asc":
      sorted.sort((a, b) => (a.price?.value ?? 0) - (b.price?.value ?? 0));
      break;
    case "price-desc":
      sorted.sort((a, b) => (b.price?.value ?? 0) - (a.price?.value ?? 0));
      break;
    case "name-asc":
      sorted.sort((a, b) => a.title.value.localeCompare(b.title.value));
      break;
    case "featured":
      break;
  }

  return sorted;
}
`,
      },
      {
        path: "src/components/pages/home/items-overview/domain/ports/item-repository.port.ts",
        content: `import type { ItemCriteria } from "../criteria/item-criteria";
import type { Item } from "../entities/item";

export interface ItemRepository {
  searchAll(): Promise<readonly Item[]>;
  matching(criteria: ItemCriteria): Promise<readonly Item[]>;
}
`,
      },
      {
        path: "src/components/pages/home/items-overview/application/search-all/items-finder.ts",
        content: `import type { Item } from "../../domain/entities/item";
import type { ItemRepository } from "../../domain/ports/item-repository.port";

export class ItemsFinder {
  constructor(private readonly repository: ItemRepository) {}

  async run(): Promise<readonly Item[]> {
    const items = await this.repository.searchAll();
    return items.filter((item) => item.isVisible());
  }
}
`,
      },
      {
        path: "src/components/pages/home/items-overview/application/search-by-criteria/items-by-criteria-searcher.ts",
        content: `import type { ItemCriteria } from "../../domain/criteria/item-criteria";
import type { Item } from "../../domain/entities/item";
import type { ItemRepository } from "../../domain/ports/item-repository.port";

export class ItemsByCriteriaSearcher {
  constructor(private readonly repository: ItemRepository) {}

  async run(criteria: ItemCriteria): Promise<readonly Item[]> {
    return this.repository.matching(criteria);
  }
}
`,
      },
      {
        path: "src/components/pages/home/items-overview/infrastructure/adapters/in-memory-item.repository.ts",
        content: `import { applyItemCriteria, type ItemCriteria } from "../../domain/criteria/item-criteria";
import { Item, type ItemPrimitives } from "../../domain/entities/item";
import type { ItemRepository } from "../../domain/ports/item-repository.port";

const DEFAULT_SEED: readonly ItemPrimitives[] = ${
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

export class InMemoryItemRepository implements ItemRepository {
  private readonly items: readonly Item[];

  constructor(seed: readonly ItemPrimitives[] = DEFAULT_SEED) {
    this.items = seed.map((entry) => Item.fromPrimitives(entry));
  }

  async searchAll(): Promise<readonly Item[]> {
    return [...this.items];
  }

  async matching(criteria: ItemCriteria): Promise<readonly Item[]> {
    return applyItemCriteria(this.items, criteria);
  }
}
`,
      },
      {
        path: "src/components/pages/home/items-overview/ui/items-overview.presenter.ts",
        content: `import type { ItemCardProps } from "../../../../shared/item-card/item-card.model";
import type { Item } from "../domain/entities/item";

export function presentItemsOverview(items: readonly Item[]): readonly ItemCardProps[] {
  return items
    .filter((item) => item.isVisible())
    .map((item) => ({
      id: item.id,
      label: item.title.value,
      ...(item.category !== undefined ? { category: item.category } : {}),
      ...(item.summary !== undefined ? { summary: item.summary } : {}),
      ...(item.price !== undefined ? { price: item.price.value } : {}),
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
