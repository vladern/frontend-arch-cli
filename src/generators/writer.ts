import { chmod, mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  type ScaffoldPlan,
  type ScaffoldResult,
  ScaffoldWriteError,
  type WriteOptions,
} from "./types.js";

async function assertTargetDirectoryWritable(targetDir: string, overwrite: boolean): Promise<void> {
  try {
    const entries = await readdir(targetDir);
    if (entries.length > 0 && !overwrite) {
      throw new ScaffoldWriteError(
        `Target directory "${targetDir}" already exists and is not empty. Choose another directory or enable overwrite.`,
      );
    }
  } catch (error) {
    if (error instanceof ScaffoldWriteError) {
      throw error;
    }
    const err = error as NodeJS.ErrnoException;
    if (err.code !== "ENOENT") {
      throw new ScaffoldWriteError(
        `Unable to inspect target directory "${targetDir}": ${err.message}`,
      );
    }
  }
}

function resolveSafePath(targetDir: string, relativeFilePath: string): string {
  if (path.isAbsolute(relativeFilePath) || relativeFilePath.includes("\0")) {
    throw new ScaffoldWriteError(`Unsafe file path "${relativeFilePath}".`);
  }

  const resolvedRoot = path.resolve(targetDir);
  const resolvedFile = path.resolve(resolvedRoot, relativeFilePath);
  const relativeCheck = path.relative(resolvedRoot, resolvedFile);

  if (relativeCheck.startsWith("..") || path.isAbsolute(relativeCheck)) {
    throw new ScaffoldWriteError(
      `Path traversal detected for "${relativeFilePath}" outside "${resolvedRoot}".`,
    );
  }

  return resolvedFile;
}

export async function writeScaffold(
  targetDir: string,
  plan: ScaffoldPlan,
  options: WriteOptions = {},
): Promise<ScaffoldResult> {
  const overwrite = options.overwrite ?? false;
  await assertTargetDirectoryWritable(targetDir, overwrite);

  await mkdir(targetDir, { recursive: true });

  const filesWritten: string[] = [];

  for (const file of plan.files) {
    const absolutePath = resolveSafePath(targetDir, file.path);
    await mkdir(path.dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, file.content, "utf8");

    if (file.executable && process.platform !== "win32") {
      await chmod(absolutePath, 0o755);
    }

    filesWritten.push(file.path);
  }

  return {
    targetDir,
    filesWritten,
  };
}
