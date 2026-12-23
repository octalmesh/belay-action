import { WorkflowActionType } from "@/workflow";

/**
 * Workflow control settings parsed from action inputs.
 */
export interface WorkflowControl {
  /** Action to execute when a belay order is issued. */
  onMatch: WorkflowActionType;
  /** GitHub token passed to the selected workflow handler. */
  githubToken: string;
  /** Report the decision without acting on it. */
  dryRun: boolean;
}
