# Portfolio CI/CD

## Pipeline

The **Portfolio CI/CD** workflow runs on pull requests and pushes to `main`.

| Job | Responsibility |
| --- | --- |
| `quality` | Install Node dependencies, run npm vulnerability audit, and run the repository static security audit. |
| `security` | Scan full Git history for committed secrets with Gitleaks and analyze JavaScript with CodeQL. |
| `e2e` | Run Playwright browser tests against Chromium, including the responsive 3D character iframe. |
| `deploy-pages` | Deploy the static site only after all three checks succeed on `main`. |

Playwright diagnostics are retained as workflow artifacts for 14 days. Dependabot checks npm dependencies and GitHub Actions weekly.

## One-time GitHub repository settings

The workflow files cannot change repository Pages settings or branch protection through the available repository file access. Configure these once:

1. Open **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Open **Settings → Branches** or **Rules → Rulesets** and protect `main`.
4. Require pull requests before merging.
5. Require these status checks:
   - `quality`
   - `security`
   - `e2e`
6. Block force pushes and branch deletion for `main`.

Do not require `deploy-pages` for pull requests: it is intentionally skipped on PRs and runs after a successful push to `main`.

## Local verification

```bash
npm install
npm audit --audit-level=high
npm run audit:static-security
npx playwright install chromium
npm run test:e2e
```

The repository currently has no committed npm lockfile. CI therefore resolves dependencies during each run; committing a reviewed `package-lock.json` is recommended so CI can use `npm ci` and reproduce exact dependency versions.

## Deployment

Only these website directories are uploaded: `index.html`, `css/`, `js/`, `assets/`, and `projects/`. Tests, scripts, workflows, and development dependencies are excluded.

The Pages source must be set to **GitHub Actions**. If it remains branch-based, the deploy job will not complete until the setting is changed.
