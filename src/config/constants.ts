/**
 * GitHub Action input parameter names.
 */
export const Inputs = {
  SIGNAL_TAGS: "signal_tags",
  SIGNAL_PATTERNS: "signal_patterns",
  SIGNAL_LABELS: "signal_labels",
  SKIP_PATHS: "skip_paths",
  READ_PR_COMMIT: "read_pr_commit",
  IGNORE_FORK_SIGNALS: "ignore_fork_signals",
  ON_MATCH: "on_match",
  DRY_RUN: "dry_run",
  GITHUB_TOKEN: "github_token",
} as const;

/**
 * GitHub Action output parameter names.
 */
export const Outputs = {
  ISSUED: "issued",
  WOULD_ISSUE: "would_issue",
  REASON: "reason",
  MATCHED: "matched",
} as const;
