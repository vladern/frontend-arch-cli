import type { GeneratorContribution } from "../types.js";

export function generateModularFiles(): GeneratorContribution {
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
        content: `export { err, ok, type Result } from "./lib/result.js";
`,
      },
      {
        path: "src/features/catalog/model.ts",
        content: `export interface CatalogItem {
  readonly id: string;
  readonly name: string;
  readonly active: boolean;
}
`,
      },
      {
        path: "src/features/catalog/service.ts",
        content: `import { ok, type Result } from "../../shared/index.js";
import type { CatalogItem } from "./model.js";

const DEFAULT_ITEMS: readonly CatalogItem[] = [
  { id: "item-1", name: "Core Module", active: true },
  { id: "item-2", name: "Layout Shell", active: true },
  { id: "item-3", name: "Theme Tokens", active: true },
];

export function listActiveCatalogItems(
  items: readonly CatalogItem[] = DEFAULT_ITEMS,
): Result<readonly CatalogItem[]> {
  return ok(items.filter((item) => item.active));
}
`,
      },
      {
        path: "src/features/catalog/index.ts",
        content: `export type { CatalogItem } from "./model.js";
export { listActiveCatalogItems } from "./service.js";
`,
      },
    ],
  };
}
