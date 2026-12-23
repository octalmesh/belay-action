import * as core from "@actions/core";
import * as github from "@actions/github";

import { type Payload } from "@/config";

/**
 * Lists the files changed by the pull request of the current event. A renamed
 * file is reported under both names.
 *
 * @param token - GitHub token with `pull-requests: read`.
 * @returns The paths, or `undefined` when the complete list is unavailable.
 */
export async function getChangedFiles(
  token: string,
): Promise<string[] | undefined> {
  const pull = (github.context.payload as Payload).pull_request;

  if (pull?.number === undefined) {
    return undefined;
  }

  try {
    const octokit = github.getOctokit(token);
    const files = await octokit.paginate(octokit.rest.pulls.listFiles, {
      ...github.context.repo,
      pull_number: pull.number,
      per_page: 100,
    });

    // The API stops at 3000 files
    if (files.length < (pull.changed_files ?? 3000)) {
      core.warning("Changed file list is incomplete; skip_paths is ignored.");
      return undefined;
    }

    return files.flatMap((file) =>
      file.previous_filename
        ? [file.filename, file.previous_filename]
        : [file.filename],
    );
  } catch (error) {
    core.warning(
      `Cannot list changed files; skip_paths is ignored: ${String(error)}`,
    );
    return undefined;
  }
}
