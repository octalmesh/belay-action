import { matchesGlob } from "node:path/posix";

/**
 * Checks whether every changed file matches at least one glob.
 *
 * An empty file list never qualifies.
 *
 * @param files - Repository-relative paths of the changed files.
 * @param globs - Glob patterns of files that don't need the workflow.
 * @returns `true` if nothing outside the globs changed.
 */
export function onlySkippablePaths(files: string[], globs: string[]): boolean {
  return (
    files.length > 0 &&
    files.every((file) => globs.some((glob) => matchesGlob(file, glob)))
  );
}
