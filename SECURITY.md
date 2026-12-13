# Security Policy

## Supported Versions

Use this section to tell people about which versions of your project are
currently being supported with security updates.

| Version | Supported          |
| ------- | ------------------ |
| 5.1.x   | :white_check_mark: |
| 5.0.x   | :x:                |
| 4.0.x   | :white_check_mark: |
| < 4.0   | :x:                |

## Reporting a Vulnerability

Use this section to tell people how to report a vulnerability.

Tell them where to go, how often they can expect to get an update on a
reported vulnerability, what to expect if the vulnerability is accepted or
declined, etc.

## Dependency advisories

Dependabot reported a series of `tar`, `glob` and `minimatch` advisories in
`package-lock.json`. All of them came from one place: `@semantic-release/npm`
depends on the npm CLI, and npm 12.2.3 (the latest release) still bundles those
versions. Nothing in this repository runs npm's publish or extraction code — the
package is private and `.releaserc.json` publishes through
`@semantic-release/github` only.

To remove the dependency instead of shipping the vulnerable code, the root
`package.json` overrides `@semantic-release/npm` with the no-op stub in
`tools/stub-semantic-release-npm`. The stub is never loaded (the plugin is not
in `.releaserc.json`), the npm CLI is no longer installed, and `npm audit`
reports no vulnerabilities.

When the npm plugin is needed again (for example to publish to a registry),
remove the `overrides` entry and the local `@semantic-release/npm`
devDependency, delete `tools/stub-semantic-release-npm`, regenerate
`package-lock.json`, and check that npm ships patched bundles of `tar`, `glob`
and `minimatch` before reinstalling it.
