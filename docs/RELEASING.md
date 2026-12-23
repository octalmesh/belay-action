<!--suppress HtmlDeprecatedAttribute -->
<h1 align="center">Releasing</h1>

<div align="center">
  <h6>
    <a rel="noopener noreferrer" href="../README.md">Readme</a>
    ·
    <a rel="noopener noreferrer" href="CODE_OF_CONDUCT.md">Code of Conduct</a>
    ·
    <a rel="noopener noreferrer" href="CONTRIBUTING.md">Contributing</a>
    ·
    <a rel="noopener noreferrer" href="SECURITY.md">Security Policy</a>
    ·
    <a rel="noopener noreferrer" href="SUPPORT.md">Support</a>
    ·
    <a rel="noopener noreferrer" href="ACCESSIBILITY.md">Accessibility</a>
    ·
    <a rel="noopener noreferrer" href="../LICENSE.md">License</a>
  </h6>
</div>

Belay takes its version from [changesets](https://changesets.dev). A bot keeps a
draft **release pull request**, merging it drafts a GitHub Release, and a click
on **Publish** moves the major tag. You never edit versions, changelogs, tags or
`dist/` by hand. Nothing is published to a registry: consumers use the Git tag,
`uses: octalmesh/belay-action@v1`.

<div align="center">
  <h2 id="how-a-release-happens">How a Release Happens</h2>
</div>

```mermaid
flowchart TD
  A["PR into dev<br/>with a changeset"] --> B["Releasing: Release PR<br/>draft PR into release"]
  B -->|"merge commit"| C["release"]
  C --> D["Releasing: Post-Release<br/>tag + draft Release"]
  C --> E["Releasing: Post-Release<br/>release merged into dev"]
  D -->|"Publish"| F["Releasing: Publish<br/>verify, move major tag"]
  F --> G(["@v1 users get the release"])

  classDef stage  filter:none, fill:#39363f1e, stroke:#3d444d, rx:16, ry:16
  classDef result filter:none, fill:#1f6feb1e, stroke:#1f6feb

  class A,B,C,D,E,F stage
  class G result
```

1. Pull requests merge into `dev` with their changesets.
2. **Release PR** rebuilds `release-candidate` from `dev`: it consumes the
   changesets, updates `package.json` and `CHANGELOG.md`, rebuilds `dist/` and
   keeps one draft pull request into `release`.
3. **Readiness** checks the version, the changelog section, leftover changesets
   and that `dist/` matches a fresh build. Mark the PR ready and merge it with a
   **merge commit**.
4. **Post-Release** tags `vX.Y.Z`, opens a draft GitHub Release and merges
   `release` back into `dev`.
5. Publish the draft. **Publish** verifies the tagged commit and moves `v1`.

| Branch              | Role                                                        |
|---------------------|-------------------------------------------------------------|
| `dev`               | All pull requests target it                                 |
| `release-candidate` | Owned by the bot, rebuilt on every push to `dev`            |
| `release`           | The last shipped state; only the release PR merges into it  |

<div align="center">
  <h2 id="changesets">Changesets</h2>
</div>

```bash
pnpm run changeset          # describe a change: patch, minor or major
pnpm run changeset:empty    # no release needed
pnpm run changeset:status   # preview the next version
```

**CI: Quality** requires one for pull requests into `dev` that change `src/`,
`action.yaml`, `package.json` or `tsdown.config.ts`. Dependabot is exempt: its
updates ship with the next release, so add a changeset by hand for a security
fix that must go out on its own.

<div align="center">
  <h2 id="dependency-updates">Dependency Updates</h2>
</div>

Dependabot runs monthly. Patch and minor updates of `devDependencies` merge
themselves once the required checks pass. Production dependencies, majors and
GitHub Actions are reviewed by hand.

<div align="center">
  <h2 id="major-tag">The Major Tag</h2>
</div>

`v1` always points at the latest published `1.x.y`. It never moves backwards,
and pre-releases do not move it. The first `2.0.0` creates `v2` and leaves `v1`
where it was. Exact tags such as `v1.0.1` are never moved.

<div align="center">
  <h2 id="setup">Setup</h2>
</div>

- The organization GitHub App is installed on the repository, with
  `BOT_CLIENT_ID` and `BOT_PRIVATE_KEY` available as secrets (the client ID may
  be a variable). It needs contents, pull requests, issues and workflows write
  access. Add both secrets to the Dependabot secrets as well.
- The App is on the bypass list of the `dev` ruleset and may create and move
  `v*` tags.
- The `release` branch exists (`git push origin dev:release` from the last
  shipped state).
- "Allow auto-merge" is on and `dev` requires status checks, otherwise
  the auto-merge job fails on purpose.

<div align="center">
  <h2 id="troubleshooting">Troubleshooting</h2>
</div>

| Symptom                       | Fix                                                                |
|-------------------------------|--------------------------------------------------------------------|
| No release PR appears         | No pending changeset bumps the version: `pnpm run changeset:status` |
| `release` is ahead of `dev`   | Merge `release` into `dev`                                         |
| *Sync Dev* cannot push        | Add the App to the bypass list of `dev`                            |
| *Publish* fails on `dist/`    | Delete the draft and the tag, fix on `dev`, release again          |
