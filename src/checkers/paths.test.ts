import { describe, expect, it } from "vitest";

import { onlySkippablePaths } from "./paths";

const globs = ["docs/**", "**/*.{md,txt}"];

describe("onlySkippablePaths", () => {
  it("is true when every file matches", () => {
    expect(onlySkippablePaths(["docs/a.png", "src/b.md"], globs)).toBe(true);
  });

  it("is false when one file is outside the globs", () => {
    expect(onlySkippablePaths(["docs/a.md", "src/main.ts"], globs)).toBe(false);
  });

  it("is false for an empty file list", () => {
    expect(onlySkippablePaths([], globs)).toBe(false);
  });
});
