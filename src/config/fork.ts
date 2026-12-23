import { type Payload } from "./payload";

/**
 * Tells whether the event belongs to a pull request opened from a fork.
 *
 * A head repository that no longer exists counts as a fork.
 *
 * @param payload - The GitHub event payload to read from.
 * @returns `true` for a pull request from another repository.
 */
export function isForkPullRequest(payload: Payload): boolean {
  const head = payload.pull_request?.head;
  return !!head && head.repo?.full_name !== payload.repository?.full_name;
}
