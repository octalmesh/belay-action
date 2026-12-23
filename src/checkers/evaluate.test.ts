import { describe, expect, it } from "vitest";

import { type GitContext, type SignalConfig } from "@/config";

import { evaluate } from "./evaluate";

const signals: SignalConfig = {
  tags: ["[ci-skip]", "[skip-ci]"],
  patterns: [],
  labels: ["ci-skip", "skip-ci"],
  skipPaths: [],
};

const context: GitContext = {
  commitMessage: "",
  prTitle: "",
  prLabels: [],
};

describe("evaluate", () => {
  it("returns false when nothing matches", () => {
    expect(evaluate(signals, context)).toBeUndefined();
  });

  it("returns true when commit message contains a signal tag", () => {
    expect(
      evaluate(signals, {
        ...context,
        commitMessage: "chore: update [ci-skip]",
      }),
    ).toBeDefined();
  });

  it("returns true when PR title contains a signal tag", () => {
    expect(
      evaluate(signals, { ...context, prTitle: "[skip-ci] bump deps" }),
    ).toBeDefined();
  });

  it("returns true when commit message matches a signal pattern", () => {
    expect(
      evaluate(
        { ...signals, patterns: ["^chore\\(deps\\)"] },
        { ...context, commitMessage: "chore(deps): update lockfile" },
      ),
    ).toBeDefined();
  });

  it("returns true when PR title matches a signal pattern", () => {
    expect(
      evaluate(
        { ...signals, patterns: ["^chore\\(deps\\)"] },
        { ...context, prTitle: "chore(deps): bump vitest" },
      ),
    ).toBeDefined();
  });

  it("returns true when PR has a signal label", () => {
    expect(
      evaluate(signals, { ...context, prLabels: ["ci-skip"] }),
    ).toBeDefined();
  });

  it("returns true when multiple conditions match simultaneously", () => {
    expect(
      evaluate(signals, {
        ...context,
        commitMessage: "[ci-skip] fix typo",
        prLabels: ["skip-ci"],
      }),
    ).toBeDefined();
  });

  it("returns false when all signal lists are empty", () => {
    expect(
      evaluate(
        { tags: [], patterns: [], labels: [], skipPaths: [] },
        { ...context, commitMessage: "[ci-skip] this should not match" },
      ),
    ).toBeUndefined();
  });

  it("reports which signal matched", () => {
    expect(evaluate(signals, { ...context, prLabels: ["skip-ci"] })).toEqual({
      reason: "label",
      matched: "skip-ci",
    });
  });
});
