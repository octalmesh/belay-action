import * as core from "@actions/core";
import * as github from "@actions/github";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { getChangedFiles } from "./files";

vi.mock("@actions/core", () => ({ warning: vi.fn() }));

vi.mock("@actions/github", () => ({
  context: { repo: { owner: "o", repo: "r" }, payload: {} },
  getOctokit: vi.fn(),
}));

const paginate = vi.fn();

function pullRequest(changedFiles: number) {
  github.context.payload = {
    pull_request: { number: 7, changed_files: changedFiles },
  };
}

beforeEach(() => {
  vi.mocked(github.getOctokit).mockReturnValue({
    paginate,
    rest: { pulls: { listFiles: vi.fn() } },
  } as unknown as ReturnType<typeof github.getOctokit>);
});

describe("getChangedFiles", () => {
  it("returns nothing outside pull request events", async () => {
    github.context.payload = {};

    await expect(getChangedFiles("token")).resolves.toBeUndefined();
  });

  it("includes both names of a renamed file", async () => {
    pullRequest(2);
    paginate.mockResolvedValue([
      { filename: "docs/a.md", previous_filename: "src/a.ts" },
      { filename: "b.md" },
    ]);

    await expect(getChangedFiles("token")).resolves.toEqual([
      "docs/a.md",
      "src/a.ts",
      "b.md",
    ]);
  });

  it("gives up on a truncated list", async () => {
    pullRequest(5000);
    paginate.mockResolvedValue([{ filename: "b.md" }]);

    await expect(getChangedFiles("token")).resolves.toBeUndefined();
    expect(core.warning).toHaveBeenCalled();
  });

  it("gives up when the API call fails", async () => {
    pullRequest(1);
    paginate.mockRejectedValue(new Error("403"));

    await expect(getChangedFiles("token")).resolves.toBeUndefined();
  });
});
