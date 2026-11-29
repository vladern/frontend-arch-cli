import type { GeneratorContribution } from "../types.js";

export function generateHexagonalFiles(): GeneratorContribution {
  return {
    files: [
      {
        path: "src/domain/entities/item.ts",
        content: `export interface Item {
  readonly id: string;
  readonly title: string;
  readonly archived: boolean;
}

export function isVisibleItem(item: Item): boolean {
  return !item.archived;
}
`,
      },
      {
        path: "src/domain/ports/item-repository.port.ts",
        content: `import type { Item } from "../entities/item.js";

export interface ItemRepositoryPort {
  findAll(): Promise<readonly Item[]>;
}
`,
      },
      {
        path: "src/application/use-cases/list-items.use-case.ts",
        content: `import { isVisibleItem, type Item } from "../../domain/entities/item.js";
import type { ItemRepositoryPort } from "../../domain/ports/item-repository.port.js";

export class ListItemsUseCase {
  constructor(private readonly repository: ItemRepositoryPort) {}

  async execute(): Promise<readonly Item[]> {
    const items = await this.repository.findAll();
    return items.filter(isVisibleItem);
  }
}
`,
      },
      {
        path: "src/infrastructure/adapters/in-memory-item.repository.ts",
        content: `import type { Item } from "../../domain/entities/item.js";
import type { ItemRepositoryPort } from "../../domain/ports/item-repository.port.js";

export class InMemoryItemRepository implements ItemRepositoryPort {
  constructor(
    private readonly seed: readonly Item[] = [
      { id: "1", title: "Core Domain Item", archived: false },
    ],
  ) {}

  async findAll(): Promise<readonly Item[]> {
    return [...this.seed];
  }
}
`,
      },
      {
        path: "src/ui/presenters/items.presenter.ts",
        content: `import type { Item } from "../../domain/entities/item.js";

export interface ItemViewModel {
  readonly id: string;
  readonly label: string;
}

export function presentItems(items: readonly Item[]): readonly ItemViewModel[] {
  return items.map((item) => ({
    id: item.id,
    label: item.title,
  }));
}
`,
      },
      {
        path: "src/ui/composition-root.ts",
        content: `import { ListItemsUseCase } from "../application/use-cases/list-items.use-case.js";
import { InMemoryItemRepository } from "../infrastructure/adapters/in-memory-item.repository.js";

export function createApplicationContainer() {
  const itemRepository = new InMemoryItemRepository();
  const listItems = new ListItemsUseCase(itemRepository);

  return {
    useCases: {
      listItems,
    },
  };
}
`,
      },
    ],
  };
}
