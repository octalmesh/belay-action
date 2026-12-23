import * as core from "@actions/core";
import * as github from "@actions/github";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CancelHandler, buildCancelParams } from "./cancel";

const FAKE_RUN_ID = 13;

const cancelWorkflowRun = vi.fn();

vi.mock("@actions/core", () => ({
  info: vi.fn(),
}));

vi.mock("@actions/github", () => ({
  context: {
    repo: { owner: "OctalMesh", repo: "belay-action" },
    runId: 13,
  },
  getOctokit: vi.fn(() => ({
    rest: { actions: { cancelWorkflowRun } },
  })),
}));

describe("buildCancelParams", () => {
  const fakeContext = {
    repo: { owner: "OctalMesh", repo: "belay-action" },
    runId: FAKE_RUN_ID,
  } as typeof github.context;

  it("returns correct owner from context", () => {
    expect(buildCancelParams(fakeContext).owner).toBe("OctalMesh");
  });

  it("returns correct repo from context", () => {
    expect(buildCancelParams(fakeContext).repo).toBe("belay-action");
  });

  it("returns correct run_id from context", () => {
    expect(buildCancelParams(fakeContext).run_id).toBe(FAKE_RUN_ID);
  });

  it("returns all required fields", () => {
    expect(buildCancelParams(fakeContext)).toEqual({
      owner: "OctalMesh",
      repo: "belay-action",
      run_id: FAKE_RUN_ID,
    });
  });
});

describe("CancelHandler", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    cancelWorkflowRun.mockClear();
    vi.mocked(core.info).mockClear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("requests cancellation of the current run via the GitHub API", async () => {
    const execution = new CancelHandler().execute("token");

    await vi.runAllTimersAsync();
    await execution;

    expect(github.getOctokit).toHaveBeenCalledWith("token");
    expect(cancelWorkflowRun).toHaveBeenCalledWith({
      owner: "OctalMesh",
      repo: "belay-action",
      run_id: FAKE_RUN_ID,
    });
  });

  it("logs that cancellation was requested", async () => {
    const execution = new CancelHandler().execute("token");

    await vi.runAllTimersAsync();
    await execution;

    expect(core.info).toHaveBeenCalledWith(
      "Workflow cancellation requested - run will be marked as cancelled.",
    );
  });

  it("waits for the cancellation delay before resolving", async () => {
    let resolved = false;
    const execution = new CancelHandler()
      .execute("token")
      .then(() => (resolved = true));

    await vi.advanceTimersByTimeAsync(2_999);
    expect(resolved).toBe(false);

    await vi.advanceTimersByTimeAsync(1);
    await execution;
    expect(resolved).toBe(true);
  });
});
