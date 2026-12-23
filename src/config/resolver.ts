import * as core from "@actions/core";
import * as github from "@actions/github";

import { WorkflowControl } from "@/config";
import { parseWorkflowAction } from "@/workflow";

import { parseBoolean } from "./boolean";
import { Inputs } from "./constants";
import { type GitContext, getGitContext } from "./context";
import { isForkPullRequest } from "./fork";
import { type Payload } from "./payload";
import { type SignalConfig } from "./signal";

/**
 * Fully resolved action configuration, combining signal criteria,
 * workflow control settings, and the current Git context.
 */
export interface ResolvedConfig {
  signals: SignalConfig;
  control: WorkflowControl;
  context: GitContext;
  readPrCommit: boolean;
}

/**
 * Reads and assembles all action inputs and GitHub context into a single
 * resolved configuration object.
 *
 * @returns A {@link ResolvedConfig} object ready for use in the action's logic.
 */
export function resolveConfig(): ResolvedConfig {
  const signals: SignalConfig = {
    tags: parseList(core.getInput(Inputs.SIGNAL_TAGS)),
    patterns: parseList(core.getInput(Inputs.SIGNAL_PATTERNS), LIST_SEPARATOR),
    labels: parseList(core.getInput(Inputs.SIGNAL_LABELS)),
    skipPaths: parseList(core.getInput(Inputs.SKIP_PATHS), GLOB_SEPARATOR),
  };

  const control: WorkflowControl = {
    onMatch: parseWorkflowAction(core.getInput(Inputs.ON_MATCH)),
    githubToken: core.getInput(Inputs.GITHUB_TOKEN),
    dryRun: parseBoolean(core.getInput(Inputs.DRY_RUN), Inputs.DRY_RUN),
  };

  const ignoreForkSignals = parseBoolean(
    core.getInput(Inputs.IGNORE_FORK_SIGNALS),
    Inputs.IGNORE_FORK_SIGNALS,
  );

  let context = getGitContext();

  const ignored =
    ignoreForkSignals && isForkPullRequest(github.context.payload as Payload);

  if (ignored) {
    context = { ...context, commitMessage: "", prTitle: "" };
  }

  const readPrCommit =
    parseBoolean(core.getInput(Inputs.READ_PR_COMMIT), Inputs.READ_PR_COMMIT) &&
    !ignored;

  return { signals, control, context, readPrCommit };
}

/** A comma, unless it belongs to a regex quantifier such as `{1,3}`. */
const LIST_SEPARATOR = /(?<!\{\d+),|,(?!\d*\})/;

/** A newline, or a comma outside a `{a,b}` glob group. */
const GLOB_SEPARATOR = /\n|,(?![^{}]*\})/;

function parseList(input: string, separator: string | RegExp = ","): string[] {
  return input
    .split(separator)
    .map((s) => s.trim())
    .filter(Boolean);
}
