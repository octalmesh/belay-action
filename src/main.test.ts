import * as core from "@actions/core";

import { describe, expect, it, vi } from "vitest";

import { evaluate, onlySkippablePaths } from "@/checkers";
import { Outputs, type ResolvedConfig, resolveConfig } from "@/config";
import { getHeadCommitMessage } from "@/github/commit";
import { getChangedFiles } from "@/github/files";
import { resolveHandler } from "@/workflow";

import { run } from "./main";

vi.mock("@actions/core", () => ({
  debug: vi.fn(),
  setOutput: vi.fn(),
  setFailed: vi.fn(),
}));

vi.mock("@/checkers", () => ({
  evaluate: vi.fn(),
  onlySkippablePaths: vi.fn(),
}));

vi.mock("@/github/commit", () => ({
  getHeadCommitMessage: vi.fn(),
}));

vi.mock("@/github/files", () => ({
  getChangedFiles: vi.fn(),
}));

vi.mock("@/config", () => ({
  Outputs: {
    ISSUED: "issued",
    WOULD_ISSUE: "would_issue",
    REASON: "reason",
    MATCHED: "matched",
  },
  resolveConfig: vi.fn(),
}));

vi.mock("@/workflow", () => ({
  resolveHandler: vi.fn(),
}));

const baseConfig: ResolvedConfig = {
  signals: { tags: [], patterns: [], labels: [], skipPaths: [] },
  control: { onMatch: "report", githubToken: "token", dryRun: false },
  context: { commitMessage: "", prTitle: "", prLabels: [] },
  readPrCommit: false,
};

describe("run", () => {
  it("sets the issued output to true and executes the handler when a belay order is issued", async () => {
    vi.mocked(resolveConfig).mockReturnValue(baseConfig);
    vi.mocked(evaluate).mockReturnValue({
      reason: "tag",
      matched: "[ci-skip]",
    });
    const execute = vi.fn().mockResolvedValue(undefined);
    vi.mocked(resolveHandler).mockReturnValue({ execute });

    await run();

    expect(core.setOutput).toHaveBeenCalledWith(Outputs.ISSUED, "true");
    expect(core.setOutput).toHaveBeenCalledWith(Outputs.REASON, "tag");
    expect(core.setOutput).toHaveBeenCalledWith(Outputs.MATCHED, "[ci-skip]");
    expect(resolveHandler).toHaveBeenCalledWith(baseConfig.control.onMatch);
    expect(execute).toHaveBeenCalledWith(baseConfig.control.githubToken);
  });

  it("sets the issued output to false and skips the handler when no belay order is issued", async () => {
    vi.mocked(resolveConfig).mockReturnValue(baseConfig);
    vi.mocked(evaluate).mockReturnValue(undefined);
    vi.mocked(resolveHandler).mockClear();

    await run();

    expect(core.setOutput).toHaveBeenCalledWith(Outputs.ISSUED, "false");
    expect(resolveHandler).not.toHaveBeenCalled();
  });

  it("only reports the decision in a dry run", async () => {
    vi.mocked(resolveConfig).mockReturnValue({
      ...baseConfig,
      control: { ...baseConfig.control, dryRun: true },
    });
    vi.mocked(evaluate).mockReturnValue({
      reason: "tag",
      matched: "[ci-skip]",
    });
    vi.mocked(resolveHandler).mockClear();
    vi.mocked(core.setOutput).mockClear();

    await run();

    expect(core.setOutput).toHaveBeenCalledWith(Outputs.ISSUED, "false");
    expect(core.setOutput).toHaveBeenCalledWith(Outputs.WOULD_ISSUE, "true");
    expect(resolveHandler).not.toHaveBeenCalled();
  });

  it("issues a belay order when only skippable paths changed", async () => {
    vi.mocked(resolveConfig).mockReturnValue({
      ...baseConfig,
      signals: { ...baseConfig.signals, skipPaths: ["docs/**"] },
    });
    vi.mocked(evaluate).mockReturnValue(undefined);
    vi.mocked(getChangedFiles).mockResolvedValue(["docs/a.md"]);
    vi.mocked(onlySkippablePaths).mockReturnValue(true);
    vi.mocked(resolveHandler).mockReturnValue({
      execute: vi.fn().mockResolvedValue(undefined),
    });

    await run();

    expect(core.setOutput).toHaveBeenCalledWith(Outputs.REASON, "paths");
    expect(core.setOutput).toHaveBeenCalledWith(Outputs.MATCHED, "docs/**");
  });

  it("evaluates the head commit message when asked to", async () => {
    vi.mocked(resolveConfig).mockReturnValue({
      ...baseConfig,
      readPrCommit: true,
    });
    vi.mocked(getHeadCommitMessage).mockResolvedValue("docs [ci-skip]");
    vi.mocked(evaluate).mockReturnValue(undefined);

    await run();

    expect(evaluate).toHaveBeenLastCalledWith(baseConfig.signals, {
      ...baseConfig.context,
      commitMessage: "docs [ci-skip]",
    });
  });

  it("fails the action with the error message when resolving config throws", async () => {
    vi.mocked(resolveConfig).mockImplementation(() => {
      throw new Error("bad input");
    });

    await run();

    expect(core.setFailed).toHaveBeenCalledWith("bad input");
  });

  it("fails the action when something other than an Error is thrown", async () => {
    vi.mocked(resolveConfig).mockImplementation(() => {
      // oxlint-disable-next-line typescript/only-throw-error
      throw "plain string";
    });

    await run();

    expect(core.setFailed).toHaveBeenCalledWith("plain string");
  });

  it("fails the action with the error message when the handler throws", async () => {
    vi.mocked(resolveConfig).mockReturnValue(baseConfig);
    vi.mocked(evaluate).mockReturnValue({
      reason: "tag",
      matched: "[ci-skip]",
    });
    vi.mocked(resolveHandler).mockReturnValue({
      execute: vi.fn().mockRejectedValue(new Error("cancel failed")),
    });

    await run();

    expect(core.setFailed).toHaveBeenCalledWith("cancel failed");
  });
});
