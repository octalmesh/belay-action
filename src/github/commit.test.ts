import * as core from "@actions/core";
import * as github from "@actions/github";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { getHeadCommitMessage } from "./commit";

vi.mock("@actions/core", () => ({ warning: vi.fn() }));

vi.mock("@actions/github", () => ({
  context: { repo: { owner: "o", repo: "r" }, payload: {} },
  getOctokit: vi.fn(),
}));

const getCommit = vi.fn();

beforeEach(() => {
  github.context.payload = {
    pull_request: { number: 7, head: { sha: "abc" } },
  };
  vi.mocked(github.getOctokit).mockReturnValue({
    rest: { repos: { getCommit } },
  } as unknown as ReturnType<typeof github.getOctokit>);
});

describe("getHeadCommitMessage", () => {
  it("returns the message of the head commit", async () => {
    getCommit.mockResolvedValue({ data: { commit: { message: "docs" } } });

    await expect(getHeadCommitMessage("token")).resolves.toBe("docs");
    expect(getCommit).toHaveBeenCalledWith({
      owner: "o",
      repo: "r",
      ref: "abc",
    });
  });

  it("returns nothing outside pull request events", async () => {
    github.context.payload = {};

    await expect(getHeadCommitMessage("token")).resolves.toBeUndefined();
  });

  it("warns and returns nothing when the API call fails", async () => {
    getCommit.mockRejectedValue(new Error("403"));

    await expect(getHeadCommitMessage("token")).resolves.toBeUndefined();
    expect(core.warning).toHaveBeenCalled();
  });
});
