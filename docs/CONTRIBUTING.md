<!--suppress HtmlDeprecatedAttribute -->
<h1 align="center">Contributing to Belay</h1>

<div align="center">
  <h6>
    <a rel="noopener noreferrer" href="../README.md">Readme</a>
    ·
    <a rel="noopener noreferrer" href="CODE_OF_CONDUCT.md">Code of Conduct</a>
    ·
    <a rel="noopener noreferrer" href="SECURITY.md">Security Policy</a>
    ·
    <a rel="noopener noreferrer" href="SUPPORT.md">Support</a>
    ·
    <a rel="noopener noreferrer" href="ACCESSIBILITY.md">Accessibility</a>
    ·
    <a rel="noopener noreferrer" href="RELEASING.md">Releasing</a>
    ·
    <a rel="noopener noreferrer" href="../LICENSE.md">License</a>
  </h6>
</div>

Thank you for your interest in **Belay**!

Belay is a small TypeScript GitHub Action used to detect configured signals and
optionally control workflow runs. Contributions that improve reliability, tests,
documentation, and action ergonomics are welcome.

## Before You Start

> [!IMPORTANT]
> Open an issue before starting work on a large feature or a behavioral change.
> Small bug fixes, documentation updates, and focused refactors can be submitted
> directly as pull requests.

When reporting a problem or proposing a change, include:

- What you expected to happen
- What actually happened
- Steps to reproduce the issue
- Relevant Node / pnpm / OS environment details
- Configuration you used

## Getting Started

With [Node.js](https://nodejs.org) 22.22+ and [pnpm](https://pnpm.io) installed:

```bash
pnpm install
pnpm run check   # typecheck, Oxlint, Prettier, tests with coverage, build
```

Branch from `dev` and open pull requests against it. Title them
`type(scope): summary`, for example `fix(cancel): handle a finished run`.
A change to shipped code needs a changeset (`pnpm run changeset`), see
[Releasing](RELEASING.md). Do not commit a rebuilt `dist/`: the release
pull request builds it.

## Pull Request Guidelines

Keep pull requests focused and easy to review:

- [ ] One logical change per pull request
- [ ] Preserve project structure and naming conventions
- [ ] Update documentation when public behavior or inputs change
- [ ] Add or update tests when the change affects behavior
- [ ] Avoid unrelated formatting-only changes

## Code of Conduct

By participating in this project, you agree to follow the
[Code of Conduct](CODE_OF_CONDUCT.md).

## License

By contributing to this repository, you agree that your contributions will be
licensed under the [MIT License](../LICENSE.md).

<h1></h1>

<h6 align="center">
Thanks for helping improve Belay and the tooling built on top of it.
</h6>
