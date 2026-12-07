# CI, test and check recommendations

Status as of 2026-12-06. This records what the repository already enforces, what this
change adds, and what is worth adding next. Priorities are suggestions, not blockers.

## Already in place

| Area | Where | What |
| --- | --- | --- |
| Rust | `.github/workflows/ci.yml` | `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`, `cargo llvm-cov` tests, Codecov upload |
| Frontend | `.github/workflows/ci.yml` | `npm ci`, `npm run typecheck`, `npm test` (vitest), `npm run build` |
| Image | `.github/workflows/docker.yml` | multi-arch build and push on `main` and tags |
| Release | `.github/workflows/release.yml` | semantic-release, changelog, tag, GitHub release, image |
| Tests | `backend/tests/*.rs`, `backend/src/**` | 59 Rust tests, including workbook reproductions |
| Tests | `frontend/src/lib/*.test.ts` | calc, cable, cathodic mirrors (18 tests before this change) |

## Added in this change

- `.github/workflows/security.yml`
  - `cargo audit` on `main`, weekly and on demand (not on pull requests, so a transitive
    advisory cannot block unrelated work).
  - `npm audit --omit=dev --audit-level=high` for the frontend production dependencies.
  - Actions are pinned to full commit SHAs, the pattern the other workflows should follow.
- `frontend/src/lib/api.test.ts` — covers the API client contract: JSON parsing, write
  method/body, 204 handling, error-message extraction, and the 401 handler.

## Checks to add next

### P0 — cheap, high signal

1. **Hadolint** on `Dockerfile`. The runtime stage installs Debian packages and runs as a
   non-root user; a lint job keeps that from regressing.

   ```yaml
   - uses: hadolint/hadolint-action@v3.1.0
     with:
       dockerfile: Dockerfile
       failure-threshold: error
   ```

2. **actionlint** on `.github/workflows`. Catches expression typos and invalid `needs`/`if`
   wiring before a workflow is merged.

   ```yaml
   - uses: raven-actions/actionlint@v2
   ```

3. **`--locked` in CI.** The Makefile already builds with `--locked`, but CI does not.
   A PR that edits `Cargo.toml` without `Cargo.lock` currently passes locally and fails
   later. Use `cargo test --locked`, `cargo clippy --locked --all-targets -- -D warnings`.

4. **Enable the dependency graph, then dependency review.** The graph is currently off for
   this repository, so `actions/dependency-review-action` fails with "Dependency review is
   not supported on this repository". Turn it on under **Settings → Security analysis**
   and add the job back:

   ```yaml
   dependency-review:
     if: github.event_name == 'pull_request'
     runs-on: ubuntu-latest
     permissions:
       contents: read
       pull-requests: write
     steps:
       - uses: actions/checkout@<sha> # v4
       - uses: actions/dependency-review-action@<sha> # v4
   ```

### P1 — worth the setup

1. **Frontend lint and format.** There is no ESLint/Prettier today, so style drift is only
   caught by review. Keep it dependency-light: `eslint`, `eslint-plugin-vue`,
   `@typescript-eslint/parser`, `@typescript-eslint/eslint-plugin`, `prettier`.

   ```js
   // eslint.config.js
   import js from '@eslint/js'
   import vue from 'eslint-plugin-vue'
   import ts from '@typescript-eslint/eslint-plugin'

   export default [
     js.configs.recommended,
     ...vue.configs['flat/recommended'],
     { files: ['**/*.ts'], plugins: { '@typescript-eslint': ts }, rules: ts.configs.recommended.rules },
   ]
   ```

   Add `lint` and `format:check` scripts and run them in the frontend job.

2. **commitlint + PR title check.** Releases are derived from Conventional Commits; a
   malformed commit silently produces no release. Lint the commits a PR adds, not the
   whole history.

   ```yaml
   - uses: wagoid/commitlint-github-action@v6
   ```

3. **cargo-deny.** Advisories are covered by `cargo audit`, but licences, duplicate
   versions and unexpected registries are not. A minimal `deny.toml`:

   ```toml
   [licenses]
   allow = ["MIT", "Apache-2.0", "BSD-3-Clause", "Unicode-3.0", "ISC", "Zlib"]

   [advisories]
   version = 2
   ```

4. **Coverage thresholds.** Codecov is uploaded but not enforced. A `codecov.yml` with
   project/patch targets stops coverage sliding:

   ```yaml
   coverage:
     status:
       project: { default: { target: auto, threshold: 1% } }
       patch: { default: { target: 80% } }
   ```

5. **MSRV.** `Cargo.toml` has no `rust-version`. Declare one and add a job that builds
   with it; otherwise a dependency update can silently raise the minimum toolchain.

### P2 — useful, more moving parts

1. **CodeQL for JS/TS.** CodeQL does not analyse Rust; the Rust side is covered by clippy
   plus `cargo audit`. A JS/TS scan adds taint analysis for the Vue client and `tools/`.

2. **Container checks on pull requests.** `docker.yml` only builds on `main`/tags, so a
    broken `Dockerfile` is found after merge. A no-push build on PRs (with the same
    `type=gha` cache) fixes that; pair it with Trivy for image CVEs.

3. **SBOM and provenance on release.** `docker/build-push-action` supports
    `sbom: true` and `provenance: mode=max`; publishing them with the image makes the
    artefact verifiable.

4. **Pin the remaining actions to commit SHAs** and set least-privilege `permissions`
    per job. `security.yml` already does; `ci.yml`, `docker.yml` and `release.yml` still
    use major tags (`@v4`). Renovate updates pinned actions too, so there is no
    maintenance cost.

## Tests to add next

1. **Backend API routes.** `backend/src/api.rs` has a single unit test (`csv_escape`);
   `tests/auth_http.rs` covers auth. The CRUD, validation and export handlers have no
   route-level tests. Use `tower::ServiceExt::oneshot` (the `tower` `util` feature is
   already a dev-dependency) with a temporary `DATA_DIR`:
   - load items: create → update → duplicate → delete, plus a validation rejection;
   - cable circuits and cathodic items: same shape;
   - unknown ids return 404;
   - `/api/export/csv`, `/api/export/pdf` and the cable/cathodic CSVs return the right
     content type and a non-empty body;
   - `PUT /api/settings` round-trips through `GET /api/state`.

2. **Frontend component tests.** `@vue/test-utils` + `jsdom` (dev-only) for
   `ItemDrawer`, `CableDrawer`, `CathodicDrawer`, `ConfirmDialog` and `Toasts`. The
   calculation mirrors are already unit-tested; the components that wire them to the API
   are not.

3. **One Playwright smoke spec.** Login → load list totals match the workbook → switch to
   cable → cathodic → download a CSV. Run it against the release binary with
   `STATIC_DIR=frontend/dist`; one spec catches the wiring failures unit tests cannot.

4. **Property tests** (`proptest`) for the engines: adding a load never lowers a total,
   kW/kVAr → kVA is consistent, efficiency and power factor stay in `(0, 1]`, FLC > 0.

5. **Golden export tests.** CSV headers/row count and PDF page count (via `lopdf`, already
   a dev-dependency) so a formatter change is a visible diff.

## CI hygiene

- Add `concurrency` groups to `ci.yml` and `docker.yml` (the release workflow has one).
- Keep `permissions: contents: read` at workflow level and elevate per job.
- `Swatinem/rust-cache` and the npm cache are already in use; the Docker build uses the
  `gha` cache.
