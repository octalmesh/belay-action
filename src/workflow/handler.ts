/**
 * Contract for all workflow action handlers.
 */
export interface ActionHandler {
  /**
   * Executes the workflow action.
   *
   * @param token - GitHub token passed to the handler; used when the handler
   *                needs to call the GitHub API.
   */
  execute(token: string): Promise<void>;
}
