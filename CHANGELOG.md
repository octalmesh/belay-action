# belay-action

## 1.1.0

### Minor Changes

- ff4c92a: Add the `reason` and `matched` outputs that tell why a belay order was issued.
- b530acb: Add the `read_pr_commit` input to match the head commit message on pull
  requests. Off by default.
- 2c35e18: Add the `ignore_fork_signals` input: titles and commit messages of pull
  requests from forks can no longer skip jobs. Off by default.
- 7434d99: Add the `dry_run` input and the `would_issue` output to try signals without
  skipping or cancelling anything. Off by default.
- 098bc3a: Add the `skip_paths` input: skip when a pull request changes only matching
  files. Needs `pull-requests: read`. Off by default.

### Patch Changes

- 531006d: Move the community and release documentation to `docs/`, add an accessibility
  page and refresh the diagrams.
- 3d6bfa8: Keep regex quantifiers such as `{1,3}` in `signal_patterns` intact instead of
  splitting them at the comma.
- ca5fd06: Fail the step when something other than an `Error` is thrown, instead of
  finishing successfully.
- 40edf24: Automate releases: the organization bot keeps a release pull request, drafts the
  GitHub Release and moves the major tag (`v1`) when it is published.
- 5ca3cd1: Cover `resolveConfig`, `run()`, `CancelHandler.execute` and `getGitContext` with tests. No runtime behavior change.
- 4de49e6: Upgrade to TypeScript 7.1, replace ESLint with type-aware Oxlint (same rules) and build `dist/` for Node 24.
