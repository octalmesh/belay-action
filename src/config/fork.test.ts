import { describe, expect, it } from "vitest";

import { isForkPullRequest } from "./fork";

const repository = { full_name: "octalmesh/belay-action" };

function pullRequest(repo: { full_name: string } | null) {
  return {
    repository,
    pull_request: { title: "", labels: [], head: { repo } },
  };
}

describe("isForkPullRequest", () => {
  it("is false outside pull request events", () => {
    expect(isForkPullRequest({ repository })).toBe(false);
  });

  it("is false for a branch of the same repository", () => {
    expect(isForkPullRequest(pullRequest(repository))).toBe(false);
  });

  it("is true for another repository", () => {
    expect(isForkPullRequest(pullRequest({ full_name: "someone/fork" }))).toBe(
      true,
    );
  });

  it("is true when the head repository was deleted", () => {
    expect(isForkPullRequest(pullRequest(null))).toBe(true);
  });
});
