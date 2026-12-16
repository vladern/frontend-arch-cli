import type { ArchitectureBlueprint } from "../../engine/index.js";
import { STOREFRONT_SEED_ITEMS } from "../styling/styles.js";
import type { GeneratorContribution } from "../types.js";

export function generateModularFiles(blueprint: ArchitectureBlueprint): GeneratorContribution {
  const defaultItems =
    blueprint.productNature === "saas"
      ? JSON.stringify(
          STOREFRONT_SEED_ITEMS.map((item) => ({
            id: item.id,
            name: item.title,
            active: true,
            category: item.category,
            summary: item.summary,
            price: item.price,
            visual: item.visual,
          })),
          null,
          2,
        )
      : `[
  { id: "item-1", name: "Core Module", active: true },
  { id: "item-2", name: "Layout Shell", active: true },
  { id: "item-3", name: "Theme Tokens", active: true },
]`;

  return {
    files: [
      {
        path: "src/shared/lib/result.ts",
        content: `export type Result<T, E = Error> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

export function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

export function err<E>(error: E): Result<never, E> {
  return { ok: false, error };
}
`,
      },
      {
        path: "src/shared/index.ts",
        content: `export { err, ok, type Result } from "./lib/result";
`,
      },
      {
        path: "src/features/catalog/model.ts",
        content: `export interface CatalogItem {
  readonly id: string;
  readonly name: string;
  readonly active: boolean;
  readonly category?: string | undefined;
  readonly summary?: string | undefined;
  readonly price?: number | undefined;
  readonly visual?: string | undefined;
}
`,
      },
      {
        path: "src/features/catalog/service.ts",
        content: `import { ok, type Result } from "../../shared";
import type { CatalogItem } from "./model";

const DEFAULT_ITEMS: readonly CatalogItem[] = ${defaultItems};

export function listActiveCatalogItems(
  items: readonly CatalogItem[] = DEFAULT_ITEMS,
): Result<readonly CatalogItem[]> {
  return ok(items.filter((item) => item.active));
}
`,
      },
      {
        path: "src/features/catalog/index.ts",
        content: `export type { CatalogItem } from "./model";
export { listActiveCatalogItems } from "./service";
`,
      },
    ],
  };
}
