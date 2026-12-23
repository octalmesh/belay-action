import * as core from "@actions/core";

import { type Match, evaluate, onlySkippablePaths } from "@/checkers";
import { Outputs, type ResolvedConfig, resolveConfig } from "@/config";
import { getHeadCommitMessage } from "@/github/commit";
import { getChangedFiles } from "@/github/files";
import { resolveHandler } from "@/workflow";

/**
 * The main function for the action.
 *
 * @returns Resolves when the action is complete.
 */
export async function run(): Promise<void> {
  try {
    const config = resolveConfig();

    if (config.readPrCommit) {
      const message = await getHeadCommitMessage(config.control.githubToken);

      if (message !== undefined) {
        config.context = { ...config.context, commitMessage: message };
      }
    }

    const match =
      evaluate(config.signals, config.context) ?? (await matchPaths(config));
    const matched = match !== undefined;
    const issued = matched && !config.control.dryRun;

    core.debug(`Signal tags: ${config.signals.tags.join(", ")}`);
    core.debug(`Signal patterns: ${config.signals.patterns.join(", ")}`);
    core.debug(`Signal labels: ${config.signals.labels.join(", ")}`);
    core.debug(`Commit message: ${config.context.commitMessage}`);
    core.debug(`PR title: ${config.context.prTitle}`);
    core.debug(`PR labels: ${config.context.prLabels.join(", ")}`);
    core.debug(`Belay order issued: ${issued}`);
    core.debug(`On match: ${config.control.onMatch}`);

    core.setOutput(Outputs.ISSUED, String(issued));
    core.setOutput(Outputs.WOULD_ISSUE, String(matched));
    core.setOutput(Outputs.REASON, match?.reason ?? "");
    core.setOutput(Outputs.MATCHED, match?.matched ?? "");

    if (issued) {
      const handler = resolveHandler(config.control.onMatch);
      await handler.execute(config.control.githubToken);
    }
  } catch (error) {
    core.setFailed(error instanceof Error ? error.message : String(error));
  }
}

/** Calls the API only when `skip_paths` is set and no signal matched. */
async function matchPaths({
  signals,
  control,
}: ResolvedConfig): Promise<Match | undefined> {
  if (signals.skipPaths.length === 0) {
    return undefined;
  }

  const files = await getChangedFiles(control.githubToken);

  return files && onlySkippablePaths(files, signals.skipPaths)
    ? { reason: "paths", matched: signals.skipPaths.join(",") }
    : undefined;
}
