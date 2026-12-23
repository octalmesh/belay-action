import * as core from "@actions/core";

import { describe, expect, it, vi } from "vitest";

import { evaluate } from "@/checkers";
import { Outputs, type ResolvedConfig, resolveConfig } from "@/config";
import { resolveHandler } from "@/workflow";

import { run } from "./main";

vi.mock("@actions/core", () => ({
  debug: vi.fn(),
  setOutput: vi.fn(),
  setFailed: vi.fn(),
}));

vi.mock("@/checkers", () => ({
  evaluate: vi.fn(),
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
  signals: { tags: [], patterns: [], labels: [] },
  control: { onMatch: "report", githubToken: "token", dryRun: false },
  context: { commitMessage: "", prTitle: "", prLabels: [] },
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
