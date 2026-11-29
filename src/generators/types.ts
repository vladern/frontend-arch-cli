import type { ArchitectureBlueprint } from "../engine/index.js";

export interface VirtualFile {
  readonly path: string;
  readonly content: string;
  readonly executable?: boolean;
}

export interface PackageContribution {
  readonly scripts?: Record<string, string>;
  readonly dependencies?: Record<string, string>;
  readonly devDependencies?: Record<string, string>;
}

export interface GeneratorContribution {
  readonly files: readonly VirtualFile[];
  readonly pkg?: PackageContribution;
}

export interface ScaffoldPlan {
  readonly blueprint: ArchitectureBlueprint;
  readonly files: readonly VirtualFile[];
}

export interface WriteOptions {
  readonly overwrite?: boolean;
}

export interface ScaffoldResult {
  readonly targetDir: string;
  readonly filesWritten: readonly string[];
}

export class ScaffoldWriteError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ScaffoldWriteError";
  }
}
