import { type GitContext, type SignalConfig } from "@/config";

import { hasSignalLabel } from "./labels";
import { hasSignalPattern } from "./patterns";
import { hasSignalTag } from "./tags";

/** Why a belay order was issued. */
export interface Match {
  /** Kind of signal that matched. */
  reason: "tag" | "pattern" | "label" | "paths";
  /** The configured tag, pattern, label or path list that matched. */
  matched: string;
}

/**
 * Evaluates whether a belay order should be issued.
 *
 * Checks commit message, PR title, and PR labels against the configured
 * signals: tags first, then patterns, then labels.
 *
 * @param signals - Configured signal tags, patterns, and labels.
 * @param context - Current Git and PR context.
 * @returns The first {@link Match}, or `undefined` if nothing matches.
 */
export function evaluate(
  signals: SignalConfig,
  context: GitContext,
): Match | undefined {
  const texts = [context.commitMessage, context.prTitle];

  const tag = signals.tags.find((candidate) =>
    texts.some((text) => hasSignalTag(text, [candidate])),
  );
  if (tag !== undefined) {
    return { reason: "tag", matched: tag };
  }

  const pattern = signals.patterns.find((candidate) =>
    texts.some((text) => hasSignalPattern(text, [candidate])),
  );
  if (pattern !== undefined) {
    return { reason: "pattern", matched: pattern };
  }

  const label = signals.labels.find((candidate) =>
    hasSignalLabel(context.prLabels, [candidate]),
  );
  if (label !== undefined) {
    return { reason: "label", matched: label };
  }

  return undefined;
}
