import * as core from "@actions/core";
import * as github from "@actions/github";

import { type Payload } from "@/config";

/**
 * Reads the message of the head commit of the current pull request.
 *
 * @param token - GitHub token with `contents: read`.
 * @returns The message, or `undefined` outside pull request events and when
 *          the API call fails.
 */
export async function getHeadCommitMessage(
  token: string,
): Promise<string | undefined> {
  const sha = (github.context.payload as Payload).pull_request?.head?.sha;

  if (!sha) {
    return undefined;
  }

  try {
    const { data } = await github.getOctokit(token).rest.repos.getCommit({
      ...github.context.repo,
      ref: sha,
    });

    return data.commit.message;
  } catch (error) {
    core.warning(`Cannot read the head commit message: ${String(error)}`);
    return undefined;
  }
}
