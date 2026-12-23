<!--suppress HtmlDeprecatedAttribute, HtmlUnknownTarget -->
<h1 id="title" align="center">Changesets</h1>

<div align="center">
  <h6>
    <a rel="noopener noreferrer" href="../README.md">Readme</a>
    ·
    <a rel="noopener noreferrer" href="../docs/RELEASING.md">Releasing</a>
    ·
    <a rel="noopener noreferrer" href="../docs/CONTRIBUTING.md">Contributing</a>
    ·
    <a rel="noopener noreferrer" href="https://changesets.dev">Changesets Docs</a>
  </h6>
</div>

A changeset is a small Markdown file that describes what changed in
`belay-action` and by how much the version should bump. The release PR consumes
them: it bumps the version in `package.json`, writes `CHANGELOG.md`, rebuilds
`dist/` and deletes the files.

Nothing is published to a package registry - consumers reference the Git tag
(`uses: octalmesh/belay-action@v1`), and every version follows SemVer.

<div align="center">
  <h2 id="adding-a-changeset">Adding a Changeset</h2>
</div>

When contributing a change into `dev` that touches `src/`, `action.yaml`,
`package.json` or `tsdown.config.ts`, generate a changeset file from the root
directory:

```bash
pnpm run changeset
```

1. **Select bump type**: Choose `patch` (bug fixes), `minor` (new inputs,
   outputs or features), or `major` (breaking changes).
2. **Summary**: Provide a concise description of your changes.
3. **Commit**: Commit the newly generated `.changeset/<name>.md` file alongside
   your PR.

> [!TIP]
> For refactoring, test-only, or non-user-facing changes to watched files that
> require **CI: Quality** to pass without triggering a version bump, generate an
> empty changeset:
> ```bash
> pnpm run changeset:empty
> ```

| Command                     | Description                                                                                   |
|-----------------------------|-----------------------------------------------------------------------------------------------|
| `pnpm run changeset`        | Interactively create a new changeset file.                                                    |
| `pnpm run changeset:empty`  | Create an empty changeset (no version bump or changelog entry).                               |
| `pnpm run changeset:status` | Preview pending changesets and calculated version bumps against `dev`.                        |
| `pnpm run version`          | Consume changesets, bump `package.json`, update `CHANGELOG.md` and rebuild `dist/` (CI only). |

<div align="center">
  <h2 id="action-bundle-and-tags">Action Bundle and Tags</h2>
</div>

GitHub Actions executes the compiled bundle in `dist/`, not `src/` directly. Do
not commit a rebuilt `dist/` in feature or fix PRs - the release PR runs
`pnpm run version` to rebuild it cleanly. Publishing a release moves the major
tag (`v1` for `1.x.y`, `v2` for `2.x.y`) automatically.

Write the text for the people who use the action in their workflows: what
changed for them (inputs, outputs, permissions, behavior).
