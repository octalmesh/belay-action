/**
 * Represents a GitHub pull request label.
 */
export interface Label {
  name: string;
}

/**
 * Represents the payload for a push event.
 */
export interface PushPayload {
  head_commit?: { message: string } | null;
}

/**
 * Represents the payload for a pull_request event.
 */
export interface PullRequestPayload {
  pull_request?: {
    number?: number;
    changed_files?: number;
    title: string;
    labels: Label[];
    head?: { sha?: string; repo?: { full_name: string } | null };
  } | null;
  repository?: { full_name?: string };
}

/**
 * Union of all supported GitHub event payloads.
 */
export type Payload = PushPayload & PullRequestPayload;
