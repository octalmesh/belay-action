<!--suppress HtmlDeprecatedAttribute -->
<h1 align="center">Accessibility</h1>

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
    <a rel="noopener noreferrer" href="RELEASING.md">Releasing</a>
    ·
    <a rel="noopener noreferrer" href="../LICENSE.md">License</a>
  </h6>
</div>

Belay is a GitHub Action: it has no user interface of its own. This page covers
its log output and its documentation.

## What Is Supported

| Area                 | Details                                                                                         |
|----------------------|-------------------------------------------------------------------------------------------------|
| **Plain-text logs**  | The action writes plain text to the workflow log; results never rely on color                   |
| **Keyboard only**    | Configured entirely through workflow YAML; nothing needs a mouse                                |
| **Screen readers**   | Documentation is Markdown with a heading hierarchy, descriptive link text and table header rows |
| **Light and dark**   | The logos in the README switch with `prefers-color-scheme` and have alternative text            |
| **Languages**        | Code of Conduct, Contributing, Security and Support are available in English and Ukrainian      |

## Known Limitations

- **Diagrams.** Mermaid diagrams are not read as a graph by screen readers. Each
  one is accompanied by a text description of the same flow.
- **Translations.** Technical documentation is English only.
- **Formal audit.** No formal WCAG conformance audit has been completed.

## Reporting Accessibility Issues

[Open an issue](https://github.com/octalmesh/belay-action/issues) with the page
or log output, your OS, assistive technology and steps to reproduce, or email
<contact@octalmesh.com>.
