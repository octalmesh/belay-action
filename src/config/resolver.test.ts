import * as core from "@actions/core";

import { describe, expect, it, vi } from "vitest";

import { Inputs } from "./constants";
import { type GitContext } from "./context";
import { resolveConfig } from "./resolver";

const fakeContext: GitContext = {
  commitMessage: "chore: release",
  prTitle: "chore: release",
  prLabels: ["ci-skip"],
};

vi.mock("@actions/core", () => ({
  getInput: vi.fn(),
}));

vi.mock("@actions/github", () => ({
  context: {
    payload: {
      repository: { full_name: "octalmesh/belay-action" },
      pull_request: { head: { repo: { full_name: "someone/fork" } } },
    },
  },
}));

vi.mock("./context", () => ({
  getGitContext: vi.fn(),
}));

const inputs: Record<string, string> = {
  [Inputs.SIGNAL_TAGS]: "",
  [Inputs.SIGNAL_PATTERNS]: "",
  [Inputs.SIGNAL_LABELS]: "",
  [Inputs.ON_MATCH]: "report",
  [Inputs.GITHUB_TOKEN]: "token",
};

async function withInputs(overrides: Record<string, string> = {}) {
  const { getGitContext } = await import("./context");

  vi.mocked(getGitContext).mockReturnValue(fakeContext);
  vi.mocked(core.getInput).mockImplementation(
    (name: string) => overrides[name] ?? inputs[name] ?? "",
  );
}

describe("resolveConfig", () => {
  it("parses comma-separated signal tags into a trimmed list", async () => {
    await withInputs({ [Inputs.SIGNAL_TAGS]: "[ci-skip], [skip-ci] " });

    expect(resolveConfig().signals.tags).toEqual(["[ci-skip]", "[skip-ci]"]);
  });

  it("returns an empty list when a signal input is blank", async () => {
    await withInputs({ [Inputs.SIGNAL_PATTERNS]: "" });

    expect(resolveConfig().signals.patterns).toEqual([]);
  });

  it("keeps the comma of a regex quantifier inside one pattern", async () => {
    await withInputs({ [Inputs.SIGNAL_PATTERNS]: "a{1,3},b{2,},{x,y}" });

    expect(resolveConfig().signals.patterns).toEqual([
      "a{1,3}",
      "b{2,}",
      "{x",
      "y}",
    ]);
  });

  it("drops empty entries produced by stray commas", async () => {
    await withInputs({ [Inputs.SIGNAL_LABELS]: "ci-skip,,skip-ci," });

    expect(resolveConfig().signals.labels).toEqual(["ci-skip", "skip-ci"]);
  });

  it("resolves the on_match control from input", async () => {
    await withInputs({ [Inputs.ON_MATCH]: "cancel" });

    expect(resolveConfig().control.onMatch).toBe("cancel");
  });

  it("resolves the github token from input", async () => {
    await withInputs({ [Inputs.GITHUB_TOKEN]: "secret-token" });

    expect(resolveConfig().control.githubToken).toBe("secret-token");
  });

  it("drops the title and commit message of a fork when asked to", async () => {
    await withInputs({ [Inputs.IGNORE_FORK_SIGNALS]: "true" });

    expect(resolveConfig().context).toEqual({
      commitMessage: "",
      prTitle: "",
      prLabels: ["ci-skip"],
    });
  });

  it("includes the Git context from getGitContext", async () => {
    await withInputs();

    expect(resolveConfig().context).toEqual(fakeContext);
  });
});
